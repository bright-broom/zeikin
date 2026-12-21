import { calculatePay } from './calculate';
import { sumDeductions } from './deductions';
import { calculateIncomeTaxFromIncome } from './income-tax';
import { residentTaxFor } from './resident-tax';
import type { TaxCalculationInput } from './tax';

/*
 * 会社員の副業（事業所得・雑所得）で増える税金。
 * 本業の給与所得・社会保険料・所得控除は calculatePay の値を使い、副業の所得を足した場合との差を出す。
 * 扶養・配偶者のいない人（人的控除の差が基礎控除の分だけ）を前提にする。
 */

/** 給与以外の所得がこの額以下なら、所得税の確定申告は要らない（住民税の申告は要る） */
export const SIDE_JOB_FILING_THRESHOLD = 200_000;

/** 青色申告特別控除（e-Tax・複式簿記で 65万円） */
export const BLUE_RETURN_MAX = 650_000;

export interface SideJobTaxResult {
  /** 副業の所得（売上 − 経費。青色申告特別控除の前） */
  sideIncome: number;
  /** 増える所得税（復興特別所得税を含む） */
  incomeTax: number;
  /** 増える住民税 */
  residentTax: number;
  total: number;
  /** 所得税の確定申告が要るか（20万円超） */
  filingRequired: boolean;
  /** 本業と合わせた課税所得に対する所得税の限界税率 */
  marginalRate: number;
}

export const sideJobTax = (main: TaxCalculationInput, sideIncome: number, blueDeduction = 0): SideJobTaxResult => {
  const side = Math.max(0, Math.floor(sideIncome));
  const b = calculatePay({ ...main, spouse: null, dependents: {}, deductions: { ...main.deductions, furusato: 0 } }).basis;
  const itOther = sumDeductions(b.incomeTaxDeductions);
  const rtOther = sumDeductions(b.residentTaxDeductions);
  const taxed = Math.max(0, side - Math.max(0, blueDeduction));
  const incomeTaxAt = (extra: number) =>
    calculateIncomeTaxFromIncome(b.salaryIncome + extra, b.socialInsuranceDeduction, itOther);
  const residentAt = (extra: number) =>
    residentTaxFor(b.salaryIncome + extra, b.socialInsuranceDeduction, { otherDeductions: rtOther }).annual;
  const withSide = incomeTaxAt(taxed);
  const incomeTax = withSide.annual - incomeTaxAt(0).annual;
  const residentTax = residentAt(taxed) - residentAt(0);
  return {
    sideIncome: side,
    incomeTax,
    residentTax,
    total: incomeTax + residentTax,
    filingRequired: side > SIDE_JOB_FILING_THRESHOLD,
    marginalRate: withSide.marginalRate,
  };
};
