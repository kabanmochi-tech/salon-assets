import { NextResponse } from "next/server";
import { updateApplicationStatus } from "@/lib/applications";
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
  let status = "";
  try {
    const form = await request.formData();
    status = String(form.get("status") ?? "");
  } catch {
    return seeOther("/admin?e=status");
  }
  const updated = await updateApplicationStatus(id, status);
  return seeOther(updated ? "/admin" : "/admin?e=status");
}
