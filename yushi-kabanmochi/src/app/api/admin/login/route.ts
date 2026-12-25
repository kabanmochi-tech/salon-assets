import { recordEvent } from "@/lib/applications";
import { allowStateChange, clientIp, ipTag, isHttps, rateLimit, seeOther, setCookie } from "@/lib/guard";
import { adminCookieName, adminPasswordConfigured, adminPasswordMatches, sealAdminSession, sessionMaxAgeSec } from "@/lib/keys";

export const dynamic = "force-dynamic";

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
  if (!allowStateChange(request)) return new Response("forbidden", { status: 403 });
  let password = "";
  try {
    const form = await request.formData();
    password = String(form.get("password") ?? "");
  } catch {
    return seeOther("/admin?e=bad");
  }
  if (password.length > 200) return seeOther("/admin?e=bad");
  if (!adminPasswordConfigured()) return seeOther("/admin?e=unset");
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
  return setCookie(seeOther("/admin"), adminCookieName(), token, {
    maxAge: sessionMaxAgeSec(),
    secure: isHttps(request),
  });
}
