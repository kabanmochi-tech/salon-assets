// Features that cut the owner's routine work: the next step per application, one-tap
// steps, message templates, the applicant's progress view, the daily summary, backups.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { POST as applyPost } from "@/app/api/applications/route";
import { POST as adminUpdate } from "@/app/api/admin/applications/[id]/route";
import { GET as adminBackup } from "@/app/api/admin/backup/route";
import { POST as adminLogin } from "@/app/api/admin/login/route";
import { GET as thanks } from "@/app/api/thanks/route";
import { getApplication, listApplications, listEvents } from "@/lib/applications";
import { flushBackground } from "@/lib/background";
import { sql } from "@/lib/db";
import { digestText, maybeSendDigest } from "@/lib/digest";
import { todayTokyo } from "@/lib/due";
import { RETRY } from "@/lib/http-retry";
import { openThanks } from "@/lib/keys";
import { addBusinessDays, byUrgency, nextAction, progressIndex, stageOf } from "@/lib/next-action";
import { mailtoHref, messageTemplates } from "@/lib/templates";
import { mockFetch, ORIGIN, sameOriginHeaders, validApplication, type Call } from "./helpers";

const MAIL = "https://api.resend.com/emails";
const PASSWORD = "ops test password";
let calls: Call[] = [];
const mails = () => calls.filter((call) => call.url === MAIL).map((call) => JSON.parse(call.body) as { to: string[]; subject: string; text: string });

const base = {
  plan: "pack",
  status: "received",
  created_at: "2026-12-21T01:00:00.000Z", // Monday 10:00 in Japan
  invoice_sent_at: null as string | null,
  paid_at: null as string | null,
  materials_received_at: null as string | null,
};

describe("addBusinessDays", () => {
  it("skips Saturday and Sunday", () => {
    expect(addBusinessDays("2026-12-21", 2)).toBe("2026-12-23"); // Mon → Wed
    expect(addBusinessDays("2026-12-24", 2)).toBe("2026-12-28"); // Thu → Mon
    expect(addBusinessDays("2026-12-26", 2)).toBe("2026-12-29"); // Sat → Tue
    expect(addBusinessDays("2026-12-31", 1)).toBe("2027-01-01");
  });
});

describe("nextAction", () => {
  it("asks for first contact within two business days, then flags it as overdue", () => {
    expect(nextAction(base, "2026-12-21")).toMatchObject({ stage: "new", urgency: "soon", quick: "invoice" });
    expect(nextAction(base, "2026-12-23")).toMatchObject({ urgency: "now" });
    expect(nextAction(base, "2026-12-23").detail).toContain("本日まで");
    expect(nextAction(base, "2026-12-25").detail).toContain("2日過ぎています");
  });

  it("uses Japan's date for an application made late in the evening UTC", () => {
    // 2026-12-21 23:30 in Japan is still the 21st.
    expect(nextAction({ ...base, created_at: "2026-12-21T14:30:00.000Z" }, "2026-12-22").detail).toContain("12月23日");
    // 2026-12-22 00:30 in Japan is the 22nd.
    expect(nextAction({ ...base, created_at: "2026-12-21T15:30:00.000Z" }, "2026-12-22").detail).toContain("12月24日");
  });

  it("waits for payment, then suggests a reminder after a week", () => {
    const row = { ...base, status: "awaiting_payment", invoice_sent_at: "2026-12-22" };
    expect(nextAction(row, "2026-12-25")).toMatchObject({ stage: "invoiced", urgency: "wait", quick: "paid" });
    expect(nextAction(row, "2026-12-29")).toMatchObject({ urgency: "now" });
  });

  it("waits for the materials, then suggests asking again", () => {
    const row = { ...base, status: "paid", invoice_sent_at: "2026-12-22", paid_at: "2026-12-24" };
    expect(nextAction(row, "2026-12-26")).toMatchObject({ stage: "paid", urgency: "wait", quick: "materials" });
    expect(nextAction(row, "2026-12-29")).toMatchObject({ urgency: "soon" });
  });

  it("counts down to the due date once the materials are in", () => {
    const row = { ...base, status: "in_progress", paid_at: "2026-12-24", materials_received_at: "2026-12-25" };
    expect(nextAction(row, "2026-12-26")).toMatchObject({ stage: "working", urgency: "wait", quick: "done" });
    expect(nextAction(row, "2027-01-02")).toMatchObject({ urgency: "soon" });
    expect(nextAction(row, "2027-01-06")).toMatchObject({ urgency: "now" });
    expect(nextAction(row, "2027-01-06").detail).toContain("2日過ぎています");
    expect(nextAction({ ...row, plan: "fullset" }, "2027-01-06")).toMatchObject({ urgency: "wait" });
  });

  it("asks for the date when work has started without one, and rests when done", () => {
    expect(nextAction({ ...base, status: "in_progress" }, "2026-12-26")).toMatchObject({ stage: "working", urgency: "soon", quick: "materials" });
    expect(nextAction({ ...base, status: "done" }, "2026-12-26")).toMatchObject({ stage: "done", urgency: "done", quick: null });
  });

  it("goes by the dates when the status was left behind", () => {
    expect(stageOf({ ...base, status: "received", paid_at: "2026-12-24" })).toBe("paid");
    expect(stageOf({ ...base, status: "received", materials_received_at: "2026-12-25" })).toBe("working");
  });

  it("sorts the most urgent first, then the oldest", () => {
    const rows = [
      { ...base, id: "wait", status: "awaiting_payment", invoice_sent_at: "2026-12-24" },
      { ...base, id: "soon", created_at: "2026-12-24T01:00:00.000Z" },
      { ...base, id: "now-newer", created_at: "2026-12-18T01:00:00.000Z" },
      { ...base, id: "now-older", created_at: "2026-12-16T01:00:00.000Z" },
      { ...base, id: "done", status: "done" },
    ];
    expect(byUrgency(rows, "2026-12-25").map((row) => row.id)).toEqual(["now-older", "now-newer", "soon", "wait", "done"]);
  });

  it("maps each stage to the applicant's progress step", () => {
    expect(progressIndex(base)).toBe(1);
    expect(progressIndex({ ...base, invoice_sent_at: "2026-12-22" })).toBe(2);
    expect(progressIndex({ ...base, paid_at: "2026-12-24" })).toBe(3);
    expect(progressIndex({ ...base, materials_received_at: "2026-12-25" })).toBe(3);
    expect(progressIndex({ ...base, status: "done" })).toBe(5);
  });
});

