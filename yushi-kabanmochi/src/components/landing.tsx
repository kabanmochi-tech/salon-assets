import { ApplyForm } from "@/components/apply-form";
import { SampleSheets } from "@/components/sample-sheets";
import { DISCLAIMER, LINE_ID, LINE_NAME, LINE_URL, NOTE_96_URL, PLAN_KINDS, PLANS, PROVIDER, priceLabel } from "@/lib/public";

const yen = new Intl.NumberFormat("ja-JP");

const BEFORE = ["出す資料の順番が、まだ決まっていない", "数字の根拠が、口頭だけになっている", "空室や赤字の期の答えが、用意されていない"];
const AFTER = ["表紙から返済まで、持っていく順がそろっている", "家賃と返済の根拠が、表で読める", "面談で伝える強みが、先に書いてある"];

const QUAD = [
  { no: "01", title: "Excel事業計画ひな形", text: "表紙、資金の使い道、返済の表まで、記入欄がつながっています。" },
  { no: "02", title: "実戦記入例", text: "架空の数字で、提出前チェックが通る見本です。" },
  { no: "03", title: "解説スライド", text: "金融機関が見る点と、よくある失敗を短くまとめています。" },
  { no: "04", title: "かばん個別レビュー", text: "ご記入済みの資料を、1回拝見してお返しします。" },
];

const YES = ["ひな形・記入例・解説スライドのご提供", "ご本人が作った資料のレビュー（1回）", "面談で伝える強みのご提案"];
const NO = ["資料の作成代行、正式な様式への代筆", "決算書・申告書の作成", "金融機関のご紹介、申込の代理、面談への同席", "融資の実行・金額・金利のお約束"];

const STEPS: { no: string; title: React.ReactNode; text: string }[] = [
  { no: "1", title: "フォーム申込", text: "このページから送信します。公式LINEでも受け付けます。" },
  { no: "2", title: <>内容確認・<br />受付連絡</>, text: "2営業日以内に、内容を確認してご連絡します。" },
  { no: "3", title: <>請求書発行・<br />銀行振込</>, text: `${PROVIDER}から請求書をお送りします。前払いです。` },
  { no: "4", title: <>ひな形・記入例・<br />スライド納品</>, text: "ご入金の確認後に、3点をお渡しします。" },
  { no: "5", title: <>記入済み資料の<br />個別レビュー</>, text: "パックは10日、フルセットは1か月が目安です。" },
];

const PACK_KINDS = PLAN_KINDS.filter((item) => item.id !== "undecided");

function KindCards() {
  return (
    <ol className="kind-grid">
      {PACK_KINDS.map((item, index) => (
        <li key={item.id}>
          <span className="no">0{index + 1}</span>
          <h3>{item.title}</h3>
          <p>{item.when}</p>
        </li>
      ))}
    </ol>
  );
}

