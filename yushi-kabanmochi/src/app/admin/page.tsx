import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminConsole } from "@/components/admin-console";

export const metadata: Metadata = {
  title: "申込一覧",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <section className="wrap">
          <p>読み込み中です。</p>
        </section>
      }
    >
      <AdminConsole />
    </Suspense>
  );
}