describe("messageTemplates", () => {
  const row = { ...base, receipt_no: "KM-20261221-AB2C", price_ex: 29000, price_in: 31900, applicant_name: "山田 太郎" };

  it("fills in the applicant, receipt number, plan and price", () => {
    const accept = messageTemplates(row)[0]!;
    expect(accept.id).toBe("accept");
    for (const part of ["山田 太郎 様", "受付番号：KM-20261221-AB2C", "事業計画パック", "29,000円（税別／税込31,900円）", "SK Libra株式会社から請求書", "融資のかばんもち　かばん"]) {
      expect(accept.body).toContain(part);
    }
    expect(accept.subject).toBe("【融資のかばんもち】お申込みをお受けします（受付番号 KM-20261221-AB2C）");
  });

  it("puts the message for the current step first", () => {
    expect(messageTemplates({ ...row, status: "awaiting_payment", invoice_sent_at: "2026-12-22" })[0]!.id).toBe("payment-reminder");
    expect(messageTemplates({ ...row, status: "paid", paid_at: "2026-12-24" })[0]!.id).toBe("materials");
    const working = messageTemplates({ ...row, status: "in_progress", materials_received_at: "2026-12-25" });
    expect(working[0]!.id).toBe("started");
    expect(working[0]!.body).toContain("打ち合わせの目安：2027年1月4日");
    expect(working.find((item) => item.id === "delivery")!.body).toContain("かばんの中身、そろいました。いってらっしゃいませ。");
    expect(new Set(messageTemplates(row).map((item) => item.id)).size).toBe(7);
  });

  it("builds a mail link that cannot smuggle extra headers", () => {
    const href = mailtoHref("a@example.com?cc=evil@example.com", { subject: "件名&bcc=x", body: "1行目\n2行目" });
    expect(href.startsWith("mailto:a%40example.com%3Fcc%3Devil%40example.com?subject=")).toBe(true);
    expect(href).toContain("%E4%BB%B6%E5%90%8D%26bcc%3Dx");
    expect(href).toContain("1%E8%A1%8C%E7%9B%AE%0D%0A2%E8%A1%8C%E7%9B%AE");
    expect(href.match(/\?/g)).toHaveLength(1);
  });
});

