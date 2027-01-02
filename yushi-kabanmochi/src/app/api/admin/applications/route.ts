import { applicationStats, listApplications, listEvents } from "@/lib/applications";
import { json } from "@/lib/guard";
import { adminPasswordConfigured } from "@/lib/keys";
import { isAdminRequest } from "@/lib/session";
import { isAppStatus } from "@/lib/public";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const authed = await isAdminRequest(request);
  if (!authed) {
    return json({ ok: false, authed: false, configured: adminPasswordConfigured() }, 401, { "cache-control": "no-store" });
  }
  const q = (url.searchParams.get("q") ?? "").trim().slice(0, 100);
  const statusParam = url.searchParams.get("status") ?? "";
  const status = isAppStatus(statusParam) ? statusParam : "";
  const attention = url.searchParams.get("attn") === "1";
  const [rows, stats] = await Promise.all([
    listApplications({ q, status, attention, limit: 300 }),
    applicationStats(),
  ]);
  const events = await listEvents(rows.map((row) => row.id));
  return json(
    {
      ok: true,
      authed: true,
      configured: adminPasswordConfigured(),
      stats,
      rows,
      events: Object.fromEntries(events),
    },
    200,
    { "cache-control": "no-store" },
  );
}
