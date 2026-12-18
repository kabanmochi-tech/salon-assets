import type { Metadata } from "next";
import { LINE_ID, LINE_NAME, LINE_URL, SERVICE_NAME } from "@/lib/public";

export const metadata: Metadata = {
  title: { absolute: "ビデオのかばんもち｜準備中（先行案内）" },
  description:
    "ビデオのかばんもちは、賃貸経営の実務・融資・AI活用を動画で学べる講座シリーズです。現在公開準備中です。公開時は公式LINE「かばんたろう」でお知らせします。",
};

const THEMES = [
  "金融機関への資料づくり・融資の考え方",
  "AIを使った賃貸経営の実務効率化",
  "集客・発信とコミュニティ運営の仕組み",
] as const;

export default function VideoPage() {
  return (
    <section className="wrap wrap-narrow">
      <article className="legal">
        <p className="kicker">準備中（先行案内）</p>
        <h1>ビデオのかばんもち｜準備中（先行案内）</h1>
        <p>
          「ビデオのかばんもち」は、賃貸経営の実務、融資、AI活用を動画で学べる講座シリーズです。現在、公開の準備を進めています。価格と公開日は、まだお知らせしていません。
        </p>
        <h2>予定しているテーマ</h2>
        <ol>
          {THEMES.map((theme) => (
            <li key={theme}>{theme}</li>
          ))}
        </ol>
        <h2>公開のお知らせ</h2>
        <p>
          公開するときは、公式LINE「{LINE_NAME}」（{LINE_ID}）でお知らせします。
        </p>
        <p className="hero-actions">
          <a className="btn btn-navy" href={LINE_URL}>
            公式LINE「{LINE_NAME}」で案内を受け取る
          </a>
          <a className="btn btn-ghost" href="/">
            {SERVICE_NAME}のトップへ
          </a>
        </p>
        <p className="fine">
          公式LINE：<a href={LINE_URL}>{LINE_URL}</a>
        </p>
      </article>
    </section>
  );
}
