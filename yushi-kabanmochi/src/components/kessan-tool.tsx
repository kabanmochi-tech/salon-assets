"use client";

import { useState } from "react";
import { estimate, formatMan, parseMan, type KessanInput } from "@/lib/kessan";

type Key = keyof KessanInput;

const FIELDS: { key: Key; label: string; hint: string; signed?: [string, string] }[] = [
  { key: "totalAssets", label: "①総資産", hint: "貸借対照表の、資産の合計" },
  { key: "netAssets", label: "②純資産", hint: "役員借入金があれば足してください", signed: ["プラス", "マイナス"] },
  { key: "longTermDebt", label: "③長期借入金", hint: "役員借入金は除いてください。なければ0" },
  { key: "depreciation", label: "④減価償却費", hint: "損益計算書や経費の内訳から。なければ0" },
  { key: "pretaxProfit", label: "⑤税引前の利益", hint: "税引前当期純利益", signed: ["黒字", "赤字"] },
];

const EMPTY: Record<Key, string> = { totalAssets: "", netAssets: "", longTermDebt: "", depreciation: "", pretaxProfit: "" };

export function KessanTool() {
  const [text, setText] = useState(EMPTY);
  // Phone number pads have no minus key, so the sign is chosen with a button.
  const [minus, setMinus] = useState<Partial<Record<Key, boolean>>>({});

  const values = {} as KessanInput;
  const errors: Partial<Record<Key, string>> = {};
  let ready = true;
  for (const { key, signed } of FIELDS) {
    const parsed = parseMan(text[key]);
    if (parsed === null) {
      ready = false;
      if (text[key].trim() !== "") errors[key] = "数字だけでご入力ください";
      continue;
    }
    if (key === "totalAssets" ? parsed <= 0 : !signed && parsed < 0) {
      ready = false;
      errors[key] = key === "totalAssets" ? "0より大きい数字をご入力ください" : "0以上の数字をご入力ください";
      continue;
    }
    values[key] = signed && minus[key] ? -Math.abs(parsed) : parsed;
  }

  return (
    <div className="diag">
      <form className="diag-form" onSubmit={(event) => event.preventDefault()}>
        {FIELDS.map(({ key, label, hint, signed }) => (
          <div className="kessan-field" key={key}>
            <label htmlFor={`kessan-${key}`}>{label}（万円）</label>
            <p id={`kessan-${key}-hint`}>{errors[key] ? <strong>{errors[key]}</strong> : hint}</p>
            <div className="kessan-row">
              {signed && (
                <button
                  type="button"
                  aria-label={`${label}の符号。いまは${signed[minus[key] ? 1 : 0]}`}
                  onClick={() => setMinus((now) => ({ ...now, [key]: !now[key] }))}
                >
                  {signed[minus[key] ? 1 : 0]} ⇄
                </button>
              )}
              <input
                id={`kessan-${key}`}
                aria-describedby={`kessan-${key}-hint`}
                aria-invalid={Boolean(errors[key])}
                inputMode="decimal"
                autoComplete="off"
                value={text[key]}
                onChange={(event) => setText((now) => ({ ...now, [key]: event.target.value }))}
              />
            </div>
          </div>
        ))}
      </form>
      <div className="diag-out" aria-live="polite">
        {ready ? <Result input={values} /> : <p className="diag-comment">5つの数字がそろうと、ここに目安が出ます。</p>}
        <p className="diag-note">
          ※決算書の数字だけで出した目安です。実際の可否・条件は金融機関の審査で決まります。
          借入の上限の目安は「純資産×4」と「（減価償却費＋税引前の利益）×20」の平均です。
        </p>
      </div>
    </div>
  );
}

function Result({ input }: { input: KessanInput }) {
  const result = estimate(input);
  const cards: [string, string][] = [["自己資本比率", `${result.equityRatio.toFixed(1)}%`]];
  if (result.repaymentYears !== null) cards.push(["債務償還年数", `${result.repaymentYears.toFixed(1)}年`]);
  if (result.capByEquity !== null) cards.push(["自己資本から見た上限", formatMan(result.capByEquity)]);
  if (result.capByRepayment !== null) cards.push(["返済力から見た上限", formatMan(result.capByRepayment)]);
  if (result.cap !== null) cards.push(["借入の上限の目安", formatMan(result.cap)]);
  if (result.room !== null && result.room >= 0) cards.push(["「あといくら」の目安", formatMan(result.room)]);

  const comments: string[] = [];
  if (result.capByEquity === null) {
    comments.push("純資産がプラスでないため、借入の上限の目安は計算できません。純資産が戻る見込みを説明できるようにしておくと、金融機関の見え方が変わります。");
  }
  if (result.capByRepayment === null) {
    comments.push(
      "利益と減価償却費を足してもプラスにならないため、返済力から見た目安は計算できません。赤字の理由（一時的な費用など）と、黒字に戻る見込みを説明できるようにしておくと、金融機関の見え方が変わります。",
    );
  }
  if (result.room !== null && result.room < 0) {
    comments.push("今の決算書の数字では、上限の目安を超えています。純資産が厚くなるか、利益と減価償却費が増えると、枠が広がっていきます。");
  }

  return (
    <>
      <ul className="diag-cards">
        {cards.map(([label, value]) => (
          <li key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </li>
        ))}
      </ul>
      {comments.map((comment) => (
        <p className="diag-comment" key={comment}>
          {comment}
        </p>
      ))}
      <p className="diag-note">見方の目安：自己資本比率は10〜15%以上、債務償還年数は不動産賃貸業で20年以内。</p>
      <div className="hero-actions">
        <a className="btn btn-navy" href="/">
          融資のかばんもちを見る
        </a>
      </div>
    </>
  );
}
