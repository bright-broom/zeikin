import { calculatePay } from './calculate';
import type { TaxCalculationInput, TaxCalculationResult } from './tax';

/*
 * 賞与 1回分の手取り。夏と冬に同じ額を 2回もらうとして、賞与のない場合との差を 2で割る。
 *   社会保険料：標準賞与額（千円未満切り捨て）に料率を掛けた額（厚生年金は 1回 150万円が上限）
 *   所得税：年末調整で精算したあとの増加分。支給のときの源泉徴収（前月の給与で決まる算出率）とは異なり、差は年末調整で戻る・足りない分を引かれる
 *   住民税：賞与からは引かれず、翌年度の住民税が増える
 */

export interface BonusPaymentResult {
  gross: number;
  /** 健康保険（介護保険・子ども・子育て支援金を含む） */
  health: number;
  pension: number;
  employment: number;
  socialTotal: number;
  incomeTax: number;
  /** 賞与 1回分の手取り（社会保険料と所得税を引いた額） */
  takeHome: number;
  /** 翌年度の住民税の増加（賞与 1回分） */
  residentTaxNextYear: number;
}

type Employee = TaxCalculationResult['employee'];

export const bonusPayment = (input: TaxCalculationInput, bonusEach: number): BonusPaymentResult => {
  const gross = Math.max(0, Math.floor(bonusEach));
  const without = calculatePay({ ...input, annualBonus: 0 }).employee;
  const withBonus = calculatePay({ ...input, annualBonus: gross * 2 }).employee;
  const half = (f: (e: Employee) => number) => Math.round((f(withBonus) - f(without)) / 2);
  const health = half((e) => e.healthInsurance.annual + (e.careInsurance?.annual ?? 0) + (e.childSupport?.annual ?? 0));
  const pension = half((e) => e.pensionInsurance?.annual ?? 0);
  const employment = half((e) => e.employmentInsurance.annual);
  const incomeTax = half((e) => e.incomeTax.annual);
  const socialTotal = health + pension + employment;
  return {
    gross,
    health,
    pension,
    employment,
    socialTotal,
    incomeTax,
    takeHome: gross - socialTotal - incomeTax,
    residentTaxNextYear: half((e) => e.residentTax.annual),
  };
};
