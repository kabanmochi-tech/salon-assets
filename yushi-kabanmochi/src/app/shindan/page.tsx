import type { Metadata } from "next";
import { ShindanTool } from "@/components/shindan-tool";
import { LINE_NAME, LINE_URL } from "@/lib/public";

export const metadata: Metadata = {
  alternates: { canonical: "/shindan" },
  title: "30秒の無料診断",
  description: "物件価格と自己資金から、借入比率と手元に残る目安を30秒で試します。公式LINE「かばんもち【公式】」の登録特典です。",
};

export default function ShindanPage() {
  return (
    <section className="wrap shindan-page">
      <p className="pro-kicker">公式LINEの登録特典</p>
      <h1>30秒の無料診断</h1>
      <p>5つ動かすだけで、借入と毎月の手残り目安が出ます。保存はしません。</p>
      <ShindanTool />
      <p className="fine">
        決算書の数字から見たい方は、<a href="/kessan">5つの数字の無料診断</a>へ。{" "}
        公開や質問は、公式LINE「{LINE_NAME}」へ。{" "}
        <a href={LINE_URL}>友だち追加</a>
      </p>
    </section>
  );
}
