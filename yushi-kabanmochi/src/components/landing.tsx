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
  { no: "3", title: "数字と資料をお預かり", text: "決算の数字、物件、資金の使い道を伺います。" },
  { no: "4", title: "完成した融資書類をお渡し", text: "金融機関へそのまま持ち込める形でお渡しします。" },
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
                申し込むと、金融機関へそのまま持ち込める
                <span>「完成した融資書類」</span>
                が手に入る
              </h1>
              <ul className="hero-pills">
                <li>
                  <strong>{LIGHT_PLAN_LABEL}</strong>
                  <span className="pill-meta">
                    <span>3つから1つ</span>
                    <span>提出用2点</span>
                    <b>{yen.format(pack.priceEx)}円</b>
                  </span>
                </li>
                <li>
                  <strong>{PREMIUM_PLAN_LABEL}</strong>
                  <span className="pill-meta">
                    <span>銀行開拓の書類一式</span>
                    <span>全{PREMIUM_DOC_COUNT}点</span>
                    <b>{yen.format(full.priceEx)}円</b>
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
                  成果物を比べる
                </a>
              </div>
              <p className="provider-line">提供：{PROVIDER}　決済は銀行振込のみ</p>
              <p className="disclaimer">※{DISCLAIMER}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap" id="service">
        <p className="kicker">手に入るもの</p>
        <h2>完成した融資書類です。</h2>
        <div className="gain-grid">
          <article>
            <p className="kicker">{LIGHT_PLAN_LABEL}</p>
            <h3>3つから1つ</h3>
            <p>提出用の完成書類は2点です。</p>
          </article>
          <article className="gain-full">
            <p className="kicker">{PREMIUM_PLAN_LABEL}</p>
            <h3>全{PREMIUM_DOC_COUNT}点</h3>
            <p>銀行開拓に必要な書類一式です。</p>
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
        <h2>銀行開拓に必要な書類一式　全{PREMIUM_DOC_COUNT}点</h2>
        <p className="section-lead">
          {yen.format(full.priceEx)}円（税別／税込{yen.format(full.priceIn)}円）　銀行振込。手元に残る完成書類は、次の{PREMIUM_DOC_COUNT}点です。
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
        <h2>成果物と手元に残る点数。</h2>
        <div className="plan-grid plan-cards">
          <article className="plan">
            <p className="kicker">{LIGHT_PLAN_LABEL}</p>
            <h3 className="name">{pack.name}</h3>
            <p className="price">{yen.format(pack.priceEx)}円</p>
            <p className="price-sub">税別／税込{yen.format(pack.priceIn)}円</p>
            <ul>
              <li>3つから1つを選択</li>
              <li>提出用の完成書類 2点</li>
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
              <li>銀行開拓の書類一式</li>
              <li>完成書類 全{PREMIUM_DOC_COUNT}点</li>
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
                <th scope="row">成果物</th>
                <td>3種から1つ選択した、提出用の完成書類</td>
                <td className="col-rec">銀行開拓に必要な書類一式</td>
              </tr>
              <tr>
                <th scope="row">最終の書類点数</th>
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
        <p className="kicker">お申込みから納品まで</p>
        <h2>完成書類が届くまで。</h2>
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
          キャンセルは、完成書類のお渡し前は全額ご返金します。お渡し後のご返金はいたしかねます。公式LINE「{LINE_NAME}」でも受け付けます。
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
              ライトプランは、選んだ1種類の提出用完成書類2点です。プレミアムプランは、銀行開拓の書類一式 全{PREMIUM_DOC_COUNT}点です。
            </p>
          </details>
          <details>
            <summary>融資が通ることを約束してもらえますか。</summary>
            <p>できません。{DISCLAIMER}</p>
          </details>
          <details>
            <summary>支払いはどのようにしますか。</summary>
            <p>銀行振込（{PROVIDER}からの請求書による前払い）のみです。ご入金の確認後に、完成した融資書類をお渡しします。</p>
          </details>
          <details>
            <summary>ライトプランは、3つのうち複数選べますか。</summary>
            <p>1回のお申込みで作るのは、3つのうち1つです。</p>
          </details>
        </div>
      </section>

      <section className="finale">
        <div className="finale-inner">
          <p className="kicker">次の一歩</p>
          <h2>完成した融資書類を、かばんへ。</h2>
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
