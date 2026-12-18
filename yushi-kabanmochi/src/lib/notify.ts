import { createHmac } from "node:crypto";

const ADMIN_URL = "https://yushi-kabanmochi.onrender.com/admin";

export type NotifyApplication = {
  id: string;
  receipt_no: string;
  plan: string;
  price_ex: number;
  price_in: number;
  applicant_name: string;
  email: string;
  line_name: string;
  entity_type: string;
  payment_method: string;
  consultation: string | null;
  status: string;
  created_at: string | Date;
};

export function webhookSignature(secret: string, rawBody: string, t: number): string {
  return createHmac("sha256", secret).update(`${t}.${rawBody}`).digest("hex");
}

function planKind(consultation: string | null): string | null {
  if (!consultation) return null;
  const match = consultation.match(/^\[計画種別: ([^\]]+)\]/);
  return match?.[1] ?? null;
}

function createdAt(value: string | Date): string {
  return value instanceof Date ? value.toISOString() : value;
}

export async function notifyNewApplication(row: NotifyApplication): Promise<void> {
  const url = process.env.APPLY_NOTIFY_WEBHOOK_URL?.trim() ?? "";
  const secret = process.env.APPLY_NOTIFY_WEBHOOK_SECRET?.trim() ?? "";
  if (!url || !secret) {
    console.warn("apply notify webhook is not configured");
    return;
  }

  const rawBody = JSON.stringify({
    event: "application.created",
    receipt_number: row.receipt_no,
    id: row.id,
    plan: row.plan,
    plan_kind: planKind(row.consultation),
    name: row.applicant_name,
    email: row.email,
    line_name: row.line_name,
    entity_type: row.entity_type,
    consultation: row.consultation,
    created_at: createdAt(row.created_at),
    receipt_no: row.receipt_no,
    price_ex: row.price_ex,
    price_in: row.price_in,
    applicant_name: row.applicant_name,
    payment_method: row.payment_method,
    status: row.status,
    admin_url: ADMIN_URL,
  });
  const t = Math.floor(Date.now() / 1000);
  const v1 = webhookSignature(secret, rawBody, t);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Kabanmochi-Signature": `t=${t},v1=${v1}`,
      },
      body: rawBody,
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) {
      console.error("apply notify webhook failed", response.status);
    }
  } catch (error) {
    console.error("apply notify webhook error", error instanceof Error ? error.name : "error");
  }
}
