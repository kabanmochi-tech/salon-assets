import "server-only";
import { NextResponse } from "next/server";

type Bucket = { reset: number; count: number };
const buckets = globalThis as unknown as { rateBuckets?: Map<string, Bucket> };

export function allowStateChange(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return true;
  if (site == null || site === "") {
    const origin = request.headers.get("origin");
    return origin != null && origin !== "" && origin !== "null";
  }
  return false;
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded ? forwarded.split(",")[0]!.trim() : "local";
  return ip.slice(0, 80) || "local";
}

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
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
  return new NextResponse(null, {
    status: 303,
    headers: { location: path, "cache-control": "no-store" },
  });
}

export function contentTooLarge(request: Request, maxBytes: number): boolean {
  const length = request.headers.get("content-length");
  if (!length) return false;
  const size = Number(length);
  return Number.isFinite(size) && size > maxBytes;
}
