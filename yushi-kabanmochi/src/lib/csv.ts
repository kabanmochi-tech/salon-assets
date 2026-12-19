import "server-only";
import { reviewDueDate } from "@/lib/due";
import { formatTokyo } from "@/lib/format";
import {
  DELIVERY_LABEL,
  ENTITY_LABEL,
  PAYMENT_LABEL,
  planById,
  planKindLabelFromConsultation,
  priceLabel,
  statusLabel,
} from "@/lib/public";
import type { ApplicationRow } from "@/lib/applications";

// A cell that a spreadsheet would run as a formula is stored as text instead.
function cell(value: string): string {
  const guarded = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  if (/[",\n\r]/.test(guarded)) return `"${guarded.replaceAll('"', '""')}"`;
  return guarded;
}

function delivery(status: ApplicationRow["webhook_status"]): string {
  return status ? DELIVERY_LABEL[status] : "記録なし";
}

function stamp(value: string | Date | null): string {
  return value ? formatTokyo(value) : "";
}

export function applicationsToCsv(rows: ApplicationRow[]): string {
  const header = [
    "受付番号",
    "受付日時",
    "プラン",
    "計画種別",
    "料金",
    "お名前",
    "メールアドレス",
    "LINE表示名",
    "区分",
    "希望支払方法",
    "相談内容",
    "ステータス",
    "請求書送付日",
    "入金確認日",
    "資料受領日",
    "レビュー納期目安",
    "内部メモ",
    "オーナー通知",
    "オーナー通知の試行回数",
    "オーナー通知の最終エラー",
    "オーナー通知の到達日時",
    "受付確認メール",
    "受付確認メールの最終エラー",
    "受付確認メールの送信日時",
  ];
  const lines = [header.join(",")];
  for (const row of rows) {
    const plan = planById(row.plan);
    lines.push(
      [
        row.receipt_no,
        formatTokyo(row.created_at),
        plan?.name ?? row.plan,
        planKindLabelFromConsultation(row.consultation) ?? "",
        priceLabel(row.price_ex, row.price_in),
        row.applicant_name,
        row.email,
        row.line_name,
        ENTITY_LABEL[row.entity_type],
        PAYMENT_LABEL[row.payment_method],
        row.consultation ?? "",
        statusLabel(row.status),
        row.invoice_sent_at ?? "",
        row.paid_at ?? "",
        row.materials_received_at ?? "",
        reviewDueDate(row.plan, row.materials_received_at) ?? "",
        row.admin_note ?? "",
        delivery(row.webhook_status),
        String(row.webhook_attempts ?? 0),
        row.webhook_last_error ?? "",
        stamp(row.webhook_notified_at),
        delivery(row.autoreply_status),
        row.autoreply_last_error ?? "",
        stamp(row.autoreply_sent_at),
      ]
        .map((value) => cell(value))
        .join(","),
    );
  }
  return `\uFEFF${lines.join("\r\n")}\r\n`;
}
