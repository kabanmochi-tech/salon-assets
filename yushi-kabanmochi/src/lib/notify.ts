import { createHmac } from "node:crypto";
import { appBaseUrl, webhookConfig } from "@/lib/env";
import { postWithRetry, type PostResult } from "@/lib/http-retry";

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

export function webhookBody(row: NotifyApplication, meta: { redelivery: boolean }): string {
  return JSON.stringify({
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
    admin_url: `${appBaseUrl()}/admin`,
    // True for an automatic or manual re-send: the receiver may already have this application.
    redelivery: meta.redelivery,
  });
}

/**
 * Sends the "application.created" webhook, retrying transient failures.
 * Resolves with the outcome and never throws; the caller stores it.
 * Each attempt is signed afresh so the timestamp stays within the receiver's tolerance.
 */
export async function sendApplicationWebhook(
  row: NotifyApplication,
  meta: { redelivery: boolean } = { redelivery: false },
): Promise<PostResult> {
  const config = webhookConfig();
  if (!config) return { ok: false, attempts: 0, status: null, error: "webhook_not_configured" };
  const rawBody = webhookBody(row, meta);
  return postWithRetry(config.url, () => {
    const t = Math.floor(Date.now() / 1000);
    return {
      headers: {
        "Content-Type": "application/json",
        "X-Kabanmochi-Signature": `t=${t},v1=${webhookSignature(config.secret, rawBody, t)}`,
        "X-Kabanmochi-Delivery": row.id,
      },
      body: rawBody,
    };
  });
}
