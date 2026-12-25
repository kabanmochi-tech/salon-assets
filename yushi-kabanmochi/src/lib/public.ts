export const SERVICE_NAME = "融資のかばんもち";
export const PROVIDER = "SK Libra株式会社";
export const SIGNATURE = "かばん";
export const LINE_URL = "https://lin.ee/YVTPPq0";
export const LINE_NAME = "かばんもち【公式】";
export const LINE_ID = "@642nqlub";
export const NOTE_96_URL = "https://note.com/kabanmochiooya/n/n7b0b53e23bee";
export const NOTE_RECORD_URL = "https://note.com/kabanmochiooya/n/n7ad0a5e16d8f";
export const DISCLAIMER =
  "2026年12月時点の目安です。実際の融資可否・条件は審査で決まります。";

export const PLANS = [
  {
    id: "pack",
    name: "事業計画パック",
    summary: "ライトプラン",
    priceEx: 29000,
    priceIn: 31900,
    period: "ご入金の確認と、ご記入済みの資料の受領から10日以内",
    review: "対象の資料 2点（伴走サポート、オンライン打ち合わせ1回）",
    audience: "信用金庫・信用組合、日本政策金融公庫",
    forWhom:
      "1つの資金で相談したい方。創業前の方も対象です。3つのうち1つを選びます。",
    materials: "3つのうち1つ。公庫の創業計画書と事業計画、信金・信組の設備資金、信金・信組の運転資金。サポートの対象になる資料は2点です。",
  },
  {
    id: "fullset",
    name: "新規開拓フルセット",
    summary: "プレミアムプラン",
    priceEx: 59000,
    priceIn: 64900,
    period: "ご入金の確認と、ご記入済みの資料の受領から1か月以内",
    review: "銀行開拓の資料一式 全6点（伴走サポート、オンライン打ち合わせ1回）",
    audience: "信用金庫・信用組合・地方銀行（初めてのご相談）",
    forWhom: "まだ取引のない金融機関へ、初めて持ち込む資料一式をご自身でそろえたい方。",
    materials:
      "全6点。法人概要書・会社紹介シート、決算書ハイライト、事業計画書・収支シミュレーション、所有物件・保有資産一覧、資金使途・返済原資サマリー、想定Q&A・持ち込みチェックリスト",
  },
] as const;

export const PLAN_KINDS = [
  {
    id: "koko-startup",
    title: "公庫の創業計画書と事業計画",
    when: "これから事業を始めるとき。日本政策金融公庫へ出す創業計画書と、その裏づけの事業計画を、ご自身で1セット書き上げます。",
  },
  {
    id: "shinkin-equipment",
    title: "信金・信組に持っていく設備資金の事業計画",
    when: "物件の購入、建築、リフォームなど、設備の資金を信用金庫・信用組合に相談するとき。",
  },
  {
    id: "shinkin-working",
    title: "信金・信組に持っていく運転資金の事業計画",
    when: "修繕、入居の促進、税金の支払いなど、事業を回す資金を信用金庫・信用組合に相談するとき。",
  },
  {
    id: "undecided",
    title: "未定・相談したい",
    when: "どれが近いか分からないときは、資金の中身を伺ってから一緒に選びます。",
  },
] as const;

export type PlanKindId = (typeof PLAN_KINDS)[number]["id"];

export function isPlanKindId(value: string): value is PlanKindId {
  return PLAN_KINDS.some((item) => item.id === value);
}

export function planKindById(id: string) {
  return PLAN_KINDS.find((item) => item.id === id) ?? null;
}

export function consultationWithPlanKind(label: string, consultation: string | null): string {
  const head = `[計画種別: ${label}]`;
  return consultation ? `${head}\n${consultation}` : head;
}

export function planKindLabelFromConsultation(text: string | null): string | null {
  if (!text) return null;
  const match = text.match(/^\[計画種別: ([^\]]+)\]/);
  return match?.[1] ?? null;
}

export type PlanId = (typeof PLANS)[number]["id"];
export type EntityType = "individual" | "corporation";
export type PaymentMethod = "bank" | "card";
export type AppStatus = "received" | "awaiting_payment" | "paid" | "in_progress" | "done";

export const ENTITY_LABEL: Record<EntityType, string> = {
  individual: "個人",
  corporation: "法人",
};

export const PAYMENT_LABEL: Record<PaymentMethod, string> = {
  bank: "銀行振込（請求書前払い）",
  card: "クレジットカード決済希望",
};

/** Days or months from the day the filled-in materials arrive to the review due date. */
export const REVIEW_TERM: Record<PlanId, { days?: number; months?: number; label: string }> = {
  pack: { days: 10, label: "ご記入済みの資料の受領から10日" },
  fullset: { months: 1, label: "ご記入済みの資料の受領から1か月" },
};

export function planDisplayName(id: PlanId): string {
  return id === "pack" ? "ライトプラン（事業計画パック）" : "プレミアムプラン（新規開拓フルセット）";
}

export type DeliveryStatus = "pending" | "sent" | "failed" | "skipped";

export const DELIVERY_LABEL: Record<DeliveryStatus, string> = {
  pending: "送信待ち",
  sent: "送信済",
  failed: "失敗",
  skipped: "未設定のため送信なし",
};

export const STATUSES: { id: AppStatus; label: string }[] = [
  { id: "received", label: "受付済" },
  { id: "awaiting_payment", label: "入金待ち" },
  { id: "paid", label: "入金済" },
  { id: "in_progress", label: "対応中" },
  { id: "done", label: "完了" },
];

export function planById(id: string) {
  return PLANS.find((plan) => plan.id === id) ?? null;
}

export function priceLabel(priceEx: number, priceIn: number): string {
  const format = new Intl.NumberFormat("ja-JP");
  return `${format.format(priceEx)}円（税別／税込${format.format(priceIn)}円）`;
}

export function statusLabel(status: string): string {
  return STATUSES.find((item) => item.id === status)?.label ?? status;
}

export function isPlanId(value: string): value is PlanId {
  return value === "pack" || value === "fullset";
}

export function isEntityType(value: string): value is EntityType {
  return value === "individual" || value === "corporation";
}

export function isPaymentMethod(value: string): value is PaymentMethod {
  return value === "bank" || value === "card";
}

export function isAppStatus(value: string): value is AppStatus {
  return STATUSES.some((item) => item.id === value);
}

/** Public address of the site, used for canonical links, the sitemap and share cards. */
export const SITE_URL = "https://yushi-kabanmochi.pages.dev";
