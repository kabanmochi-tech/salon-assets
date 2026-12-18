import { NextResponse } from "next/server";
import { allowStateChange, clientIp, isHttps, rateLimit, seeOther } from "@/lib/guard";
import { adminCookieName, adminPasswordConfigured, adminPasswordMatches, sealAdminSession, sessionMaxAgeSec } from "@/lib/keys";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!allowStateChange(request)) return new NextResponse("forbidden", { status: 403 });
  let password = "";
  try {
    const form = await request.formData();
    password = String(form.get("password") ?? "");
  } catch {
    return seeOther("/admin?e=bad");
  }
  if (password.length > 200) return seeOther("/admin?e=bad");
  if (!adminPasswordConfigured()) return seeOther("/admin?e=unset");
  if (!rateLimit(`admin-login:${clientIp(request)}`, 8, 15 * 60 * 1000)) {
    return seeOther("/admin?e=rate");
  }
  if (!adminPasswordMatches(password)) return seeOther("/admin?e=bad");

  const token = await sealAdminSession();
  const response = seeOther("/admin");
  response.cookies.set(adminCookieName(), token, {
    httpOnly: true,
    sameSite: "strict",
    secure: isHttps(request),
    path: "/",
    maxAge: sessionMaxAgeSec(),
  });
  return response;
}
