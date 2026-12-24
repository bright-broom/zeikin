import { describe, expect, it } from 'vitest';
import { calculateShienkin, shienkinLimit } from './shienkin';

const at = (man: number, children = 0, phase: 'first' | 'full' = 'first') => calculateShienkin({ revenue: man * 10_000, children, insured: true }, phase);

describe('就業者負担軽減支援金の目安（内閣官房 2026年12月9日の政府案）', () => {
  it('年収56万円以下と480万円以上は 0円', () => {
    expect([at(56), at(480), at(600)]).toEqual([0, 0, 0]);
    expect(at(57)).toBe(5_000);
    expect(at(479)).toBe(1_000);
  });
  it('2027・2028年度は最大2.5万円。280万円を超えると減り、1,000円単位で切り上げる', () => {
    // 300万円：25,000 − 25,000×20/200 = 22,500 → 23,000
    expect([at(100), at(112), at(280), at(300), at(400)]).toEqual([5_000, 25_000, 25_000, 23_000, 10_000]);
  });
  it('2029年度からは最大10万円', () => {
    expect([at(100, 0, 'full'), at(280, 0, 'full'), at(400, 0, 'full'), at(450, 0, 'full')]).toEqual([40_000, 100_000, 40_000, 15_000]);
  });
  it('子ども2人の上限は 560万円（2027・2028年度）と 640万円（2029年度から）', () => {
    expect(shienkinLimit(0, 'first')).toBe(4_800_000);
    expect(shienkinLimit(2, 'first')).toBe(5_600_000);
    expect(shienkinLimit(2, 'full')).toBe(6_400_000);
    expect([at(560, 2), at(640, 2, 'full')]).toEqual([0, 0]);
    // 共働きで2人とも満額、子ども2人：10万円×2 ＋ 4万円×2 ＝ 28万円
    expect(at(280, 2, 'full') + at(200, 0, 'full')).toBe(280_000);
  });
  it('家族の扶養に入っている人は対象にならない', () => {
    expect(calculateShienkin({ revenue: 1_200_000, children: 1, insured: false }, 'first')).toBe(0);
  });
});
