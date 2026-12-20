import { allowStateChange, isHttps, seeOther, setCookie } from "@/lib/guard";
import { adminCookieName } from "@/lib/keys";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!allowStateChange(request)) return new Response("forbidden", { status: 403 });
  return setCookie(seeOther("/admin"), adminCookieName(), "", {
    maxAge: 0,
    secure: isHttps(request),
  });
}
