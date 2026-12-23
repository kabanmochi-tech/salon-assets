// One pass through the whole flow against the in-memory database, with the webhook
// receiver and the mail API replaced by a local stand-in. Nothing leaves the machine.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { POST as applyPost } from "@/app/api/applications/route";
import { POST as adminUpdate } from "@/app/api/admin/applications/[id]/route";
import { POST as adminResend } from "@/app/api/admin/applications/[id]/resend-notify/route";
import { GET as adminExport } from "@/app/api/admin/export/route";
import { POST as adminLogin } from "@/app/api/admin/login/route";
import { POST as adminLogout } from "@/app/api/admin/logout/route";
import { GET as health } from "@/app/api/health/route";
import { GET as live } from "@/app/api/health/live/route";
import { applicationStats, claimUndelivered, getApplication, listApplications, listEvents } from "@/lib/applications";
import { flushBackground } from "@/lib/background";
import { sql } from "@/lib/db";
import { sweepUndelivered } from "@/lib/delivery";
import { RETRY } from "@/lib/http-retry";
import { openThanks } from "@/lib/keys";
import { webhookSignature } from "@/lib/notify";
import { mockFetch, ORIGIN, sameOriginHeaders, validApplication, type Call } from "./helpers";

const HOOK = "https://hooks.test/apply";
const MAIL = "https://api.resend.com/emails";
const PASSWORD = "correct horse battery staple";

let hookAnswer: (n: number) => number | "throw" = () => 200;
let mailAnswer: (n: number) => number | "throw" = () => 200;
let calls: Call[] = [];
const to = (url: string) => calls.filter((call) => call.url === url);

function apply(body: Record<string, unknown>, headers = sameOriginHeaders()) {
  return applyPost(
    new Request(`${ORIGIN}/api/applications`, {
      method: "POST",
      headers: { ...headers, "content-type": "application/json", "x-forwarded-for": "198.51.100.20" },
      body: JSON.stringify(body),
    }),
  );
}

function form(path: string, fields: Record<string, string>, cookie?: string, headers = sameOriginHeaders()) {
  return new Request(`${ORIGIN}${path}`, {
    method: "POST",
    headers: { ...headers, "content-type": "application/x-www-form-urlencoded", ...(cookie ? { cookie } : {}) },
    body: new URLSearchParams(fields).toString(),
  });
}

const params = (id: string) => ({ params: Promise.resolve({ id }) });

async function ageDeliveryClaim(id: string) {
  await sql("update applications set delivery_claimed_at = ? where id = ?", [new Date(Date.now() - 10 * 60_000).toISOString(), id]);
}

beforeAll(() => {
  RETRY.delaysMs = [1, 1];
  RETRY.timeoutMs = 500;
  vi.stubEnv("APPLY_NOTIFY_WEBHOOK_URL", HOOK);
  vi.stubEnv("APPLY_NOTIFY_WEBHOOK_SECRET", "e2e-secret");
  vi.stubEnv("RESEND_API_KEY", "re_e2e");
  vi.stubEnv("RESEND_FROM_EMAIL", "no-reply@mail.kabanmochi.test");
  vi.stubEnv("KABANMOCHI_ADMIN_PASSWORD", PASSWORD);
  calls = mockFetch((url, n) => (url === HOOK ? hookAnswer(to(HOOK).length) : url === MAIL ? mailAnswer(to(MAIL).length) : (n, 404)));
});

