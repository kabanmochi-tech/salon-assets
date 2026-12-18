import { NextResponse } from "next/server";
import { allowStateChange, isHttps, seeOther } from "@/lib/guard";
import { adminCookieName } from "@/lib/keys";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!allowStateChange(request)) return new NextResponse("forbidden", { status: 403 });
  const response = seeOther("/admin");
  response.cookies.set(adminCookieName(), "", {
    httpOnly: true,
    sameSite: "strict",
    secure: isHttps(request),
    path: "/",
    maxAge: 0,
  });
  return response;
}
