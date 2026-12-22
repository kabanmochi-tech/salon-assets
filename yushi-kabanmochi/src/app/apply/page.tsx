import type { Metadata } from "next";
import { ApplyForm } from "@/components/apply-form";
import { LIGHT_PLAN_FULL, PREMIUM_DOC_COUNT, PREMIUM_PLAN_FULL } from "@/lib/deliverables";
import { PLANS, PROVIDER, priceLabel } from "@/lib/public";

export const metadata: Metadata = {
  alternates: { canonical: "/apply" },
  title: "お申込み",
  description: "融資のかばんもちのお申込み。ライトプランは3つから1つ、プレミアムプランは銀行開拓の書類一式。",
};

export default function ApplyPage() {
  return (
    <section className="wrap wrap-narrow page-intro">
      <div className="page-hero-mini">
        <img src="/images/kabanmochi-icon.webp" alt="" width={480} height={480} />
        <div>
          <p className="kicker">申込ページ</p>
          <h1>申し込む</h1>
        </div>
      </div>
      <p>
        申し込むと、金融機関へそのまま持ち込める完成した融資書類が手に入ります。
        {LIGHT_PLAN_FULL}は{priceLabel(PLANS[0].priceEx, PLANS[0].priceIn)}で、3つから1つを選び、提出用の完成書類2点です。
        {PREMIUM_PLAN_FULL}は{priceLabel(PLANS[1].priceEx, PLANS[1].priceIn)}で、銀行開拓の書類一式 全{PREMIUM_DOC_COUNT}点です。
        お支払いは銀行振込（{PROVIDER}からの請求書による前払い）のみです。成果物の一覧は<a href="/">ご案内ページ</a>をご覧ください。
      </p>
      <ApplyForm />
    </section>
  );
}
