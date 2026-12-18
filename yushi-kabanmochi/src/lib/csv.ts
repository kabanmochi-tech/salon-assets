import "server-only";
import { formatTokyo } from "@/lib/format";
import { ENTITY_LABEL, PAYMENT_LABEL, planById, planKindLabelFromConsultation, priceLabel, statusLabel } from "@/lib/public";
import type { ApplicationRow } from "@/lib/applications";

function cell(value: string): string {
  const guarded = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  if (/[",\n\r]/.test(guarded)) return `"${guarded.replaceAll('"', '""')}"`;
  return guarded;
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
      ]
        .map((value) => cell(value))
        .join(","),
    );
  }
  return `\uFEFF${lines.join("\r\n")}\r\n`;
}
