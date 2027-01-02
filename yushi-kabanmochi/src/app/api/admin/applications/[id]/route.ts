import { updateApplicationAdmin, type AdminPatch } from "@/lib/applications";
import { adminReturnPath } from "@/lib/admin-nav";
import { todayTokyo } from "@/lib/due";
import { allowStateChange, seeOther } from "@/lib/guard";
import { adminSessionValid } from "@/lib/keys";
import { cookieFromRequest } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!allowStateChange(request)) return new Response("forbidden", { status: 403 });
  const ok = await adminSessionValid(cookieFromRequest(request));
  if (!ok) return seeOther("/admin");
  const { id } = await context.params;
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return seeOther("/admin?e=status");
  }
  const text = (name: string): string | undefined => {
    const value = form.get(name);
    return typeof value === "string" ? value : undefined;
  };
  // One-tap steps: each records today's date for its step and moves the status on.
  const today = todayTokyo();
  const QUICK: Record<string, AdminPatch> = {
    invoice: { status: "awaiting_payment", invoiceSentAt: today },
    paid: { status: "paid", paidAt: today },
    materials: { status: "in_progress", materialsReceivedAt: today },
    done: { status: "done" },
  };
  const quick = text("quick");
  if (quick !== undefined && !QUICK[quick]) return seeOther(adminReturnPath(text("back"), { e: "status" }, id));
  const patch: AdminPatch = quick
    ? QUICK[quick]!
    : {
        status: text("status"),
        adminNote: text("adminNote"),
        invoiceSentAt: text("invoiceSentAt"),
        paidAt: text("paidAt"),
        materialsReceivedAt: text("materialsReceivedAt"),
      };
  const back = text("back");
  try {
    const updated = await updateApplicationAdmin(id, patch);
    return seeOther(adminReturnPath(back, updated ? { m: quick ? "step" : "saved" } : { e: "status" }, id));
  } catch (error) {
    console.error(JSON.stringify({ evt: "admin_update_failed", name: error instanceof Error ? error.name : "error" }));
    return seeOther(adminReturnPath(back, { e: "status" }, id));
  }
}
