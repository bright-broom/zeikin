import { describe, expect, it } from 'vitest';
import { sideJobTax } from './side-job';

const main = (annual: number) => ({
  monthlySalary: Math.floor(annual / 12),
  annualBonus: 0,
  hasSocialInsurance: true,
  isCareInsured: false,
  prefecture: '東京都' as const,
});

describe('副業で増える税金', () => {
  it('年収500万円の会社員に副業所得50万円：所得税は5%〜10%の帯、住民税は10%', () => {
    const r = sideJobTax(main(5_000_000), 500_000);
    // 本業だけの課税所得は 約179万円。副業を足すと 195万円の境をまたぐ
    expect(r.marginalRate).toBe(0.1);
    expect(r.incomeTax).toBeGreaterThan(500_000 * 0.05 * 1.021);
    expect(r.incomeTax).toBeLessThan(500_000 * 0.1 * 1.021 + 100);
    expect(r.residentTax).toBe(50_000);
    expect(r.filingRequired).toBe(true);
  });

  it('20万円以下は所得税の確定申告が要らない', () => {
    expect(sideJobTax(main(5_000_000), 200_000).filingRequired).toBe(false);
    expect(sideJobTax(main(5_000_000), 200_001).filingRequired).toBe(true);
  });

  it('青色申告特別控除の分だけ税金が減り、控除が所得を超えても負にならない', () => {
    const white = sideJobTax(main(5_000_000), 1_000_000);
    const blue = sideJobTax(main(5_000_000), 1_000_000, 650_000);
    expect(blue.total).toBeLessThan(white.total);
    expect(sideJobTax(main(5_000_000), 300_000, 650_000).total).toBe(0);
  });

  it('副業がなければ増える税金は 0', () => {
    expect(sideJobTax(main(4_000_000), 0).total).toBe(0);
  });
});
