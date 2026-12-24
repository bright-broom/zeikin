import { describe, expect, it } from 'vitest';
import { borrowableFor, calculateHomeBudget, flat35Ratio, monthlyRepayment } from './homeBudget';

describe('住宅ローンの返済額と借入額', () => {
  it('3,000万円・35年の返済額が、公表されている計算例と1円以内で合う', () => {
    expect(monthlyRepayment(30_000_000, 1.68, 35)).toBe(94_523);
    expect(Math.abs(monthlyRepayment(30_000_000, 1.66, 35) - 94_225)).toBeLessThanOrEqual(1);
  });

  it('金利0%なら、元金を回数で割った額', () => {
    expect(monthlyRepayment(42_000_000, 0, 35)).toBe(100_000);
    expect(borrowableFor(100_000, 0, 35)).toBe(42_000_000);
  });

  it('逆算した借入額の返済は予算に収まり、1万円増やすと超える', () => {
    for (const rate of [0.5, 1, 2, 3.85]) {
      for (const budget of [60_000, 98_765, 150_000]) {
        const p = borrowableFor(budget, rate, 35);
        expect(monthlyRepayment(p, rate, 35)).toBeLessThanOrEqual(budget);
        expect(monthlyRepayment(p + 10_000, rate, 35)).toBeGreaterThanOrEqual(budget);
      }
    }
  });

  it('フラット35の基準は、年収400万円未満で30%、400万円以上で35%', () => {
    expect(flat35Ratio(3_999_999)).toBe(0.3);
    expect(flat35Ratio(4_000_000)).toBe(0.35);
  });

  it('ほかの借入れの返済だけ、住宅ローンに回せる額が減る', () => {
    const base = { grossAnnual: 5_000_000, takeHomeAnnual: 3_900_000, share: 0.25, rate: 2, years: 35, otherMonthly: 0 };
    const none = calculateHomeBudget(base);
    const car = calculateHomeBudget({ ...base, otherMonthly: 30_000 });
    expect(none.budget).toBe(81_250);
    expect(car.budget).toBe(51_250);
    expect(car.principal).toBeLessThan(none.principal);
    expect(none.risePerMonth).toBeGreaterThan(0);
    expect(calculateHomeBudget({ ...base, otherMonthly: 200_000 })).toMatchObject({ budget: 0, principal: 0, monthly: 0, totalInterest: 0 });
  });
});
