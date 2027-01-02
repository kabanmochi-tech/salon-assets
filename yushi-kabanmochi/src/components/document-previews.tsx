import { LIGHT_CHOICES, PREMIUM_DOCS, SAMPLE_LABEL, type LightChoiceId, type PremiumDocId } from "@/lib/deliverables";

function SampleTag() {
  return <p className="sheet-tag">{SAMPLE_LABEL}</p>;
}

function LightPreview({ id }: { id: LightChoiceId }) {
  if (id === "koko-startup") {
    return (
      <div className="doc-page">
        <div className="doc-head">
          <span>創業計画書</span>
          <strong>サンプル商事</strong>
          <em>日本政策金融公庫向け</em>
        </div>
        <dl className="doc-dl">
          <div>
            <dt>創業の動機</dt>
            <dd>空き室を直して貸す</dd>
          </div>
          <div>
            <dt>必要な資金</dt>
            <dd>設備1,200万円／運転300万円</dd>
          </div>
          <div>
            <dt>返済の原資</dt>
            <dd>家賃から経費を引いた残り</dd>
          </div>
        </dl>
        <p className="doc-foot">2点目：事業計画</p>
      </div>
    );
  }
  if (id === "shinkin-equipment") {
    return (
      <div className="doc-page">
        <div className="doc-head">
          <span>設備資金の事業計画書</span>
          <strong>サンプル商事</strong>
          <em>信用金庫・信用組合向け</em>
        </div>
        <table className="doc-table">
          <caption>金額は見本です</caption>
          <thead>
            <tr>
              <th scope="col">項目</th>
              <th scope="col">1年</th>
              <th scope="col">3年</th>
              <th scope="col">5年</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">家賃収入</th>
              <td>480</td>
              <td>510</td>
              <td>528</td>
            </tr>
            <tr>
              <th scope="row">返済額</th>
              <td>216</td>
              <td>216</td>
              <td>216</td>
            </tr>
            <tr>
              <th scope="row">返済後</th>
              <td>84</td>
              <td>102</td>
              <td>114</td>
            </tr>
          </tbody>
        </table>
        <p className="doc-foot">2点目：資金使途・返済の表</p>
      </div>
    );
  }
  return (
    <div className="doc-page">
      <div className="doc-head">
        <span>運転資金の事業計画書</span>
        <strong>サンプル商事</strong>
        <em>信用金庫・信用組合向け</em>
      </div>
      <table className="doc-table">
        <caption>金額は見本です</caption>
        <thead>
          <tr>
            <th scope="col">月</th>
            <th scope="col">入金</th>
            <th scope="col">支払</th>
            <th scope="col">残高</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">4月</th>
            <td>42</td>
            <td>31</td>
            <td>68</td>
          </tr>
          <tr>
            <th scope="row">5月</th>
            <td>42</td>
            <td>38</td>
            <td>72</td>
          </tr>
          <tr>
            <th scope="row">6月</th>
            <td>40</td>
            <td>29</td>
            <td>83</td>
          </tr>
        </tbody>
      </table>
      <p className="doc-foot">2点目：資金繰り・返済の表</p>
    </div>
  );
}

