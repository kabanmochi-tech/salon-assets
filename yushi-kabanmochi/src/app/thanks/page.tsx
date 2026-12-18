import type { Metadata } from "next";
import { openThanks } from "@/lib/keys";
import { stripeUrlFor } from "@/lib/payment-link";
import {
  DISCLAIMER,
  LINE_NAME,
  LINE_URL,
  PAYMENT_LABEL,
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

export default async function ThanksPage({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t } = await searchParams;
  const payload = t && t.length < 2000 ? await openThanks(t) : null;
  const plan = payload ? planById(payload.plan) : null;
  const cardUrl = plan ? stripeUrlFor(plan.id) : null;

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
            <div className="receipt">
              <span>受付番号</span>
              <strong>{payload.no}</strong>
            </div>
            <p>内容を確認のうえ、2営業日以内に、ご記入いただいたご連絡先へご連絡します。</p>
            <div className="pay-box">
              <h2>お支払い</h2>
              <p>
                {plan.name}　{priceLabel(plan.priceEx, plan.priceIn)}
                <br />
                ご希望：{PAYMENT_LABEL[payload.pay]}
              </p>
              {cardUrl ? (
                <>
                  <p>
                    クレジットカードでお支払いになる場合は、下のボタンから決済できます。銀行振込をご利用の場合は、確認のあと{PROVIDER}から請求書をお送りします（前払い）。ご入金の確認後に、ひな形をお渡しします。
                  </p>
                  <p>
                    <a className="btn btn-navy" href={cardUrl}>
                      クレジットカードで今すぐ決済する
                    </a>
                  </p>
                </>
              ) : (
                <>
                  <p>
                    お支払いは銀行振込（前払い）が標準です。内容を確認のうえ、{PROVIDER}から請求書をお送りします。ご入金の確認後に、ひな形をお渡しします。
                  </p>
                  {payload.pay === "card" ? (
                    <p>クレジットカード決済をご希望の旨を承りました。決済用のリンクは、確認のご連絡の際に個別にお送りします。</p>
                  ) : null}
                </>
              )}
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
        <p>
          <a className="btn btn-navy" href={LINE_URL}>
            公式LINE「{LINE_NAME}」へ連絡する
          </a>
        </p>
        <p className="fine">マイナンバー、口座番号、身分証など、レビューに要らない情報は送らないでください。</p>
        <p className="disclaimer">※{DISCLAIMER}</p>
        <p className="sig">
          {SERVICE_NAME}　{SIGNATURE}
        </p>
      </article>
    </section>
  );
}
