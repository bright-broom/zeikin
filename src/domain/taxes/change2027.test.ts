import { describe, expect, it } from 'vitest';
import { monthlyWithholding } from '../tax';
import { calculateChange2027 } from './change2027';
import { calculateConsumptionTax } from './calculators';

describe('2027年の源泉徴収（国税庁 令和9年分 電算機計算の特例の計算例）', () => {
  it('177,000円・配偶者＋扶養1人 → 110円', () => expect(monthlyWithholding(177_000, true, 1, 2027)).toBe(110));
  it('446,000円・配偶者＋扶養7人 → 770円', () => expect(monthlyWithholding(446_000, true, 7, 2027)).toBe(770));
  it('775,200円・配偶者＋扶養2人 → 58,790円', () => expect(monthlyWithholding(775_200, true, 2, 2027)).toBe(58_790));
});

describe('2027年の手取りと食費の変化', () => {
  it('月給30万円・食費5万円', () => {
    // 1月：基礎控除 3,333円分 × 5.105% = 170円。4月：50,000 × 7/108 = 3,240.7円
    expect(calculateChange2027({ monthlySalary: 300_000, spouse: false, dependents: 0, food: 50_000 })).toEqual({
      withheld2026: 6_340,
      withheld2027: 6_170,
      withholdingCut: 170,
      foodSaving: 3_241,
      pensionIncrease: 0,
      monthly: { jan: 170, apr: 3_411, sep: 3_411 },
    });
  });
  it('月給80万円は9月から厚生年金が月2,745円増える', () => {
    expect(calculateChange2027({ monthlySalary: 800_000, spouse: false, dependents: 0, food: 0 }).pensionIncrease).toBe(2_745);
    expect(calculateChange2027({ monthlySalary: 664_999, spouse: false, dependents: 0, food: 0 }).pensionIncrease).toBe(0);
  });
  it('飲食料品1%の消費税', () => {
    expect(calculateConsumptionTax(5_700, 0.01, 'exclusive').taxAmount).toBe(57);
    expect(calculateConsumptionTax(1_010, 0.01, 'inclusive').taxExcluded).toBe(1_000);
  });
});
