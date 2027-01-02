import { describe, expect, it } from 'vitest';
import { calculatePay } from '@domain/tax';
import { flat35IncomeFor, flat35Ratio, incomeForRepayment } from './homeBudget';

const takeHome = (gross: number) =>
  calculatePay({ monthlySalary: Math.floor(gross / 12), annualBonus: 0, prefecture: '東京都', hasSocialInsurance: true, isCareInsured: false }).employee.takeHome.annual;

describe('毎月の返済から必要な年収', () => {
  it('その年収なら返済が割合に収まり、1万円少ないと収まらない', () => {
    for (const monthly of [50_000, 100_000, 150_000, 250_000]) {
      const man = incomeForRepayment(monthly, 0.25, 0, takeHome)!;
      expect((takeHome(man * 10_000) / 12) * 0.25).toBeGreaterThanOrEqual(monthly);
      expect(Math.floor((takeHome((man - 1) * 10_000) / 12) * 0.25)).toBeLessThan(monthly);
    }
  });
  it('ほかの借入れがあると必要な年収が増え、返済が0円なら出さない', () => {
    expect(incomeForRepayment(100_000, 0.25, 20_000, takeHome)!).toBeGreaterThan(incomeForRepayment(100_000, 0.25, 0, takeHome)!);
    expect(incomeForRepayment(0, 0.25, 0, takeHome)).toBeNull();
  });
  it('フラット35の基準：求めた年収で、返済の割合が基準に収まる', () => {
    for (const monthly of [60_000, 99_000, 100_000, 110_000, 116_000, 120_000, 200_000]) {
      const gross = flat35IncomeFor(monthly, 0);
      expect((monthly * 12) / gross).toBeLessThanOrEqual(flat35Ratio(gross));
    }
  });
});
