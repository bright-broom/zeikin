import { describe, expect, it } from 'vitest';
import { incomeForTop, placeIn100, SALARY_CLASSES, topShare } from './income-rank';

describe('年収の順位', () => {
  it('階級の境目では、統計の割合と同じになる', () => {
    expect(topShare(500)).toBeCloseTo(37.67, 1);
    expect(topShare(1000)).toBeCloseTo(6.58, 1);
    expect(topShare(0)).toBe(100);
  });
  it('年収が多いほど前に来て、階級の境目で順位が飛ばない', () => {
    for (let m = 10; m <= 3000; m += 10) expect(topShare(m)).toBeLessThanOrEqual(topShare(m - 10));
    for (const c of SALARY_CLASSES) if (c.upTo && c.upTo < 2500) expect(topShare(c.upTo) - topShare(c.upTo + 0.01)).toBeLessThan(0.01);
  });
  it('100人の列の番号は1から100まで', () => {
    expect([placeIn100(0), placeIn100(500), placeIn100(1000), placeIn100(9999)]).toEqual([100, 38, 7, 1]);
  });
  it('上位◯%の年収は、順位の計算を逆にたどった額になる', () => {
    for (const p of [5, 10, 20, 30, 50]) expect(Math.abs(topShare(incomeForTop(p)) - p)).toBeLessThan(1);
  });
});
