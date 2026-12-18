import type { Metadata } from "next";
import { LINE_ID, LINE_NAME, LINE_URL, SERVICE_NAME } from "@/lib/public";

export const metadata: Metadata = {
  title: { absolute: "ビデオのかばんもち｜準備中（先行案内）" },
  description:
    "ビデオのかばんもちは、賃貸経営の実務・融資・AI活用を動画で学べる講座シリーズです。動画本編はnoteの有料記事をご購入いただいた方限定で視聴できる仕組みになる予定です。公開時は公式LINE「かばんたろう」でお知らせします。",
};

const THEMES = [
  "金融機関への資料づくり・融資の考え方",
  "AIを使った賃貸経営の実務効率化",
  "集客・発信とコミュニティ運営の仕組み",
] as const;

export default function VideoPage() {
  return (
    <section className="wrap wrap-narrow">
      <p className="kicker">準備中（先行案内）</p>
      <h1>ビデオのかばんもち</h1>
      <div className="mascot-frame video-hero">
        <img
          src="/images/kabanmochi-hero.webp"
          alt="紺のスーツで革のかばんを持ち、伸びる棒グラフを示すかばんもち"
          width={800}
          height={800}
        />
      </div>
      <p>
        「ビデオのかばんもち」は、賃貸経営の実務、融資、AI活用を動画で学べる講座シリーズです。現在、公開の準備を進めています。価格と公開日は、まだお知らせしていません。
      </p>
      <p>
        <strong>動画本編は、noteの有料記事をご購入いただいた方限定で視聴できる仕組みになる予定です。</strong>
        このページは、公開までの案内です。
      </p>
      <h2>予定しているテーマ</h2>
      <ul className="video-themes">
        {THEMES.map((theme, index) => (
          <li className="video-theme" key={theme}>
            <span className="step-no">{index + 1}</span> {theme}
          </li>
        ))}
      </ul>
      <h2>公開のお知らせ</h2>
      <aside className="line-card">
          <img
          src="/images/kaban-hero.webp"
          alt="手を振り、グラフのボードを持つかばんのキャラクター、かばんたろう"
          width={800}
          height={800}
          loading="lazy"
        />
          <div>
          <p className="bubble">
            公式LINE「{LINE_NAME}」でも質問・最新案内を受け取れます！
            <span>公開するときは、{LINE_ID} でお知らせします。</span>
          </p>
          <p className="hero-actions">
            <a className="btn btn-navy" href={LINE_URL}>
              公式LINE「{LINE_NAME}」で案内を受け取る
            </a>
            <a className="btn btn-ghost" href="/">
              {SERVICE_NAME}のトップへ
            </a>
          </p>
        </div>
      </aside>
    </section>
  );
}
