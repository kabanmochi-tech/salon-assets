import { exportAll } from "@/lib/applications";
import { tokyoStamp } from "@/lib/format";
import { seeOther } from "@/lib/guard";
import { adminSessionValid } from "@/lib/keys";
import { cookieFromRequest } from "@/lib/session";
import { nowIso } from "@/lib/time";

export const dynamic = "force-dynamic";

// Full copy of the application data as one JSON file, for the signed-in admin.
// It holds personal data: keep it off Git and off shared folders.
export async function GET(request: Request) {
  if (!(await adminSessionValid(cookieFromRequest(request)))) return seeOther("/admin");
  const data = await exportAll();
  const body = JSON.stringify({ format: "kabanmochi-backup-v1", exported_at: nowIso(), counts: { applications: data.applications.length, events: data.events.length }, ...data });
  return new Response(body, {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": `attachment; filename="kabanmochi-backup-${tokyoStamp()}.json"`,
      "cache-control": "no-store",
    },
  });
}
