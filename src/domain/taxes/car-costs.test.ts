import { describe, expect, it } from 'vitest';
import {
  accidentCost, bikeWeightTax, fuelTaxPerLiter, gradePremium, keiWeightTax, localLateFee, monthsAfterRegistration, monthsUntilScrapped, newCarWeightTax,
  proratedCarTax, weightTax, weightTaxRefund, yearlyFixedCost,
} from './car-costs';
import { calculateCarTax } from './property-car';
import type { EngineBand } from './property-car';

describe('車にかかるお金', () => {
  it('重量税：国土交通省の税額表（2026年5月1日から）と同じ', () => {
    expect([1_000, 1_500, 2_000].map((kg) => weightTax(kg, 'normal'))).toEqual([16_400, 24_600, 32_800]);
    expect([1_000, 1_500, 2_000].map((kg) => weightTax(kg, 'over13'))).toEqual([22_800, 34_200, 45_600]);
    expect(weightTax(3_000, 'over18')).toBe(75_600);
    expect(weightTax(1_001, 'eco')).toBe(15_000);
    expect(['eco', 'normal', 'over13', 'over18'].map((r) => keiWeightTax(r as 'eco'))).toEqual([5_000, 6_600, 8_200, 8_800]);
    expect([bikeWeightTax('normal'), bikeWeightTax('over13'), bikeWeightTax('over18'), bikeWeightTax('normal', 3)]).toEqual([3_800, 4_600, 5_000, 5_700]);
  });

  it('新車のエコカー減税：100円未満を切り捨てる', () => {
    expect([0, 25, 50, 75, 100].map((c) => newCarWeightTax(500, c as 0))).toEqual([7_500, 5_600, 3_700, 1_800, 0]);
    expect([25, 50, 75].map((c) => newCarWeightTax(2_500, c as 25))).toEqual([28_100, 18_700, 9_300]);
    expect(weightTax(1_500, 'normal', 3)).toBe(36_900);
  });

  it('重量税の還付：国税庁の例（24,600円、残り5か月）は5,125円', () => {
    expect(weightTaxRefund(24_600, 5)).toBe(5_125);
    expect(weightTaxRefund(24_600, 0)).toBe(0);
  });

  it('自動車税：軽くなる額と重くなる額は、県の税額表と同じ', () => {
    const bands: EngineBand[] = ['1000', '1500', '2000', '2500', '3000', '3500', '4000', '4500', '6000', 'over6000'];
    expect(bands.map((b) => calculateCarTax(b, 'phv-green').annualTax)).toEqual([6_500, 8_000, 9_000, 11_000, 12_500, 14_500, 16_500, 19_000, 22_000, 27_500]);
    expect(bands.map((b) => calculateCarTax(b, 'over-13y').annualTax)).toEqual([33_900, 39_600, 45_400, 51_700, 58_600, 66_700, 76_400, 87_900, 101_200, 127_600]);
  });

  it('月割り：登録は翌月から3月まで、抹消は4月からその月まで', () => {
    expect([4, 8, 12, 1, 3].map(monthsAfterRegistration)).toEqual([11, 7, 3, 2, 0]);
    expect([4, 9, 12, 1, 3].map(monthsUntilScrapped)).toEqual([1, 6, 9, 10, 12]);
    expect(proratedCarTax(36_000, 7)).toBe(21_000);
    expect(proratedCarTax(45_400, 7)).toBe(26_400);
  });

  it('等級：20等級で保険を使うと、3年間で増える額', () => {
    expect(gradePremium(100_000, 20)).toBe(37_000);
    const r = accidentCost(100_000, 20, 3);
    expect(r.rows.map((x) => [x.usedGrade, x.used, x.kept])).toEqual([[17, 56_000, 37_000], [18, 54_000, 37_000], [19, 50_000, 37_000]]);
    expect(r.extra).toBe(49_000);
    expect(accidentCost(100_000, 20, 1).extra).toBe(13_000);
  });

  it('燃料：軽油引取税の分には消費税がかからない', () => {
    expect(fuelTaxPerLiter(170.1, 'gas').total).toBeCloseTo(47, 0);
    expect(fuelTaxPerLiter(155, 'diesel').consumption).toBeCloseTo(12.73, 2);
  });

  it('維持費と延滞金', () => {
    expect(yearlyFixedCost({ kind: 'kei', rank: 'normal' }).total).toBe(10_800 + 3_300 + 9_330 + 1_050);
    expect(yearlyFixedCost({ kind: 'car', band: '1500', condition: 'new-era', kg: 1_300, rank: 'normal' }).total).toBe(30_500 + 12_300 + 9_280 + 1_050);
    expect(localLateFee(36_000, 90)).toBe(0);
    expect(localLateFee(36_000, 365)).toBe(3_000);
  });
});
