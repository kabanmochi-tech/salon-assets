import { DISCLAIMER, NOTE_RECORD_URL } from "@/lib/public";

const YEARS = [
  { year: "2023年", rooms: "1室", rent: "年98万円", width: "3%" },
  { year: "2024年", rooms: "10室", rent: "年851万円", width: "26%" },
  { year: "2025年", rooms: "27室", rent: "年2,034万円", width: "61%" },
  { year: "2026年", rooms: "44室", rent: "年3,205万円", width: "96%" },
] as const;

const PORTFOLIO = [
  {
    name: "一棟アパート7棟",
    tone: "apt",
    highlights: [
      ["物件価格", "約3億735万円"],
      ["借入", "約3億595万円（約99.5%）"],
      ["税引前CF", "年984万円"],
      ["CCR", "約43%（約2.3年）"],
    ],
  },
  {
    name: "築古戸建て3戸",
    tone: "house",
    highlights: [
      ["物件価格", "約950万円"],
      ["借入", "約1,100万円"],
      ["税引前CF", "年約175万円"],
      ["表面利回り", "33.2%"],
    ],
  },
  {
    name: "全体合算・10物件",
    tone: "all",
    highlights: [
      ["物件価格", "約3億1,685万円"],
      ["借入", "約3億1,695万円（約100%）"],
      ["税引前CF", "年約1,159万円"],
      ["CCR", "約52.5%（約1.9年）"],
    ],
  },
] as const;

const ROWS: { label: string; apt: string; house: string; all: string }[] = [
  { label: "物件価格", apt: "約3億735万円", house: "約950万円", all: "約3億1,685万円" },
  {
    label: "借入",
    apt: "約3億595万円（約99.5%）",
    house: "約1,100万円",
    all: "約3億1,695万円（約100%）",
  },
  {
    label: "借入の内訳",
    apt: "7棟中5棟フルローン。残2棟は約99%と約87%",
    house: "オーバーローン 120%・250%・無借入",
    all: "アパートと戸建てを合算",
  },
  { label: "満室家賃", apt: "年2,868万円", house: "年約315万円", all: "年約3,183万円（45室で3,325万円）" },
  { label: "表面利回り", apt: "9.3%", house: "33.2%（54.0%・39.4%・21.8%）", all: "10.0%" },
  { label: "実質利回り", apt: "8.4%", house: "—", all: "9.0%" },
  { label: "返済比率", apt: "55.7%", house: "—", all: "53.6%" },
  { label: "税引前CF", apt: "年984万円（CF率 3.2%）", house: "年約175万円", all: "年約1,159万円（CF率 3.7%）" },
  { label: "ROI", apt: "6.2%（元金返済 年約933万円）", house: "—", all: "6.9%" },
  { label: "自己資金", apt: "約2,291万円（価格の約7.5%、諸経費7%込）", house: "約−84万円（諸経費込）", all: "約2,208万円" },
  { label: "CCR", apt: "約43%（回収 約2.3年）", house: "—", all: "約52.5%（回収 約1.9年）" },
];

const AREAS = [
  { label: "千葉 27室", width: "61%", note: "44室のうち" },
  { label: "東京 9室", width: "20%", note: "稼働100%" },
  { label: "福島 8室", width: "18%", note: "稼働100%" },
] as const;

const ROADS = [
  { label: "国道16号線の内側 19室", width: "43%" },
  { label: "圏央道の内側 17室", width: "39%" },
  { label: "圏央道の外側 8室", width: "18%" },
] as const;

const GAINS = [
  ["千葉の新築アパート", "7,455万円", "1億30万円", "+2,574万円"],
  ["福島の築古アパート", "2,640万円", "4,488万円", "+1,848万円"],
  ["東京のアパート", "1億900万円", "1億2,550万円", "+1,650万円"],
] as const;

const EXITS = [
  { when: "今すぐ", total: "約1億1,800万円", profit: "約9,607万円", profitH: 43, equityH: 10 },
  { when: "1年後", total: "約1億4,000万円", profit: "約1億1,776万円", profitH: 53, equityH: 10 },
  { when: "5年後", total: "約2億2,700万円", profit: "約2億452万円", profitH: 92, equityH: 10 },
  { when: "10年後", total: "約3億3,500万円", profit: "約3億1,297万円", profitH: 140, equityH: 10 },
] as const;