describe("digestText", () => {
  it("is empty on a day with nothing to do", () => {
    expect(digestText([], 0, "2026-12-25")).toBeNull();
    const waiting = { ...base, status: "awaiting_payment", invoice_sent_at: "2026-12-24" };
    expect(digestText([waiting as never], 0, "2026-12-25")).toBeNull();
  });

  it("lists what needs doing, most urgent first, and mentions undelivered notifications", () => {
    const rows = [
      { ...base, receipt_no: "KM-20261224-SOON", applicant_name: "近日 花子", created_at: "2026-12-24T01:00:00.000Z" },
      { ...base, receipt_no: "KM-20261216-LATE", applicant_name: "超過 太郎", created_at: "2026-12-16T01:00:00.000Z" },
    ];
    const digest = digestText(rows as never, 2, "2026-12-25")!;
    expect(digest.subject).toBe("【融資のかばんもち】今日やること 2件（2026-12-25）");
    expect(digest.text.indexOf("KM-20261216-LATE")).toBeLessThan(digest.text.indexOf("KM-20261224-SOON"));
    expect(digest.text).toContain("【今すぐ】KM-20261216-LATE　超過 太郎 様");
    expect(digest.text).toContain("オーナー通知が届いていない申込が 2 件");
    expect(digest.text).toContain("/admin?todo=1");
    expect(digestText([], 1, "2026-12-25")).not.toBeNull();
  });
});

