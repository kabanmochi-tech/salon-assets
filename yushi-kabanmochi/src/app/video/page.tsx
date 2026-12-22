import type { Metadata } from "next";
import { LINE_NAME, LINE_URL, SERVICE_NAME } from "@/lib/public";

export const metadata: Metadata = {
  alternates: { canonical: "/video" },
  title: { absolute: "ビデオのかばんもち｜これから順次公開" },
  description:
    "ビデオのかばんもちは、これから順次投稿する講座です。いまはまだ視聴できません。準備ができたものからnoteの有料記事で公開し、お知らせは公式LINE「かばんもち【公式】」です。",
};

const COURSES = [
  {
    no: "01",
    title: "自走パートさん採用 × 物件情報検索データベース",
    price: "約2時間・49,000円予定（税込）",
    ready: true,
    who: "確認から格納まで任せたい人",
    before: "自分で探し、資料が散らばる",
    after: "データベースが最新に保たれる",
    gains: ["採用の見極め", "検索データベース", "確認から指値まで", "続く信頼関係"],
  },
  {
    no: "02",
    title: "SNS広報システム開発",
    price: "料金未定・公開時に発表",
    ready: false,
    who: "1本の記事を、複数の場所へ広げたい人",
    before: "投稿のたびに、ゼロから書き直している",
    after: "noteを起点に、届く先が増えていく",
    gains: ["Threads", "Instagram", "YouTube", "X・オープンチャット"],
  },
  {
    no: "03",
    title: "イベント集客方法",
    price: "料金未定・公開時に発表",
    ready: false,
    who: "チームでイベントを設計し、人を集めたい人",
    before: "当日まで、役割と数字が見えない",
    after: "設計・タスク・集客が一本の流れになる",
    gains: ["全体設計", "タスク管理", "実行", "目標までの集客"],
  },
] as const;

const PROOF = [
  { n: "150名", l: "かばんもちセミナー達成" },
  { n: "100名", l: "盟友マッツンのセミナーを裏方で支援" },
  { n: "1,000名", l: "大型オンラインイベントの総指揮官" },
] as const;

export default function VideoPage() {
  return (
    <section className="wrap video-page">
      <p className="pro-kicker">これから順次公開</p>
      <h1>ビデオのかばんもち</h1>
      <p className="video-lead">
        こういうビデオが、今後投稿されます。準備ができたものから、noteの有料記事として順次公開します。いま、このページで再生することはできません。
      </p>
      <div className="video-top">
        <img src="/images/kabanmochi-hero.webp" alt="紺のスーツのかばんもち" width={800} height={800} />
        <div>
          <p className="pro-headline">公開を、逃さない。</p>
          <p>新しい講座は、公式LINE「{LINE_NAME}」で先にお知らせします。</p>
          <a className="btn btn-navy" href={LINE_URL}>
            公式LINEで公開通知を受け取る
          </a>
        </div>
      </div>

      <ol className="v-courses">
        {COURSES.map((course) => (
          <li key={course.no} className={course.ready ? "v-ready" : ""}>
            <div className="v-top">
              <span>{course.no}</span>
              <b>{course.price}</b>
            </div>
            <h2>{course.title}</h2>
            <div className="v-split">
              <p>
                <small>対象</small>
                {course.who}
              </p>
              <p>
                <small>Before</small>
                {course.before}
              </p>
              <p>
                <small>After</small>
                {course.after}
              </p>
            </div>
            <ol className="v-gains">
              {course.gains.map((gain, index) => (
                <li key={gain}>
                  <i>{index + 1}</i>
                  {gain}
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ol>

      <div className="v-proof">
        <p className="pro-kicker">講座3の実績</p>
        <ul>
          {PROOF.map((item) => (
            <li key={item.n}>
              <strong>{item.n}</strong>
              <span>{item.l}</span>
            </li>
          ))}
        </ul>
      </div>

      <aside className="v-cta">
        <img src="/images/kabanmochi-icon.webp" alt="" width={480} height={480} />
        <div>
          <h2>次の公開を、最初に知る。</h2>
          <p>公式LINE「{LINE_NAME}」で、投稿と価格をお知らせします。</p>
          <a className="btn btn-navy" href={LINE_URL}>
            今すぐ案内を受け取る
          </a>
          <a className="btn btn-ghost" href="/">
            {SERVICE_NAME}のトップへ
          </a>
        </div>
      </aside>
    </section>
  );
}
