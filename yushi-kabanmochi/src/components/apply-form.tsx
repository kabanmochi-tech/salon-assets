"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { DISCLAIMER, PLANS, priceLabel } from "@/lib/public";

type Errors = Partial<Record<string, string>>;

export function ApplyForm() {
  const router = useRouter();
  const lock = useRef(false);
  const alertRef = useRef<HTMLParagraphElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const selectPlan = () => {
      const hash = window.location.hash;
      const query = new URLSearchParams(window.location.search).get("plan");
      const plan = hash === "#apply-pack" || query === "pack" ? "pack" : hash === "#apply-fullset" || query === "fullset" ? "fullset" : null;
      if (!plan) return;
      const input = document.querySelector<HTMLInputElement>(`input[name="plan"][value="${plan}"]`);
      if (input) input.checked = true;
      if (hash.startsWith("#apply-")) document.getElementById("apply")?.scrollIntoView();
    };
    selectPlan();
    window.addEventListener("hashchange", selectPlan);
    return () => window.removeEventListener("hashchange", selectPlan);
  }, []);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current) return;
    lock.current = true;
    setPending(true);
    setFormError("");
    setErrors({});
    const form = new FormData(event.currentTarget);
    const payload = {
      plan: form.get("plan"),
      name: form.get("name"),
      email: form.get("email"),
      lineName: form.get("lineName"),
      entityType: form.get("entityType"),
      paymentMethod: form.get("paymentMethod"),
      consultation: form.get("consultation"),
      agree: form.get("agree") === "on",
      faxNumber: form.get("faxNumber"),
    };
    try {
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        redirect?: string;
        message?: string;
        errors?: Errors;
      } | null;
      if (!response.ok || !data?.ok || !data.redirect) {
        setErrors(data?.errors ?? {});
        setFormError(data?.message ?? "送信できませんでした。入力内容をご確認ください。");
        lock.current = false;
        setPending(false);
        requestAnimationFrame(() => alertRef.current?.focus());
        return;
      }
      router.push(data.redirect);
    } catch {
      setFormError("通信できませんでした。時間をおいて再度お試しください。");
      lock.current = false;
      setPending(false);
    }
  }

  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <p className="kicker">お申込み</p>
      <h2>申込フォーム</h2>
      <p className="help">
        送信はお申込みの受付です。内容を確認のうえ、2営業日以内にご記入の連絡先へご連絡します。お受けできる場合に、{`SK Libra株式会社`}から請求書をお送りします。
      </p>
      {formError ? (
        <p className="form-alert" role="alert" tabIndex={-1} ref={alertRef}>
          {formError}
        </p>
      ) : null}

      <fieldset>
        <legend>希望プラン</legend>
        <div className="choices">
          {PLANS.map((plan) => (
            <label className="choice" key={plan.id}>
              <input type="radio" name="plan" value={plan.id} required />
              <span>
                <strong>{plan.name}</strong>
                <small>
                  {plan.summary}　{priceLabel(plan.priceEx, plan.priceIn)}
                </small>
              </span>
            </label>
          ))}
        </div>
        {errors.plan ? <p className="error">{errors.plan}</p> : null}
      </fieldset>

      <label className="field">
        お名前
        <input type="text" name="name" autoComplete="name" maxLength={80} required />
        {errors.name ? <span className="error">{errors.name}</span> : <span className="help">法人の場合はご担当者名をご記入ください。</span>}
      </label>

      <label className="field">
        メールアドレス
        <input type="email" name="email" autoComplete="email" inputMode="email" maxLength={200} required />
        {errors.email ? <span className="error">{errors.email}</span> : null}
      </label>

      <label className="field">
        LINE表示名
        <input type="text" name="lineName" autoComplete="off" maxLength={80} required />
        {errors.lineName ? (
          <span className="error">{errors.lineName}</span>
        ) : (
          <span className="help">公式LINE「かばんたろう」でお使いの表示名です。</span>
        )}
      </label>

      <fieldset>
        <legend>個人 / 法人</legend>
        <div className="choices">
          <label className="choice">
            <input type="radio" name="entityType" value="individual" required />
            <span>個人</span>
          </label>
          <label className="choice">
            <input type="radio" name="entityType" value="corporation" />
            <span>法人</span>
          </label>
        </div>
        {errors.entityType ? <p className="error">{errors.entityType}</p> : null}
      </fieldset>

      <fieldset>
        <legend>希望支払方法</legend>
        <div className="choices">
          <label className="choice">
            <input type="radio" name="paymentMethod" value="bank" required />
            <span>
              銀行振込（請求書前払い）
              <small>SK Libra株式会社から請求書をお送りします。ご入金の確認後に資料をお渡しします。</small>
            </span>
          </label>
          <label className="choice">
            <input type="radio" name="paymentMethod" value="card" />
            <span>
              クレジットカード決済希望
              <small>決済用のリンクが用意できている場合は受付完了画面に表示します。未設定のときは、リンクを個別にお送りします。</small>
            </span>
          </label>
        </div>
        {errors.paymentMethod ? <p className="error">{errors.paymentMethod}</p> : null}
      </fieldset>

      <label className="field">
        相談内容・物件概要（任意）
        <textarea
          name="consultation"
          maxLength={4000}
          placeholder="相談したい資金（物件の購入・建築・リフォーム、運転資金、公庫の創業計画書）、おおよその金額、相談先が決まっていればその名前、ひな形を使うか自作の資料を見てほしいか。"
        />
        {errors.consultation ? (
          <span className="error">{errors.consultation}</span>
        ) : (
          <span className="help">マイナンバー、口座番号、身分証の画像は送らないでください。レビューには不要です。</span>
        )}
      </label>

      <label className="hp" aria-hidden="true">
        FAX番号
        <input type="text" name="faxNumber" tabIndex={-1} autoComplete="off" />
      </label>

      <label className="check">
        <input type="checkbox" name="agree" required />
        <span>
          <a href="/tokushoho" target="_blank" rel="noreferrer">
            特定商取引法に基づく表記
          </a>
          、
          <a href="/terms" target="_blank" rel="noreferrer">
            利用規約
          </a>
          、
          <a href="/privacy" target="_blank" rel="noreferrer">
            プライバシーポリシー
          </a>
          に同意します。
        </span>
      </label>
      {errors.agree ? <p className="error">{errors.agree}</p> : null}

      <button className="btn btn-navy btn-block" type="submit" disabled={pending}>
        {pending ? "送信しています…" : "同意して申し込む"}
      </button>
      <p className="disclaimer">※{DISCLAIMER}</p>
    </form>
  );
}
