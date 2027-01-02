import { vi } from "vitest";

export type Call = { url: string; headers: Record<string, string>; body: string };

/**
 * Replaces global fetch. `answer` decides each response from the call number
 * (1-based, per URL); returning "throw" simulates a network failure.
 */
export function mockFetch(answer: (url: string, n: number) => number | "throw" | "timeout") {
  const calls: Call[] = [];
  const counts = new Map<string, number>();
  vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const n = (counts.get(url) ?? 0) + 1;
    counts.set(url, n);
    calls.push({
      url,
      headers: Object.fromEntries(Object.entries((init?.headers ?? {}) as Record<string, string>).map(([k, v]) => [k.toLowerCase(), v])),
      body: String(init?.body ?? ""),
    });
    const result = answer(url, n);
    if (result === "throw") throw new TypeError("fetch failed");
    if (result === "timeout") {
      const error = new Error("timed out");
      error.name = "TimeoutError";
      throw error;
    }
    return new Response(result === 204 ? null : "{}", { status: result });
  });
  return calls;
}

export const ORIGIN = "https://kabanmochi.test";

export function sameOriginHeaders(extra: Record<string, string> = {}): Record<string, string> {
  return { host: "kabanmochi.test", origin: ORIGIN, "sec-fetch-site": "same-origin", ...extra };
}

export function validApplication(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    plan: "pack",
    planKind: "shinkin-working",
    name: "山田 太郎",
    email: "Taro@Example.com",
    lineName: "たろう",
    entityType: "individual",
    paymentMethod: "bank",
    consultation: "運転資金 500万円を相談したい",
    agree: true,
    faxNumber: "",
    ...overrides,
  };
}
