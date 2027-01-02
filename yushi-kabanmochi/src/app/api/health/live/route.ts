import { json } from "@/lib/guard";

export const dynamic = "force-dynamic";

// Liveness only: answers as soon as the Function is up, without touching the database.
export function GET() {
  return json({ ok: true }, 200, { "cache-control": "no-store" });
}
