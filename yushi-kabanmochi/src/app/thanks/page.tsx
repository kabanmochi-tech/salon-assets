import type { Metadata } from "next";
import { Suspense } from "react";
import { ThanksCard } from "@/components/thanks-card";

export const metadata: Metadata = {
  title: "受付完了",
  robots: { index: false, follow: false },
};

export default function ThanksPage() {
  return (
    <Suspense
      fallback={
        <section className="wrap wrap-narrow">
          <p>受付内容を確認しています。</p>
        </section>
      }
    >
      <ThanksCard />
    </Suspense>
  );
}
