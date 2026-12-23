import { describe, expect, it } from 'vitest';
import { calculatePay, furusatoLimitFor } from '../tax';
import { readWithholdingSlip } from './gensen';

describe('源泉徴収票の読み取り', () => {
  it('年収600万円・社会保険料90万円・ほかの控除なしなら、税額は147,500円で合う', () => {
    const r = readWithholdingSlip({ payment: 6_000_000, deductions: 1_940_000, tax: 147_500, premiums: 900_000 });
    expect(r.income).toBe(4_360_000);
    expect(r.taxable).toBe(2_420_000);
    expect(r.expectedTax).toBe(147_500);
    expect(r.verdict).toBe('match');
  });

  it('手取りの計算機と同じ住民税・ふるさと納税の上限になる', () => {
    const input = { monthlySalary: 400_000, annualBonus: 0, prefecture: '東京都', hasSocialInsurance: true, isCareInsured: false } as const;
    const pay = calculatePay(input);
    const premiums = pay.basis.socialInsuranceDeduction;
    const r = readWithholdingSlip({
      payment: 4_800_000,
      deductions: premiums + 1_040_000,
      tax: pay.employee.incomeTax.annual,
      premiums,
    });
    expect(r.verdict).toBe('match');
    expect(r.residentTax).toBe(pay.employee.residentTax.annual);
    expect(r.furusatoLimit).toBe(furusatoLimitFor(input));
  });

  it('住宅ローン控除などで税額が少ないとき・多いときを分ける', () => {
    const base = { payment: 6_000_000, deductions: 1_940_000, premiums: 900_000 };
    expect(readWithholdingSlip({ ...base, tax: 0 }).verdict).toBe('less');
    expect(readWithholdingSlip({ ...base, tax: 200_000 })).toMatchObject({ verdict: 'more', difference: 52_500 });
  });

  it('所得控除が空欄なら年末調整をしていないとみなし、社会保険料と基礎控除で計算する', () => {
    const r = readWithholdingSlip({ payment: 2_400_000, deductions: 0, tax: 60_000, premiums: 350_000 });
    expect(r.verdict).toBe('unadjusted');
    expect(r.deductions).toBe(1_390_000);
    expect(r.difference).toBe(60_000 - r.expectedTax);
  });

  it('何も入れなければ、すべて 0 になる', () => {
    expect(readWithholdingSlip({ payment: 0, deductions: 0, tax: 0, premiums: 0 })).toMatchObject({ expectedTax: 0, residentTax: 0, furusatoLimit: 0, takeHome: 0 });
  });
});
