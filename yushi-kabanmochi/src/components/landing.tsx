import { ApplyForm } from "@/components/apply-form";
import { HeroDocStack, LightChoiceCards, PremiumDocCards } from "@/components/document-previews";
import {
  LIGHT_PLAN_FULL,
  LIGHT_PLAN_LABEL,
  PREMIUM_DOC_COUNT,
  PREMIUM_DOCS,
  PREMIUM_PLAN_FULL,
  PREMIUM_PLAN_LABEL,
} from "@/lib/deliverables";
import { DISCLAIMER, LINE_NAME, LINE_URL, PLANS, PROVIDER, priceLabel } from "@/lib/public";

const yen = new Intl.NumberFormat("ja-JP");

const STEPS = [
  { no: "1", title: "フォームで申し込む", text: "ライトは3つのうち1つを選びます。" },
  { no: "2", title: "内容確認・請求書", text: "2営業日以内にご連絡し、銀行振込の請求書をお送りします。" },
  { no: "3", title: "ひな形と記入例をお届け", text: "資金の使い道と状況を伺い、ひな形、記入例、書き方の説明をお届けします。" },
  { no: "4", title: "ご自身で作成、打ち合わせで一緒に磨く", text: "書いていただいた資料を、一度のオンライン打ち合わせで一緒に精査し、ブラッシュアップします。" },
];

