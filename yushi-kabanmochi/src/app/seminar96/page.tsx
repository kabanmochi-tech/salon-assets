import type { Metadata } from "next";
import { SeminarShelf, StickyBuy } from "@/components/seminar-shelf";
import { LINE_NAME, LINE_URL, NOTE_96_URL, SERVICE_NAME } from "@/lib/public";

export const metadata: Metadata = {
  alternates: { canonical: "/seminar96" },
  title: { absolute: "「かばんセミナー」当日資料＋96ファイル全公開" },
  description:
    "セミナー当日のプレゼン資料と、当日配布の96ファイル。9,973円（税込）、noteで販売。1ファイルあたり約104円。購入後すぐに受取リンクから使えます。",
};

const NUMBERS = [
  { n: "150人", l: "セミナー参加者" },
  { n: "120枚", l: "1ヶ月の有料チケット" },
  { n: "96", l: "ファイル＋当日資料" },
  { n: "約104円", l: "1ファイルあたり" },
] as const;

const STEPS = [
  { no: "01", title: "noteで購入", text: "9,973円（税込）を、noteで支払います。" },
  { no: "02", title: "受取リンク", text: "購入直後、有料エリアに受取リンクが表示されます。" },
  { no: "03", title: "5分でコピペ", text: "業者への第一報は、文面をコピーして始められます。" },
] as const;

const FAQ = [
  {
    q: "価格はいくらですか。",
    a: "9,973円（税込）です。販売はnoteです。1ファイルあたり約104円で、セミナー当日のプレゼン資料本体も付きます。",
  },
  {
    q: "何が手に入りますか。",
    a: "セミナー当日のプレゼン資料と、当日配布した資料、計96ファイルです。中身は7つのカテゴリに分かれています。",
  },
  {
    q: "どうやって受け取りますか。",
    a: "購入後すぐに、有料エリアの受取リンクから使えます。ログインすれば、いつでも再閲覧できます。",
  },
  {
    q: "支払い方法は何がありますか。",
    a: "noteの決済です。クレジットカード、PayPay、キャリア決済などに対応しています。",
  },
] as const;

function BuyLink({ light = false }: { light?: boolean }) {
  return (
    <a className={light ? "btn btn-light" : "btn btn-navy"} href={NOTE_96_URL} target="_blank" rel="noreferrer">
      noteで今すぐ96ファイルを手に入れる
    </a>
  );
}

