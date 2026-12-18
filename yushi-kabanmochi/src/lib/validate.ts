import "server-only";
import {
  consultationWithPlanKind,
  isEntityType,
  isPlanId,
  isPlanKindId,
  planById,
  planKindById,
  type EntityType,
  type PaymentMethod,
  type PlanId,
} from "@/lib/public";

export type ApplicationInput = {
  plan: PlanId;
  priceEx: number;
  priceIn: number;
  name: string;
  email: string;
  lineName: string;
  entityType: EntityType;
  paymentMethod: PaymentMethod;
  consultation: string | null;
};

export type FieldErrors = Partial<
  Record<"plan" | "planKind" | "name" | "email" | "lineName" | "entityType" | "paymentMethod" | "consultation" | "agree", string>
>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function oneLine(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const text = value.trim().replace(/\s+/g, " ");
  if (text.length < 1 || text.length > max) return null;
  if (/[\u0000-\u001F\u007F]/.test(text)) return null;
  return text;
}

export function parseApplication(input: unknown): { ok: true; value: ApplicationInput } | { ok: false; errors: FieldErrors; honeypot?: boolean } {
  if (!input || typeof input !== "object") {
    return { ok: false, errors: { name: "入力内容を確認してください。" } };
  }
  const body = input as Record<string, unknown>;
  if (typeof body.faxNumber === "string" && body.faxNumber.trim() !== "") {
    return { ok: false, errors: {}, honeypot: true };
  }
  const errors: FieldErrors = {};
  const planRaw = typeof body.plan === "string" ? body.plan : "";
  const plan = isPlanId(planRaw) ? planById(planRaw) : null;
  if (!plan) errors.plan = "希望プランを選択してください。";

  const kindRaw = typeof body.planKind === "string" ? body.planKind : "";
  const planKind = isPlanKindId(kindRaw) ? planKindById(kindRaw) : null;
  if (!planKind) errors.planKind = "作成したい事業計画の種類を1つ選んでください。";

  const name = oneLine(body.name, 80);
  if (!name) errors.name = "お名前を80文字以内で入力してください。";

  const emailRaw = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const email = emailRaw.length <= 200 && EMAIL.test(emailRaw) ? emailRaw : null;
  if (!email) errors.email = "メールアドレスの形式を確認してください。";

  const lineName = oneLine(body.lineName, 80);
  if (!lineName) errors.lineName = "LINE表示名を80文字以内で入力してください。";

  const entityRaw = typeof body.entityType === "string" ? body.entityType : "";
  if (!isEntityType(entityRaw)) errors.entityType = "個人か法人かを選択してください。";

  const payRaw = typeof body.paymentMethod === "string" ? body.paymentMethod : "";
  const paymentMethod = payRaw === "" ? "bank" : payRaw;
  if (paymentMethod !== "bank") errors.paymentMethod = "お支払いは銀行振込のみです。";

  let consultation: string | null = null;
  if (typeof body.consultation === "string" && body.consultation.trim() !== "") {
    const text = body.consultation.replace(/\r\n/g, "\n").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
    if (text.length > 4000) errors.consultation = "相談内容は4000文字以内で入力してください。";
    else consultation = text;
  }

  if (body.agree !== true) errors.agree = "特定商取引法に基づく表記、利用規約、プライバシーポリシーへの同意が必要です。";

  if (
    Object.keys(errors).length > 0 ||
    !plan ||
    !planKind ||
    !name ||
    !email ||
    !lineName ||
    !isEntityType(entityRaw) ||
    paymentMethod !== "bank"
  ) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: {
      plan: plan.id,
      priceEx: plan.priceEx,
      priceIn: plan.priceIn,
      name,
      email,
      lineName,
      entityType: entityRaw,
      paymentMethod: "bank",
      consultation: consultationWithPlanKind(planKind.title, consultation),
    },
  };
}
