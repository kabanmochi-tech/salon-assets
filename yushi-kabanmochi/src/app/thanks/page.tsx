import type { Metadata } from "next";
import { CopyButton } from "@/components/copy-button";
import { openThanks } from "@/lib/keys";
import {
  DISCLAIMER,
  LINE_NAME,
  LINE_URL,
  PROVIDER,
  SERVICE_NAME,
  SIGNATURE,
  planById,
  priceLabel,
} from "@/lib/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "受付完了",
  robots: { index: false, follow: false },
};

const HEARING = [
  "お名前（会社名）",
  "ご連絡先（メールアドレス、または公式LINEでのご連絡を希望されるか）",
  "ご希望のプラン",
  "相談したい資金（設備資金：物件の購入・建築・リフォーム／運転資金／公庫の創業計画書）と、おおよその金額",
  "相談先の金融機関が決まっていれば、その名前",
  "ひな形を使うか、ご自身で作った資料を見てほしいか",
];

export default async function ThanksPage({ searchParams }: { searchParams: Promise<{ t?: string; dup?: string }> }) {
  const { t, dup } = await searchParams;
  const payload = t && t.length < 2000 ? await openThanks(t) : null;
  const plan = payload ? planById(payload.plan) : null;
  const lineMessage =
    payload && plan
      ? [`${SERVICE_NAME}に申し込みました。`, `受付番号：${payload.no}`, `プラン：${plan.name}`, "お名前："].join("\n")
      : "";

  return (
    <section className="wrap wrap-narrow">
      <article className="thanks-card">
        <p className="kicker">受付</p>
        <h1>お申込みを受け付けました。</h1>
        <p>
          {SERVICE_NAME}にお申込みいただき、ありがとうございます。{SIGNATURE}です。
        </p>
        {payload && plan ? (
          <>
            {dup === "1" ? (
              <p className="form-note" role="status">
                少し前に同じメールアドレス・同じプランでお申込みをいただいているため、1件として受け付けています。受付番号は下記のとおりです。内容を変えたいときは、公式LINE「{LINE_NAME}」へ受付番号を添えてお知らせください。
              </p>
            ) : null}
            <div className="receipt">
              <span>受付番号</span>
              <strong>{payload.no}</strong>
              <CopyButton text={payload.no} label="受付番号をコピー" className="btn btn-copy btn-copy-light" />
            </div>
            <p className="fine">この番号は、お問い合わせのときに使います。画面を閉じる前に、コピーするかスクリーンショットで控えてください。</p>
            <div className="line-template">
              <h2>公式LINEへ最初の一言を送る</h2>
              <p>
                下の文面をコピーして、公式LINE「{LINE_NAME}」に貼り付けて送ってください。お名前だけ書き足せば完了です。受付番号とLINEがつながり、ご連絡が早くなります。
              </p>
              <pre className="line-template-text">{lineMessage}</pre>
              <div className="hero-actions">
                <CopyButton text={lineMessage} label="LINE用の文面をコピー" className="btn btn-ghost btn-copy" />
                <a className="btn btn-navy" href={LINE_URL} target="_blank" rel="noopener noreferrer">
                  公式LINEを開く
                </a>
              </div>
            </div>
            <p>内容を確認のうえ、2営業日以内に、ご記入いただいたご連絡先へご連絡します。</p>
            <div className="pay-box">
              <h2>お支払い</h2>
              <p>
                {plan.name}　{priceLabel(plan.priceEx, plan.priceIn)}
                <br />
                お支払い：銀行振込（{PROVIDER}からの請求書による前払い）
              </p>
              <p>内容を確認のうえ、{PROVIDER}から請求書をお送りします。ご入金の確認後に、ひな形をお渡しします。</p>
            </div>
            <h2>ご連絡の前に、分かればお知らせください</h2>
            <ol className="hearing">
              {HEARING.map((item) => (
                <li key={item}>{item}</li>
              ))}
              {payload.plan === "pack" ? <li>創業前かどうか（創業前の方は、公庫の創業計画書のパターンになります）</li> : null}
              {payload.plan === "fullset" ? (
                <li>これから初めて相談したい金融機関（名前、または信用金庫・信用組合・地方銀行などの種類）。分かれば、持ち込む予定の時期</li>
              ) : null}
            </ol>
            <p>プランで迷われている場合は、資金の内容をもとに、合いそうなものをご一緒に考えます。</p>
          </>
        ) : (
          <p>
            受付番号をこの画面に表示できません。お手元に番号がない場合は、公式LINEへお名前とご希望のプランをお送りください。
          </p>
        )}
        <p>2営業日を過ぎても連絡がないときは、公式LINE「{LINE_NAME}」へ受付番号を添えて再度メッセージをお送りください。</p>
        <aside className="line-card">
          <img src="/images/kabanmochi-icon.webp" alt="かばんもち" width={480} height={480} />
          <div>
            <p className="bubble">公式LINE「{LINE_NAME}」でも質問・最新案内を受け取れます！</p>
            <p>
              <a className="btn btn-navy" href={LINE_URL}>
                公式LINE「{LINE_NAME}」へ連絡する
              </a>
            </p>
          </div>
        </aside>
        <p className="fine">マイナンバー、口座番号、身分証など、レビューに要らない情報は送らないでください。</p>
        <p className="disclaimer">※{DISCLAIMER}</p>
        <p className="sig">
          {SERVICE_NAME}　{SIGNATURE}
        </p>
      </article>
    </section>
  );
}
