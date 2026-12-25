import { describe, expect, it } from "vitest";
import { parseApplication } from "@/lib/validate";
import { validApplication } from "./helpers";

describe("parseApplication", () => {
  it("accepts a complete application and fixes the price on the server", () => {
    const result = parseApplication(validApplication({ priceIn: 1 }));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.plan).toBe("pack");
    expect(result.value.priceEx).toBe(29000);
    expect(result.value.priceIn).toBe(31900);
    expect(result.value.email).toBe("taro@example.com");
    expect(result.value.consultation).toMatch(/^\[計画種別: 信金・信組に持っていく運転資金の事業計画\]\n運転資金/);
  });

  it("prices the full set", () => {
    const result = parseApplication(validApplication({ plan: "fullset", planKind: "undecided", consultation: "" }));
    expect(result.ok && result.value.priceIn).toBe(64900);
    expect(result.ok && result.value.consultation).toBe("[計画種別: 未定・相談したい]");
  });

  it.each([
    ["plan", { plan: "gold" }],
    ["planKind", { planKind: "" }],
    ["name", { name: "   " }],
    ["name", { name: "x".repeat(81) }],
    ["email", { email: "not-an-email" }],
    ["email", { email: `${"a".repeat(200)}@example.com` }],
    ["lineName", { lineName: 42 }],
    ["entityType", { entityType: "npo" }],
    ["paymentMethod", { paymentMethod: "card" }],
    ["consultation", { consultation: "あ".repeat(4001) }],
    ["agree", { agree: "on" }],
  ])("rejects a bad %s", (field, override) => {
    const result = parseApplication(validApplication(override));
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(Object.keys(result.errors)).toContain(field);
  });

  it("rejects non-objects", () => {
    for (const input of [null, "text", 5, undefined]) expect(parseApplication(input).ok).toBe(false);
  });

  it("flags the honeypot without revealing errors", () => {
    const result = parseApplication(validApplication({ faxNumber: "03-0000-0000" }));
    expect(result).toEqual({ ok: false, errors: {}, honeypot: true });
  });

  it("keeps markup as inert text and strips control characters", () => {
    const result = parseApplication(
      validApplication({ name: "<script>alert(1)</script>", consultation: "line1\u0000\u0007\r\nline2\u001b[31m" }),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.name).toBe("<script>alert(1)</script>");
    expect(result.value.consultation).not.toMatch(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/);
    expect(result.value.consultation).toContain("line1\nline2[31m");
  });

  it("folds line breaks in one-line fields so they cannot forge extra lines", () => {
    const result = parseApplication(validApplication({ name: "山田\n太郎", lineName: "a\tb" }));
    expect(result.ok && result.value.name).toBe("山田 太郎");
    expect(result.ok && result.value.lineName).toBe("a b");
  });
});
