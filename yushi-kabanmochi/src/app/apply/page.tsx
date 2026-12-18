import type { Metadata } from "next";
import { ApplyForm } from "@/components/apply-form";
import { PLANS, PROVIDER, priceLabel } from "@/lib/public";

export const metadata: Metadata = {
  title: "お申込み",
  description: "融資のかばんもちのお申込み。事業計画パックと新規開拓フルセット。",
};

export default function ApplyPage() {
  return (
    <section className="wrap wrap-narrow page-intro">
      <div className="page-hero-mini">
        <img src="/images/kabanmochi-icon.webp" alt="" width={480} height={480} />
        <div>
          <p className="kicker">申込ページ</p>
          <h1>融資のかばんもちに申し込む</h1>
        </div>
      </div>
      <p>
        {PLANS.map((plan) => `${plan.name} ${priceLabel(plan.priceEx, plan.priceIn)}（${plan.summary}）`).join("。")}
        。お支払いは銀行振込（{PROVIDER}からの請求書による前払い）のみです。サービスの全体は<a href="/">ご案内ページ</a>をご覧ください。
      </p>
      <ApplyForm />
    </section>
  );
}
