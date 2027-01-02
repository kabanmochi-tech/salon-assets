// The owner's notice goes straight from the site by mail. The webhook is only the fallback.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RETRY } from "@/lib/http-retry";
import type { NotifyApplication } from "@/lib/notify";
import { notifyOwner, ownerNoticeSubject, ownerNoticeText } from "@/lib/owner-notify";
import { mockFetch } from "./helpers";

const HOOK = "https://hooks.test/apply";
const MAIL = "https://api.resend.com/emails";
const OWNER = "owner@example.com";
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
  vi.stubEnv("APPLY_NOTIFY_WEBHOOK_URL", HOOK);
  vi.stubEnv("APPLY_NOTIFY_WEBHOOK_SECRET", "test-secret");
  vi.stubEnv("RESEND_API_KEY", "re_test");
  vi.stubEnv("RESEND_FROM_EMAIL", "no-reply@mail.kabanmochi.example");
  vi.stubEnv("OWNER_NOTIFY_EMAIL", OWNER);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("notifyOwner", () => {
  it("mails the owner, and only the owner, without touching the webhook", async () => {
    const calls = mockFetch(() => 200);
    expect(await notifyOwner(row)).toEqual({ ok: true, attempts: 1, status: 200, error: null, channel: "mail" });
    expect(calls.map((call) => call.url)).toEqual([MAIL]);
    const body = JSON.parse(calls[0]!.body);
    expect(body.to).toEqual([OWNER]);
    expect(body.subject).toBe("【新規申込】融資のかばんもち KM-20261220-AB2C 山田 太郎様");
    expect(body.text).toBe(ownerNoticeText(row));
  });

  it("works with no webhook configured at all", async () => {
    vi.stubEnv("APPLY_NOTIFY_WEBHOOK_URL", "");
    vi.stubEnv("APPLY_NOTIFY_WEBHOOK_SECRET", "");
    const calls = mockFetch(() => 200);
    expect(await notifyOwner(row)).toMatchObject({ ok: true, channel: "mail" });
    expect(calls).toHaveLength(1);
  });

  it("falls back to the webhook when the mail cannot be sent", async () => {
    const calls = mockFetch((url) => (url === MAIL ? 503 : 200));
    expect(await notifyOwner(row)).toMatchObject({ ok: true, channel: "webhook" });
    expect(calls.map((call) => call.url)).toEqual([MAIL, MAIL, MAIL, HOOK]);
  });

  it("uses the webhook as before while the mail settings are incomplete", async () => {
    for (const name of ["OWNER_NOTIFY_EMAIL", "RESEND_API_KEY", "RESEND_FROM_EMAIL"]) {
      vi.stubEnv(name, "");
      const calls = mockFetch(() => 200);
      expect(await notifyOwner(row)).toMatchObject({ ok: true, channel: "webhook" });
      expect(calls.map((call) => call.url)).toEqual([HOOK]);
      vi.stubEnv(name, name === "OWNER_NOTIFY_EMAIL" ? OWNER : name === "RESEND_API_KEY" ? "re_test" : "no-reply@mail.kabanmochi.example");
    }
  });

  it("reports the mail error when both ways fail, so the application stays due for a retry", async () => {
    mockFetch((url) => (url === MAIL ? 429 : 410));
    expect(await notifyOwner(row)).toEqual({ ok: false, attempts: 3, status: 429, error: "http_429", channel: "mail" });
  });

  it("repeats the same key and text on automatic retries, and a new key on a manual re-send", async () => {
    const calls = mockFetch(() => 200);
    await notifyOwner(row);
    await notifyOwner({ ...row, status: "paid" }, { redelivery: true });
    await notifyOwner(row, { redelivery: true, manual: true });
    const keys = calls.map((call) => call.headers["idempotency-key"]);
    expect(keys[0]).toBe(`kabanmochi-owner-${row.id}`);
    expect(keys[1]).toBe(keys[0]);
    expect(calls[1]!.body).toBe(calls[0]!.body);
    expect(keys[2]).not.toBe(keys[0]);
  });
});

describe("the notice itself", () => {
  it("carries what the owner needs to act", () => {
    const text = ownerNoticeText(row);
    for (const part of [
      "受付番号：KM-20261220-AB2C",
      "2026年12月20日 09:30（日本時間）",
      "プレミアムプラン（新規開拓フルセット）",
      "計画の種類：未定・相談したい",
      "59,000円（税別／税込64,900円）",
      "メールアドレス：taro@example.com",
      "区分：法人",
      "相談内容：\n相談です",
      "https://yushi-kabanmochi.pages.dev/admin",
    ]) {
      expect(text).toContain(part);
    }
    expect(text).not.toContain("[計画種別:");
    expect(ownerNoticeText({ ...row, consultation: null })).toContain("相談内容：\n記入なし");
  });

  it("keeps the subject on one line", () => {
    expect(ownerNoticeSubject({ ...row, applicant_name: "山田\r\nBcc: x" })).not.toMatch(/[\r\n]/);
  });
});
