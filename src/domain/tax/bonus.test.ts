import { describe, expect, it } from 'vitest';
import { bonusPayment } from './bonus';
import { HEALTH_INSURANCE_RATES } from './rates';

const input = (monthly: number, isCareInsured = false) => ({
  monthlySalary: monthly,
  annualBonus: 0,
  hasSocialInsurance: true,
  isCareInsured,
  prefecture: '東京都' as const,
});

describe('賞与 1回分の手取り', () => {
  it('月給30万円・賞与50万円：厚生年金は 9.15%、手取りは額面の 7〜8割', () => {
    const r = bonusPayment(input(300_000), 500_000);
    expect(r.pension).toBe(45_750);
    // 健康保険は東京都の料率の半分（支援金を含むので少し多い）
    expect(r.health).toBeGreaterThanOrEqual(Math.floor(500_000 * HEALTH_INSURANCE_RATES['東京都'] / 2));
    expect(r.takeHome).toBe(r.gross - r.socialTotal - r.incomeTax);
    expect(r.takeHome / r.gross).toBeGreaterThan(0.7);
    expect(r.takeHome / r.gross).toBeLessThan(0.85);
    expect(r.residentTaxNextYear).toBeGreaterThan(0);
  });

  it('厚生年金は 1回 150万円が上限', () => {
    expect(bonusPayment(input(500_000), 2_000_000).pension).toBe(bonusPayment(input(500_000), 1_500_000).pension);
  });

  it('40歳以上は介護保険料の分だけ手取りが減る', () => {
    expect(bonusPayment(input(300_000, true), 500_000).health).toBeGreaterThan(bonusPayment(input(300_000), 500_000).health);
  });

  it('標準賞与額は千円未満を切り捨てる', () => {
    expect(bonusPayment(input(300_000), 500_999).pension).toBe(45_750);
  });
});
