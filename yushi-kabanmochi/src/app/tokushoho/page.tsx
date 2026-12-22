import type { Metadata } from "next";
import { DISCLAIMER, LINE_NAME, LINE_URL, PLANS, PROVIDER, priceLabel } from "@/lib/public";

export const metadata: Metadata = {
  alternates: { canonical: "/tokushoho" },
  title: "特定商取引法に基づく表記",
  description: `${PROVIDER}が提供する融資のかばんもちの特定商取引法に基づく表記。`,
};

export default function TokushohoPage() {
  return (
    <section className="wrap wrap-narrow">
      <article className="legal">
        <p className="kicker">法務</p>
        <h1>特定商取引法に基づく表記</h1>
        <p>
          通信販売に関する表示です。所在地・電話番号・電子メールアドレス・運営統括責任者は、ご請求をいただければ遅滞なく開示いたします。
        </p>
        <dl className="spec">
          <div>
            <dt>販売事業者</dt>
            <dd>{PROVIDER}</dd>
          </div>
          <div>
            <dt>運営統括責任者</dt>
            <dd>ご請求をいただければ遅滞なく開示いたします。</dd>
          </div>
          <div>
            <dt>所在地</dt>
            <dd>ご請求をいただければ遅滞なく開示いたします。</dd>
          </div>
          <div>
            <dt>電話番号</dt>
            <dd>ご請求をいただければ遅滞なく開示いたします。</dd>
          </div>
          <div>
            <dt>電子メールアドレス</dt>
            <dd>ご請求をいただければ遅滞なく開示いたします。</dd>
          </div>
          <div>
            <dt>開示の請求方法</dt>
            <dd>
              公式LINE「{LINE_NAME}」へ「特定商取引法に基づく開示請求」とお送りください。本サイトの申込フォームからでも受け付けます。遅滞なく開示いたします。
              <br />
              <a href={LINE_URL}>公式LINEを開く</a>
            </dd>
          </div>
          <div>
            <dt>販売URL</dt>
            <dd>本ウェブサイト</dd>
          </div>
          <div>
            <dt>販売価格</dt>
            <dd>
              <ul>
                {PLANS.map((plan) => (
                  <li key={plan.id}>
                    {plan.name}（{plan.summary}）：{priceLabel(plan.priceEx, plan.priceIn)}
                  </li>
                ))}
              </ul>
              価格は消費税を含めた総額を税込価格として併記しています。
            </dd>
          </div>
          <div>
            <dt>販売価格以外に必要な費用</dt>
            <dd>銀行振込の手数料はお客様のご負担です。インターネット通信費、ファイルの受取に要する通信費もお客様のご負担です。</dd>
          </div>
          <div>
            <dt>お支払方法</dt>
            <dd>銀行振込（{PROVIDER}からの請求書による前払い）のみです。</dd>
          </div>
          <div>
            <dt>お支払時期</dt>
            <dd>
              役務の提供に先立つ前払いです。お申込み内容を確認し、お受けできる旨をご連絡したあと、{PROVIDER}が請求書を発行します。請求書に記載の期日までにお支払いください。
            </dd>
          </div>
          <div>
            <dt>役務の提供時期</dt>
            <dd>
              ご入金の確認および必要資料の受領から、ライトプラン（事業計画パック）は10日以内、プレミアムプラン（新規開拓フルセット）は1か月以内を目安に完成した融資書類をお渡しします。お客様からいただく数字や資料の量により前後します。
            </dd>
          </div>
          <div>
            <dt>申込みの成立</dt>
            <dd>
              フォームの送信はお申込みの受付であり、その時点では契約は成立しません。内容を確認し、お受けできる旨を個別にご連絡し、お客様がそれに同意された時点で契約が成立します。お受けできないご相談があります。
            </dd>
          </div>
          <div>
            <dt>キャンセルと返金</dt>
            <dd>
              完成した融資書類をお渡しする前であれば、お支払い済みの料金を全額返金します。お渡し後の返金はいたしません。ご指定の口座へ返金し、返金時の振込手数料は{PROVIDER}が負担します。本サービスは通信販売であり、特定商取引法のクーリング・オフは適用されません。上記の返金規定が適用されます。
            </dd>
          </div>
          <div>
            <dt>動作環境</dt>
            <dd>Microsoft Excelが動作するパソコン、インターネット接続、メールまたはLINEでファイルを受け渡しできる環境。</dd>
          </div>
          <div>
            <dt>役務の内容</dt>
            <dd>
              金融機関へそのまま持ち込める完成した融資書類の作成支援です。ライトプランは3つから1つを選び提出用2点、プレミアムプランは銀行開拓の書類一式 全6点です。決算書・申告書の作成、金融機関のご紹介、申込の代理、面談への同席は含みません。
            </dd>
          </div>
          <div>
            <dt>免責</dt>
            <dd>{DISCLAIMER}融資の実行、金額、金利はお約束できません。</dd>
          </div>
        </dl>
        <p className="fine">制定：2026年12月18日</p>
      </article>
    </section>
  );
}
