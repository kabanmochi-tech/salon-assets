// What the owner should do next for one application, worked out from the dates
// already recorded. Pure: the admin screen, the daily summary and the applicant's
// progress view all read the same answer.
import { daysUntil, formatYmd, parseYmd, reviewDueDate, todayTokyo } from "@/lib/due";

export type Stage = "new" | "invoiced" | "paid" | "working" | "done";
export type QuickAction = "invoice" | "paid" | "materials" | "done";
export type Urgency = "now" | "soon" | "wait" | "done";

export type NextAction = {
  stage: Stage;
  urgency: Urgency;
  /** Short instruction, e.g. "請求書を送る". */
  label: string;
  /** Why, and by when. */
  detail: string;
  /** The one-tap action that records this step as finished. */
  quick: QuickAction | null;
  quickLabel: string | null;
};

type Row = {
  plan: string;
  status: string;
  created_at: string | Date;
  invoice_sent_at: string | null;
  paid_at: string | null;
  materials_received_at: string | null;
};

/** First contact is promised within this many business days of the application. */
export const FIRST_CONTACT_BUSINESS_DAYS = 2;
/** Days after the invoice before a payment reminder is suggested. */
export const PAYMENT_REMINDER_DAYS = 7;
/** Days after payment before asking again for the materials. */
export const MATERIALS_REMINDER_DAYS = 5;
/** A due date this close counts as "soon". */
export const DUE_SOON_DAYS = 3;

function ymdTokyo(value: string | Date): string {
  return todayTokyo(value instanceof Date ? value : new Date(value));
}

function addDays(ymd: string, days: number): string {
  const [y, m, d] = ymd.split("-").map(Number) as [number, number, number];
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

function weekday(ymd: string): number {
  const [y, m, d] = ymd.split("-").map(Number) as [number, number, number];
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/** The date `count` business days (Monday to Friday) after `start`. Public holidays are not counted out. */
export function addBusinessDays(start: string, count: number): string {
  let date = start;
  let left = count;
  while (left > 0) {
    date = addDays(date, 1);
    const day = weekday(date);
    if (day !== 0 && day !== 6) left -= 1;
  }
  return date;
}

export function stageOf(row: Row): Stage {
  if (row.status === "done") return "done";
  if (parseYmd(row.materials_received_at ?? "") || row.status === "in_progress") return "working";
  if (parseYmd(row.paid_at ?? "") || row.status === "paid") return "paid";
  if (parseYmd(row.invoice_sent_at ?? "") || row.status === "awaiting_payment") return "invoiced";
  return "new";
}

export function nextAction(row: Row, today = todayTokyo()): NextAction {
  const stage = stageOf(row);
  if (stage === "done") {
    return { stage, urgency: "done", label: "完了", detail: "対応は済んでいます。", quick: null, quickLabel: null };
  }
  if (stage === "new") {
    const deadline = addBusinessDays(ymdTokyo(row.created_at), FIRST_CONTACT_BUSINESS_DAYS);
    const left = daysUntil(deadline, today);
    return {
      stage,
      urgency: left <= 0 ? "now" : "soon",
      label: "お受けできるか連絡し、請求書を送る",
      detail:
        left < 0
          ? `お約束の2営業日（${formatYmd(deadline)}）を${-left}日過ぎています。`
          : left === 0
            ? "お約束の2営業日は本日までです。"
            : `お約束の期限は${formatYmd(deadline)}（あと${left}日）です。`,
      quick: "invoice",
      quickLabel: "請求書を送った",
    };
  }
  if (stage === "invoiced") {
    const sent = parseYmd(row.invoice_sent_at ?? "");
    const waited = sent ? -daysUntil(sent, today) : 0;
    const late = waited >= PAYMENT_REMINDER_DAYS;
    return {
      stage,
      urgency: late ? "now" : "wait",
      label: late ? "入金を確認し、まだならお知らせする" : "入金を待つ",
      detail: sent ? `請求書の送付から${waited}日です。` : "請求書送付日が未入力です。",
      quick: "paid",
      quickLabel: "入金を確認した",
    };
  }
  if (stage === "paid") {
    const paid = parseYmd(row.paid_at ?? "");
    const waited = paid ? -daysUntil(paid, today) : 0;
    const late = waited >= MATERIALS_REMINDER_DAYS;
    return {
      stage,
      urgency: late ? "soon" : "wait",
      label: late ? "必要資料をもう一度お願いする" : "必要資料の到着を待つ",
      detail: paid ? `入金の確認から${waited}日です。` : "入金確認日が未入力です。",
      quick: "materials",
      quickLabel: "必要資料を受け取った",
    };
  }
  const due = reviewDueDate(row.plan, row.materials_received_at);
  if (!due) {
    return {
      stage,
      urgency: "soon",
      label: "資料受領日を入力する",
      detail: "入力すると打ち合わせの目安を自動で計算します。",
      quick: "materials",
      quickLabel: "必要資料を受け取った（本日）",
    };
  }
  const left = daysUntil(due, today);
  return {
    stage,
    urgency: left < 0 ? "now" : left <= DUE_SOON_DAYS ? "soon" : "wait",
    label: left < 0 ? "打ち合わせをして一緒に磨く（目安超過）" : "打ち合わせをして一緒に磨く",
    detail:
      left < 0
        ? `打ち合わせの目安（${formatYmd(due)}）を${-left}日過ぎています。`
        : left === 0
          ? "打ち合わせの目安は本日です。"
          : `打ち合わせの目安は${formatYmd(due)}（あと${left}日）です。`,
    quick: "done",
    quickLabel: "打ち合わせとブラッシュアップが済んだ（完了）",
  };
}

export const URGENCY_LABEL: Record<Urgency, string> = {
  now: "今すぐ",
  soon: "近日中",
  wait: "相手待ち",
  done: "完了",
};

const ORDER: Record<Urgency, number> = { now: 0, soon: 1, wait: 2, done: 3 };

/** Most urgent first; within the same urgency, oldest application first. */
export function byUrgency<T extends Row>(rows: T[], today = todayTokyo()): T[] {
  return [...rows].sort((a, b) => {
    const diff = ORDER[nextAction(a, today).urgency] - ORDER[nextAction(b, today).urgency];
    if (diff !== 0) return diff;
    return String(a.created_at).localeCompare(String(b.created_at));
  });
}

/** Steps shown to the applicant. `current` is the index of the step now in progress. */
export const PROGRESS_STEPS = ["お申込みの受付", "請求書のお届け", "ご入金の確認", "ご記入済み資料の受領・精査", "打ち合わせとブラッシュアップ"] as const;

export function progressIndex(row: Row): number {
  const stage = stageOf(row);
  return stage === "new" ? 1 : stage === "invoiced" ? 2 : stage === "paid" ? 3 : stage === "working" ? 3 : 5;
}
