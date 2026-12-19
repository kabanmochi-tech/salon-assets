import { NextResponse } from "next/server";
import { listApplications } from "@/lib/applications";
import { applicationsToCsv } from "@/lib/csv";
import { tokyoStamp } from "@/lib/format";
import { seeOther } from "@/lib/guard";
import { adminSessionValid } from "@/lib/keys";
import { cookieFromRequest } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const ok = await adminSessionValid(cookieFromRequest(request));
  if (!ok) return seeOther("/admin");
  const rows = await listApplications({ limit: 20000 });
  const csv = applicationsToCsv(rows);
  return new NextResponse(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="kabanmochi-applications-${tokyoStamp()}.csv"`,
      "cache-control": "no-store",
    },
  });
}
