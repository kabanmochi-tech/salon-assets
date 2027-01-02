import type { Metadata } from "next";
import { ShindanSwitch } from "@/components/shindan-switch";
import { ShindanTool } from "@/components/shindan-tool";
import { LINE_NAME, LINE_URL } from "@/lib/public";

export const metadata: Metadata = {
  alternates: { canonical: "/shindan" },
  title: "物件診断｜毎月いくら手元に残るか",
  description: "物件の価格・利回り・自己資金・金利・返済期間から、必要な借入額と毎月の手残りの目安を30秒で試します。保存はしません。",
};

export default function ShindanPage() {
  return (
    <section className="wrap shindan-page">
      <p className="pro-kicker">無料診断</p>
      <ShindanSwitch current="bukken" />
      <h1>物件診断：毎月いくら手元に残るか</h1>
      <p>検討中の物件について、5つの数字を動かすだけで、必要な借入額と毎月の手残りの目安が30秒で出ます。保存はしません。</p>
      <ShindanTool />
      <p className="fine">
        公式LINE「{LINE_NAME}」の<a href={LINE_URL}>友だち追加はこちら</a>。
      </p>
    </section>
  );
}
