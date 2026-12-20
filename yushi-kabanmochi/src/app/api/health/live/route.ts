import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Liveness only: answers as soon as the server is up, without touching the database.
// Use this path for the host's health check, so a database outage does not also
// take the static pages offline. /api/health is the full check.
export function GET() {
  return NextResponse.json({ ok: true }, { headers: { "cache-control": "no-store" } });
}