function PremiumPreview({ id }: { id: PremiumDocId }) {
  if (id === "profile") {
    return (
      <div className="doc-page">
        <div className="doc-head">
          <span>法人概要書</span>
          <strong>サンプル商事株式会社</strong>
          <em>会社紹介シート</em>
        </div>
        <dl className="doc-dl">
          <div>
            <dt>事業の柱</dt>
            <dd>賃貸住宅の保有と運営</dd>
          </div>
          <div>
            <dt>強み</dt>
            <dd>空室を短期間で埋めた運営</dd>
          </div>
          <div>
            <dt>相談の目的</dt>
            <dd>初めての金融機関との取引開始</dd>
          </div>
        </dl>
      </div>
    );
  }
  if (id === "highlight") {
    return (
      <div className="doc-page">
        <p className="doc-kicker">直近3期のハイライト</p>
        <table className="doc-table">
          <caption>金額は見本です。単位は万円</caption>
          <thead>
            <tr>
              <th scope="col">項目</th>
              <th scope="col">前期</th>
              <th scope="col">今期</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">売上</th>
              <td>4,820</td>
              <td>5,140</td>
            </tr>
            <tr>
              <th scope="row">営業利益</th>
              <td>1,260</td>
              <td>1,410</td>
            </tr>
            <tr>
              <th scope="row">減価償却</th>
              <td>680</td>
              <td>710</td>
            </tr>
          </tbody>
        </table>
        <ul className="doc-points">
          <li>空室期間が短い</li>
          <li>修繕を計画的に実施</li>
        </ul>
      </div>
    );
  }
  if (id === "plan") {
    return (
      <div className="doc-page">
        <p className="doc-kicker">5年の収支シミュレーション</p>
        <table className="doc-table">
          <caption>金額は見本です。単位は万円</caption>
          <thead>
            <tr>
              <th scope="col">項目</th>
              <th scope="col">1年</th>
              <th scope="col">3年</th>
              <th scope="col">5年</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">売上</th>
              <td>5,140</td>
              <td>5,420</td>
              <td>5,610</td>
            </tr>
            <tr>
              <th scope="row">返済原資</th>
              <td>1,980</td>
              <td>2,140</td>
              <td>2,260</td>
            </tr>
            <tr>
              <th scope="row">借入残高</th>
              <td>8,640</td>
              <td>6,120</td>
              <td>3,480</td>
            </tr>
          </tbody>
        </table>
        <svg className="sheet-bars" viewBox="0 0 240 78" role="img" aria-label="見本の棒グラフ。返済原資が1年、3年、5年の順に少しずつ高くなる">
          <rect x="22" y="36" width="40" height="24" rx="4" fill="#c8bfb2" />
          <rect x="100" y="22" width="40" height="38" rx="4" fill="#c4a46a" />
          <rect x="178" y="10" width="40" height="50" rx="4" fill="#12263a" />
          <text x="28" y="74" fill="#5c564c" fontSize="12">
            1年
          </text>
          <text x="106" y="74" fill="#5c564c" fontSize="12">
            3年
          </text>
          <text x="184" y="74" fill="#5c564c" fontSize="12">
            5年
          </text>
        </svg>
      </div>
    );
  }
  if (id === "assets") {
    return (
      <div className="doc-page">
        <p className="doc-kicker">所有物件と借入</p>
        <table className="doc-table">
          <caption>物件名と金額は見本です</caption>
          <thead>
            <tr>
              <th scope="col">物件</th>
              <th scope="col">戸数</th>
              <th scope="col">家賃</th>
              <th scope="col">借入残</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">A棟</th>
              <td>8</td>
              <td>62</td>
              <td>2,140</td>
            </tr>
            <tr>
              <th scope="row">B棟</th>
              <td>6</td>
              <td>48</td>
              <td>1,680</td>
            </tr>
            <tr>
              <th scope="row">合計</th>
              <td>14</td>
              <td>110</td>
              <td>3,820</td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }
  if (id === "funds") {
    return (
      <div className="doc-page doc-split">
        <div>
          <p className="doc-kicker">資金の使い道</p>
          <ul className="doc-points">
            <li>物件の取得 2,400万円</li>
            <li>諸費用 180万円</li>
            <li>予備 120万円</li>
          </ul>
        </div>
        <div>
          <p className="doc-kicker">返済の原資</p>
          <ul className="doc-points">
            <li>満室時の家賃</li>
            <li>空室時の残り</li>
            <li>返済後に残る金額</li>
          </ul>
        </div>
      </div>
    );
  }
  return (
    <div className="doc-page">
      <p className="doc-kicker">想定される問い</p>
      <ol className="doc-qa">
        <li>空室が続いたとき、返済はどの数字で見るか</li>
        <li>今回の資金を、何に使うか</li>
        <li>既存の借入と、どう重なるか</li>
      </ol>
      <ul className="sheet-check">
        <li>法人概要書</li>
        <li>決算のハイライト</li>
        <li>事業計画書</li>
        <li>物件と借入の一覧</li>
      </ul>
    </div>
  );
}

export function LightChoiceCards() {
  return (
    <ol className="choice-docs">
      {LIGHT_CHOICES.map((item) => (
        <li key={item.id}>
          <p className="choice-pick">3つから1つを選択</p>
          <span className="no">{item.no}</span>
          <h3>
            {item.id === "koko-startup" ? (
              item.title
            ) : (
              <>
                信金・信組に持っていく
                <br />
                {item.id === "shinkin-equipment" ? "設備資金の事業計画" : "運転資金の事業計画"}
              </>
            )}
          </h3>
          <p className="choice-aud">{item.audience}</p>
          <p className="choice-count">{item.countLabel}</p>
          <ul className="choice-list">
            {item.docs.map((doc) => (
              <li key={doc}>{doc}</li>
            ))}
          </ul>
          <SampleTag />
          <LightPreview id={item.id} />
        </li>
      ))}
    </ol>
  );
}

export function PremiumDocCards() {
  return (
    <ol className="premium-docs">
      {PREMIUM_DOCS.map((item) => (
        <li key={item.id}>
          <article className="sheet">
            <SampleTag />
            <p className="sheet-no">{item.no}</p>
            <h3>{item.title}</h3>
            <p className="sheet-lead">{item.text}</p>
            <PremiumPreview id={item.id} />
          </article>
        </li>
      ))}
    </ol>
  );
}

export function HeroDocStack() {
  return (
    <div className="hero-docs">
      <p className="hero-docs-label">仕上がりのイメージ（見本）</p>
      <ol className="hero-doc-list">
        <li>
          <span>01</span>
          法人概要書
        </li>
        <li>
          <span>03</span>
          事業計画書
        </li>
        <li>
          <span>05</span>
          資金使途
        </li>
      </ol>
      <article className="hero-paper">
        <p className="sheet-tag">{SAMPLE_LABEL}</p>
        <span>01</span>
        <strong>法人概要書・会社紹介シート</strong>
        <em>サンプル商事株式会社</em>
        <dl className="doc-dl">
          <div>
            <dt>事業</dt>
            <dd>賃貸住宅の保有と運営</dd>
          </div>
          <div>
            <dt>提出先</dt>
            <dd>初めて相談する金融機関</dd>
          </div>
        </dl>
        <table className="doc-table">
          <caption>金額は見本です。単位は万円</caption>
          <tbody>
            <tr>
              <th scope="row">売上</th>
              <td>5,140</td>
            </tr>
            <tr>
              <th scope="row">返済原資</th>
              <td>1,980</td>
            </tr>
          </tbody>
        </table>
      </article>
    </div>
  );
}
