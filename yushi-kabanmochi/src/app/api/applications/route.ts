import { NextResponse } from "next/server";
import { cleanIdempotencyKey, createApplication } from "@/lib/applications";
import { runAfterResponse } from "@/lib/background";
import { deliverNewApplication } from "@/lib/delivery";
import { allowStateChange, clientIp, contentTooLarge, rateLimit, readBodyLimited } from "@/lib/guard";
import { sealThanks } from "@/lib/keys";
import { parseApplication } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 40_000;

export async function POST(request: Request) {
  if (!allowStateChange(request)) {
    return NextResponse.json({ ok: false, message: "この画面から送信してください。" }, { status: 403 });
  }
  if (contentTooLarge(request, MAX_BYTES)) {
    return NextResponse.json({ ok: false, message: "入力が長すぎます。" }, { status: 413 });
  }

  let raw: string | null = "";
  try {
    raw = await readBodyLimited(request, MAX_BYTES);
  } catch {
    return NextResponse.json({ ok: false, message: "入力内容を確認してください。" }, { status: 400 });
  }
  if (raw === null) {
    return NextResponse.json({ ok: false, message: "入力が長すぎます。" }, { status: 413 });
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false, message: "入力内容を確認してください。" }, { status: 400 });
  }

  const parsed = parseApplication(body);
  if (!parsed.ok) {
    if (parsed.honeypot) return NextResponse.json({ ok: true, redirect: "/thanks" });
    return NextResponse.json(
      { ok: false, message: "入力内容を確認してください。", errors: parsed.errors },
      { status: 400 },
    );
  }

  // Counted only for well-formed applications, so a typo does not use up the allowance.
  // The per-address limit can be dodged by forging headers; the site-wide one cannot.
  const perClient = await rateLimit(`apply:${clientIp(request)}`, 8, 10 * 60 * 1000);
  const siteWide = await rateLimit("apply:all", 120, 10 * 60 * 1000);
  if (!perClient || !siteWide) {
    return NextResponse.json(
      { ok: false, message: "送信が続いています。しばらくしてから再度お試しください。" },
      { status: 429 },
    );
  }

  try {
    const key = cleanIdempotencyKey((body as Record<string, unknown>).idempotencyKey);
    const { row, duplicate } = await createApplication(parsed.value, key);
    // Saved. From here nothing may turn this into an error for the applicant:
    // the owner notification and the confirmation email run after the response
    // and record their own outcome.
    if (!duplicate) runAfterResponse("deliver-new-application", () => deliverNewApplication(row));
    const token = await sealThanks({ no: row.receipt_no, plan: row.plan, pay: row.payment_method });
    const suffix = duplicate === "recent" ? "&dup=1" : "";
    return NextResponse.json({ ok: true, redirect: `/thanks?t=${encodeURIComponent(token)}${suffix}` });
  } catch (error) {
    console.error(JSON.stringify({ evt: "application_save_failed", name: error instanceof Error ? error.name : "error" }));
    return NextResponse.json(
      { ok: false, message: "受け付けを保存できませんでした。時間をおいて再度お試しください。" },
      { status: 500 },
    );
  }
}
