import type { Metadata } from "next";
import { KessanTool } from "@/components/kessan-tool";
import { LINE_NAME, LINE_URL } from "@/lib/public";

export const metadata: Metadata = {
  alternates: { canonical: "/kessan" },
  title: "5つの数字の無料診断",
  description: "決算書の5つの数字から、自己資本比率・債務償還年数・借入の上限の目安を計算します。入力した数字は保存しません。",
};

export default function KessanPage() {
  return (
    <section className="wrap shindan-page">
      <p className="pro-kicker">公式LINEの無料診断</p>
      <h1>5つの数字で、借入の目安</h1>
      <p>直近の決算書（または試算表）を見ながら、「万円」でご入力ください。入力した数字は保存も送信もしません。</p>
      <KessanTool />
      <p className="fine">
        物件の価格から毎月の手残りを見たい方は、<a href="/shindan">30秒の無料診断</a>へ。公式LINE「{LINE_NAME}」の
        <a href={LINE_URL}>友だち追加はこちら</a>。
      </p>
    </section>
  );
}
