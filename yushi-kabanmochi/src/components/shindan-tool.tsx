"use client";

import { useMemo, useState } from "react";

const YEN = new Intl.NumberFormat("ja-JP");

function yen(value: number): string {
  const sign = value < 0 ? "−" : "";
  const abs = Math.abs(Math.round(value));
  if (abs >= 100_000_000) return `${sign}${(abs / 100_000_000).toFixed(2)}億円`;
  if (abs >= 10_000) return `${sign}${YEN.format(Math.round(abs / 10_000))}万円`;
  return `${sign}${YEN.format(abs)}円`;
}

function payment(loan: number, annualRate: number, years: number): number {
  if (loan <= 0) return 0;
  const monthly = annualRate / 100 / 12;
  const n = years * 12;
  if (monthly === 0) return loan / n;
  const factor = (1 + monthly) ** n;
  return (loan * monthly * factor) / (factor - 1);
}

export function ShindanTool() {
  const [price, setPrice] = useState(30_000_000);
  const [yieldRate, setYieldRate] = useState(9.5);
  const [equity, setEquity] = useState(1_000_000);
  const [rate, setRate] = useState(2);
  const [years, setYears] = useState(25);

  const result = useMemo(() => {
    const safePrice = Math.max(price, 1);
    const loan = Math.max(0, safePrice - equity);
    const ratio = (loan / safePrice) * 100;
    const monthlyRent = (safePrice * (yieldRate / 100)) / 12;
    const monthlyPay = payment(loan, rate, years);
    const leftover = monthlyRent * 0.85 - monthlyPay;
    const annual = leftover * 12;
    const payback = annual > 0 ? equity / annual : null;
    return { loan, ratio, monthlyRent, monthlyPay, leftover, annual, payback };
  }, [price, yieldRate, equity, rate, years]);

  const comment =
    result.leftover <= 0
      ? "この条件では、毎月の手残りが出ません。家賃・金利・期間を動かすか、根拠を資料で厚くします。"
      : result.ratio >= 90
        ? "手元をかなり残したまま回る条件です。この数字を、金融機関向けの事業計画に落とす段階です。"
        : "手残りは出ます。返済が続く根拠を、資料の中で先に見せておきましょう。";

  return (
    <div className="diag">
      <form className="diag-form" onSubmit={(event) => event.preventDefault()}>
        <Field label="物件価格" value={price} min={5_000_000} max={300_000_000} step={500_000} onChange={setPrice} display={yen(price)} />
        <Field label="想定の表面利回り" value={yieldRate} min={5} max={20} step={0.1} onChange={setYieldRate} display={`${yieldRate.toFixed(1)}%`} />
        <Field label="自己資金" value={equity} min={0} max={50_000_000} step={100_000} onChange={setEquity} display={yen(equity)} />
        <Field label="想定金利" value={rate} min={1} max={4.5} step={0.1} onChange={setRate} display={`${rate.toFixed(1)}%`} />
        <Field label="返済期間" value={years} min={10} max={35} step={1} onChange={setYears} display={`${years}年`} />
      </form>

      <div className="diag-out">
        <div className="diag-meter">
          <p>手元を残す度合い</p>
          <div className="pro-track">
            <span className="pro-fill pro-fill-gold" style={{ width: `${Math.min(100, Math.max(0, result.ratio))}%` }} />
          </div>
          <strong>借入比率 {result.ratio.toFixed(1)}%</strong>
        </div>
        <ul className="diag-cards">
          <li>
            <span>必要借入額</span>
            <strong>{yen(result.loan)}</strong>
          </li>
          <li>
            <span>月間家賃</span>
            <strong>{yen(result.monthlyRent)}</strong>
          </li>
          <li>
            <span>月間返済</span>
            <strong>{yen(result.monthlyPay)}</strong>
          </li>
          <li>
            <span>月間の手残り</span>
            <strong>{yen(result.leftover)}</strong>
          </li>
          <li>
            <span>年間の手残り</span>
            <strong>{yen(result.annual)}</strong>
          </li>
          <li>
            <span>元手が戻る目安</span>
            <strong>{result.payback === null ? "手残りなし" : result.payback < 0.1 ? "1年未満" : `${result.payback.toFixed(1)}年`}</strong>
          </li>
        </ul>
        <p className="diag-comment">{comment}</p>
        <p className="diag-note">※運営費は家賃の15%として引いています。一般的な計算式による目安の試算です。実際の融資可否・金利・期間・条件は各金融機関の審査により決まります。</p>
        <div className="hero-actions">
          <a className="btn btn-navy" href="/apply">
            この条件で事業計画を作る
          </a>
          <a className="btn btn-ghost" href="/">
            融資のかばんもちを見る
          </a>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (value: number) => void;
}) {
  // The box keeps what is being typed; the value is brought into range when the
  // field is left, so a number can be typed digit by digit.
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <label className="diag-field">
      <span>
        {label}
        <strong>{display}</strong>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} />
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        inputMode="decimal"
        value={draft ?? value}
        onChange={(event) => {
          setDraft(event.target.value);
          const next = Number(event.target.value);
          if (event.target.value !== "" && Number.isFinite(next) && next >= min && next <= max) onChange(next);
        }}
        onBlur={() => {
          if (draft !== null && draft !== "") {
            const next = Number(draft);
            if (Number.isFinite(next)) onChange(Math.min(max, Math.max(min, next)));
          }
          setDraft(null);
        }}
      />
    </label>
  );
}
