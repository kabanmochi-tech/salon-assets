import type { Metadata } from "next";
import { LINE_ID, LINE_NAME, LINE_URL, SERVICE_NAME } from "@/lib/public";

export const metadata: Metadata = {
  title: { absolute: "ビデオのかばんもち｜これから順次投稿" },
  description:
    "ビデオのかばんもちは、これから順次投稿する動画の案内です。いまはまだ視聴できません。講座1は約2時間・49,000円予定（税込）。公開はnoteの有料記事で、お知らせは公式LINE「かばんたろう」です。",
};

const COURSE_ONE = [
  { id: "hire", text: "自走してくれる能力の高いパートさんの選定・雇用方法" },
  {
    id: "db",
    text: (
      <>
        物件情報検索自動化データベースの
        <br />
        作成方法
      </>
    ),
  },
  {
    id: "flow",
    text: "パートさんがデータベースを見て、物件確認・資料請求・資料格納・指値交渉までを行い、データベースを最新化してくれるようになるまで",
  },
  {
    id: "trust",
    text: (
      <>
        継続的なパートさんとの
        <br />
        信頼関係の築き方
      </>
    ),
  },
] as const;

const RESULTS = [
  { title: "かばんもちセミナー", text: "100名集客目標のところ、150名達成。" },
  { title: "盟友マッツンの100名達成セミナー", text: "裏方からサポート。" },
  {
    title: "1,000人規模のオンライン大型イベント（1,000人祭り）",
    text: (
      <>
        12月末にほぼ確実。
        <br />
        1,000名達成の見込みです。
        <br />
        現在、総指揮官を担当中。
      </>
    ),
  },
] as const;

export default function VideoPage() {
  return (
    <section className="wrap wrap-narrow">
      <p className="kicker">これから順次投稿</p>
      <h1>ビデオのかばんもち</h1>
      <p>
        <strong>こういうビデオが、今後投稿されます。</strong>
        ビデオはこれから順次投稿します。このページを開いても、いま動画を再生することはできません。
      </p>
      <div className="mascot-frame video-hero">
        <img
          src="/images/kabanmochi-hero.webp"
          alt="紺のスーツで革のかばんを持ち、伸びる棒グラフを示すかばんもち"
          width={800}
          height={800}
        />
      </div>
      <p>下の3講座は、公開する内容と価格の予告です。準備ができたものから、一本ずつ出します。</p>

      <h2>公開予定の3講座</h2>
      <ol className="video-themes">
        <li className="video-theme">
          <span className="step-no">1</span>
          <p className="course-status course-set">約2時間・49,000円予定（税込）</p>
          <h3>
            講座1
            <span>自走パートさん採用 × 物件情報検索データベース自動化</span>
          </h3>
          <p>次の4つを、1本のビデオにまとめた実践講座です。</p>
          <ol className="course-points">
            {COURSE_ONE.map((item) => (
              <li key={item.id}>{item.text}</li>
            ))}
          </ol>
        </li>
        <li className="video-theme">
          <span className="step-no">2</span>
          <p className="course-status course-later">料金未定</p>
          <h3>
            講座2
            <span>SNS広報システム開発</span>
          </h3>
          <p>
            1つのnoteを起点に、Threads、Instagram、YouTube、X、            オープンチャットなど、複数のソーシャルメディアのフォロワーを伸ばしていくための実践と方法のビデオです。
          </p>
        </li>
        <li className="video-theme">
          <span className="step-no">3</span>
          <p className="course-status course-later">料金未定</p>
          <h3>
            講座3
            <span>イベント集客方法</span>
          </h3>
          <p>
            イベントチームを立ち上げ、どのような手法でイベントの全体像を設計し、タスク管理・実行・集客を行って目標を達成するか。そのやり方と実践手法を、ビデオで伝えます。
          </p>
          <ul className="result-list">
            {RESULTS.map((item) => (
              <li key={item.title}>
                <strong>{item.title}</strong>
                <span>{item.text}</span>
              </li>
            ))}
          </ul>
        </li>
      </ol>

      <h2>視聴のしかた</h2>
      <p>
        各ビデオは、準備ができしだい note の有料記事として順次投稿します。ご購入いただいた方だけが、その記事にある限定の動画リンクから視聴できます。記事を買う前に、このページで本編を見ることはできません。
      </p>
      <p>
        新しいビデオを出したときは、公式LINE「{LINE_NAME}」（{LINE_ID}）でお知らせします。
      </p>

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
            公式LINE「{LINE_NAME}」で、ビデオの公開をお知らせします。
            <span>
              {LINE_ID}　投稿の順番と価格が決まったときも、こちらでご案内します。
            </span>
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
