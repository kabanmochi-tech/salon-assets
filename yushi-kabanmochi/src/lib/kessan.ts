/**
 * The five-number estimate offered on the official LINE account.
 * Every amount is in units of 10,000 yen, as on the form.
 */
export type KessanInput = {
  totalAssets: number;
  /** Net assets, with loans from directors added back. */
  netAssets: number;
  /** Long-term borrowings, without loans from directors. */
  longTermDebt: number;
  depreciation: number;
  /** Pre-tax profit; negative for a loss. */
  pretaxProfit: number;
};

export type KessanResult = {
  /** Net assets / total assets, in percent. */
  equityRatio: number;
  /** Null when depreciation + profit is zero or less, so repayment years mean nothing. */
  repaymentYears: number | null;
  capByEquity: number | null;
  capByRepayment: number | null;
  /** Average of the two caps; null when either one cannot be worked out. */
  cap: number | null;
  /** The cap less today's borrowings. Can be negative. */
  room: number | null;
};

export function estimate(input: KessanInput): KessanResult {
  const cashFlow = input.depreciation + input.pretaxProfit;
  const capByEquity = input.netAssets > 0 ? input.netAssets * 4 : null;
  const capByRepayment = cashFlow > 0 ? cashFlow * 20 : null;
  const cap = capByEquity !== null && capByRepayment !== null ? (capByEquity + capByRepayment) / 2 : null;
  return {
    equityRatio: (input.netAssets / input.totalAssets) * 100,
    repaymentYears: cashFlow > 0 ? input.longTermDebt / cashFlow : null,
    capByEquity,
    capByRepayment,
    cap,
    room: cap === null ? null : cap - input.longTermDebt,
  };
}

/** Reads what people type or paste: full-width digits, commas and a trailing 万円 are fine. */
export function parseMan(text: string): number | null {
  const plain = text
    .normalize("NFKC")
    .replace(/[,\s]|万円?$/g, "")
    .replace(/^[−‐–ー▲△]/, "-");
  return /^-?\d+(\.\d+)?$/.test(plain) ? Number(plain) : null;
}

export function formatMan(value: number): string {
  const rounded = Math.round(value);
  return `${rounded < 0 ? "−" : ""}${new Intl.NumberFormat("ja-JP").format(Math.abs(rounded))}万円`;
}
