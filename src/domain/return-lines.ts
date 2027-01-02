/*
 * 確定申告書（令和8年分以降用の第一表）の、欄ごとの金額。給料をもらっている会社員の記入例に使う。
 * 端数の決まりは、国税庁「令和8年分 所得税及び復興特別所得税の確定申告の手引き」による。
 */
import { baseIncomeTaxFor, basicDeduction, salaryIncome } from './tax/income-tax';
import { RECONSTRUCTION_TAX_RATE } from './tax/rates';

const hundred = (n: number) => Math.floor(n / 100) * 100;

export interface ReturnInput {
  /** 給料の年収 */
  revenue: number;
  /** 社会保険料控除 */
  social: number;
  /** 副業の売上（業務に係る雑所得）と、その経費、天引きされた所得税 */
  side?: { sales: number; costs: number; withheld?: number };
  /** 医療費控除など、年末調整で受けていない控除 */
  deduction?: number;
  /** 住宅ローン控除の額 */
  credit?: number;
  /** 給料から天引きされた所得税。省くと、年末調整が済んだ額にする */
  salaryWithheld?: number;
}

export const returnLines = ({ revenue, social, side, deduction = 0, credit = 0, salaryWithheld }: ReturnInput) => {
  const salary = salaryIncome(revenue);
  const sideIncome = side ? Math.max(0, side.sales - side.costs) : 0;
  /** ⑫ 合計 */
  const income = salary + sideIncome;
  /** ㉕ 基礎 */
  const basic = basicDeduction(income);
  /** ㉖ ⑬から㉕までの計 */
  const subtotal = social + basic;
  /** ㉛ 課税される所得金額。千円未満は切り捨て */
  const taxable = Math.floor(Math.max(0, income - subtotal - deduction) / 1_000) * 1_000;
  /** ㉜ ㉛に対する税額 */
  const tax = Math.round(baseIncomeTaxFor(taxable));
  /** ㊷ 差引所得税額（災害の減免がなければ㊹も同じ） */
  const afterCredit = Math.max(0, tax - credit);
  /** ㊺ 復興特別所得税額 */
  const reconstruction = Math.floor(afterCredit * RECONSTRUCTION_TAX_RATE + 1e-6);
  /** ㊻ 所得税及び復興特別所得税の額 */
  const total = afterCredit + reconstruction;
  const yearEndTax = Math.round(baseIncomeTaxFor(Math.max(0, salary - social - basicDeduction(salary))));
  const fromSalary = salaryWithheld ?? hundred(yearEndTax * (1 + RECONSTRUCTION_TAX_RATE) + 1e-6);
  /** ㊾ 源泉徴収税額 */
  const withheld = fromSalary + (side?.withheld ?? 0);
  const balance = total - withheld;
  return {
    salary, sideIncome, income, basic, subtotal, deductions: subtotal + deduction, taxable, tax, afterCredit, reconstruction, total, fromSalary, withheld,
    /** 納める税金。100円未満は切り捨て */
    pay: balance > 0 ? hundred(balance) : 0,
    /** 還付される税金。端数もそのまま */
    refund: Math.max(0, -balance),
  };
};

/** 医療費控除。10万円と、合計所得の5%の少ないほうを引く。上限200万円 */
export const medicalDeduction = (paid: number, covered: number, income: number) =>
  Math.min(2_000_000, Math.max(0, paid - covered - Math.min(100_000, Math.floor(income * 0.05))));
