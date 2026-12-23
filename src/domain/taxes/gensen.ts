import { basicDeduction, incomeTaxFor, marginalIncomeTaxRate, salaryIncome } from '../tax/income-tax';
import { estimateFurusatoLimit, residentTaxFor } from '../tax/resident-tax';
import { floorTo } from '../tax/rounding';

/*
 * 給与所得の源泉徴収票の 4つの金額を読み、税額が合っているかを確かめる。
 * 欄の意味は国税庁「令和8年分 給与所得の源泉徴収票等の法定調書の作成と提出の手引」による。
 */

export interface WithholdingSlip {
  /** 支払金額 */
  payment: number;
  /** 所得控除の額の合計額。年末調整をしていないと空欄（0） */
  deductions: number;
  /** 源泉徴収税額 */
  tax: number;
  /** 社会保険料等の金額 */
  premiums: number;
}

/** match：合う／less：計算より少ない／more：計算より多い／unadjusted：年末調整をしていない */
export type SlipVerdict = 'match' | 'less' | 'more' | 'unadjusted';

export interface SlipReading {
  verdict: SlipVerdict;
  /** 給与所得控除後の金額（所得金額調整控除の前） */
  income: number;
  /** 計算に使った所得控除。年末調整をしていないときは社会保険料控除と基礎控除だけ */
  deductions: number;
  taxable: number;
  expectedTax: number;
  /** 源泉徴収税額 − 計算した税額 */
  difference: number;
  marginalRate: number;
  /** 翌年6月からの住民税（年額）の目安 */
  residentTax: number;
  furusatoLimit: number;
  /** 支払金額 − 所得税 − 社会保険料 − 住民税 */
  takeHome: number;
}

const positive = (value: number) => Math.max(0, Math.floor(value));

export const readWithholdingSlip = (slip: WithholdingSlip): SlipReading => {
  const payment = positive(slip.payment);
  const premiums = positive(slip.premiums);
  const tax = positive(slip.tax);
  const income = salaryIncome(payment);
  const basic = basicDeduction(income);
  const unadjusted = positive(slip.deductions) === 0;
  const deductions = unadjusted ? premiums + basic : positive(slip.deductions);
  const taxable = floorTo(Math.max(0, income - deductions), 1_000);
  const expectedTax = incomeTaxFor(taxable);
  const difference = tax - expectedTax;
  const marginalRate = marginalIncomeTaxRate(taxable);
  // 所得税と住民税では控除の額が違う（生命保険料・扶養など）ので、住民税は目安になる
  const otherDeductions = Math.max(0, deductions - premiums - basic);
  const resident = residentTaxFor(income, premiums, { otherDeductions });
  const verdict: SlipVerdict = unadjusted ? 'unadjusted' : Math.abs(difference) <= 100 ? 'match' : difference < 0 ? 'less' : 'more';
  return {
    verdict,
    income,
    deductions,
    taxable,
    expectedTax,
    difference,
    marginalRate,
    residentTax: resident.annual,
    furusatoLimit: estimateFurusatoLimit(resident.incomePartBeforeCredits, marginalRate),
    takeHome: Math.max(0, payment - tax - premiums - resident.annual),
  };
};
