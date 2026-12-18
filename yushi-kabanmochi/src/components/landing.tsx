import { ApplyForm } from "@/components/apply-form";
import { DISCLAIMER, LINE_ID, LINE_NAME, LINE_URL, PLANS, PROVIDER, priceLabel } from "@/lib/public";

export function Landing() {
  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <div className="seal" aria-hidden="true">
            SK
            <br />
            LIBRA
          </div>
          <h1>
            融資の
            <br />
            かばんもち
          </h1>
          <p className="lede">
            金融機関に持っていく資料を、あなたのかばんに。担当者が稟議を書きやすい資料を、ご自身でそろえるためのひな形と、かばんのレビューをお届けします。
          </p>
          <div className="hero-actions">
            <a className="btn btn-light" href="#plans">
              2つのプランを見る
            </a>
            <a className="btn btn-line" href="#apply">
              申し込む
            </a>
          </div>
          <p className="provider-line">提供：{PROVIDER}</p>
          <p className="disclaimer">※{DISCLAIMER}</p>
        </div>
      </section>

      <section className="wrap" id="worries">
        <p className="kicker">よくある悩み</p>
        <h2>融資のご相談で、こんなところで止まっていませんか。</h2>
        <p className="section-lead">
          かばん自身も、同じところで何度も悩んできました。「何を、どうお見せするか」で、担当の方の進めやすさが変わると感じています。
        </p>
        <ol className="worry-list">
          <li>
            <span className="index">01</span>
            <div>
              <h3>何を出せばいいか分からない</h3>
              <p>表紙、事業計画、返済の表。金融機関に持っていく資料の形が見えない。</p>
            </div>
          </li>
          <li>
            <span className="index">02</span>
            <div>
              <h3>数字をどう伝えればいいか</h3>
              <p>家賃の根拠、空室が出たときの返済、赤字の期の説明。聞かれる前に答えを用意できない。</p>
            </div>
          </li>
          <li>
            <span className="index">03</span>
            <div>
              <h3>初めての金融機関に何を持っていくか</h3>
              <p>取引のない信用金庫・信用組合・地方銀行に、どんな一式を持ち込めば話が進むのか分からない。</p>
            </div>
          </li>
        </ol>
      </section>

      <section className="wrap" id="service">
        <p className="kicker">サービス概要</p>
        <h2>ご自身での資料づくりを、ひな形とレビューで伴走します。</h2>
        <p className="section-lead">
          資料を代わりにお作りすることはできません。そのぶん、実際にお出ししてきた資料の型をお渡しし、ご記入いただいたものを、かばんが一つひとつ拝見します。資料の作成者はご本人です。
        </p>
        <ol className="steps step-list">
          <li className="panel">
            <span className="index">01</span>
            <h3>ひな形をお渡しする</h3>
            <p>Excelのひな形、記入例、書き方の解説スライドの3点をお渡しします。</p>
          </li>
          <li className="panel">
            <span className="index">02</span>
            <h3>入力シートを埋める</h3>
            <p>解説を見ながら、黄色い入力シートにご自身の数字と言葉を書きます。手入力でも進められます。</p>
          </li>
          <li className="panel">
            <span className="index">03</span>
            <h3>拝見してお返しする</h3>
            <p>直すとよいところ、さらに良くなるところ、面談でお伝えしたい強みをお返しします。</p>
          </li>
        </ol>
        <ul className="deliver">
          <li>
            <h3>ひな形（Excel）</h3>
            <p>表紙の良い点、資金の使い道、立地と需要をまとめる事業概要など、お出ししてきた流れを記入しやすい形にしています。</p>
          </li>
          <li>
            <h3>記入例（Excel）</h3>
            <p>架空の数字で、提出前チェックが通る状態にしてあります。迷ったときに見比べられます。</p>
          </li>
          <li>
            <h3>解説スライド</h3>
            <p>入力のまとまりごとに、金融機関が見る点、よくある失敗、書き方の例を載せています。</p>
          </li>
        </ul>
        <p>
          ご自身で作った資料がある方は、ひな形を使わず、そのまま送っていただいても同じ観点で拝見します。提出前は「提出前チェック」の✗を0にしてからお送りください。1回のレビューで仕上げまで進められます。
        </p>
      </section>

      <section className="wrap" id="record">
        <p className="kicker">かばんの実績</p>
        <h2>自作の資料で、融資のご相談を重ねてきました。</h2>
        <p className="section-lead">
          ひな形の中身は、信用金庫や日本政策金融公庫へのご相談で、実際にお出ししてきた自作の資料がもとになっています。金融機関の皆さまに支えていただき、賃貸業を続けてこられました。
        </p>
        <ul className="stats">
          <li>
            <strong>45室</strong>
            <span>保有している部屋の数。2024年から本格的に始めて約2年。</span>
          </li>
          <li>
            <strong>3,300万円</strong>
            <span>満室時の家賃収入（年間）。すべての部屋が埋まったときの年額。</span>
          </li>
          <li>
            <strong>8,400万円</strong>
            <span>信用金庫でご承認いただいた融資の合計。3つの信用金庫で計5件。</span>
          </li>
          <li>
            <strong>1,100万円</strong>
            <span>日本政策金融公庫でご承認いただいた融資の合計。運転資金2件。</span>
          </li>
        </ul>
        <div className="two stack">
          <article className="panel">
            <h3>保証協会を使わない融資から</h3>
            <p>いわゆるプロパーの融資でスタートし、信用金庫・信用組合・日本政策金融公庫より先にご相談を進めていただきました。</p>
          </article>
          <article className="panel">
            <h3>赤字の期でも、取引のない先でも</h3>
            <p>
              決算1期目が赤字のときに、日本政策金融公庫から運転資金1,000万円をご承認いただきました。取引のなかった信用金庫には、土地の購入と建物の建築をあわせて6,800万円のご相談をし、ご承認いただきました。神奈川銀行、川崎信用金庫、湘南信用金庫ともお取引のご縁をいただきました。
            </p>
          </article>
        </div>
        <p className="fine">実績はかばん自身の相談結果であり、同じ条件になるお約束ではありません。※{DISCLAIMER}</p>
      </section>

      <section className="wrap" id="plans">
        <p className="kicker">プラン</p>
        <h2>目的に合わせて、2つからお選びください。</h2>
        <div className="plan-grid">
          {PLANS.map((plan) => (
            <article className={plan.id === "fullset" ? "plan plan-full" : "plan"} key={plan.id}>
              <p className="kicker">{plan.summary}</p>
              <h3 className="name">{plan.name}</h3>
              <p className="price">{new Intl.NumberFormat("ja-JP").format(plan.priceEx)}円</p>
              <p className="price-sub">税別／税込{new Intl.NumberFormat("ja-JP").format(plan.priceIn)}円</p>
              <p>{plan.forWhom}</p>
              <ul>
                <li>主な相談先：{plan.audience}</li>
                <li>そろう資料：{plan.materials}</li>
                <li>{plan.review}</li>
                <li>期間の目安：{plan.period}</li>
              </ul>
              <a className={plan.id === "fullset" ? "btn btn-light" : "btn btn-navy"} href={`#apply-${plan.id}`}>
                このプランで申し込む
              </a>
            </article>
          ))}
        </div>
        <p className="disclaimer">
          ※{PLANS.map((plan) => `${plan.name} ${priceLabel(plan.priceEx, plan.priceIn)}`).join("／")}。{DISCLAIMER}
        </p>

        <h3 className="stack">資金の種類に合わせたパターン</h3>
        <p>迷ったら、お申込みのときに資金の内容を伺い、合いそうなパターンをご一緒に考えます。</p>
        <ul className="pattern-list">
          <li>
            <strong>事業計画パック・設備資金</strong>
            <p>物件の購入、建築、リフォームの資金。</p>
          </li>
          <li>
            <strong>事業計画パック・運転資金</strong>
            <p>修繕、入居の促進、税金の支払いなど、事業を回すための資金。</p>
          </li>
          <li>
            <strong>事業計画パック・公庫の創業計画書</strong>
            <p>創業前の方。公庫の正式な様式はご本人が記入し、補足資料で裏づけます。</p>
          </li>
          <li>
            <strong>新規開拓フルセット・設備資金 / 運転資金</strong>
            <p>まだ取引のない金融機関へ、初めて持ち込むときの一式です。</p>
          </li>
        </ul>
      </section>

      <section className="wrap" id="flow">
        <p className="kicker">お申込みから納品まで</p>
        <h2>受付、ご記入、レビュー1回。</h2>
        <ol className="flow">
          <li>
            <span className="flow-no">1</span>
            <div>
              <h3>お申込み</h3>
              <p>このページのフォームから送信します。公式LINE「{LINE_NAME}」で「パック申込」または「フルセット申込」と送っていただいても受け付けます。</p>
            </div>
          </li>
          <li>
            <span className="flow-no">2</span>
            <div>
              <h3>受付とご請求</h3>
              <p>2営業日以内にご連絡します。お受けできる場合は、{PROVIDER}から請求書をお送りします。お支払いは前払いです。</p>
            </div>
          </li>
          <li>
            <span className="flow-no">3</span>
            <div>
              <h3>3点のお渡し</h3>
              <p>ご入金を確認したら、Excelのひな形・記入例・解説スライドをお送りします。</p>
            </div>
          </li>
          <li>
            <span className="flow-no">4</span>
            <div>
              <h3>ご記入とご提出</h3>
              <p>入力シートをご記入ください。「提出前チェック」の✗が0になりましたら、ファイルをお送りください。自作の資料でも構いません。</p>
            </div>
          </li>
          <li>
            <span className="flow-no">5</span>
            <div>
              <h3>レビュー1回</h3>
              <p>受け取った日から、事業計画パックは10日、新規開拓フルセットは1か月を目安に、直すとよいところ・良くなるところ・強みをお返しします。</p>
            </div>
          </li>
        </ol>
        <p>キャンセルは、ひな形のお渡し前は全額ご返金します。お渡し後のご返金はいたしかねます。</p>
        <figure className="quote">
          <p>かばんの中身、そろいました。いってらっしゃいませ。</p>
          <span>レビューの最後に、かばんはこの一言でお見送りします。</span>
        </figure>
      </section>

      <section className="wrap" id="scope">
        <p className="kicker">あらかじめお伝えしたいこと</p>
        <h2>お手伝いできることと、お引き受けできないこと。</h2>
        <ul className="ban-list">
          <li>
            <h3>かばんがお手伝いできること</h3>
            <ul>
              <li>ひな形・記入例・解説スライドのご提供</li>
              <li>ご本人が作られた資料のレビューと助言（1回）</li>
              <li>面談でお伝えしたい強みのご提案</li>
            </ul>
          </li>
          <li>
            <h3>申し訳ありませんが、できないこと</h3>
            <ul>
              <li>資料の作成代行、正式な様式への代筆（行政書士など専門家の領域です）</li>
              <li>決算書・申告書の作成（税理士の先生の領域です）</li>
              <li>金融機関のご紹介、申込の代理、面談への同席</li>
              <li>融資の実行・金額・金利のお約束</li>
            </ul>
          </li>
        </ul>
        <p>そのぶん、ご自身の言葉で説明できる資料になるよう、ひな形とレビューで精いっぱいお手伝いします。</p>
      </section>

      <section className="wrap" id="diagnosis">
        <p className="kicker">まずは無料で</p>
        <h2>公式LINEで、無料の目安もご用意しています。</h2>
        <div className="two">
          <article className="panel">
            <h3>無料の借入診断</h3>
            <p>どなたでも。直近の決算書か試算表から、万円単位で5つの数字（総資産、純資産、長期借入金、減価償却費、税引前当期純利益）を公式LINEへ送ると、自己資本比率、債務償還年数、借入の上限の目安をお返しします。</p>
            <p>始め方：公式LINE「{LINE_NAME}」に「診断」と送る。</p>
          </article>
          <article className="panel">
            <h3>物件からの目安</h3>
            <p>物件情報（所在地は市区町村まで）を、公式LINE「{LINE_NAME}」（{LINE_ID}）の1対1のトークでお送りください。金融機関候補の目安をお返しします。</p>
            <p>2026年12月時点の目安です。実際の融資可否・条件は審査で決まります。</p>
          </article>
        </div>
        <p>
          <a className="btn btn-navy" href={LINE_URL}>
            公式LINE「{LINE_NAME}」を開く
          </a>
        </p>
        <p className="fine">マイナンバー、口座番号、身分証など、目安の算出に要らない情報は送らないでください。</p>
      </section>

      <section className="wrap" id="faq">
        <p className="kicker">よくある質問</p>
        <h2>申し込む前に。</h2>
        <div className="faq">
          <details>
            <summary>資料を代わりに作ってもらえますか。</summary>
            <p>作成の代行や代筆はお受けしていません。ひな形をお渡しし、ご本人が記入した資料をレビューします。自作の資料だけを見てほしい場合も、同じ観点で拝見します。</p>
          </details>
          <details>
            <summary>融資が通ることを約束してもらえますか。</summary>
            <p>できません。{DISCLAIMER}金額や金利も、金融機関の審査で決まります。</p>
          </details>
          <details>
            <summary>支払いはどのようにしますか。</summary>
            <p>標準は銀行振込の前払いです。内容確認後、{PROVIDER}から請求書をお送りします。クレジットカードをご希望の場合はフォームでその旨をお選びください。決済リンクを用意できているときは受付完了画面にボタンを出します。用意前は、リンクを個別にお送りします。</p>
          </details>
          <details>
            <summary>キャンセルはできますか。</summary>
            <p>ひな形・記入例・解説スライドをお渡しする前であれば、全額返金します。お渡し後の返金はいたしません。</p>
          </details>
          <details>
            <summary>どのくらいで戻ってきますか。</summary>
            <p>ご記入済みの資料を受け取ってから、事業計画パックは10日、新規開拓フルセットは1か月が目安です。受付のご連絡は2営業日以内です。</p>
          </details>
          <details>
            <summary>創業前でも申し込めますか。</summary>
            <p>事業計画パックの「公庫の創業計画書」でお受けします。正式な様式への記入はご本人にお願いし、補足資料とレビューで伴走します。</p>
          </details>
          <details>
            <summary>プランで迷っています。</summary>
            <p>近い方を選んで、相談内容に迷っている旨と資金の中身をお書きください。確認の連絡で、合いそうなパターンをご一緒に考えます。</p>
          </details>
          <details>
            <summary>レビューに、何を送ってはいけませんか。</summary>
            <p>マイナンバー、口座番号、身分証の画像は不要です。送らないでください。決算の数字や物件の概要など、資料の確認に必要な範囲でお預かりします。</p>
          </details>
        </div>
      </section>

      <section className="wrap wrap-narrow" id="apply">
        <ApplyForm />
      </section>
    </>
  );
}
