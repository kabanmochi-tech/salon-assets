import { createHash } from "node:crypto";
import { runAfterResponse } from "@/lib/background";
import { sql } from "@/lib/db";
import { appBaseUrl } from "@/lib/env";
import { onCloudflare } from "@/lib/runtime";
import { isoMsFromNow, nowIso } from "@/lib/time";

type Bucket = { reset: number; count: number };
const buckets = globalThis as unknown as { rateBuckets?: Map<string, Bucket>; rateSweepAt?: number };

function hostOf(value: string | null): string | null {
  const text = value?.split(",")[0]?.trim().toLowerCase() ?? "";
  return text === "" ? null : text;
}

/** Hosts this request may legitimately name as its own origin. */
function ownHosts(request: Request): Set<string> {
  const hosts = new Set<string>();
  const host = hostOf(request.headers.get("host"));
  if (host) hosts.add(host);
  const forwarded = hostOf(request.headers.get("x-forwarded-host"));
  if (forwarded) hosts.add(forwarded);
  try {
    hosts.add(new URL(appBaseUrl()).host.toLowerCase());
  } catch {
    // appBaseUrl always returns a valid origin
  }
  return hosts;
}

function originIsOwn(request: Request, origin: string): boolean {
  if (origin === "null") return false;
  try {
    const url = new URL(origin);
    if (url.protocol !== "https:" && url.protocol !== "http:") return false;
    return ownHosts(request).has(url.host.toLowerCase());
  } catch {
    return false;
  }
}

/**
 * CSRF check for every state-changing POST.
 * - Sec-Fetch-Site, which page scripts cannot forge, must say "same-origin".
 *   "none", "same-site" and "cross-site" are refused.
 * - Without that header (old browsers), the Origin header must be present and
 *   name this site's own host. A missing Origin is refused.
 * - When both are present they must agree.
 */
export function allowStateChange(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site")?.trim().toLowerCase() ?? "";
  const origin = request.headers.get("origin")?.trim() ?? "";
  if (site !== "") {
    if (site !== "same-origin") return false;
    return origin === "" || originIsOwn(request, origin);
  }
  return origin !== "" && originIsOwn(request, origin);
}

function validIp(value: string | null | undefined): string | null {
  const text = value?.trim() ?? "";
  if (text === "" || text.length > 45) return null;
  if (/^(?:\d{1,3}\.){3}\d{1,3}$/.test(text)) {
    return text.split(".").every((part) => Number(part) <= 255) ? text : null;
  }
  if (text.includes(":") && /^[0-9a-f:]+$/i.test(text)) return text;
  return null;
}

/**
 * Best-effort client address, used only as a rate-limit key.
 * On Cloudflare Pages the edge overwrites CF-Connecting-IP, so a client cannot
 * choose it. The leftmost X-Forwarded-For entry is whatever the client sent, so it
 * is used only as a fallback and only when it parses as an address. Because that
 * fallback can be forged, every limit keyed on this value is paired with a global
 * limit that does not depend on it (see rateLimit callers).
 */
export function clientIp(request: Request): string {
  if (onCloudflare() || process.env.RENDER === "true") {
    const edge = validIp(request.headers.get("cf-connecting-ip")) ?? validIp(request.headers.get("true-client-ip"));
    if (edge) return edge;
  }
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = validIp(forwarded.split(",")[0]);
    if (first) return first;
  }
  return "unknown";
}

/** Stable, non-reversible label for an address, for logs and audit rows. */
export function ipTag(ip: string): string {
  return createHash("sha256").update(`kabanmochi-ip:${ip}`).digest("hex").slice(0, 12);
}

function memoryLimit(key: string, limit: number, windowMs: number): boolean {
  const map = (buckets.rateBuckets ??= new Map());
  const now = Date.now();
  if (map.size > 4000) {
    for (const [name, bucket] of map) {
      if (bucket.reset < now) map.delete(name);
    }
  }
  const current = map.get(key);
  if (!current || current.reset < now) {
    map.set(key, { reset: now + windowMs, count: 1 });
    return true;
  }
  if (current.count >= limit) return false;
  current.count += 1;
  return true;
}

/**
 * Counts one hit against `key` and reports whether it is within `limit` per window.
 * Counters live in the database so that a restart does not reset them. If the
 * database cannot answer, an in-memory counter takes over rather than letting
 * the request through uncounted.
 */
export async function rateLimit(key: string, limit: number, windowMs: number): Promise<boolean> {
  const hashed = createHash("sha256").update(key).digest("hex").slice(0, 40);
  const now = nowIso();
  const reset = isoMsFromNow(windowMs);
  try {
    const rows = await sql<{ count: number | string }>(
      `insert into rate_limits (key, count, reset_at)
       values (?, 1, ?)
       on conflict (key) do update set
         count = case when rate_limits.reset_at < ? then 1 else rate_limits.count + 1 end,
         reset_at = case when rate_limits.reset_at < ? then excluded.reset_at else rate_limits.reset_at end
       returning count`,
      [hashed, reset, now, now],
    );
    if ((buckets.rateSweepAt ?? 0) < Date.now() - 60 * 60 * 1000) {
      buckets.rateSweepAt = Date.now();
      runAfterResponse("rate-limit-sweep", async () => {
        await sql("delete from rate_limits where reset_at < ?", [isoMsFromNow(-24 * 60 * 60 * 1000)]);
      });
    }
    return Number(rows[0]?.count ?? 1) <= limit;
  } catch {
    return memoryLimit(hashed, limit, windowMs);
  }
}

export function isHttps(request: Request): boolean {
  const proto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  if (proto) return proto === "https";
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return false;
  }
}

export function seeOther(path: string) {
  return new Response(null, {
    status: 303,
    headers: { location: path, "cache-control": "no-store" },
  });
}

export function json(data: unknown, status = 200, headers: Record<string, string> = {}) {
  return Response.json(data, { status, headers });
}

export function contentTooLarge(request: Request, maxBytes: number): boolean {
  const length = request.headers.get("content-length");
  if (!length) return false;
  const size = Number(length);
  return Number.isFinite(size) && size > maxBytes;
}

/** Reads a request body as text, refusing anything longer than maxBytes without buffering it all. */
export async function readBodyLimited(request: Request, maxBytes: number): Promise<string | null> {
  const reader = request.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel().catch(() => undefined);
      return null;
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(bytes);
}

export function setCookie(response: Response, name: string, value: string, options: { maxAge: number; secure: boolean }): Response {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    `Max-Age=${options.maxAge}`,
  ];
  if (options.secure) parts.push("Secure");
  const headers = new Headers(response.headers);
  headers.append("set-cookie", parts.join("; "));
  return new Response(response.body, { status: response.status, headers });
}
