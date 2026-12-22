"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CopyButton } from "@/components/copy-button";
import { formatYmd } from "@/lib/due";
import { PROGRESS_STEPS } from "@/lib/next-action";
import {
  DISCLAIMER,
  LINE_NAME,
  LINE_URL,
  PROVIDER,
  SERVICE_NAME,
  SIGNATURE,
  planById,
  priceLabel,
  type PaymentMethod,
  type PlanId,
} from "@/lib/public";

const HEARING = [
  "お名前（会社名）",
  "ご連絡先（メールアドレス、または公式LINEでのご連絡を希望されるか）",
  "ご希望のプラン",
  "相談したい資金（設備資金：物件の購入・建築・リフォーム／運転資金／公庫の創業計画書）と、おおよその金額",
  "相談先の金融機関が決まっていれば、その名前",
  "ライトプランなら、3つのうちどれに取り組むか",
];

type Progress = { current: number; due: string | null; done: boolean };
type Payload = { no: string; plan: PlanId; pay: PaymentMethod; progress: Progress | null };

export function ThanksCard() {
  const params = useSearchParams();
  const token = params.get("t") ?? "";
  const dup = params.get("dup");
  const [payload, setPayload] = useState<Payload | null | undefined>(undefined);

  useEffect(() => {
    if (token === "" || token.length >= 2000) {
      setPayload(null);
      return;
    }
    let cancelled = false;
    fetch(`/api/thanks?t=${encodeURIComponent(token)}`, { cache: "no-store" })
      .then(async (response) => {
        const data = (await response.json()) as { ok?: boolean; no?: string; plan?: PlanId; pay?: PaymentMethod; progress?: Progress | null };
        if (cancelled) return;
        if (data.ok && data.no && data.plan && data.pay) setPayload({ no: data.no, plan: data.plan, pay: data.pay, progress: data.progress ?? null });
        else setPayload(null);
      })
      .catch(() => {
        if (!cancelled) setPayload(null);
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  const plan = payload ? planById(payload.plan) : null;
  const lineMessage =
    payload && plan
      ? [`${SERVICE_NAME}に申し込みました。`, `受付番号：${payload.no}`, `プラン：${plan.name}`, "お名前："].join("\n")
      : "";

  return (
    <section className="wrap wrap-narrow">
      <article className="thanks-card">
        <p className="kicker">受付</p>
        <h1>{token === "" ? "受付完了のページです" : payload === null ? "受付番号を表示できません" : "お申込みを受け付けました。"}</h1>
        {token === "" ? (
          <>
            <p>このページは、お申込みの直後に受付番号をお見せするページです。いまは表示できる受付内容がありません。</p>
            <p>
              <a className="btn btn-navy" href="/apply">
                お申込みはこちら
              </a>
            </p>
          </>
        ) : (
          <p>
            {SERVICE_NAME}にお申込みいただき、ありがとうございます。{SIGNATURE}です。
          </p>
        )}
        {payload === undefined ? <p>受付内容を確認しています。</p> : null}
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
            {payload.progress ? (
              <div className="progress-box">
                <h2>いまの進み具合</h2>
                <ol className="progress">
                  {PROGRESS_STEPS.map((step, index) => {
                    const state = index < payload.progress!.current ? "done" : index === payload.progress!.current ? "current" : "todo";
                    return (
                      <li key={step} className={`progress-${state}`} aria-current={state === "current" ? "step" : undefined}>
                        <span className="progress-mark" aria-hidden="true">
                          {state === "done" ? "✓" : index + 1}
                        </span>
                        {step}
                        <span className="progress-state">{state === "done" ? "（済）" : state === "current" ? "（いまここ）" : ""}</span>
                      </li>
                    );
                  })}
                </ol>
                {payload.progress.due ? <p>打ち合わせの目安：{formatYmd(payload.progress.due)}</p> : null}
                {payload.progress.done ? <p>打ち合わせと資料のブラッシュアップまで完了しています。ありがとうございました。</p> : null}
                <p className="fine">このページを開き直すと、最新の状態が表示されます。</p>
              </div>
            ) : null}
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
              <p>内容を確認のうえ、{PROVIDER}から請求書をお送りします。ご入金の確認後に、ひな形と記入例をお届けします。</p>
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
        ) : null}
        {payload === null && token !== "" ? (
          <p>受付番号をこの画面に表示できません。お手元に番号がない場合は、公式LINEへお名前とご希望のプランをお送りください。</p>
        ) : null}
        <p>お申込みのあと、2営業日を過ぎても連絡がないときは、公式LINE「{LINE_NAME}」へ受付番号を添えて再度メッセージをお送りください。</p>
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
        <p className="fine">マイナンバー、口座番号、身分証など、資料づくりに要らない情報は送らないでください。</p>
        <p className="disclaimer">※{DISCLAIMER}</p>
        <p className="sig">
          {SERVICE_NAME}　{SIGNATURE}
        </p>
      </article>
    </section>
  );
}