export function Landing() {
  const pack = PLANS[0];
  const full = PLANS[1];

  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-grid">
            <div className="hero-copy-top">
              <p className="kicker">融資のかばんもち</p>
              <h1>
                金融機関へ持ち込む融資資料を、ご自身で仕上げる
                <span>「伴走サポート」</span>
              </h1>
              <ul className="hero-pills">
                <li>
                  <strong>{LIGHT_PLAN_LABEL}</strong>
                  <span className="pill-meta">
                    <span>3つから1つ</span>
                    <span>対象の資料2点</span>
                    <b>
                      {yen.format(pack.priceEx)}円
                      <span className="pill-tax">（税別／税込{yen.format(pack.priceIn)}円）</span>
                    </b>
                  </span>
                </li>
                <li>
                  <strong>{PREMIUM_PLAN_LABEL}</strong>
                  <span className="pill-meta">
                    <span>銀行開拓の資料一式</span>
                    <span>全{PREMIUM_DOC_COUNT}点</span>
                    <b>
                      {yen.format(full.priceEx)}円
                      <span className="pill-tax">（税別／税込{yen.format(full.priceIn)}円）</span>
                    </b>
                  </span>
                </li>
              </ul>
            </div>
            <HeroDocStack />
            <div className="hero-copy-bottom">
              <div className="hero-actions">
                <a className="btn btn-light" href="#apply">
                  銀行振込で申し込む
                </a>
                <a className="btn btn-line" href="#plans">
                  プランを比べる
                </a>
              </div>
              <p className="provider-line">提供：{PROVIDER}　決済は銀行振込のみ</p>
              <p className="disclaimer">※{DISCLAIMER}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap" id="service">
        <p className="kicker">サービスの内容</p>
        <h2>資料を作るのは、お客様ご自身です。</h2>
        <p className="section-lead">
          資料を作成するのは、あくまでお客様ご自身です。かばんは伴走サポートとして、ひな形と記入例をお届けし、一度オンラインで打ち合わせをして、資料の精査とブラッシュアップを一緒に行います。書類を代わりに作成することはいたしません。
        </p>
        <div className="gain-grid">
          <article>
            <p className="kicker">{LIGHT_PLAN_LABEL}</p>
            <h3>3つから1つ</h3>
            <p>伴走サポートの対象になる資料は2点です。</p>
          </article>
          <article className="gain-full">
            <p className="kicker">{PREMIUM_PLAN_LABEL}</p>
            <h3>全{PREMIUM_DOC_COUNT}点</h3>
            <p>銀行開拓に使う資料一式づくりに伴走します。</p>
          </article>
        </div>
      </section>

      <section className="wrap" id="light">
        <p className="kicker">{LIGHT_PLAN_FULL}</p>
        <h2>3つから1つを選びます。</h2>
        <p className="section-lead">
          {yen.format(pack.priceEx)}円（税別／税込{yen.format(pack.priceIn)}円）　銀行振込
        </p>
        <LightChoiceCards />
      </section>

      <section className="wrap" id="premium">
        <p className="kicker">{PREMIUM_PLAN_FULL}</p>
        <h2>銀行開拓に使う資料一式　全{PREMIUM_DOC_COUNT}点</h2>
        <p className="section-lead">
          {yen.format(full.priceEx)}円（税別／税込{yen.format(full.priceIn)}円）　銀行振込。ご自身で仕上げる資料は、次の{PREMIUM_DOC_COUNT}点です。
        </p>
        <ol className="doc-index">
          {PREMIUM_DOCS.map((item) => (
            <li key={item.id}>
              <span>{item.no}</span>
              {item.title}
            </li>
          ))}
        </ol>
        <PremiumDocCards />
      </section>

      <section className="wrap" id="plans">
        <p className="kicker">2つのプラン</p>
        <h2>伴走サポートの対象と資料の点数。</h2>
        <div className="plan-grid plan-cards">
          <article className="plan">
            <p className="kicker">{LIGHT_PLAN_LABEL}</p>
            <h3 className="name">{pack.name}</h3>
            <p className="price">{yen.format(pack.priceEx)}円</p>
            <p className="price-sub">税別／税込{yen.format(pack.priceIn)}円</p>
            <ul>
              <li>3つから1つを選択</li>
              <li>対象の資料 2点</li>
              <li>オンライン打ち合わせ1回、精査とブラッシュアップ</li>
              <li>支払方法：銀行振込</li>
            </ul>
            <a className="btn btn-navy" href="#apply-pack">
              このプランで申し込む
            </a>
          </article>
          <article className="plan plan-full">
            <p className="kicker">{PREMIUM_PLAN_LABEL}</p>
            <h3 className="name">{full.name}</h3>
            <p className="price">{yen.format(full.priceEx)}円</p>
            <p className="price-sub">税別／税込{yen.format(full.priceIn)}円</p>
            <ul>
              <li>銀行開拓の資料一式</li>
              <li>対象の資料 全{PREMIUM_DOC_COUNT}点</li>
              <li>オンライン打ち合わせ1回、精査とブラッシュアップ</li>
              <li>支払方法：銀行振込</li>
            </ul>
            <a className="btn btn-light" href="#apply-fullset">
              このプランで申し込む
            </a>
          </article>
        </div>
        <div className="compare-wrap compare-desktop">
          <table className="compare">
            <caption>お支払いは、どちらも銀行振込（{PROVIDER}からの請求書による前払い）のみです。</caption>
            <thead>
              <tr>
                <th scope="col">比べる点</th>
                <th scope="col">{LIGHT_PLAN_FULL}</th>
                <th className="col-rec" scope="col">
                  {PREMIUM_PLAN_FULL}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">料金</th>
                <td className="price-cell">
                  <strong>{yen.format(pack.priceEx)}円</strong>
                  税別／税込{yen.format(pack.priceIn)}円
                </td>
                <td className="price-cell col-rec">
                  <strong>{yen.format(full.priceEx)}円</strong>
                  税別／税込{yen.format(full.priceIn)}円
                </td>
              </tr>
              <tr>
                <th scope="row">伴走の内容</th>
                <td>ひな形と記入例、オンライン打ち合わせ1回、精査とブラッシュアップ</td>
                <td className="col-rec">ひな形と記入例、オンライン打ち合わせ1回、精査とブラッシュアップ</td>
              </tr>
              <tr>
                <th scope="row">サポートの対象</th>
                <td>3種から1つ選んだ資料の作成</td>
                <td className="col-rec">銀行開拓に使う資料一式の作成</td>
              </tr>
              <tr>
                <th scope="row">対象の資料の点数</th>
                <td>2点</td>
                <td className="col-rec">全{PREMIUM_DOC_COUNT}点</td>
              </tr>
              <tr>
                <th scope="row">選べる種類</th>
                <td>公庫の創業計画書と事業計画／設備資金／運転資金</td>
                <td className="col-rec">6点すべて</td>
              </tr>
              <tr>
                <th scope="row">支払方法</th>
                <td>銀行振込</td>
                <td className="col-rec">銀行振込</td>
              </tr>
              <tr>
                <th scope="row">申込</th>
                <td>
                  <a className="btn btn-navy" href="#apply-pack">
                    このプランで申し込む
                  </a>
                </td>
                <td className="col-rec">
                  <a className="btn btn-light" href="#apply-fullset">
                    このプランで申し込む
                  </a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="disclaimer">
          ※{LIGHT_PLAN_FULL} {priceLabel(pack.priceEx, pack.priceIn)}／{PREMIUM_PLAN_FULL} {priceLabel(full.priceEx, full.priceIn)}。{DISCLAIMER}
        </p>
      </section>

      <section className="wrap" id="flow">
        <p className="kicker">お申込みから完了まで</p>
        <h2>資料が仕上がるまで。</h2>
        <ol className="step-flow step-flow-4">
          {STEPS.map((step) => (
            <li className="step-card" key={step.no}>
              <span className="step-no">{step.no}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        <p className="fine">
          キャンセルは、ひな形と記入例（入力用の資料）をお届けする前は全額ご返金します。お届けした後のご返金はいたしかねます。公式LINE「{LINE_NAME}」でも受け付けます。
        </p>
      </section>

      <section className="wrap" id="line">
        <p className="kicker">公式LINE</p>
        <h2>質問は、公式LINEへ。</h2>
        <p>
          <a className="btn btn-navy" href={LINE_URL}>
            公式LINE「{LINE_NAME}」を開く
          </a>
        </p>
      </section>

      <section className="wrap" id="faq">
        <p className="kicker">よくある質問</p>
        <h2>申し込む前に。</h2>
        <div className="faq">
          <details>
            <summary>手元に残るものは何ですか。</summary>
            <p>
              ひな形、記入例、書き方の説明と、打ち合わせでの精査とブラッシュアップを反映してご自身で仕上げた資料です。ライトプランは選んだ1種類の資料2点、プレミアムプランは銀行開拓に使う資料一式 全{PREMIUM_DOC_COUNT}点が対象です。
            </p>
          </details>
          <details>
            <summary>書類を代わりに作ってもらえますか。</summary>
            <p>
              申し訳ありません。お手伝いしたい気持ちはありますが、書類を代わりに作成することは、行政書士など資格を持つ専門家の領域にあたるため、お引き受けできません。資料を作るのはお客様ご自身で、かばんは伴走サポートとして、ひな形、記入例、打ち合わせでの精査とブラッシュアップでお支えします。
            </p>
          </details>
          <details>
            <summary>融資が通ることを約束してもらえますか。</summary>
            <p>できません。{DISCLAIMER}</p>
          </details>
          <details>
            <summary>支払いはどのようにしますか。</summary>
            <p>銀行振込（{PROVIDER}からの請求書による前払い）のみです。ご入金の確認後に、ひな形と記入例をお届けします。</p>
          </details>
          <details>
            <summary>ライトプランは、3つのうち複数選べますか。</summary>
            <p>1回のお申込みで伴走するのは、3つのうち1つです。</p>
          </details>
        </div>
      </section>

      <section className="finale">
        <div className="finale-inner">
          <p className="kicker">次の一歩</p>
          <h2>ご自身で仕上げた資料を、かばんへ。</h2>
          <div className="hero-actions">
            <a className="btn btn-light" href="/apply">
              銀行振込で申し込む
            </a>
            <a className="btn btn-line" href={LINE_URL}>
              公式LINE「{LINE_NAME}」
            </a>
          </div>
          <p className="fine">※{DISCLAIMER}</p>
        </div>
      </section>

      <section className="wrap wrap-narrow" id="apply">
        <ApplyForm />
      </section>
    </>
  );
}
