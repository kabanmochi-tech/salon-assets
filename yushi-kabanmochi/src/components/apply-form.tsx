"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LIGHT_PLAN_FULL, PREMIUM_DOC_COUNT, PREMIUM_PLAN_FULL } from "@/lib/deliverables";
import { DISCLAIMER, PLAN_KINDS, PLANS, PROVIDER, planDisplayName, priceLabel } from "@/lib/public";

type Errors = Partial<Record<string, string>>;

// A draft survives an accidental reload but not the tab: sessionStorage, never localStorage.
const DRAFT_KEY = "kabanmochi-apply-draft-v1";
const DRAFT_TEXT = ["name", "email", "lineName", "consultation"] as const;
const DRAFT_RADIO = ["plan", "planKind", "entityType"] as const;
const SLOW_AFTER_MS = 6000;
const GIVE_UP_AFTER_MS = 75000;

type Draft = Partial<Record<(typeof DRAFT_TEXT)[number] | (typeof DRAFT_RADIO)[number], string>> & { key?: string };

function readDraft(): Draft {
  try {
    const raw = window.sessionStorage.getItem(DRAFT_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : null;
    return parsed && typeof parsed === "object" ? (parsed as Draft) : {};
  } catch {
    return {};
  }
}

function writeDraft(draft: Draft) {
  try {
    window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // private mode or full storage: the form still works without a draft
  }
}

function clearDraft() {
  try {
    window.sessionStorage.removeItem(DRAFT_KEY);
  } catch {
    // nothing to clear
  }
}

function newKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`.padEnd(24, "0");
}

export function ApplyForm() {
  const router = useRouter();
  const lock = useRef(false);
  const alertRef = useRef<HTMLParagraphElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [pending, setPending] = useState(false);
  const [slow, setSlow] = useState(false);
  const [restored, setRestored] = useState(false);
  const [plan, setPlan] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  // One key per application: a retry after a timeout sends the same key, and the
  // server answers with the first result instead of saving a second application.
  const idempotencyKey = useRef("");

  useEffect(() => {
    const form = formRef.current;
    const draft = readDraft();
    idempotencyKey.current = draft.key && /^[A-Za-z0-9_-]{16,64}$/.test(draft.key) ? draft.key : newKey();
    if (!form) return;
    let any = false;
    for (const name of DRAFT_TEXT) {
      const value = draft[name];
      const field = form.elements.namedItem(name);
      if (typeof value === "string" && value !== "" && (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) {
        field.value = value;
        any = true;
      }
    }
    for (const name of DRAFT_RADIO) {
      const value = draft[name];
      if (typeof value !== "string") continue;
      for (const input of form.querySelectorAll<HTMLInputElement>(`input[name="${name}"]`)) {
        if (input.value === value) {
          input.checked = true;
          any = true;
          if (name === "plan") setPlan(value);
        }
      }
    }
    setRestored(any);
  }, []);

  function saveDraft() {
    const form = formRef.current;
    if (!form) return;
    const data = new FormData(form);
    const draft: Draft = { key: idempotencyKey.current };
    for (const name of [...DRAFT_TEXT, ...DRAFT_RADIO]) {
      const value = data.get(name);
      if (typeof value === "string" && value !== "") draft[name] = value.slice(0, 4000);
    }
    writeDraft(draft);
    const selected = data.get("plan");
    if (typeof selected === "string") setPlan(selected);
  }

  function discardDraft() {
    clearDraft();
    formRef.current?.reset();
    idempotencyKey.current = newKey();
    setPlan("");
    setRestored(false);
    setErrors({});
    setFormError("");
  }

  useEffect(() => {
    const selectPlan = () => {
      const hash = window.location.hash;
      const query = new URLSearchParams(window.location.search).get("plan");
      const plan = hash === "#apply-pack" || query === "pack" ? "pack" : hash === "#apply-fullset" || query === "fullset" ? "fullset" : null;
      if (!plan) return;
      const input = document.querySelector<HTMLInputElement>(`input[name="plan"][value="${plan}"]`);
      if (input) {
        input.checked = true;
        setPlan(plan);
      }
      saveDraft();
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
      planKind: form.get("planKind"),
      name: form.get("name"),
      email: form.get("email"),
      lineName: form.get("lineName"),
      entityType: form.get("entityType"),
      paymentMethod: form.get("paymentMethod"),
      consultation: form.get("consultation"),
      agree: form.get("agree") === "on",
      faxNumber: form.get("faxNumber"),
      idempotencyKey: idempotencyKey.current,
    };
    saveDraft();
    setSlow(false);
    // The server may be waking from sleep: say so instead of looking frozen, and
    // stop waiting after a while so the visitor is never stuck on a spinner.
    const slowTimer = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    const controller = new AbortController();
    const giveUpTimer = setTimeout(() => controller.abort(), GIVE_UP_AFTER_MS);
    const finish = () => {
      clearTimeout(slowTimer);
      clearTimeout(giveUpTimer);
      setSlow(false);
    };
    try {
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      finish();
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        redirect?: string;
        message?: string;
        errors?: Errors;
      } | null;
      if (!response.ok || !data?.ok || !data.redirect) {
        setErrors(data?.errors ?? {});
        setFormError(
          data?.message ??
            (response.status >= 500
              ? "サーバーが混み合っています。入力内容はこの画面に残っています。少し待ってから、もう一度「同意して申し込む」を押してください。同じ内容が二重に登録されることはありません。"
              : "送信できませんでした。入力内容をご確認ください。"),
        );
        lock.current = false;
        setPending(false);
        requestAnimationFrame(() => alertRef.current?.focus());
        return;
      }
      clearDraft();
      idempotencyKey.current = newKey();
      router.push(data.redirect);
    } catch {
      finish();
      setFormError(
        controller.signal.aborted
          ? "サーバーの応答に時間がかかっています。入力内容はこの画面に残っています。もう一度「同意して申し込む」を押してください。同じ内容が二重に登録されることはありません。"
          : "通信できませんでした。電波の状態を確認して、もう一度「同意して申し込む」を押してください。入力内容はこの画面に残っています。同じ内容が二重に登録されることはありません。",
      );
      lock.current = false;
      setPending(false);
      requestAnimationFrame(() => alertRef.current?.focus());
    }
  }

  return (
    <form className="form" onSubmit={onSubmit} onChange={saveDraft} ref={formRef} noValidate aria-busy={pending}>
      <p className="kicker">お申込み</p>
      <h2>申込フォーム</h2>
      <p className="help">
        送信はお申込みの受付です。内容を確認のうえ、2営業日以内にご記入の連絡先へご連絡します。お受けできる場合に、{PROVIDER}から請求書をお送りします。
      </p>
      {formError ? (
        <p className="form-alert" role="alert" tabIndex={-1} ref={alertRef}>
          {formError}
        </p>
      ) : null}
      {restored ? (
        <p className="form-note" role="status">
          前回の入力内容を復元しました。{" "}
          <button className="link-button" type="button" onClick={discardDraft}>
            入力を消してやり直す
          </button>
        </p>
      ) : null}

      <fieldset>
        <legend>希望プラン</legend>
        <div className="choices">
          {PLANS.map((plan) => (
            <label className="choice" key={plan.id}>
              <input type="radio" name="plan" value={plan.id} required />
              <span>
                <strong>{planDisplayName(plan.id)}</strong>
                <small>
                  {plan.id === "pack" ? "3つから1つ　対象の資料 2点" : `銀行開拓の資料一式 全${PREMIUM_DOC_COUNT}点`}
                  　{priceLabel(plan.priceEx, plan.priceIn)}
                </small>
              </span>
            </label>
          ))}
        </div>
        {errors.plan ? <p className="error">{errors.plan}</p> : null}
      </fieldset>

      <fieldset>
        <legend>{plan === "fullset" ? "近い資金の種類" : "ライトプランで取り組む資料（3つから1つ）"}</legend>
        <p className="help">
          {plan === "fullset"
            ? `${PREMIUM_PLAN_FULL}は全${PREMIUM_DOC_COUNT}点の資料一式が対象です。近い資金か「未定・相談したい」を選んでください。`
            : `${LIGHT_PLAN_FULL}は、次の3つのうちどれか1つを選び、対象の資料2点をご自身で仕上げます。`}
        </p>
        <div className="choices">
          {PLAN_KINDS.filter((kind) => plan === "fullset" || kind.id !== "undecided").map((kind) => (
            <label className="choice" key={kind.id}>
              <input type="radio" name="planKind" value={kind.id} required />
              <span>
                <strong>{kind.title}</strong>
                <small>{kind.when}</small>
              </span>
            </label>
          ))}
        </div>
        {errors.planKind ? <p className="error">{errors.planKind}</p> : null}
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
          <span className="help">公式LINE「かばんもち【公式】」でお使いの表示名です。</span>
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

      <div className="pay-box">
        <p className="kicker">お支払い</p>
        <p>
          <strong>銀行振込（{PROVIDER}からの請求書による前払い）</strong>
        </p>
        <p className="help">この方法のみです。内容を確認のうえ、{PROVIDER}から請求書をお送りします。ご入金の確認後に、ひな形と記入例をお届けします。</p>
        <input type="hidden" name="paymentMethod" value="bank" />
        {errors.paymentMethod ? <p className="error">{errors.paymentMethod}</p> : null}
      </div>

      <label className="field">
        相談内容・物件概要（任意）
        <textarea
          name="consultation"
          maxLength={4000}
          placeholder="相談したい資金（物件の購入・建築・リフォーム、運転資金、公庫の創業計画書）、おおよその金額、相談先が決まっていればその名前。"
        />
        {errors.consultation ? (
          <span className="error">{errors.consultation}</span>
        ) : (
          <span className="help">マイナンバー、口座番号、身分証の画像は送らないでください。資料づくりには不要です。</span>
        )}
      </label>

      <label className="hp" aria-hidden="true">
        FAX番号
        <input type="text" name="faxNumber" tabIndex={-1} autoComplete="off" />
      </label>

      <div className="terms-summary">
        <p className="kicker">お申込みの前に</p>
        <ul>
          <li>資料を作成するのは、あくまでお客様ご自身です。かばんは伴走サポートとして、ひな形と記入例をお届けし、一度オンラインで打ち合わせをして、資料の精査とブラッシュアップを一緒に行います。書類を代わりに作成することはいたしません。</li>
          <li>打ち合わせの目安：ご入金の確認と、ご記入済みの資料の受領から、ライトプランは10日以内、プレミアムプランは1か月以内に行います。</li>
          <li>返金：ひな形と記入例（入力用の資料）をお届けする前であれば、お支払い済みの料金を全額返金します。お届けした後の返金はいたしません。</li>
          <li>送信の時点では契約は成立しません。内容を確認し、お受けできる旨をご連絡したあとに成立します。</li>
        </ul>
      </div>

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
      {pending ? (
        <p className="form-note" role="status" aria-live="polite">
          {slow
            ? "サーバーを起こしています。最初の送信は1分ほどかかることがあります。画面を閉じずに、このままお待ちください。"
            : "送信しています。画面を閉じずにお待ちください。"}
        </p>
      ) : null}
      <p className="disclaimer">※{DISCLAIMER}</p>
    </form>
  );
}
