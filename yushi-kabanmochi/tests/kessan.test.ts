import { describe, expect, it } from "vitest";
import { estimate, formatMan, parseMan } from "@/lib/kessan";

const sample = { totalAssets: 12314, netAssets: 2006, longTermDebt: 10596, depreciation: 250, pretaxProfit: 175 };

describe("five-number estimate", () => {
  it("works out the example used in the LINE wording", () => {
    const result = estimate(sample);
    expect(result.equityRatio).toBeCloseTo(16.29, 2);
    expect(result.repaymentYears).toBeCloseTo(24.93, 2);
    expect(result.capByEquity).toBe(8024);
    expect(result.capByRepayment).toBe(8500);
    expect(result.cap).toBe(8262);
    expect(result.room).toBe(-2334);
  });

  it("leaves out what a loss larger than depreciation makes meaningless", () => {
    expect(estimate({ ...sample, pretaxProfit: -250 })).toMatchObject({
      repaymentYears: null,
      capByEquity: 8024,
      capByRepayment: null,
      cap: null,
      room: null,
    });
  });

  it("gives no cap when net assets are negative", () => {
    expect(estimate({ ...sample, netAssets: -100 })).toMatchObject({ capByEquity: null, capByRepayment: 8500, cap: null, room: null });
  });

  it("reads full-width digits, commas, units and Japanese minus signs", () => {
    expect(parseMan("１２，３１４")).toBe(12314);
    expect(parseMan("2,006万円")).toBe(2006);
    expect(parseMan("▲175")).toBe(-175);
    expect(parseMan("−175")).toBe(-175);
    expect(parseMan("")).toBeNull();
    expect(parseMan("約100")).toBeNull();
  });

  it("formats amounts in 万円", () => {
    expect(formatMan(-2334)).toBe("−2,334万円");
  });
});
