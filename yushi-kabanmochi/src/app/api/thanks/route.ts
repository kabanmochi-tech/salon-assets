import { progressFor } from "@/lib/applications";
import { json } from "@/lib/guard";
import { openThanks } from "@/lib/keys";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("t") ?? "";
  if (token === "" || token.length >= 2000) return json({ ok: false }, 200, { "cache-control": "no-store" });
  try {
    const payload = await openThanks(token);
    if (!payload) return json({ ok: false }, 200, { "cache-control": "no-store" });
    // Progress is extra: if it cannot be read, the receipt number is still shown.
    const progress = await progressFor(payload.no).catch(() => null);
    return json({ ok: true, no: payload.no, plan: payload.plan, pay: payload.pay, progress }, 200, { "cache-control": "no-store" });
  } catch (error) {
    console.error(JSON.stringify({ evt: "thanks_open_failed", name: error instanceof Error ? error.name : "error" }));
    return json({ ok: false }, 503, { "cache-control": "no-store" });
  }
}
