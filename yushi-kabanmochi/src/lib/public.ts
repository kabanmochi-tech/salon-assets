export const SERVICE_NAME = "融資のかばんもち";
export const PROVIDER = "SK Libra株式会社";
export const SIGNATURE = "かばん";
export const LINE_URL = "https://line.me/R/ti/p/@372jxebi";
export const LINE_ID = "@372jxebi";
export const LINE_NAME = "かばんたろう";
export const DISCLAIMER =
  "本サービスは資料作成の支援・レビューであり、実際の融資可否・条件は各金融機関の審査で決まります。";

export const PLANS = [
  {
    id: "pack",
    name: "事業計画パック",
    summary: "事業計画の作成",
    priceEx: 29000,
    priceIn: 31900,
    period: "ご記入済みの資料を受け取ってから10日",
    review: "レビュー1回",
    audience: "信用金庫・信用組合、日本政策金融公庫",
    forWhom:
      "次の物件の購入・建築・リフォームや、事業を回すための資金など、1つの資金で相談したい方。創業前の方も対象です。",
    materials: "表紙、事業計画書、資金使途の内訳、返済財源の3パターンほか",
  },
  {
    id: "fullset",
    name: "新規開拓フルセット",
    summary: "金融機関開拓の資料作成伴走",
    priceEx: 59000,
    priceIn: 64900,
    period: "ご記入済みの資料を受け取ってから1か月",
    review: "レビュー1回（想定問答の答え方も拝見します）",
    audience: "信用金庫・信用組合・地方銀行（初めてのご相談）",
    forWhom: "まだ取引のない金融機関に初めてご相談し、取引を始めたい方。",
    materials: "表紙、企業概要書、会社案内、決算の説明、所有物件と借入の一覧、5年の計画、想定問答ほか",
  },
] as const;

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
