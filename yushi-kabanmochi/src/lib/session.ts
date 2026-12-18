import "server-only";
import { cookies } from "next/headers";
import { adminCookieName, adminSessionValid } from "@/lib/keys";

export async function isAdmin(): Promise<boolean> {
  const jar = await cookies();
  return adminSessionValid(jar.get(adminCookieName())?.value);
}

export function cookieFromRequest(request: Request): string | null {
  const header = request.headers.get("cookie");
  if (!header) return null;
  const name = adminCookieName();
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return null;
}
