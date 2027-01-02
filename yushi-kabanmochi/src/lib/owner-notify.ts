// Tells the owner about one new application. The site mails the owner itself, so the
// notice does not depend on any outside service reading a webhook. The webhook stays
// as the fallback: it is used when the mail settings are missing or the mail fails.
import { appBaseUrl, mailConfig, ownerEmail } from "@/lib/env";
import { formatTokyo } from "@/lib/format";
import type { PostResult } from "@/lib/http-retry";
import { sendOwnerMail } from "@/lib/mailer";
import { sendApplicationWebhook, type NotifyApplication } from "@/lib/notify";
import {
  ENTITY_LABEL,
  isEntityType,
  isPaymentMethod,
  isPlanId,
  PAYMENT_LABEL,
  planDisplayName,
  planKindLabelFromConsultation,
  priceLabel,
  SERVICE_NAME,
} from "@/lib/public";

export type OwnerNotifyResult = PostResult & { channel: "mail" | "webhook" };

/** Same wording as the notices sent so far, so existing searches and filters keep working. */
export function ownerNoticeSubject(row: NotifyApplication): string {
  return `【新規申込】${SERVICE_NAME} ${row.receipt_no} ${row.applicant_name}様`.replace(/\s+/g, " ");
}

/**
 * Plain-text notice. It holds only what never changes after the application arrives:
 * an automatic retry must carry the same text, or the mail API refuses the repeated key.
 */
export function ownerNoticeText(row: NotifyApplication): string {
  const kind = planKindLabelFromConsultation(row.consultation);
  const consultation = (row.consultation ?? "").replace(/^\[計画種別: [^\]]+\]\n?/, "").trim();
  return [
    `${SERVICE_NAME}に新規申込が届きました。`,
    "",
    `受付番号：${row.receipt_no}`,
    `受付日時：${formatTokyo(row.created_at)}（日本時間）`,
    `プラン：${isPlanId(row.plan) ? planDisplayName(row.plan) : row.plan}`,
    `計画の種類：${kind ?? "記入なし"}`,
    `金額：${priceLabel(row.price_ex, row.price_in)}`,
    `氏名：${row.applicant_name}`,
    `メールアドレス：${row.email}`,
    `LINE表示名：${row.line_name}`,
    `区分：${isEntityType(row.entity_type) ? ENTITY_LABEL[row.entity_type] : row.entity_type}`,
    `支払方法：${isPaymentMethod(row.payment_method) ? PAYMENT_LABEL[row.payment_method] : row.payment_method}`,
    "",
    "相談内容：",
    consultation || "記入なし",
    "",
    `管理画面：${appBaseUrl()}/admin`,
  ].join("\n");
}

/**
 * Mail first, webhook only if the mail did not go out. Never throws.
 * Automatic retries repeat one Idempotency-Key, so a retry after a lost answer does
 * not arrive twice. A manual re-send gets a key of its own, so it really is sent again.
 */
export async function notifyOwner(
  row: NotifyApplication,
  meta: { redelivery: boolean; manual?: boolean } = { redelivery: false },
): Promise<OwnerNotifyResult> {
  const to = ownerEmail();
  if (!to || !mailConfig()) return { ...(await sendApplicationWebhook(row, { redelivery: meta.redelivery })), channel: "webhook" };

  const key = `kabanmochi-owner-${row.id}${meta.manual ? `-${Date.now()}` : ""}`;
  const mail = await sendOwnerMail(to, ownerNoticeSubject(row), ownerNoticeText(row), key);
  const mailResult: OwnerNotifyResult = { ok: mail.ok, attempts: mail.attempts, status: mail.status, error: mail.error, channel: "mail" };
  if (mail.ok) return mailResult;

  const hook = await sendApplicationWebhook(row, { redelivery: meta.redelivery });
  if (hook.ok) return { ...hook, channel: "webhook" };
  // Both failed: the mail error is the one to fix.
  return mailResult;
}