export default function Seminar96Page() {
  return (
    <div className="s96-page">
      <section className="s96-hero">
        <div className="s96-hero-inner">
          <div className="s96-hero-grid">
            <div>
              <p className="kicker">noteで販売・税込</p>
              <h1>
                「かばんセミナー」
                <br />
                当日資料＋96ファイル
                <br />
                全公開
              </h1>
              <p className="s96-lede">
                セミナー当日のプレゼン資料と、当日<span className="s96-nowrap">お渡しした</span><span className="s96-nowrap">96ファイル</span>です。1ファイルあたり
                <span className="s96-nowrap">約104円</span>。当日の資料本体も、<span className="s96-nowrap">いっしょに付きます。</span>
              </p>
              <p className="s96-price">
                9,973円
                <small>税込・note販売</small>
              </p>
              <p className="hero-actions">
                <BuyLink light />
              </p>
              <p className="s96-pay">
                <span>
                  クレジットカード、PayPay、キャリア決済などに<span className="s96-nowrap">対応しています。</span>
                </span>
                <span>購入後すぐに、有料エリアの受取リンクから使えます。</span>
                <span>ログインすれば、いつでも再閲覧できます。</span>
              </p>
            </div>
            <img src="/images/kabanmochi-hero.webp" alt="紺のスーツのかばんもち" width={800} height={800} />
          </div>
          <ul className="s96-nums">
            {NUMBERS.map((item) => (
              <li key={item.n}>
                <strong>{item.n}</strong>
                <span>{item.l}</span>
              </li>
            ))}
          </ul>
          <p className="s96-foot">1ヶ月で有料チケット120枚。サロン生とあわせて、参加者は150人です。</p>
        </div>
      </section>

      <div className="s96-after">
      <section className="wrap">
        <p className="kicker">作成者の実績</p>
        <h2>開催した時点と、いま。</h2>
        <div className="s96-proof">
          <article>
            <p>セミナー開催時点</p>
            <strong>2年間</strong>
            <span>家賃収入 3,000万円</span>
            <span>所有 40室</span>
          </article>
          <article>
            <p>現在</p>
            <strong>3年で45室</strong>
            <span>満室想定で年 3,300万円の規模</span>
          </article>
        </div>
      </section>

      <section className="wrap">
        <p className="kicker">Before / After</p>
        <h2>手探りの時間を、型に替える。</h2>
        <div className="s96-ba">
          <article className="ba-col ba-bad">
            <span className="badge badge-bad">ゼロから</span>
            <h3>何十時間もかけて、手探り。</h3>
            <p>調査と作成に何十時間。そのあいだに、何度も失敗します。</p>
          </article>
          <article className="ba-col ba-ok">
            <span className="badge badge-ok">このパッケージ</span>
            <h3>型をコピーして、5分で動く。</h3>
            <p>96ファイルと当日資料を、一度に入手。業者への第一報も、5分でコピペを始められます。</p>
          </article>
        </div>
      </section>

      <section className="wrap" id="folders">
        <p className="kicker">7つのフォルダ</p>
        <h2>賃貸経営の流れに、フォルダを置く。</h2>
        <p className="section-lead">
          フォルダか工程を押すと、どの段階で開くかが光ります。個別のファイル名と、カテゴリごとの数は公開していません。
        </p>
        <SeminarShelf />
      </section>

      <section className="wrap">
        <p className="kicker">価値の対比</p>
        <h2>
          自分で整えるか、
          <br />
          まとめて持つか。
        </h2>
        <div className="s96-compare" role="table" aria-label="ゼロから整備する場合と、本パッケージの対比">
          <div className="s96-compare-head" role="row">
            <span role="columnheader">項目</span>
            <span role="columnheader">ゼロから</span>
            <span role="columnheader">本パッケージ</span>
          </div>
          {[
            ["時間", "何十時間の調査と作成。何度もの失敗。", "96ファイルと当日資料を、一度に入手。"],
            ["最初の一歩", "業者への文面を、自分で考える。", "第一報を、5分でコピペ。"],
            ["費用", "自分の時間と、やり直し。", "9,973円（税込）。1ファイル約104円。当日資料つき。"],
          ].map(([label, before, after]) => (
            <div className="s96-row" role="row" key={label}>
              <h3 role="rowheader">{label}</h3>
              <p role="cell">
                <small>ゼロから</small>
                {before}
              </p>
              <p className="win" role="cell">
                <small>本パッケージ</small>
                {after}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap">
        <p className="kicker">受け取りまで</p>
        <h2>購入から、現場まで3つ。</h2>
        <ol className="s96-steps">
          {STEPS.map((step) => (
            <li key={step.no}>
              <b>{step.no}</b>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        <div className="faq">
          {FAQ.map((item) => (
            <details key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="s96-buy" id="buy">
        <div className="s96-buy-inner">
          <p className="kicker">noteで販売</p>
          <h2>
            96ファイルを、
            <br />
            今日手に入れる。
          </h2>
          <p className="s96-price">
            9,973円
            <small>税込・1ファイル約104円・当日資料つき</small>
          </p>
          <p className="hero-actions">
            <BuyLink light />
          </p>
          <p className="s96-pay">購入後すぐに受取リンクが出ます。ログインすれば、いつでも再閲覧できます。</p>
        </div>
      </section>

      <section className="wrap s96-more">
        <p>金融機関へ持ち込む資料をご自身で仕上げたいときは、{SERVICE_NAME}の伴走サポートへ。</p>
        <p>
          <a href="/">{SERVICE_NAME}を見る</a>
        </p>
        <p>
          公開や質問は、公式LINE<span className="s96-nowrap">「{LINE_NAME}」</span>へ。 <a href={LINE_URL}>友だち追加</a>
        </p>
      </section>

      <StickyBuy />
      </div>
    </div>
  );
}
