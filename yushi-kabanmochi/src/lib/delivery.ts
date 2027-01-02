import {
  claimUndelivered,
  recordEvent,
  saveAutoreplyResult,
  saveWebhookResult,
  WEBHOOK_AUTO_ATTEMPTS,
  AUTOREPLY_AUTO_ATTEMPTS,
  type ApplicationRow,
} from "@/lib/applications";
import { appBaseUrl, mailConfig } from "@/lib/env";
import { sealThanks, STATUS_LINK_DAYS } from "@/lib/keys";
import { sendAutoreply } from "@/lib/mailer";
import { notifyOwner } from "@/lib/owner-notify";

function log(evt: string, row: ApplicationRow, extra: Record<string, unknown>) {
  // Receipt number only: no name, email or other personal data in logs.
  console.log(JSON.stringify({ evt, receipt: row.receipt_no, ...extra }));
}

/**
 * Notifies the owner, by mail or else by webhook, and stores the outcome in the
 * webhook_* columns, which hold the owner notification whichever way it went.
 * Returns whether it was accepted. `manual` is the button on the admin screen.
 */
export async function deliverWebhook(row: ApplicationRow, redelivery: boolean, manual = false): Promise<boolean> {
  const result = await notifyOwner(row, { redelivery, manual });
  await saveWebhookResult(row.id, result);
  log(result.ok ? "webhook_sent" : "webhook_failed", row, { channel: result.channel, attempts: result.attempts, status: result.status, error: result.error });
  const via = result.channel === "mail" ? "メール" : "Webhook";
  await recordEvent(
    row.id,
    result.ok ? "webhook_sent" : "webhook_failed",
    result.ok ? `オーナー通知を送信（${via}・${result.attempts}回目で成功）` : `オーナー通知に失敗（${via}：${result.error ?? "unknown"}）`,
  );
  return result.ok;
}

/** Sends the confirmation email to the applicant and stores the outcome. */
export async function deliverAutoreply(row: ApplicationRow): Promise<"sent" | "failed" | "skipped"> {
  // The email carries a long-lived link to the applicant's own progress page.
  let statusUrl: string | null = null;
  if (mailConfig()) {
    try {
      const token = await sealThanks({ no: row.receipt_no, plan: row.plan, pay: row.payment_method }, STATUS_LINK_DAYS);
      statusUrl = `${appBaseUrl()}/thanks?t=${encodeURIComponent(token)}`;
    } catch {
      statusUrl = null;
    }
  }
  const result = await sendAutoreply(row, statusUrl);
  await saveAutoreplyResult(row.id, result);
  const outcome = result.ok ? "sent" : result.skipped ? "skipped" : "failed";
  log(`autoreply_${outcome}`, row, { attempts: result.attempts, status: result.status, error: result.error });
  await recordEvent(
    row.id,
    `autoreply_${outcome}`,
    outcome === "sent"
      ? "受付確認メールを送信"
      : outcome === "skipped"
        ? "受付確認メールは未設定のため送信なし"
        : `受付確認メールに失敗（${result.error ?? "unknown"}）`,
  );
  return outcome;
}

/** Both deliveries for a new application. One failing never stops the other. */
export async function deliverNewApplication(row: ApplicationRow): Promise<void> {
  await Promise.allSettled([deliverWebhook(row, false), deliverAutoreply(row)]);
}

const sweeping = globalThis as unknown as { deliverySweep?: Promise<number> };

/**
 * Re-sends what is still outstanding: applications whose first delivery failed, or
 * whose server stopped before it finished. Called from the health check, which the
 * keep-alive workflow hits every few minutes, so recovery needs no one to notice.
 */
export function sweepUndelivered(): Promise<number> {
  sweeping.deliverySweep ??= (async () => {
    try {
      const rows = await claimUndelivered();
      for (const row of rows) {
        const webhookDue =
          (row.webhook_status === "pending" || row.webhook_status === "failed") && row.webhook_attempts < WEBHOOK_AUTO_ATTEMPTS;
        const mailDue =
          (row.autoreply_status === "pending" || row.autoreply_status === "failed") &&
          row.autoreply_attempts < AUTOREPLY_AUTO_ATTEMPTS;
        if (webhookDue) await deliverWebhook(row, row.webhook_attempts > 0);
        if (mailDue) await deliverAutoreply(row);
      }
      return rows.length;
    } finally {
      sweeping.deliverySweep = undefined;
    }
  })();
  return sweeping.deliverySweep;
}