afterAll(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("application → notification → confirmation → admin → health", () => {
  let id = "";
  let receipt = "";
  let cookie = "";

  it("starts healthy on an empty database", async () => {
    expect((await live()).status).toBe(200);
    const response = await health();
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body).toMatchObject({
      ok: true,
      checks: { database: true, schema: true },
      config: { database: true, adminPassword: true, notifyWebhook: true, autoreplyMail: true, appBaseUrl: false },
      notifyBacklog: 0,
    });
    // Booleans and counts only: no setting's value may appear.
    const text = JSON.stringify(body);
    for (const secret of [PASSWORD, "e2e-secret", "re_e2e", HOOK, "mail.kabanmochi.test"]) expect(text).not.toContain(secret);
    await flushBackground();
  });

  it("refuses a cross-site submission before touching the database", async () => {
    const response = await apply(validApplication(), { host: "kabanmochi.test", origin: "https://evil.example", "sec-fetch-site": "cross-site" });
    expect(response.status).toBe(403);
    expect((await applicationStats()).total).toBe(0);
  });

  it("answers validation errors per field and saves nothing", async () => {
    const response = await apply(validApplication({ email: "nope", agree: false }));
    expect(response.status).toBe(400);
    expect(Object.keys((await response.json()).errors).sort()).toEqual(["agree", "email"]);
    expect((await applicationStats()).total).toBe(0);
  });

  it("pretends to accept a bot that fills the hidden field, and saves nothing", async () => {
    const response = await apply(validApplication({ faxNumber: "123" }));
    expect(await response.json()).toEqual({ ok: true, redirect: "/thanks" });
    expect((await applicationStats()).total).toBe(0);
  });

  it("saves the application, then notifies the owner and emails the applicant", async () => {
    const response = await apply(validApplication({ idempotencyKey: "e2e-key-0000000001" }));
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.ok).toBe(true);
    const token = new URL(body.redirect, ORIGIN).searchParams.get("t")!;

    // The thanks page can open the token and show the receipt number and plan.
    const thanks = await openThanks(token);
    expect(thanks).toMatchObject({ plan: "pack", pay: "bank" });
    expect(thanks!.no).toMatch(/^KM-\d{8}-[A-Z2-9]{4}$/);
    expect(await openThanks(`${token}x`)).toBeNull();
    receipt = thanks!.no;

    await flushBackground();
    const rows = await listApplications();
    expect(rows).toHaveLength(1);
    const row = rows[0]!;
    id = row.id;
    expect(row).toMatchObject({
      receipt_no: receipt,
      email: "taro@example.com",
      price_in: 31900,
      status: "received",
      webhook_status: "sent",
      webhook_attempts: 1,
      webhook_last_error: null,
      autoreply_status: "sent",
    });
    expect(row.webhook_notified_at).not.toBeNull();
    expect(row.autoreply_sent_at).not.toBeNull();

    const hook = to(HOOK);
    expect(hook).toHaveLength(1);
    const signature = /^t=(\d+),v1=([0-9a-f]{64})$/.exec(hook[0]!.headers["x-kabanmochi-signature"]!)!;
    expect(signature[2]).toBe(webhookSignature("e2e-secret", hook[0]!.body, Number(signature[1])));
    expect(JSON.parse(hook[0]!.body)).toMatchObject({ event: "application.created", receipt_number: receipt, id, redelivery: false });

    const mail = to(MAIL);
    expect(mail).toHaveLength(1);
    const sent = JSON.parse(mail[0]!.body);
    expect(sent.to).toEqual(["taro@example.com"]);
    expect(sent.text).toContain(`受付番号：${receipt}`);
  });

  it("does not create a second application for a retry, a double tap or a quick repeat", async () => {
    const retry = await apply(validApplication({ idempotencyKey: "e2e-key-0000000001" }));
    const retryToken = new URL((await retry.json()).redirect, ORIGIN).searchParams.get("t")!;
    expect((await openThanks(retryToken))!.no).toBe(receipt);

    const repeat = await (await apply(validApplication({ idempotencyKey: "e2e-key-0000000002", consultation: "書き直しました" }))).json();
    expect(repeat.redirect).toContain("&dup=1");
    expect((await openThanks(new URL(repeat.redirect, ORIGIN).searchParams.get("t")!))!.no).toBe(receipt);

    const burst = await Promise.all([1, 2, 3].map(() => apply(validApplication({ email: "burst@example.com", idempotencyKey: "e2e-key-burst-00001" }))));
    expect(burst.map((r) => r.status)).toEqual([200, 200, 200]);

    await flushBackground();
    const stats = await applicationStats();
    expect(stats.total).toBe(2);
    expect(to(HOOK)).toHaveLength(2);
    expect(to(MAIL)).toHaveLength(2);
    // The other plan from the same person is a different application.
    await apply(validApplication({ plan: "fullset", idempotencyKey: "e2e-key-0000000003" }));
    await flushBackground();
    expect((await applicationStats()).total).toBe(3);
  });

  it("keeps the application when the webhook and the mail API are both down, and records why", async () => {
    hookAnswer = () => 503;
    mailAnswer = () => "throw";
    const response = await apply(validApplication({ email: "down@example.com", idempotencyKey: "e2e-key-down-000001" }));
    expect(response.status).toBe(200);
    expect((await response.json()).redirect).toMatch(/^\/thanks\?t=/);
    await flushBackground();
    const row = (await listApplications({ q: "down@example.com" }))[0]!;
    expect(row).toMatchObject({
      webhook_status: "failed",
      webhook_attempts: 3,
      webhook_last_http_status: 503,
      webhook_last_error: "http_503",
      webhook_notified_at: null,
      autoreply_status: "failed",
      autoreply_attempts: 3,
    });
    expect(row.autoreply_last_error).toMatch(/^network_/);
    expect((await applicationStats()).attention).toBe(1);
    expect((await listApplications({ attention: true })).map((r) => r.id)).toEqual([row.id]);
  });

  it("re-sends by itself once the receiver is back, and each application is taken only once", async () => {
    const row = (await listApplications({ attention: true }))[0]!;
    // Too recent: left alone.
    expect(await sweepUndelivered()).toBe(0);
    await ageDeliveryClaim(row.id);
    hookAnswer = () => 200;
    mailAnswer = () => 200;
    const before = to(HOOK).length;
    const [a, b] = await Promise.all([claimUndelivered(), claimUndelivered()]);
    expect(a.length + b.length).toBe(1);
    await ageDeliveryClaim(row.id);
    expect(await sweepUndelivered()).toBe(1);
    const after = await getApplication(row.id);
    expect(after).toMatchObject({ webhook_status: "sent", webhook_attempts: 4, webhook_last_error: null, autoreply_status: "sent" });
    expect(to(HOOK).length).toBe(before + 1);
    expect(JSON.parse(to(HOOK).at(-1)!.body).redelivery).toBe(true);
    expect((await applicationStats()).attention).toBe(0);
    await ageDeliveryClaim(row.id);
    expect(await sweepUndelivered()).toBe(0);
  });

  it("locks the admin actions behind the password", async () => {
    const anonymous = await adminUpdate(form(`/api/admin/applications/${id}`, { status: "paid" }), params(id));
    expect(anonymous.status).toBe(303);
    expect(anonymous.headers.get("location")).toBe("/admin");
    expect((await getApplication(id))!.status).toBe("received");
    expect((await adminExport(new Request(`${ORIGIN}/api/admin/export`))).status).toBe(303);
    const before = to(HOOK).length;
    await adminResend(form(`/api/admin/applications/${id}/resend-notify`, { target: "webhook" }), params(id));
    expect(to(HOOK).length).toBe(before);

    const wrong = await adminLogin(form("/api/admin/login", { password: "guess" }));
    expect(wrong.headers.get("location")).toBe("/admin?e=bad");
    expect(wrong.headers.get("set-cookie")).toBeNull();
    const failures = await sql<{ n: number }>("select count(*) as n from application_events where kind = 'admin_login_failed'");
    expect(Number(failures[0]!.n)).toBe(1);

    const crossSite = await adminLogin(form("/api/admin/login", { password: PASSWORD }, undefined, { host: "kabanmochi.test", origin: "https://evil.example" }));
    expect(crossSite.status).toBe(403);

    const ok = await adminLogin(form("/api/admin/login", { password: PASSWORD }));
    expect(ok.headers.get("location")).toBe("/admin");
    const setCookie = ok.headers.get("set-cookie")!;
    expect(setCookie).toMatch(/HttpOnly/i);
    expect(setCookie).toMatch(/SameSite=strict/i);
    expect(setCookie).toMatch(/Secure/i);
    cookie = setCookie.split(";")[0]!;
  });

  it("saves status, dates and the internal note, with a history of each change", async () => {
    const response = await adminUpdate(
      form(
        `/api/admin/applications/${id}`,
        { status: "paid", invoiceSentAt: "2026-12-21", paidAt: "2026-12-22", materialsReceivedAt: "2026-12-25", adminNote: "○○信用金庫に相談予定", back: "status=received" },
        cookie,
      ),
      params(id),
    );
    expect(response.headers.get("location")).toBe(`/admin?status=received&m=saved#a-${id}`);
    expect(await getApplication(id)).toMatchObject({
      status: "paid",
      invoice_sent_at: "2026-12-21",
      paid_at: "2026-12-22",
      materials_received_at: "2026-12-25",
      admin_note: "○○信用金庫に相談予定",
    });
    const history = (await listEvents([id])).get(id)!.map((event) => event.detail);
    expect(history).toContain("受付済 → 入金済");
    expect(history).toContain("資料受領日: 未入力 → 2026-12-25");
    expect(history.some((detail) => detail?.startsWith("内部メモを保存"))).toBe(true);

    // Saving the same values again changes nothing and adds no history.
    const count = (await listEvents([id], 100)).get(id)!.length;
    await adminUpdate(form(`/api/admin/applications/${id}`, { status: "paid", paidAt: "2026-12-22" }, cookie), params(id));
    expect((await listEvents([id], 100)).get(id)!.length).toBe(count);

    const bad = await adminUpdate(form(`/api/admin/applications/${id}`, { status: "paid", paidAt: "2026-02-31" }, cookie), params(id));
    expect(bad.headers.get("location")).toContain("e=status");
    const unknown = await adminUpdate(form(`/api/admin/applications/${id}`, { status: "refunded" }, cookie), params(id));
    expect(unknown.headers.get("location")).toContain("e=status");
    expect((await getApplication(id))!.paid_at).toBe("2026-12-22");

    expect((await listApplications({ q: "信用金庫" })).map((row) => row.id)).toEqual([id]);
    expect((await listApplications({ q: receipt.toLowerCase(), status: "paid" })).map((row) => row.id)).toEqual([id]);
    expect(await listApplications({ q: "100%_" })).toEqual([]);
  });

  it("re-sends the owner notification and the confirmation email on request", async () => {
    const hooksBefore = to(HOOK).length;
    const mailsBefore = to(MAIL).length;
    const resent = await adminResend(form(`/api/admin/applications/${id}/resend-notify`, { target: "webhook" }, cookie), params(id));
    expect(resent.headers.get("location")).toBe(`/admin?m=resent#a-${id}`);
    expect(to(HOOK).length).toBe(hooksBefore + 1);
    expect(JSON.parse(to(HOOK).at(-1)!.body)).toMatchObject({ receipt_number: receipt, redelivery: true, status: "paid" });

    const mail = await adminResend(form(`/api/admin/applications/${id}/resend-notify`, { target: "autoreply" }, cookie), params(id));
    expect(mail.headers.get("location")).toBe(`/admin?m=mail#a-${id}`);
    expect(to(MAIL).length).toBe(mailsBefore + 1);

    hookAnswer = () => 500;
    const failed = await adminResend(form(`/api/admin/applications/${id}/resend-notify`, { target: "webhook" }, cookie), params(id));
    expect(failed.headers.get("location")).toBe(`/admin?e=resend#a-${id}`);
    expect(await getApplication(id)).toMatchObject({ webhook_status: "failed", webhook_last_error: "http_500" });
    hookAnswer = () => 200;
    await adminResend(form(`/api/admin/applications/${id}/resend-notify`, { target: "webhook" }, cookie), params(id));
    expect((await getApplication(id))!.webhook_status).toBe("sent");

    const crossSite = await adminResend(
      form(`/api/admin/applications/${id}/resend-notify`, {}, cookie, { host: "kabanmochi.test", origin: "https://evil.example", "sec-fetch-site": "cross-site" }),
      params(id),
    );
    expect(crossSite.status).toBe(403);
    const missing = await adminResend(
      form("/api/admin/applications/00000000-0000-4000-8000-000000000000/resend-notify", {}, cookie),
      params("00000000-0000-4000-8000-000000000000"),
    );
    expect(missing.headers.get("location")).toContain("e=resend");
  });

  it("exports everything to CSV for the signed-in admin", async () => {
    const response = await adminExport(new Request(`${ORIGIN}/api/admin/export`, { headers: { cookie } }));
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/csv");
    const csv = await response.text();
    expect(csv.split("\r\n").filter(Boolean)).toHaveLength(1 + (await applicationStats()).total);
    expect(csv).toContain(receipt);
    expect(csv).toContain("○○信用金庫に相談予定");
    expect(csv).toContain("2027-01-04");
  });

  it("limits how fast one visitor can apply", async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 9; i += 1) {
      const response = await applyPost(
        new Request(`${ORIGIN}/api/applications`, {
          method: "POST",
          headers: { ...sameOriginHeaders(), "content-type": "application/json", "x-forwarded-for": "203.0.113.77" },
          body: JSON.stringify(validApplication({ email: `flood${i}@example.com` })),
        }),
      );
      statuses.push(response.status);
    }
    expect(statuses).toEqual([200, 200, 200, 200, 200, 200, 200, 200, 429]);
    await flushBackground();
  });

  it("returns 503 on /api/health when the D1 binding is missing on Pages", async () => {
    const { runWithEnv } = await import("@/lib/runtime");
    await runWithEnv({ CF_PAGES: "1" }, undefined, async () => {
      const response = await health();
      const body = await response.json();
      expect(response.status).toBe(503);
      expect(body.ok).toBe(false);
      expect(body.checks.database).toBe(false);
      expect(body.config.database).toBe(false);
    });
  });

  it("is still healthy at the end, with nothing left undelivered", async () => {
    const response = await health();
    expect(response.status).toBe(200);
    expect((await response.json()).notifyBacklog).toBe(0);
    await flushBackground();
  });

  it("ends the session on logout, so a copied cookie stops working at once", async () => {
    const exportWith = (value: string) => adminExport(new Request(`${ORIGIN}/api/admin/export`, { headers: { cookie: value } }));
    expect((await exportWith(cookie)).status).toBe(200);

    // A stranger posting to logout does not sign the admin out.
    await adminLogout(form("/api/admin/logout", {}));
    expect((await exportWith(cookie)).status).toBe(200);

    const out = await adminLogout(form("/api/admin/logout", {}, cookie));
    expect(out.status).toBe(303);
    expect(out.headers.get("set-cookie")).toMatch(/Max-Age=0/i);
    expect((await exportWith(cookie)).status).toBe(303);

    await new Promise((resolve) => setTimeout(resolve, 5));
    const again = await adminLogin(form("/api/admin/login", { password: PASSWORD }));
    const fresh = again.headers.get("set-cookie")!.split(";")[0]!;
    expect((await exportWith(fresh)).status).toBe(200);
    expect((await exportWith(cookie)).status).toBe(303);
  });
});
