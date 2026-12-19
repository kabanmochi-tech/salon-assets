import { NextResponse } from "next/server";
import { recordEvent } from "@/lib/applications";
import { allowStateChange, clientIp, ipTag, isHttps, rateLimit, seeOther } from "@/lib/guard";
import { adminCookieName, adminPasswordConfigured, adminPasswordMatches, sealAdminSession, sessionMaxAgeSec } from "@/lib/keys";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Structured, one line, no password and no raw address: safe to keep in host logs.
function audit(evt: string, ip: string, request: Request) {
  console.warn(
    JSON.stringify({
      evt,
      at: new Date().toISOString(),
      client: ipTag(ip),
      ua: (request.headers.get("user-agent") ?? "").slice(0, 120),
    }),
  );
}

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
  // Per address, plus a site-wide cap that forged address headers cannot get around.
  const ip = clientIp(request);
  const perClient = await rateLimit(`admin-login:${ip}`, 8, 15 * 60 * 1000);
  const siteWide = await rateLimit("admin-login:all", 40, 15 * 60 * 1000);
  if (!perClient || !siteWide) {
    audit("admin_login_rate_limited", ip, request);
    return seeOther("/admin?e=rate");
  }
  if (!adminPasswordMatches(password)) {
    audit("admin_login_failed", ip, request);
    await recordEvent(null, "admin_login_failed", `client ${ipTag(ip)}`);
    return seeOther("/admin?e=bad");
  }
  await recordEvent(null, "admin_login", `client ${ipTag(ip)}`);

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
