import { NOTE_RECORD_URL } from "@/lib/public";

const GROWTH = [
  { year: "23", rooms: "1", rent: "98万", width: "3%" },
  { year: "24", rooms: "10", rent: "851万", width: "26%" },
  { year: "25", rooms: "27", rent: "2,034万", width: "61%" },
  { year: "26", rooms: "45", rent: "3,325万", width: "100%" },
] as const;

const EXITS = [
  { when: "今", value: "1.18億", h: 42 },
  { when: "1年", value: "1.40億", h: 50 },
  { when: "5年", value: "2.27億", h: 80 },
  { when: "10年", value: "3.35億", h: 118 },
] as const;

export function RecordVisuals() {
  return (
    <div className="snap">
      <div className="snap-hero">
        <img
          src="/images/kabanmochi-icon.webp"
          alt=""
          width={480}
          height={480}
        />
        <div className="snap-donut-wrap">
          <svg className="snap-donut" viewBox="0 0 120 120" role="img" aria-label="総取得3.17億円に対し借入3.17億円。借入率約100%。アパートは99.5%。">
            <circle cx="60" cy="60" r="46" fill="none" stroke="#efe6d6" strokeWidth="16" />
            <circle
              cx="60"
              cy="60"
              r="46"
              fill="none"
              stroke="#12263a"
              strokeWidth="16"
              strokeDasharray="287 2"
              strokeLinecap="butt"
              transform="rotate(-90 60 60)"
            />
            <text x="60" y="56" textAnchor="middle" fill="#12263a" fontSize="18" fontWeight="700">
              約100%
            </text>
            <text x="60" y="74" textAnchor="middle" fill="#5c564c" fontSize="10">
              借入率
            </text>
          </svg>
          <p className="snap-eq">
            <strong>3.17億</strong>
            <span>総取得</span>
            <strong>3.17億</strong>
            <span>借入</span>
          </p>
          <p className="snap-chip">アパート 99.5%</p>
        </div>
      </div>

      <ul className="snap-kpis">
        <li>
          <svg viewBox="0 0 64 36" aria-hidden="true">
            <rect x="4" y="16" width="16" height="16" rx="3" fill="#c8bfb2" />
            <rect x="24" y="6" width="16" height="26" rx="3" fill="#1d5c40" />
            <rect x="44" y="12" width="16" height="20" rx="3" fill="#12263a" />
          </svg>
          <strong>52.5%</strong>
          <span>CCR・回収1.9年</span>
          <small>アパート単体 43%・2.3年</small>
        </li>
        <li>
          <svg viewBox="0 0 64 36" aria-hidden="true">
            <path d="M8 28h20l6-14h10l4 8h8" fill="none" stroke="#8d7040" strokeWidth="3" />
            <circle cx="50" cy="22" r="4" fill="#1d5c40" />
          </svg>
          <strong>−84万</strong>
          <span>築古戸建て3戸の自己資金</span>
          <small>オーバーローンで手元が増える</small>
        </li>
        <li>
          <svg viewBox="0 0 64 36" aria-hidden="true">
            <rect x="4" y="26" width="10" height="6" rx="2" fill="#c8bfb2" />
            <rect x="18" y="18" width="10" height="14" rx="2" fill="#c4a46a" />
            <rect x="32" y="10" width="10" height="22" rx="2" fill="#12263a" />
            <rect x="46" y="4" width="10" height="28" rx="2" fill="#1d5c40" />
          </svg>
          <strong>1→45室</strong>
          <span>3年・年3,325万円</span>
          <small>約34倍</small>
        </li>
      </ul>

      <ul className="snap-growth" aria-label="満室想定家賃。2023年98万円、2024年851万円、2025年2,034万円、2026年45室で3,325万円。">
        {GROWTH.map((item) => (
          <li key={item.year}>
            <b>{item.year}</b>
            <span className="year-track">
              <span className="year-bar" style={{ width: item.width }} />
            </span>
            <em>{item.rooms}室</em>
            <strong>{item.rent}</strong>
          </li>
        ))}
      </ul>

      <h3 className="snap-title">出口を意識した3つの戦略</h3>
      <div className="snap-strats">
        <article>
          <svg viewBox="0 0 160 88" aria-hidden="true">
            <rect x="8" y="48" width="36" height="28" fill="#e7d3b0" />
            <polygon points="8,48 26,32 44,48" fill="#8d7040" />
            <rect x="70" y="58" width="78" height="10" rx="5" fill="#efe6d6" />
            <rect x="70" y="58" width="28" height="10" rx="5" fill="#c4a46a" />
            <rect x="70" y="74" width="78" height="10" rx="5" fill="#12263a" />
            <text x="70" y="46" fill="#5c564c" fontSize="11">
              800万 ≪ 1,529万
            </text>
          </svg>
          <h4>積算戸建て</h4>
          <p>土地値＞買値。売っても貸しても。</p>
          <ul>
            <li>売価800万</li>
            <li>土地1,529万</li>
            <li>950万オーバーローン</li>
            <li>3戸 950万・表面33.2%</li>
            <li>CF 年175万</li>
          </ul>
        </article>
        <article>
          <svg viewBox="0 0 160 88" aria-hidden="true">
            <rect x="28" y="28" width="52" height="48" rx="2" fill="#12263a" />
            <rect x="36" y="36" width="10" height="8" fill="#fff2df" />
            <rect x="52" y="36" width="10" height="8" fill="#fff2df" />
            <rect x="36" y="50" width="10" height="8" fill="#fff2df" />
            <rect x="52" y="50" width="10" height="8" fill="#fff2df" />
            <path d="M100 68 A28 28 0 1 1 148 52" fill="none" stroke="#efe6d6" strokeWidth="8" />
            <path d="M100 68 A28 28 0 1 1 140 36" fill="none" stroke="#1d5c40" strokeWidth="8" />
          </svg>
          <h4>1,000万以下のアパート</h4>
          <p>少額・高利回り。CFと融資実績。</p>
        </article>
        <article>
          <svg viewBox="0 0 160 88" aria-hidden="true">
            <rect x="8" y="58" width="28" height="16" fill="#e7d3b0" />
            <polygon points="48,62 62,46 76,62" fill="none" stroke="#12263a" strokeWidth="2" />
            <rect x="50" y="62" width="24" height="16" fill="none" stroke="#12263a" strokeWidth="2" />
            <rect x="108" y="36" width="36" height="40" fill="#12263a" />
            <path d="M78 70h22" stroke="#1d5c40" strokeWidth="3" />
            <polygon points="98,64 110,70 98,76" fill="#1d5c40" />
            <text x="78" y="22" fill="#1d5c40" fontSize="13" fontWeight="700">
              +2,574万
            </text>
          </svg>
          <h4>土地から新築 9%以上</h4>
          <p>安く建てて、含み益と長期融資。</p>
          <ul>
            <li>新築比率 57%</li>
            <li>築5年未満 25室</li>
            <li>表面 9%以上</li>
          </ul>
        </article>
      </div>

      <svg className="snap-map" viewBox="0 0 320 180" role="img" aria-label="利回りと出口の位置。戸建ては利回りと出口が両方高い。小規模アパートは利回りが高い。新築は出口と9%以上。">
        <line x1="36" y1="20" x2="36" y2="150" stroke="#e3d8c6" />
        <line x1="36" y1="150" x2="300" y2="150" stroke="#e3d8c6" />
        <text x="8" y="16" fill="#5c564c" fontSize="11">
          利回り
        </text>
        <text x="268" y="170" fill="#5c564c" fontSize="11">
          出口
        </text>
        <circle cx="250" cy="36" r="16" fill="#8d7040" />
        <text x="250" y="40" textAnchor="middle" fill="#fff" fontSize="11">
          戸建
        </text>
        <circle cx="120" cy="48" r="22" fill="#12263a" />
        <text x="120" y="52" textAnchor="middle" fill="#fff2df" fontSize="11">
          少額
        </text>
        <circle cx="230" cy="96" r="16" fill="#1d5c40" />
        <text x="230" y="100" textAnchor="middle" fill="#fff" fontSize="11">
          新築
        </text>
      </svg>

      <h3 className="snap-title">取得 3.17億 → 売却 4.25億</h3>
      <p className="snap-gain">含み益 +1.09億</p>
      <svg className="snap-stairs" viewBox="0 0 360 168" role="img" aria-label="手元残り。今1.18億、1年後1.40億、5年後2.27億、10年後3.35億。">
        {EXITS.map((item, index) => {
          const x = 24 + index * 86;
          const y = 138 - item.h;
          const next = EXITS[index + 1];
          return (
            <g key={item.when}>
              <rect x={x} y={y} width="56" height={item.h} rx="6" fill={index === 3 ? "#1d5c40" : "#12263a"} />
              {next ? (
                <line
                  x1={x + 56}
                  y1={y}
                  x2={24 + (index + 1) * 86}
                  y2={138 - next.h}
                  stroke="#c4a46a"
                  strokeWidth="3"
                />
              ) : null}
              <text x={x + 28} y="158" textAnchor="middle" fill="#5c564c" fontSize="12">
                {item.when}
              </text>
              <text x={x + 28} y={y - 8} textAnchor="middle" fill="#12263a" fontSize="12" fontWeight="700">
                {item.value}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="snap-note">※売却は想定（市況で変動・空室10室で稼働77.3%）。融資の実行は保証しません。</p>
      <a className="btn btn-navy" href={NOTE_RECORD_URL} target="_blank" rel="noreferrer">
        全数字と計算式を見る（無料note）
      </a>
    </div>
  );
}
