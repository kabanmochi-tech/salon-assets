import type { Metadata } from "next";
import { LINE_ID, LINE_NAME, LINE_URL, SERVICE_NAME } from "@/lib/public";

export const metadata: Metadata = {
  title: { absolute: "ビデオのかばんもち｜これから順次投稿" },
  description:
    "ビデオのかばんもちは、これから順次投稿する動画の案内です。いまはまだ視聴できません。講座1は約2時間・49,000円（税込）。公開はnoteの有料記事で、お知らせは公式LINE「かばんたろう」です。",
};

const COURSES = [
  {
    no: "1",
    status: "価格確定",
    statusClass: "course-set",
    title: "パートさんの採用から、物件情報データベースの自動化まで",
    body: "パートさんに物件情報を調べてもらうやり方までを、実践の流れでお伝えするビデオです。",
    price: "約2時間／49,000円（税込）",
  },
  {
    no: "2",
    status: "価格未定・今後発表",
    statusClass: "course-later",
    title: "note起点のSNS連動仕組みづくり",
    body: "noteの記事を起点に、SNSへつなぐ仕組みの作り方です。",
    price: "価格未定・今後発表",
  },
  {
    no: "3",
    status: "価格未定・今後発表",
    statusClass: "course-later",
    title: "100名・1,000名集客のやり方",
    body: "100名、そして1,000名まで人を集めるやり方です。",
    price: "価格未定・今後発表",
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
        {COURSES.map((course) => (
          <li className="video-theme" key={course.no}>
            <span className="step-no">{course.no}</span>
            <p className={`course-status ${course.statusClass}`}>{course.status}</p>
            <h3>
              講座{course.no}
              <span>
                {course.no === "3" ? (
                  <>
                    100名・1,000名集客の
                    <br />
                    やり方
                  </>
                ) : (
                  course.title
                )}
              </span>
            </h3>
            <p>{course.body}</p>
            <p className="course-price">{course.price}</p>
          </li>
        ))}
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
