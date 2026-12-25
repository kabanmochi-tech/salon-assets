import { afterEach, describe, expect, it, vi } from "vitest";
import { allowStateChange, clientIp, rateLimit, readBodyLimited } from "@/lib/guard";

function post(headers: Record<string, string>): Request {
  return new Request("http://internal:10000/api/applications", { method: "POST", headers });
}

afterEach(() => vi.unstubAllEnvs());

describe("allowStateChange (CSRF)", () => {
  it("allows a same-origin browser request", () => {
    expect(allowStateChange(post({ host: "yushi.example", origin: "https://yushi.example", "sec-fetch-site": "same-origin" }))).toBe(true);
    expect(allowStateChange(post({ host: "yushi.example", "sec-fetch-site": "same-origin" }))).toBe(true);
  });

  it.each(["cross-site", "same-site", "none"])("refuses sec-fetch-site: %s", (site) => {
    expect(allowStateChange(post({ host: "yushi.example", origin: "https://yushi.example", "sec-fetch-site": site }))).toBe(false);
  });

  it("without sec-fetch-site, requires Origin to name this host", () => {
    expect(allowStateChange(post({ host: "yushi.example", origin: "https://yushi.example" }))).toBe(true);
    expect(allowStateChange(post({ host: "yushi.example", origin: "https://evil.example" }))).toBe(false);
    expect(allowStateChange(post({ host: "yushi.example", origin: "https://yushi.example.evil.example" }))).toBe(false);
    expect(allowStateChange(post({ host: "yushi.example", origin: "null" }))).toBe(false);
    expect(allowStateChange(post({ host: "yushi.example", origin: "not a url" }))).toBe(false);
  });

  it("refuses when both headers are missing", () => {
    expect(allowStateChange(post({ host: "yushi.example" }))).toBe(false);
  });

  it("refuses a same-origin claim whose Origin is another site", () => {
    expect(allowStateChange(post({ host: "yushi.example", origin: "https://evil.example", "sec-fetch-site": "same-origin" }))).toBe(false);
  });

  it("accepts the configured public origin behind a proxy that rewrites Host", () => {
    vi.stubEnv("APP_BASE_URL", "https://www.kabanmochi.example/");
    expect(allowStateChange(post({ host: "10.0.0.5:10000", origin: "https://www.kabanmochi.example" }))).toBe(true);
    expect(allowStateChange(post({ host: "10.0.0.5:10000", "x-forwarded-host": "alt.example", origin: "https://alt.example" }))).toBe(true);
  });
});

describe("clientIp", () => {
  it("ignores the edge header off Cloudflare and Render, where anyone could send it", () => {
    expect(clientIp(post({ "cf-connecting-ip": "203.0.113.9", "x-forwarded-for": "198.51.100.7, 10.0.0.1" }))).toBe("198.51.100.7");
  });

  it("prefers the edge header on Render over a forged X-Forwarded-For", () => {
    vi.stubEnv("RENDER", "true");
    expect(clientIp(post({ "cf-connecting-ip": "203.0.113.9", "x-forwarded-for": "1.2.3.4, 203.0.113.9" }))).toBe("203.0.113.9");
  });

  it("prefers the edge header on Cloudflare Pages over a forged X-Forwarded-For", async () => {
    const { runWithEnv } = await import("@/lib/runtime");
    await runWithEnv({ CF_PAGES: "1" }, undefined, () => {
      expect(clientIp(post({ "cf-connecting-ip": "203.0.113.9", "x-forwarded-for": "1.2.3.4, 203.0.113.9" }))).toBe("203.0.113.9");
    });
  });

  it("never returns free text from a header", () => {
    expect(clientIp(post({ "x-forwarded-for": "<script>, 10.0.0.1" }))).toBe("unknown");
    expect(clientIp(post({ "x-forwarded-for": "x".repeat(500) }))).toBe("unknown");
    expect(clientIp(post({}))).toBe("unknown");
    expect(clientIp(post({ "x-forwarded-for": "2001:db8::1" }))).toBe("2001:db8::1");
  });
});

describe("rateLimit (stored in the database)", () => {
  it("allows up to the limit, then refuses, per key", async () => {
    const results: boolean[] = [];
    for (let i = 0; i < 4; i += 1) results.push(await rateLimit("t:one", 3, 60_000));
    expect(results).toEqual([true, true, true, false]);
    expect(await rateLimit("t:two", 3, 60_000)).toBe(true);
  });

  it("starts a new window once the old one has passed", async () => {
    expect(await rateLimit("t:short", 1, 30)).toBe(true);
    expect(await rateLimit("t:short", 1, 30)).toBe(false);
    await new Promise((resolve) => setTimeout(resolve, 80));
    expect(await rateLimit("t:short", 1, 30)).toBe(true);
  });
});

describe("readBodyLimited", () => {
  it("returns the text within the limit and null beyond it", async () => {
    const small = new Request("http://x/", { method: "POST", body: "こんにちは" });
    expect(await readBodyLimited(small, 100)).toBe("こんにちは");
    const big = new Request("http://x/", { method: "POST", body: "a".repeat(5000) });
    expect(await readBodyLimited(big, 1000)).toBeNull();
  });
});
