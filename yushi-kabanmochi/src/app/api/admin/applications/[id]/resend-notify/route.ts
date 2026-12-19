import { NextResponse } from "next/server";
import { getApplication, recordEvent } from "@/lib/applications";
import { adminReturnPath } from "@/lib/admin-nav";
import { deliverAutoreply, deliverWebhook } from "@/lib/delivery";
import { allowStateChange, rateLimit, seeOther } from "@/lib/guard";
import { adminSessionValid } from "@/lib/keys";
import { cookieFromRequest } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Manual re-send from the admin screen. target=webhook (default) re-sends the owner
// notification; target=autoreply re-sends the applicant's confirmation email.
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!allowStateChange(request)) return new NextResponse("forbidden", { status: 403 });
  if (!(await adminSessionValid(cookieFromRequest(request)))) return seeOther("/admin");
  const { id } = await context.params;
  let target = "webhook";
  let back: string | undefined;
  try {
    const form = await request.formData();
    const value = form.get("target");
    if (value === "autoreply") target = "autoreply";
    const backValue = form.get("back");
    if (typeof backValue === "string") back = backValue;
  } catch {
    return seeOther("/admin?e=resend");
  }
  if (!(await rateLimit("admin-resend", 30, 10 * 60 * 1000))) {
    return seeOther(adminReturnPath(back, { e: "rate" }, id));
  }
  try {
    const row = await getApplication(id);
    if (!row) return seeOther(adminReturnPath(back, { e: "resend" }, id));
    await recordEvent(id, "manual_resend", target === "autoreply" ? "受付確認メールを手動で再送" : "オーナー通知を手動で再送");
    if (target === "autoreply") {
      const outcome = await deliverAutoreply(row);
      return seeOther(adminReturnPath(back, outcome === "sent" ? { m: "mail" } : { e: outcome === "skipped" ? "mailunset" : "resend" }, id));
    }
    const sent = await deliverWebhook(row, true);
    return seeOther(adminReturnPath(back, sent ? { m: "resent" } : { e: "resend" }, id));
  } catch (error) {
    console.error(JSON.stringify({ evt: "admin_resend_failed", name: error instanceof Error ? error.name : "error" }));
    return seeOther(adminReturnPath(back, { e: "resend" }, id));
  }
}
