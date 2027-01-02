import { adminCookieName, adminSessionValid } from "@/lib/keys";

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

export async function isAdminRequest(request: Request): Promise<boolean> {
  return adminSessionValid(cookieFromRequest(request));
}
