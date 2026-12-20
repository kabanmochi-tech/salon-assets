import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RETRY } from "@/lib/http-retry";
import { autoreplySubject, autoreplyText, sendAutoreply } from "@/lib/mailer";
import { sendApplicationWebhook, webhookSignature, type NotifyApplication } from "@/lib/notify";
import { mockFetch } from "./helpers";

const HOOK = "https://hooks.test/apply";
const row: NotifyApplication = {
  id: "11111111-2222-4333-8444-555555555555",
  receipt_no: "KM-20261220-AB2C",
  plan: "fullset",
  price_ex: 59000,
  price_in: 64900,
  applicant_name: "山田 太郎",
  email: "taro@example.com",
  line_name: "たろう",
  entity_type: "corporation",
  payment_method: "bank",
  consultation: "[計画種別: 未定・相談したい]\n相談です",
  status: "received",
  created_at: "2026-12-20T00:30:00.000Z",
};

beforeEach(() => {
  RETRY.delaysMs = [1, 1];
  RETRY.timeoutMs = 500;
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("webhookSignature", () => {
  it("is HMAC-SHA256 over '<t>.<body>' in hex", () => {
    const expected = createHmac("sha256", "s3cret").update('1700000000.{"a":1}').digest("hex");
    expect(webhookSignature("s3cret", '{"a":1}', 1700000000)).toBe(expected);
    expect(webhookSignature("s3cret", '{"a":1}', 1700000001)).not.toBe(expected);
    expect(webhookSignature("other", '{"a":1}', 1700000000)).not.toBe(expected);
  });
});

describe("sendApplicationWebhook", () => {
  beforeEach(() => {
    vi.stubEnv("APPLY_NOTIFY_WEBHOOK_URL", HOOK);
    vi.stubEnv("APPLY_NOTIFY_WEBHOOK_SECRET", "test-secret");
  });

  it("sends once when the receiver accepts, with a signature the receiver can verify", async () => {
    vi.stubEnv("APP_BASE_URL", "https://www.kabanmochi.example");
    const calls = mockFetch(() => 200);
    const result = await sendApplicationWebhook(row);
    expect(result).toEqual({ ok: true, attempts: 1, status: 200, error: null });
    expect(calls).toHaveLength(1);
    const header = calls[0]!.headers["x-kabanmochi-signature"]!;
    const match = /^t=(\d+),v1=([0-9a-f]{64})$/.exec(header);
    expect(match).not.toBeNull();
    expect(match![2]).toBe(webhookSignature("test-secret", calls[0]!.body, Number(match![1])));
    const body = JSON.parse(calls[0]!.body);
    expect(body).toMatchObject({
      event: "application.created",
      receipt_number: "KM-20261220-AB2C",
      plan_kind: "未定・相談したい",
      admin_url: "https://www.kabanmochi.example/admin",
      redelivery: false,
    });
  });

  it("recovers when the first attempts fail", async () => {
    const calls = mockFetch((_url, n) => (n === 1 ? 503 : n === 2 ? "throw" : 200));
    const result = await sendApplicationWebhook(row);
    expect(result).toMatchObject({ ok: true, attempts: 3, status: 200 });
    expect(calls).toHaveLength(3);
  });

  it("reports failure after every attempt fails", async () => {
    const calls = mockFetch(() => 500);
    expect(await sendApplicationWebhook(row)).toEqual({ ok: false, attempts: 3, status: 500, error: "http_500" });
    expect(calls).toHaveLength(3);
  });

  it("reports a timeout as such", async () => {
    mockFetch(() => "timeout");
    expect(await sendApplicationWebhook(row)).toEqual({ ok: false, attempts: 3, status: null, error: "timeout" });
  });

  it("does not repeat a request the receiver rejected outright", async () => {
    const calls = mockFetch(() => 401);
    expect(await sendApplicationWebhook(row)).toEqual({ ok: false, attempts: 1, status: 401, error: "http_401" });
    expect(calls).toHaveLength(1);
  });

  it("reports missing configuration without calling out", async () => {
    vi.stubEnv("APPLY_NOTIFY_WEBHOOK_SECRET", "");
    const calls = mockFetch(() => 200);
    expect(await sendApplicationWebhook(row)).toMatchObject({ ok: false, attempts: 0, error: "webhook_not_configured" });
    expect(calls).toHaveLength(0);
  });

  it("falls back to the default admin address when APP_BASE_URL is unset or malformed", async () => {
    vi.stubEnv("APP_BASE_URL", "javascript:alert(1)");
    const calls = mockFetch(() => 200);
    await sendApplicationWebhook(row, { redelivery: true });
    const body = JSON.parse(calls[0]!.body);
    expect(body.admin_url).toBe("https://yushi-kabanmochi.pages.dev/admin");
    expect(body.redelivery).toBe(true);
  });
});

describe("sendAutoreply", () => {
  it("is skipped, with no network call, until both mail settings exist", async () => {
    const calls = mockFetch(() => 200);
    expect(await sendAutoreply(row)).toMatchObject({ ok: false, skipped: true, attempts: 0 });
    vi.stubEnv("RESEND_API_KEY", "re_test");
    expect(await sendAutoreply(row)).toMatchObject({ skipped: true });
    expect(calls).toHaveLength(0);
  });

  it("sends the confirmation to the applicant", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("RESEND_FROM_EMAIL", "かばん <no-reply@mail.kabanmochi.example>");
    const calls = mockFetch(() => 200);
    expect(await sendAutoreply(row)).toMatchObject({ ok: true, skipped: false, attempts: 1 });
    expect(calls[0]!.url).toBe("https://api.resend.com/emails");
    expect(calls[0]!.headers.authorization).toBe("Bearer re_test");
    expect(calls[0]!.headers["idempotency-key"]).toBe(`kabanmochi-autoreply-${row.id}`);
    const body = JSON.parse(calls[0]!.body);
    expect(body.to).toEqual(["taro@example.com"]);
    expect(body.subject).toBe(autoreplySubject(row));
    expect(body.text).toBe(autoreplyText(row));
    expect(body.reply_to).toBeUndefined();
  });

  it("retries a busy mail API, then reports failure", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("RESEND_FROM_EMAIL", "no-reply@mail.kabanmochi.example");
    const calls = mockFetch(() => 429);
    expect(await sendAutoreply(row)).toMatchObject({ ok: false, skipped: false, attempts: 3, error: "http_429" });
    expect(calls).toHaveLength(3);
  });

  it("gives up at once on a rejected request", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("RESEND_FROM_EMAIL", "no-reply@mail.kabanmochi.example");
    const calls = mockFetch(() => 422);
    expect(await sendAutoreply(row)).toMatchObject({ ok: false, attempts: 1, error: "http_422" });
    expect(calls).toHaveLength(1);
  });

  it("writes everything the applicant needs", () => {
    const text = autoreplyText(row);
    for (const part of [
      "山田 太郎 様",
      "受付番号：KM-20261220-AB2C",
      "2026年12月20日 09:30（日本時間）",
      "新規開拓フルセット",
      "59,000円（税別／税込64,900円）",
      "計画の種類：未定・相談したい",
      "2営業日以内",
      "SK Libra株式会社から請求書",
      "ご入金の確認後に、完成した融資書類をお渡しします",
      "かばんもち【公式】",
      "https://lin.ee/YVTPPq0",
      "@642nqlub",
      "2026年12月時点の目安です。実際の融資可否・条件は審査で決まります",
      "融資のかばんもち　かばん",
    ]) {
      expect(text).toContain(part);
    }
  });
});