describe("in the running app", () => {
  let id = "";
  let token = "";
  let cookie = "";
  const today = todayTokyo();

  function form(path: string, fields: Record<string, string>, withCookie = true) {
    return new Request(`${ORIGIN}${path}`, {
      method: "POST",
      headers: { ...sameOriginHeaders(), "content-type": "application/x-www-form-urlencoded", ...(withCookie && cookie ? { cookie } : {}) },
      body: new URLSearchParams(fields).toString(),
    });
  }
  const quick = (step: string, withCookie = true) =>
    adminUpdate(form(`/api/admin/applications/${id}`, { quick: step, back: "todo=1" }, withCookie), { params: Promise.resolve({ id }) });
  const progress = async () => (await (await thanks(new Request(`${ORIGIN}/api/thanks?t=${encodeURIComponent(token)}`))).json()).progress;

  beforeAll(async () => {
    RETRY.delaysMs = [1, 1];
    RETRY.timeoutMs = 500;
    vi.stubEnv("KABANMOCHI_ADMIN_PASSWORD", PASSWORD);
    vi.stubEnv("RESEND_API_KEY", "re_ops");
    vi.stubEnv("RESEND_FROM_EMAIL", "no-reply@mail.kabanmochi.test");
    vi.stubEnv("APP_BASE_URL", ORIGIN);
    calls = mockFetch(() => 200);
    const response = await applyPost(
      new Request(`${ORIGIN}/api/applications`, {
        method: "POST",
        headers: { ...sameOriginHeaders(), "content-type": "application/json" },
        body: JSON.stringify(validApplication({ idempotencyKey: "ops-key-000000000001" })),
      }),
    );
    token = new URL((await response.json()).redirect, ORIGIN).searchParams.get("t")!;
    await flushBackground();
    id = (await listApplications())[0]!.id;
    const login = await adminLogin(form("/api/admin/login", { password: PASSWORD }, false));
    cookie = login.headers.get("set-cookie")!.split(";")[0]!;
  });

  afterAll(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("puts a long-lived progress link in the confirmation email", async () => {
    const mail = mails().find((item) => item.to[0] === "taro@example.com")!;
    const link = /https:\/\/kabanmochi\.test\/thanks\?t=(\S+)/.exec(mail.text)!;
    expect(link).not.toBeNull();
    const payload = (await openThanks(decodeURIComponent(link[1]!)))!;
    expect(payload.no).toBe((await getApplication(id))!.receipt_no);
    const days = (payload.exp - Date.now()) / 86_400_000;
    expect(days).toBeGreaterThan(179);
    expect(days).toBeLessThan(181);
  });

  it("shows the applicant only the step and due date, and follows each one-tap step", async () => {
    const first = await (await thanks(new Request(`${ORIGIN}/api/thanks?t=${encodeURIComponent(token)}`))).json();
    expect(Object.keys(first).sort()).toEqual(["no", "ok", "pay", "plan", "progress"]);
    expect(first.progress).toEqual({ current: 1, due: null, done: false });

    expect((await quick("invoice", false)).headers.get("location")).toBe("/admin");
    expect((await getApplication(id))!.status).toBe("received");

    expect((await quick("invoice")).headers.get("location")).toBe(`/admin?todo=1&m=step#a-${id}`);
    expect(await getApplication(id)).toMatchObject({ status: "awaiting_payment", invoice_sent_at: today });
    expect(await progress()).toMatchObject({ current: 2 });

    await quick("paid");
    expect(await getApplication(id)).toMatchObject({ status: "paid", paid_at: today, invoice_sent_at: today });
    expect(await progress()).toMatchObject({ current: 3, due: null });

    await quick("materials");
    const working = (await getApplication(id))!;
    expect(working).toMatchObject({ status: "in_progress", materials_received_at: today });
    expect((await progress()).due).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(nextAction(working).quick).toBe("done");

    await quick("done");
    expect((await getApplication(id))!.status).toBe("done");
    expect(await progress()).toEqual({ current: 5, due: null, done: true });

    const history = (await listEvents([id], 50)).get(id)!.map((event) => event.detail);
    for (const detail of ["受付済 → 入金待ち", "入金待ち → 入金済", "入金済 → 対応中", "対応中 → 完了", `請求書送付日: 未入力 → ${today}`]) {
      expect(history).toContain(detail);
    }
    expect((await quick("refund")).headers.get("location")).toContain("e=status");
  });

  it("answers a bad or missing token without revealing anything", async () => {
    for (const t of ["", "x.y", `${token}x`]) {
      const body = await (await thanks(new Request(`${ORIGIN}/api/thanks?t=${encodeURIComponent(t)}`))).json();
      expect(body).toEqual({ ok: false });
    }
  });

  it("sends the daily summary once, after 8:00 Japan time, only when there is something to do", async () => {
    const at = (iso: string) => new Date(iso);
    expect(await maybeSendDigest(at("2026-12-25T01:00:00Z"))).toBe("off");
    vi.stubEnv("OWNER_NOTIFY_EMAIL", "owner@example.com");
    expect(await maybeSendDigest(at("2026-12-24T22:30:00Z"))).toBe("not_due"); // 07:30 in Japan
    // Everything is done, so the day is used up without an email.
    const before = mails().length;
    expect(await maybeSendDigest(at("2026-12-25T01:00:00Z"))).toBe("nothing");
    expect(mails().length).toBe(before);

    await sql("update applications set status = 'received', invoice_sent_at = null, paid_at = null, materials_received_at = null, created_at = ? where id = ?", [
      "2026-12-18T01:00:00.000Z",
      id,
    ]);
    expect(await maybeSendDigest(at("2026-12-25T03:00:00Z"))).toBe("not_due"); // already handled today
    const results = await Promise.all([maybeSendDigest(at("2026-12-26T00:10:00Z")), maybeSendDigest(at("2026-12-26T00:10:01Z"))]);
    expect(results.sort()).toEqual(["not_due", "sent"]);
    const sent = mails().at(-1)!;
    expect(sent.to).toEqual(["owner@example.com"]);
    expect(sent.subject).toBe("【融資のかばんもち】今日やること 1件（2026-12-26）");
    expect(sent.text).toContain("【今すぐ】");
    expect(mails().length).toBe(before + 1);
  });

  it("tries the summary again later when the mail API was down", async () => {
    vi.unstubAllGlobals();
    calls = mockFetch(() => 500);
    expect(await maybeSendDigest(new Date("2026-12-27T00:10:00Z"))).toBe("failed");
    vi.unstubAllGlobals();
    calls = mockFetch(() => 200);
    expect(await maybeSendDigest(new Date("2026-12-27T00:20:00Z"))).toBe("sent");
  });

  it("gives the signed-in admin a full backup, without the signing keys", async () => {
    expect((await adminBackup(new Request(`${ORIGIN}/api/admin/backup`))).status).toBe(303);
    const response = await adminBackup(new Request(`${ORIGIN}/api/admin/backup`, { headers: { cookie } }));
    expect(response.status).toBe(200);
    expect(response.headers.get("content-disposition")).toMatch(/attachment; filename="kabanmochi-backup-\d{8}\.json"/);
    const text = await response.text();
    const data = JSON.parse(text);
    expect(data.format).toBe("kabanmochi-backup-v1");
    expect(data.counts).toEqual({ applications: 1, events: data.events.length });
    expect(data.applications[0]).toMatchObject({ id, email: "taro@example.com" });
    const keys = await sql<{ value: string }>("select value from app_settings where key in ('thanks_signing_key', 'admin_session_key')");
    expect(keys.length).toBe(2);
    for (const key of keys) expect(text).not.toContain(key.value);
  });
});
