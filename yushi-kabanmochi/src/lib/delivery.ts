import "server-only";
import {
  claimUndelivered,
  recordEvent,
  saveAutoreplyResult,
  saveWebhookResult,
  WEBHOOK_AUTO_ATTEMPTS,
  AUTOREPLY_AUTO_ATTEMPTS,
  type ApplicationRow,
} from "@/lib/applications";
import { sendAutoreply } from "@/lib/mailer";
import { sendApplicationWebhook } from "@/lib/notify";

function log(evt: string, row: ApplicationRow, extra: Record<string, unknown>) {
  // Receipt number only: no name, email or other personal data in logs.
  console.log(JSON.stringify({ evt, receipt: row.receipt_no, ...extra }));
}

/** Notifies the owner and stores the outcome. Returns whether the webhook was accepted. */
export async function deliverWebhook(row: ApplicationRow, redelivery: boolean): Promise<boolean> {
  const result = await sendApplicationWebhook(row, { redelivery });
  await saveWebhookResult(row.id, result);
  log(result.ok ? "webhook_sent" : "webhook_failed", row, { attempts: result.attempts, status: result.status, error: result.error });
  await recordEvent(
    row.id,
    result.ok ? "webhook_sent" : "webhook_failed",
    result.ok ? `オーナー通知を送信（${result.attempts}回目で成功）` : `オーナー通知に失敗（${result.error ?? "unknown"}）`,
  );
  return result.ok;
}

/** Sends the confirmation email to the applicant and stores the outcome. */
export async function deliverAutoreply(row: ApplicationRow): Promise<"sent" | "failed" | "skipped"> {
  const result = await sendAutoreply(row);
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
