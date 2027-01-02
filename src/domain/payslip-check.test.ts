import { describe, expect, it } from 'vitest';
import { calculatePay, monthlyWithholding, PREFECTURES } from '@domain/tax';
import { checkPayslip } from './payslip-check';
import type { PayslipInput } from './payslip-check';

/** 計算機の結果から、明細の形を作る */
const slip = (salary: number, o: Partial<PayslipInput> = {}): PayslipInput => {
  const prefecture = o.prefecture ?? '東京都';
  const e = calculatePay({ monthlySalary: salary, annualBonus: 0, prefecture, hasSocialInsurance: true, isCareInsured: o.care ?? false }).employee;
  const health = e.healthInsurance.monthly + (e.childSupport?.monthly ?? 0) + (e.careInsurance?.monthly ?? 0);
  const pension = e.pensionInsurance?.monthly ?? 0;
  const employment = e.employmentInsurance.monthly;
  return {
    year: 2027, gross: salary, commuting: 0, prefecture, care: false, dependents: 0, health, pension, employment,
    incomeTax: monthlyWithholding(salary - health - pension - employment, false, o.dependents ?? 0, 2027), residentTax: 0, ...o,
  };
};

describe('給与明細の答え合わせ', () => {
  it('計算機の明細は、どの月給・年齢・都道府県でも全部合う', () => {
    for (const salary of [95_000, 180_000, 250_000, 300_000, 455_000, 640_000, 700_000, 1_200_000, 1_600_000])
      for (const care of [false, true])
        for (const prefecture of ['東京都', '大阪府', '佐賀県'] as const) {
          const r = checkPayslip(slip(salary, { care, prefecture }));
          expect([salary, care, prefecture, r.matched, r.checked]).toEqual([salary, care, prefecture, 4, 4]);
        }
  });
  it('残業で総支給額が増えた月も、等級は厚生年金から求めるので間違いと言わない', () => {
    const base = slip(300_000);
    const gross = 360_000;
    const r = checkPayslip({ ...base, gross, employment: 1_800, incomeTax: monthlyWithholding(gross - base.health - base.pension - 1_800, false, 0, 2027) });
    expect(r.matched).toBe(4);
    expect(r.pension).toMatchObject({ standard: 300_000, current: 360_000 });
    expect(r.pension.gradeGap).toBeGreaterThan(1);
  });
  it('ほかの都道府県の料率で引かれていれば、その県を見つける', () => {
    const r = checkPayslip({ ...slip(300_000, { prefecture: '大阪府' }), prefecture: '東京都' });
    expect(r.health.status).toBe('look');
    expect(r.health.matches).toContain('大阪府');
    for (const p of r.health.matches) expect(PREFECTURES).toContain(p);
  });
  it('扶養の人数が違っていれば、額が合う人数を出す', () => {
    const r = checkPayslip({ ...slip(300_000), dependents: 1 });
    expect(r.incomeTax).toMatchObject({ status: 'look', fits: 0 });
  });
  it('どの等級とも合わない厚生年金、率の違う雇用保険を見つける', () => {
    expect(checkPayslip({ ...slip(300_000), pension: 31_000 }).pension.status).toBe('look');
    expect(checkPayslip({ ...slip(300_000), employment: 1_800 }).employment).toMatchObject({ status: 'ok', otherIndustry: true });
    expect(checkPayslip({ ...slip(300_000), employment: 3_000 }).employment.status).toBe('look');
  });
  it('社会保険に入っていない人は、雇用保険と所得税だけを確かめる', () => {
    const gross = 100_000;
    const r = checkPayslip({ ...slip(300_000), gross, health: 0, pension: 0, employment: 500, incomeTax: 0 });
    expect([r.checked, r.matched, r.takeHome]).toEqual([2, 2, 99_500]);
  });
});
