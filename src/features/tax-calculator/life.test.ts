import { describe, expect, it } from 'vitest';
import { calculatePay, MAN } from '@domain/tax';
import type { TaxCalculationInput } from '@domain/tax';
import { classShares, raiseEffect, SALARY_CLASSES, salaryRank, splitBudget } from './life';

const input: TaxCalculationInput = {
  monthlySalary: Math.floor((500 * MAN) / 12),
  annualBonus: 0,
  prefecture: '東京都',
  hasSocialInsurance: true,
  isCareInsured: false,
};

describe('年収の位置', () => {
  it('階級の人数の合計と構成比が、統計の表と合う', () => {
    expect(SALARY_CLASSES.reduce((s, c) => s + c.people, 0)).toBe(51_631);
    expect(classShares.map((c) => c.share)).toEqual([7.2, 11.3, 13.1, 15.5, 15.3, 11.9, 7.8, 5.4, 3.6, 2.5, 4.7, 1.2, 0.3, 0.4]);
  });

  it('ちょうど500万円は「400万円超〜500万円」に入り、12で割った端数でもずれない', () => {
    expect(salaryRank(500 * MAN)).toMatchObject({ label: '400万円超〜500万円', share: 15.3, above: 37.7 });
    expect(salaryRank(input.monthlySalary * 12).label).toBe('400万円超〜500万円');
    expect(salaryRank(501 * MAN).label).toBe('500万円超〜600万円');
    expect(salaryRank(5000 * MAN)).toMatchObject({ label: '2,500万円超', above: 0 });
  });
});

describe('手取りの使いみち', () => {
  it('家賃・貯金・残りを足すと手取りになる', () => {
    const { rent, saving, rest } = splitBudget(328_579, 30, 10);
    expect([rent, saving]).toEqual([98_600, 32_900]);
    expect(rent + saving + rest).toBe(328_579);
  });
});

describe('年収が変わったとき', () => {
  it('計算機の結果どうしの差と合う', () => {
    const r = raiseEffect(input, 100);
    const after = calculatePay({ ...input, monthlySalary: input.monthlySalary + Math.round((100 * MAN) / 12) });
    expect(r?.takeHomeDiff).toBe(after.employee.takeHome.annual - calculatePay(input).employee.takeHome.annual);
    expect(r?.keep).toBeGreaterThan(50);
    expect(r?.keep).toBeLessThan(90);
  });
  it('下がるときは手取りも減り、月給がなくなる場合は出さない', () => {
    expect(raiseEffect(input, -50)?.takeHomeDiff).toBeLessThan(0);
    expect(raiseEffect({ ...input, monthlySalary: 3 * MAN }, -50)).toBeNull();
  });
});