export function RecordVisuals() {
  return (
    <div className="record-figures">
      <article className="chart-card">
        <p className="kicker">図表1</p>
        <h3>3年で1室から45室。満室想定家賃は約34倍。</h3>
        <p className="record-point">年98万円 → 3,325万円（45室）</p>
        <ul className="year-list">
          {YEARS.map((item) => (
            <li key={item.year}>
              <div className="year-meta">
                <strong>{item.year}</strong>
                <span className="room-badge">{item.rooms}</span>
              </div>
              <div className="year-track" aria-hidden="true">
                <span className="year-bar" style={{ width: item.width }} />
              </div>
              <b>{item.rent}</b>
            </li>
          ))}
          <li>
            <div className="year-meta">
              <strong>45室の場合</strong>
              <span className="room-badge">+1戸</span>
            </div>
            <div className="year-track" aria-hidden="true">
              <span className="year-bar year-bar-goal" style={{ width: "100%" }} />
            </div>
            <b>年3,325万円</b>
          </li>
        </ul>
        <p className="fine">2026年は44室で年3,205万円。12月取得予定の1戸を足すと45室、年3,325万円です。棒の長さは、45室の年3,325万円を100%にしたときの満室想定家賃です。2023年は短いので、金額は棒の外に書いています。</p>
      </article>

      <article className="chart-card">
        <p className="kicker">図表2</p>
        <h3>アパート7棟、築古戸建て3戸、全体10物件。</h3>
        <div className="port-cards">
          {PORTFOLIO.map((card) => (
            <section className={`port-card port-${card.tone}`} key={card.name}>
              <h4>{card.name}</h4>
              <dl>
                {card.highlights.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
        <div className="record-scroll">
          <table className="record-table">
            <thead>
              <tr>
                <th scope="col">項目</th>
                <th scope="col">アパート7棟</th>
                <th scope="col">築古戸建て3戸</th>
                <th scope="col">全体10物件</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => (
                <tr key={row.label}>
                  <th scope="row">{row.label}</th>
                  <td>{row.apt}</td>
                  <td>{row.house}</td>
                  <td>{row.all}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="fine">空欄は、その区分だけでは出していない数字です。表が画面より広いときは、表の中だけ横に送れます。</p>
        <ul className="result-list">
          <li>
            <strong>戸建ては、資産の約3%で全体CFの約15%</strong>
            <span>自己資金は諸経費込みで約−84万円。表面利回り33.2%です。</span>
          </li>
          <li>
            <strong>12月取得予定の戸建て</strong>
            <span>売価約800万円に対し、土地の積算約1,529万円。リフォーム込み約950万円のオーバーローンをご承認いただきました。</span>
          </li>
        </ul>
      </article>

      <article className="chart-card">
        <p className="kicker">図表3</p>
        <h3>高利回りの戸建てと、新築・築浅アパートの2本柱。</h3>
        <div className="pillar-grid">
          <section>
            <p className="kicker">柱1</p>
            <h4>築古戸建て</h4>
            <p>毎月の手元資金を下支えします。資産の約3%で、全体の税引前CFの約15%。土地の積算が売価を上回る物件です。</p>
          </section>
          <section>
            <p className="kicker">柱2</p>
            <h4>新築・築浅アパート</h4>
            <p>長い期間の安定と、出口の価格を担います。築5年未満が25室で、全体の57%です。</p>
          </section>
        </div>
        <h4>44室のエリア</h4>
        <ul className="hbar-list">
          {AREAS.map((item) => (
            <li key={item.label}>
              <span>
                {item.label}
                <small>{item.note}</small>
              </span>
              <span className="year-track" aria-hidden="true">
                <span className="year-bar" style={{ width: item.width }} />
              </span>
            </li>
          ))}
        </ul>
        <h4>44室の立地</h4>
        <ul className="hbar-list">
          {ROADS.map((item) => (
            <li key={item.label}>
              <span>{item.label}</span>
              <span className="year-track" aria-hidden="true">
                <span className="year-bar year-bar-road" style={{ width: item.width }} />
              </span>
            </li>
          ))}
        </ul>
      </article>

      <article className="chart-card">
        <p className="kicker">図表4</p>
        <h3>取得 約3億1,685万円。想定売却 約4億2,500万円。含み益 約+1億900万円。</h3>
        <div className="record-scroll">
          <table className="record-table">
            <caption>主な含み益の内訳です。全体の含み益の一部です。</caption>
            <thead>
              <tr>
                <th scope="col">区分</th>
                <th scope="col">取得</th>
                <th scope="col">想定売却</th>
                <th scope="col">含み益</th>
              </tr>
            </thead>
            <tbody>
              {GAINS.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell) => (
                    <td key={cell}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h4>出口の4パターン</h4>
        <p className="fine">棒は、手元に残る合計です。下の金が自己資金2,208万円、上がそれを引いたあとの利益です。長さは約3億3,500万円を最大にした比例です。</p>
        <svg className="chart-svg exit-svg" viewBox="0 0 520 230" role="img" aria-label="今すぐ約1億1,800万円、1年後約1億4,000万円、5年後約2億2,700万円、10年後約3億3,500万円。自己資金2,208万円を下に積んでいます。">
          {EXITS.map((item, index) => {
            const x = 48 + index * 120;
            const equityY = 176 - item.equityH;
            const profitY = equityY - item.profitH;
            return (
              <g key={item.when}>
                <rect x={x} y={profitY} width="72" height={item.profitH} rx="6" fill="#1d5c40" />
                <rect x={x} y={equityY} width="72" height={item.equityH} fill="#c4a46a" />
                <text x={x + 36} y="198" textAnchor="middle" fill="#5c564c" fontSize="13">
                  {item.when}
                </text>
              </g>
            );
          })}
        </svg>
        <ul className="exit-list">
          {EXITS.map((item) => (
            <li key={item.when}>
              <strong>{item.when}</strong>
              <span>手元残り {item.total}</span>
              <span>利益 {item.profit}</span>
            </li>
          ))}
        </ul>
        <p className="fine">利益は、手元残り合計から自己資金2,208万円を引いたあとの数字です。</p>
        <p className="disclaimer">
          ※売却価格・含み益は利回り想定を固定した参考値であり、実際の売却価格は市況・買い手により変動します（売却経費4%・税金除く）。また満室試算のほか、空室10室時の実績（稼働率77.3%・実績CF年約427万円ペース）も含め、全数字と計算式は無料noteで公開しています。
          <a href={NOTE_RECORD_URL} target="_blank" rel="noreferrer">
            全数字と計算式を見る（無料note）
          </a>
          ※{DISCLAIMER}
        </p>
      </article>
    </div>
  );
}
