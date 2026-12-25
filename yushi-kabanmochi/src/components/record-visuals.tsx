import { NOTE_RECORD_URL } from "@/lib/public";

const GROWTH = [
  { year: "2023", rooms: "1室", rent: "98万", width: "4%" },
  { year: "2024", rooms: "10室", rent: "851万", width: "26%" },
  { year: "2025", rooms: "27室", rent: "2,034万", width: "61%" },
  { year: "2026", rooms: "45室", rent: "3,300万", width: "100%" },
] as const;

const PATHS = [
  {
    name: "積算のある戸建て",
    start: "950万円",
    startLabel: "3戸の取得",
    keep: "175万円",
    keepLabel: "年間の手残り",
    note: "土地の評価が購入額を上回る",
    example: "800万に対し土地 1,529万",
  },
  {
    name: "1,000万円以下のアパート",
    start: "1,000万円以下",
    startLabel: "1棟の始め方",
    keep: "984万円",
    keepLabel: "アパート全体の年間手残り",
    note: "少ない金額で手残りと融資の実績",
    example: "表面 9.3%",
  },
  {
    name: "土地からの新築",
    start: "9%以上",
    startLabel: "表面の目安",
    keep: "+2,574万円",
    keepLabel: "新築1棟の含み益",
    note: "建てた時点で評価が上に残る",
    example: "築5年未満 25室・57%",
  },
] as const;

const EXITS = [
  { when: "今", value: "1.18億", width: "35%" },
  { when: "1年後", value: "1.40億", width: "42%" },
  { when: "5年後", value: "2.27億", width: "68%" },
  { when: "10年後", value: "3.35億", width: "100%" },
] as const;

export function RecordVisuals() {
  return (
    <div className="pro">
      <div className="pro-lead">
        <img src="/images/kabanmochi-goal.webp" alt="アパートと鍵の前のかばんもち" width={800} height={800} />
        <div>
          <p className="pro-kicker">3年の軌跡</p>
          <p className="pro-headline">1室から45室。</p>
          <ul className="pro-trio">
            <li>
              <strong>45室</strong>
              <span>保有</span>
            </li>
            <li>
              <strong>3.08億</strong>
              <span>資産</span>
            </li>
            <li>
              <strong>3,300万</strong>
              <span>満室の年間家賃</span>
            </li>
          </ul>
          <p className="pro-line">会社員でも、子育て中でも。融資の組み方で、ここまで伸ばせる。</p>
        </div>
      </div>

      <ol className="pro-growth" aria-label="満室想定の年間家賃。2023年98万円から2026年3,300万円。">
        {GROWTH.map((item) => (
          <li key={item.year}>
            <span className="pro-year">{item.year}</span>
            <span className="pro-track">
              <span className="pro-fill" style={{ width: item.width }} />
            </span>
            <span className="pro-rooms">{item.rooms}</span>
            <strong>{item.rent}</strong>
          </li>
        ))}
      </ol>

      <div className="pro-versus">
        <p className="pro-kicker">なぜ手元を残して3億円まで伸ばせたか</p>
        <div className="pro-vs">
          <article>
            <p>一般的な購入</p>
            <strong>6,000〜9,000万</strong>
            <span>自己資金が2〜3割必要</span>
          </article>
          <article className="pro-vs-win">
            <p>かばんもちの融資</p>
            <strong>99.5%</strong>
            <span>借入で拡大。手元はほぼ残す</span>
          </article>
        </div>
        <p className="pro-bridge">差を分けるのは、金融機関に通る事業計画です。</p>
        <a className="btn btn-navy" href="#apply">
          あなたの数字で資料を作る
        </a>
      </div>

      <div>
        <p className="pro-kicker">再現できる3つの進め方</p>
        <div className="pro-paths">
          {PATHS.map((item) => (
            <article key={item.name}>
              <h3>{item.name}</h3>
              <p className="pro-metric">
                <strong>{item.start}</strong>
                <span>{item.startLabel}</span>
              </p>
              <p className="pro-metric">
                <strong>{item.keep}</strong>
                <span>{item.keepLabel}</span>
              </p>
              <p>{item.note}</p>
              <p className="pro-example">{item.example}</p>
            </article>
          ))}
        </div>
      </div>

      <div className="pro-exit">
        <p className="pro-kicker">いま手元にある厚み</p>
        <ul className="pro-trio">
          <li>
            <strong>3.08億</strong>
            <span>資産</span>
          </li>
          <li>
            <strong>+1.09億</strong>
            <span>買った時点の含み益</span>
          </li>
        </ul>
        <p className="pro-kicker">手元に残る資産</p>
        <ol className="pro-stairs" aria-label="今1.18億、1年後1.40億、5年後2.27億、10年後3.35億">
          {EXITS.map((item) => (
            <li key={item.when}>
              <span>{item.when}</span>
              <span className="pro-track">
                <span className="pro-fill pro-fill-gold" style={{ width: item.width }} />
              </span>
              <strong>{item.value}</strong>
            </li>
          ))}
        </ol>
        <a className="btn btn-light" href="#apply">
          あなたの数字で、この資料を作る
        </a>
        <p className="pro-note">※売却額は想定です。市況で変わります。空室10室のとき稼働77.3%。</p>
        <a className="pro-note-link" href={NOTE_RECORD_URL} target="_blank" rel="noreferrer">
          全数字と計算式を見る（無料note）
        </a>
      </div>
    </div>
  );
}
