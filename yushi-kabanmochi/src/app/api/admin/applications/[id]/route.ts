import { NextResponse } from "next/server";
import { updateApplicationAdmin, type AdminPatch } from "@/lib/applications";
import { adminReturnPath } from "@/lib/admin-nav";
import { allowStateChange, seeOther } from "@/lib/guard";
import { adminSessionValid } from "@/lib/keys";
import { cookieFromRequest } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!allowStateChange(request)) return new NextResponse("forbidden", { status: 403 });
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
  const patch: AdminPatch = {
    status: text("status"),
    adminNote: text("adminNote"),
    invoiceSentAt: text("invoiceSentAt"),
    paidAt: text("paidAt"),
    materialsReceivedAt: text("materialsReceivedAt"),
  };
  const back = text("back");
  try {
    const updated = await updateApplicationAdmin(id, patch);
    return seeOther(adminReturnPath(back, updated ? { m: "saved" } : { e: "status" }, id));
  } catch (error) {
    console.error(JSON.stringify({ evt: "admin_update_failed", name: error instanceof Error ? error.name : "error" }));
    return seeOther(adminReturnPath(back, { e: "status" }, id));
  }
}
