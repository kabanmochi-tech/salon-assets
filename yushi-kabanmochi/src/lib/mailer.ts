import { mailConfig } from "@/lib/env";
import { formatTokyo } from "@/lib/format";
import { postWithRetry, type PostResult } from "@/lib/http-retry";
import {
  DISCLAIMER,
  LINE_ID,
  LINE_NAME,
  LINE_URL,
  PROVIDER,
  SERVICE_NAME,
  SIGNATURE,
  planById,
  planKindLabelFromConsultation,
  priceLabel,
} from "@/lib/public";

const RESEND_ENDPOINT = "https://api.resend.com/emails";

export type AutoreplyApplication = {
  id: string;
  receipt_no: string;
  plan: string;
  price_ex: number;
  price_in: number;
  applicant_name: string;
  email: string;
  consultation: string | null;
  created_at: string | Date;
};

export function autoreplySubject(row: AutoreplyApplication): string {
  return `【${SERVICE_NAME}】お申込みを受け付けました（受付番号 ${row.receipt_no}）`;
}

/** Plain-text body of the confirmation sent to the applicant. */
export function autoreplyText(row: AutoreplyApplication, statusUrl: string | null = null): string {
  const plan = planById(row.plan);
  const kind = planKindLabelFromConsultation(row.consultation) ?? "未定・相談したい";
  return [
    `${row.applicant_name} 様`,
    "",
    `${SERVICE_NAME}にお申込みいただき、ありがとうございます。${SIGNATURE}です。`,
    "下記の内容でお申込みを受け付けました。このメールは送信専用の自動返信です。",
    "",
    "■ 受付内容",
    `受付番号：${row.receipt_no}`,
    `受付日時：${formatTokyo(row.created_at)}（日本時間）`,
    `プラン：${plan?.name ?? row.plan}`,
    `料金：${priceLabel(row.price_ex, row.price_in)}`,
    `計画の種類：${kind}`,
    "",
    "■ 今後の流れ",
    "1. 内容を確認のうえ、2営業日以内にご連絡します。",
    "2. お受けできるかどうかを確認します。",
    `3. お受けできる場合、${PROVIDER}から請求書をお送りします（銀行振込・前払い）。`,
    "4. ご入金の確認後に、ひな形と記入例をお届けします。資料を作るのはお客様ご自身で、打ち合わせでの精査とブラッシュアップで伴走します。",
    ...(statusUrl
      ? ["", "■ 進み具合の確認", "いまどの段階かは、次のページでいつでもご覧いただけます。", statusUrl]
      : []),
    "",
    "■ ご質問・ご連絡",
    `公式LINE「${LINE_NAME}」へ、受付番号を添えてメッセージをお送りください。`,
    `${LINE_URL}（ID：${LINE_ID}）`,
    "2営業日を過ぎても連絡がないときも、こちらへお知らせください。",
    "",
    "マイナンバー、口座番号、身分証など、資料づくりに要らない情報は送らないでください。",
    `※${DISCLAIMER}`,
    "このメールにお心当たりがない場合は、お手数ですが破棄してください。",
    "",
    `${SERVICE_NAME}　${SIGNATURE}`,
    `提供：${PROVIDER}`,
  ].join("\n");
}

export type AutoreplyResult = PostResult & { skipped: boolean };

/**
 * Sends the confirmation through Resend. Without RESEND_API_KEY and
 * RESEND_FROM_EMAIL it does nothing and reports "skipped". Never throws.
 * The Idempotency-Key makes a retry after a lost answer safe: Resend sends once.
 */
export async function sendAutoreply(row: AutoreplyApplication, statusUrl: string | null = null): Promise<AutoreplyResult> {
  const config = mailConfig();
  if (!config) return { ok: false, skipped: true, attempts: 0, status: null, error: "mail_not_configured" };
  const body = JSON.stringify({
    from: config.from,
    to: [row.email],
    subject: autoreplySubject(row),
    text: autoreplyText(row, statusUrl),
    ...(config.replyTo ? { reply_to: config.replyTo } : {}),
  });
  const result = await postWithRetry(RESEND_ENDPOINT, () => ({
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `kabanmochi-autoreply-${row.id}`,
    },
    body,
  }));
  return { ...result, skipped: false };
}

/** Sends one plain-text email to the owner. Reports "skipped" without mail settings. Never throws. */
export async function sendOwnerMail(to: string, subject: string, text: string, idempotencyKey: string): Promise<AutoreplyResult> {
  const config = mailConfig();
  if (!config) return { ok: false, skipped: true, attempts: 0, status: null, error: "mail_not_configured" };
  const body = JSON.stringify({ from: config.from, to: [to], subject, text });
  const result = await postWithRetry(RESEND_ENDPOINT, () => ({
    headers: { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
    body,
  }));
  return { ...result, skipped: false };
}
