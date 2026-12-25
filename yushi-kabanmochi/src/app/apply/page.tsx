import type { Metadata } from "next";
import { ApplyForm } from "@/components/apply-form";
import { LIGHT_PLAN_FULL, PREMIUM_DOC_COUNT, PREMIUM_PLAN_FULL } from "@/lib/deliverables";
import { PLANS, PROVIDER, priceLabel } from "@/lib/public";

export const metadata: Metadata = {
  alternates: { canonical: "/apply" },
  title: "お申込み",
  description: "融資のかばんもちのお申込み。ライトプランは3つから1つ、プレミアムプランは銀行開拓の資料一式。資料づくりの伴走サポートです。",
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
        金融機関へ持ち込む融資資料を、ご自身で仕上げるための伴走サポートです。一度オンラインで打ち合わせをして、資料の精査とブラッシュアップを一緒に行います。
        {LIGHT_PLAN_FULL}は{priceLabel(PLANS[0].priceEx, PLANS[0].priceIn)}で、3つから1つを選び、対象の資料は2点です。
        {PREMIUM_PLAN_FULL}は{priceLabel(PLANS[1].priceEx, PLANS[1].priceIn)}で、銀行開拓に使う資料一式 全{PREMIUM_DOC_COUNT}点が対象です。
        お支払いは銀行振込（{PROVIDER}からの請求書による前払い）のみです。対象の資料の一覧は<a href="/">ご案内ページ</a>をご覧ください。
      </p>
      <ApplyForm />
    </section>
  );
}