export function Landing() {
  const pack = PLANS[0];
  const full = PLANS[1];

  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-grid">
            <div>
              <p className="kicker">融資の資料づくり</p>
              <h1>
                融資の
                <br />
                かばんもち
              </h1>
              <p className="lede">
                金融機関に持っていく資料を、あなたのかばんに。稟議を書きやすい型と、かばんのレビューをお届けします。
              </p>
              <ul className="kpi-row">
                <li>
                  <strong>99.5%</strong>
                  <span>借入比率（アパート7棟）</span>
                </li>
                <li>
                  <strong>約43%</strong>
                  <span>CCR・元手回収 約2.3年</span>
                </li>
                <li>
                  <strong>約7.5%</strong>
                  <span>自己資金の割合</span>
                </li>
              </ul>
              <div className="hero-actions">
                <a className="btn btn-light" href="#apply">
                  銀行振込で申し込む（3分）
                </a>
                <a className="btn btn-line" href="#plans">
                  プランを比較する
                </a>
              </div>
              <p className="provider-line">提供：{PROVIDER}</p>
              <p className="disclaimer">※実績はかばん自身の相談結果です。{DISCLAIMER}</p>
            </div>
            <div className="mascot-frame">
              <img
                src="/images/kabanmochi-hero.webp"
                alt="紺のスーツで革のかばんを持ち、伸びる棒グラフを示すかばんもち"
                width={800}
                height={800}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="wrap" id="record">
        <p className="kicker">かばんの実績</p>
        <h2>アパート7棟を、数字の型でご相談してきました。</h2>
        <div className="chart-grid">
          <article className="chart-card">
            <h3>借入 99.5% と 自己資金 約7.5%</h3>
            <svg className="chart-svg" viewBox="0 0 640 78" role="img" aria-label="約3億735万円のアパート7棟に対し、借入約3億595万円、自己資金・諸経費約2,291万円">
              <rect x="0" y="18" width="640" height="42" rx="21" fill="#c4a46a" />
              <rect x="0" y="18" width="592" height="42" rx="21" fill="#12263a" />
              <rect x="571" y="18" width="21" height="42" fill="#12263a" />
              <text x="18" y="45" fill="#fff2df" fontSize="16" fontFamily="sans-serif">
                借入 99.5%・約3億595万円
              </text>
            </svg>
            <ul className="chart-legend">
              <li>
                <span className="swatch swatch-loan" aria-hidden="true" />
                <span>借入 99.5%（約3億595万円）</span>
              </li>
              <li>
                <span className="swatch swatch-equity" aria-hidden="true" />
                <span>自己資金・諸経費 約7.5%（約2,291万円）</span>
              </li>
            </ul>
            <p className="fine">アパート7棟・約3億735万円。棒の長さは、借入額と自己資金・諸経費の金額比です。</p>
          </article>
          <article className="chart-card">
            <h3>CCR 約43% と 一般的な目安 20%</h3>
            <svg className="chart-svg" viewBox="0 0 360 210" role="img" aria-label="一般的な目安のCCR20%に対し、かばんの実績はCCR約43%、元手回収約2.3年">
              <line x1="28" y1="168" x2="340" y2="168" stroke="#e3d8c6" strokeWidth="2" />
              <rect x="70" y="100" width="78" height="68" rx="10" fill="#c8bfb2" />
              <rect x="210" y="22" width="78" height="146" rx="10" fill="#1d5c40" />
              <text x="86" y="140" fill="#12263a" fontSize="18" fontFamily="sans-serif">
                20%
              </text>
              <text x="222" y="100" fill="#fff2df" fontSize="18" fontFamily="sans-serif">
                約43%
              </text>
              <text x="58" y="192" fill="#5c564c" fontSize="13" fontFamily="sans-serif">
                一般的な目安
              </text>
              <text x="198" y="192" fill="#1d5c40" fontSize="13" fontFamily="sans-serif">
                かばんの実績
              </text>
            </svg>
            <p className="fine">かばんの実績は、元手の回収が約2.3年のペースです。同じ数字になるお約束ではありません。</p>
          </article>
        </div>
        <div className="speech">
          <img src="/images/kabanmochi-icon.webp" alt="" width={480} height={480} />
          <p>
            感覚ではなく「銀行が見る数字の型」をそろえるのがカギです！
            <span>かばんもち</span>
          </p>
        </div>
        <ul className="mini-stats">
          <li>
            <strong>45室</strong>
            <span>保有している部屋。2024年から約2年。</span>
          </li>
          <li>
            <strong>3,300万円</strong>
            <span>満室時の家賃収入（年間）。</span>
          </li>
          <li>
            <strong>8,400万円</strong>
            <span>信用金庫3つでご承認いただいた合計。計5件。</span>
          </li>
          <li>
            <strong>1,100万円</strong>
            <span>日本政策金融公庫。運転資金2件。</span>
          </li>
        </ul>
        <p className="fine">赤字の期に公庫から運転資金1,000万円、取引のなかった信用金庫へ土地と建物で6,800万円のご相談をし、いずれもご承認いただきました。※{DISCLAIMER}</p>
      </section>

      <section className="wrap" id="worries">
        <p className="kicker">お悩みと、そのあと</p>
        <h2>通りにくい資料を、銀行に伝わる形へ。</h2>
        <div className="ba">
          <div className="mascot-frame">
            <img
              src="/images/kabanmochi-problem.webp"
              alt="電卓と書類の前で考え込む、紺のスーツのかばんもち"
              width={800}
              height={800}
              loading="lazy"
            />
          </div>
          <div className="ba-board">
            <article className="ba-col ba-bad">
              <span className="badge badge-bad">Before　通りにくい資料</span>
              <ul>
                {BEFORE.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
            <article className="ba-col ba-ok">
              <span className="badge badge-ok">After　銀行に伝わる資料</span>
              <ul>
                {AFTER.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          </div>
        </div>
      </section>

      <section className="wrap" id="service">
        <p className="kicker">お渡しするもの</p>
        <h2>4点セットと、1回のレビュー。</h2>
        <p className="section-lead">資料の作成者はご本人です。型をお渡しし、書いたものをかばんが見ます。</p>
        <div className="review-layout">
          <div className="mascot-frame">
            <img
              src="/images/kabanmochi-review.webp"
              alt="赤ペンと表のクリップボードを持つかばんもち。足元に革のかばん"
              width={800}
              height={800}
              loading="lazy"
            />
          </div>
          <div>
            <ol className="quad">
              {QUAD.map((item) => (
                <li key={item.no}>
                  <span className="no">{item.no}</span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </li>
              ))}
            </ol>
            <div className="speech">
              <img src="/images/kabanmochi-icon.webp" alt="" width={480} height={480} loading="lazy" />
              <p>
                直すところ、伸ばすところ、面談で伝える強み。1回のレビューでお返しします。
                <span>自作の資料だけでも、同じ観点で拝見します。</span>
              </p>
            </div>
          </div>
        </div>
        <div className="mark-list">
          <h3>レビューに含まれることと、含まれないこと</h3>
          <ul>
            {YES.map((item) => (
              <li key={item}>
                <span className="mark-ok">○</span>
                <span>{item}</span>
              </li>
            ))}
            {NO.map((item) => (
              <li key={item}>
                <span className="mark-no">×</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="pack-block">
          <p className="kicker">事業計画パックで作るもの</p>
          <h3>3つのうち、どれか1つです。</h3>
          <p>4点セットは共通の道具です。事業計画そのものは、相談する資金に合わせて次の1つだけを作ります。</p>
          <KindCards />
          <aside className="note-callout">
            <p>
              作り方のイメージは、公式LINEの有料記事（96資料）を読みながら、金融機関に提出する資料一式を自分で書いていく形です。記事で見た型を、ひな形の欄に当てはめていきます。
            </p>
            <a href={NOTE_96_URL} target="_blank" rel="noreferrer">
              96資料の有料記事を見る
            </a>
          </aside>
          <h3>こんな感じの資料です。</h3>
          <p>下の4枚は作成イメージ（サンプル）です。実在の数字や、特定の法人の内容ではありません。</p>
          <SampleSheets />
        </div>
      </section>

      <section className="wrap" id="plans">
        <p className="kicker">2つのプラン</p>
        <h2>目的で選ぶ。料金は税別と税込を並べています。</h2>
        <div className="plan-grid plan-cards">
          {PLANS.map((plan) => (
            <article className={plan.id === "fullset" ? "plan plan-full" : "plan"} key={plan.id}>
              <p className="kicker">{plan.id === "fullset" ? "おすすめ" : plan.summary}</p>
              <h3 className="name">{plan.name}</h3>
              <p className="price">{yen.format(plan.priceEx)}円</p>
              <p className="price-sub">税別／税込{yen.format(plan.priceIn)}円</p>
              <ul>
                <li>おすすめの人：{plan.forWhom}</li>
                <li>ひな形・解説：{plan.materials}</li>
                <li>{plan.review}</li>
                <li>レビュー目安：{plan.id === "pack" ? "受け取ってから10日" : "受け取ってから1か月"}</li>
                <li>支払方法：銀行振込・前払い</li>
              </ul>
              <a className={plan.id === "fullset" ? "btn btn-light" : "btn btn-navy"} href={`#apply-${plan.id}`}>
                このプランで申し込む
              </a>
            </article>
          ))}
        </div>
        <div className="compare-wrap compare-desktop">
          <table className="compare">
            <caption>お支払いは、どちらも銀行振込（{PROVIDER}からの請求書による前払い）のみです。</caption>
            <thead>
              <tr>
                <th scope="col">比べる点</th>
                <th scope="col">{pack.name}</th>
                <th className="col-rec" scope="col">
                  {full.name}
                  <span className="rec-badge">おすすめ</span>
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
                <th scope="row">おすすめの人</th>
                <td>{pack.forWhom}</td>
                <td className="col-rec">{full.forWhom}</td>
              </tr>
              <tr>
                <th scope="row">提供ひな形・解説</th>
                <td>{pack.materials}</td>
                <td className="col-rec">{full.materials}</td>
              </tr>
              <tr>
                <th scope="row">レビュー範囲</th>
                <td>{pack.review}。主な相談先は{pack.audience}。</td>
                <td className="col-rec">
                  {full.review}。主な相談先は{full.audience}。
                </td>
              </tr>
              <tr>
                <th scope="row">レビュー目安</th>
                <td>受け取ってから10日</td>
                <td className="col-rec">受け取ってから1か月</td>
              </tr>
              <tr>
                <th scope="row">支払方法</th>
                <td>銀行振込・前払い</td>
                <td className="col-rec">銀行振込・前払い</td>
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
        <div className="pack-block">
          <p className="kicker">プラン比較の補足</p>
          <h3>事業計画パックは、この3枚のどれか1つ。</h3>
          <p>新規開拓フルセットは、まだ取引のない金融機関へ初めて持ち込む一式です。パックの3種とは別の商品です。</p>
          <KindCards />
        </div>
        <p className="disclaimer">
          ※{pack.name} {priceLabel(pack.priceEx, pack.priceIn)}／{full.name} {priceLabel(full.priceEx, full.priceIn)}。{DISCLAIMER}
        </p>
      </section>

      <section className="wrap" id="flow">
        <p className="kicker">お申込みから納品まで</p>
        <h2>5つのステップで、レビューまで届きます。</h2>
        <ol className="step-flow">
          {STEPS.map((step) => (
            <li className="step-card" key={step.no}>
              <span className="step-no">{step.no}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        <p className="fine">キャンセルは、ひな形のお渡し前は全額ご返金します。お渡し後のご返金はいたしかねます。公式LINE「{LINE_NAME}」で「パック申込」または「フルセット申込」と送っていただいても受け付けます。</p>
      </section>

      <section className="wrap" id="diagnosis">
        <p className="kicker">公式LINE</p>
        <h2>質問も、無料の目安も、かばんたろうへ。</h2>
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
              <span>{LINE_ID}　1対1のトークです。</span>
            </p>
            <ul className="chip-row">
              <li>
                <strong>無料の借入診断</strong>
                <p>「診断」と送り、万円単位で5つの数字（総資産、純資産、長期借入金、減価償却費、税引前当期純利益）を添えると、自己資本比率・債務償還年数・借入の上限の目安をお返しします。</p>
              </li>
              <li>
                <strong>物件からの目安</strong>
                <p>所在地は市区町村まで。2026年12月時点の目安です。融資の可否と条件は、審査で決まります。</p>
              </li>
            </ul>
            <p>
              <a className="btn btn-navy" href={LINE_URL}>
                公式LINE「{LINE_NAME}」を開く
              </a>
            </p>
            <p className="fine">マイナンバー、口座番号、身分証は送らないでください。</p>
          </div>
        </aside>
      </section>

      <section className="wrap" id="faq">
        <p className="kicker">よくある質問</p>
        <h2>申し込む前に。</h2>
        <div className="faq">
          <details>
            <summary>資料を代わりに作ってもらえますか。</summary>
            <p>作成の代行や代筆はお受けしていません。ひな形をお渡しし、ご本人が記入した資料をレビューします。</p>
          </details>
          <details>
            <summary>融資が通ることを約束してもらえますか。</summary>
            <p>できません。{DISCLAIMER}金額や金利も、金融機関の審査で決まります。</p>
          </details>
          <details>
            <summary>支払いはどのようにしますか。</summary>
            <p>銀行振込（{PROVIDER}からの請求書による前払い）のみです。ご入金の確認後に、ひな形をお渡しします。</p>
          </details>
          <details>
            <summary>キャンセルはできますか。</summary>
            <p>ひな形・記入例・解説スライドをお渡しする前であれば、全額返金します。お渡し後の返金はいたしません。</p>
          </details>
          <details>
            <summary>どのくらいで戻ってきますか。</summary>
            <p>ご記入済みの資料を受け取ってから、事業計画パックは10日、新規開拓フルセットは1か月が目安です。</p>
          </details>
          <details>
            <summary>創業前でも申し込めますか。</summary>
            <p>事業計画パックの「公庫の創業計画書」でお受けします。正式な様式への記入はご本人です。</p>
          </details>
        </div>
      </section>

      <section className="finale">
        <div className="finale-inner finale-grid">
          <div className="mascot-frame">
            <img
              src="/images/kabanmochi-goal.webp"
              alt="アパートと金色の鍵の前で、片手を上げて革のかばんを持つかばんもち"
              width={800}
              height={800}
              loading="lazy"
            />
          </div>
          <div>
            <p className="kicker">次の一歩</p>
            <h2>かばんの中身を、そろえましょう。</h2>
            <div className="speech">
              <img src="/images/kabanmochi-icon.webp" alt="" width={480} height={480} loading="lazy" />
              <p>
                かばんの中身、そろいました。いってらっしゃいませ。
                <span>レビューの最後に、かばんはこの一言でお見送りします。</span>
              </p>
            </div>
            <div className="hero-actions" style={{ marginTop: "1rem" }}>
              <a className="btn btn-light" href="/apply">
                銀行振込で申し込む（3分）
              </a>
              <a className="btn btn-line" href={LINE_URL}>
                公式LINE「{LINE_NAME}」{LINE_ID}
              </a>
            </div>
            <p className="fine">※{DISCLAIMER}</p>
          </div>
        </div>
      </section>

      <section className="wrap wrap-narrow" id="apply">
        <ApplyForm />
      </section>
    </>
  );
}
