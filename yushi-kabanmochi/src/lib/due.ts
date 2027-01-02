import { REVIEW_TERM, isPlanId } from "@/lib/public";

const YMD = /^(\d{4})-(\d{2})-(\d{2})$/;

/** "YYYY-MM-DD" if the text is a real calendar date, else null. */
export function parseYmd(value: string): string | null {
  const match = YMD.exec(value.trim());
  if (!match) return null;
  const [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
  if (y < 2020 || y > 2100) return null;
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return null;
  return `${match[1]}-${match[2]}-${match[3]}`;
}

function toUtc(ymd: string): Date {
  const [y, m, d] = ymd.split("-").map(Number) as [number, number, number];
  return new Date(Date.UTC(y, m - 1, d));
}

function fromUtc(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function todayTokyo(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tokyo", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/**
 * Review due date: 10 days after the materials arrive for the pack, one calendar
 * month for the full set (the 31st of a month becomes the last day of the next).
 */
export function reviewDueDate(plan: string, materialsReceived: string | null): string | null {
  if (!materialsReceived || !isPlanId(plan)) return null;
  const start = parseYmd(materialsReceived);
  if (!start) return null;
  const term = REVIEW_TERM[plan];
  const date = toUtc(start);
  if (term.days) {
    date.setUTCDate(date.getUTCDate() + term.days);
    return fromUtc(date);
  }
  const day = date.getUTCDate();
  const target = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + (term.months ?? 0), 1));
  const last = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(day, last));
  return fromUtc(target);
}

/** Whole days from `today` to `due`; negative when overdue. */
export function daysUntil(due: string, today = todayTokyo()): number {
  return Math.round((toUtc(due).getTime() - toUtc(today).getTime()) / 86_400_000);
}

export function formatYmd(ymd: string): string {
  const [y, m, d] = ymd.split("-").map(Number);
  return `${y}年${m}月${d}日`;
}
