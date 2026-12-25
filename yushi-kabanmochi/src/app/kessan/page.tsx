import type { Metadata } from "next";
import { KessanTool } from "@/components/kessan-tool";
import { ShindanSwitch } from "@/components/shindan-switch";
import { LINE_NAME, LINE_URL } from "@/lib/public";

export const metadata: Metadata = {
  alternates: { canonical: "/kessan" },
  title: "決算診断｜あといくら借りられそうか",
  description: "決算書の5つの数字を入れると、自己資本比率・債務償還年数・借入の上限の目安と「あといくら」が出ます。入力した数字は保存しません。",
};

export default function KessanPage() {
  return (
    <section className="wrap shindan-page">
      <p className="pro-kicker">無料診断</p>
      <ShindanSwitch current="kessan" />
      <h1>決算診断：あといくら借りられそうか</h1>
      <p>直近の決算書（または試算表）を見ながら、5つの数字を「万円」でご入力ください。入力した数字は保存も送信もしません。</p>
      <KessanTool />
      <p className="fine">
        公式LINE「{LINE_NAME}」の<a href={LINE_URL}>友だち追加はこちら</a>。
      </p>
    </section>
  );
}
