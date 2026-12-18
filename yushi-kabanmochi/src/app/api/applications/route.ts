import { NextResponse } from "next/server";
import { createApplication } from "@/lib/applications";
import { allowStateChange, clientIp, contentTooLarge, rateLimit } from "@/lib/guard";
import { sealThanks } from "@/lib/keys";
import { notifyNewApplication } from "@/lib/notify";
import { parseApplication } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!allowStateChange(request)) {
    return NextResponse.json({ ok: false, message: "この画面から送信してください。" }, { status: 403 });
  }
  if (contentTooLarge(request, 40_000)) {
    return NextResponse.json({ ok: false, message: "入力が長すぎます。" }, { status: 413 });
  }
  if (!rateLimit(`apply:${clientIp(request)}`, 8, 10 * 60 * 1000)) {
    return NextResponse.json(
      { ok: false, message: "送信が続いています。しばらくしてから再度お試しください。" },
      { status: 429 },
    );
  }

  let raw = "";
  try {
    raw = await request.text();
  } catch {
    return NextResponse.json({ ok: false, message: "入力内容を確認してください。" }, { status: 400 });
  }
  if (raw.length > 40_000) {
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

  try {
    const saved = await createApplication(parsed.value);
    try {
      await notifyNewApplication(saved);
    } catch (error) {
      console.error("apply notify failed", error instanceof Error ? error.name : "error");
    }
    const token = await sealThanks({
      no: saved.receipt_no,
      plan: parsed.value.plan,
      pay: parsed.value.paymentMethod,
    });
    return NextResponse.json({ ok: true, redirect: `/thanks?t=${encodeURIComponent(token)}` });
  } catch (error) {
    console.error("application insert failed", error instanceof Error ? error.name : "error");
    return NextResponse.json(
      { ok: false, message: "受け付けを保存できませんでした。時間をおいて再度お試しください。" },
      { status: 500 },
    );
  }
}
