import { describe, expect, it } from 'vitest';
import { calculatePay, monthlyWithholding } from '@domain/tax';
import { PAYSLIP_EXAMPLE } from '@domain/payslip-check';

describe('給与明細の答え合わせの、はじめの例', () => {
  it('通勤手当1万円を含む31万円の計算と同じ額が入っている', () => {
    const v = Object.fromEntries(Object.entries(PAYSLIP_EXAMPLE).map(([k, x]) => [k, Number(x)])) as Record<keyof typeof PAYSLIP_EXAMPLE, number>;
    const e = calculatePay({ monthlySalary: v.gross, annualBonus: 0, prefecture: '東京都', hasSocialInsurance: true, isCareInsured: false }).employee;
    expect(v.health).toBe(e.healthInsurance.monthly + (e.childSupport?.monthly ?? 0));
    expect(v.pension).toBe(e.pensionInsurance?.monthly);
    expect(v.employment).toBe(e.employmentInsurance.monthly);
    expect(v.incomeTax).toBe(monthlyWithholding(v.gross - v.commuting - v.health - v.pension - v.employment, false, 0, 2027));
  });
});
