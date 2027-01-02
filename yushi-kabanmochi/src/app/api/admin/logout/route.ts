import { allowStateChange, isHttps, seeOther, setCookie } from "@/lib/guard";
import { adminCookieName, endAdminSessions } from "@/lib/keys";
import { isAdminRequest } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!allowStateChange(request)) return new Response("forbidden", { status: 403 });
  // Only a signed-in admin can end the sessions; anyone else just loses their cookie.
  if (await isAdminRequest(request)) await endAdminSessions();
  return setCookie(seeOther("/admin"), adminCookieName(), "", {
    maxAge: 0,
    secure: isHttps(request),
  });
}
