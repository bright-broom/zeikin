import { describe, expect, it } from 'vitest';
import { CARE_LIMITS_2026, CARE_LIMITS_2027, careRefund, deductionSaving, kokuho, lateFilingPenalty, lateInterest, monthlyCareLimit, pensionIncome, pensionNet, salesTaxDue, suspendedPension } from './household';
import { calculateFreelancePremiums } from './tax/premiums';

const base = { monthlySalary: 0, annualBonus: 0, prefecture: '東京都', hasSocialInsurance: true, isCareInsured: false } as const;

describe('国民健康保険料', () => {
  it('軽減のない1人は、フリーランスの計算と同じ額', () => {
    for (const income of [1_500_000, 3_000_000, 6_000_000, 12_000_000]) {
      const p = calculateFreelancePremiums(base, income);
      expect(kokuho({ income, members: 1, care: 0, earnerCare: false }).annual).toBe(p.healthInsurance.annual + (p.childSupport?.annual ?? 0));
    }
  });
  it('軽減の境目（中央区の案内）', () => {
    const cut = (income: number, members = 1) => kokuho({ income, members, care: 0, earnerCare: false }).reduction;
    expect([cut(430_000), cut(430_001), cut(740_000), cut(740_001), cut(1_000_000), cut(1_000_001)]).toEqual([0.7, 0.5, 0.5, 0.2, 0.2, 0]);
    expect(cut(1_050_000, 2)).toBe(0.5);
    // 7割軽減のとき、1人分は 14,280円＋5,280円＋561円（百円未満は切り捨て）
    expect(kokuho({ income: 0, members: 1, care: 0, earnerCare: false }).annual).toBe(14_200 + 5_200 + 500);
  });
});

describe('年金', () => {
  it('公的年金等の雑所得（国税庁の速算表）', () => {
    expect(pensionIncome(2_000_000, true)).toBe(900_000);
    expect(pensionIncome(1_000_000, true)).toBe(0);
    expect(pensionIncome(3_500_000, false)).toBe(2_350_000);
    expect(pensionIncome(5_000_000, true)).toBe(3_565_000);
    // 区切りで額が飛ばない
    expect(pensionIncome(3_300_000, true)).toBe(2_200_000);
    expect(pensionIncome(1_300_000, false)).toBe(700_000);
  });
  it('住民税は、ひとり暮らしで年金155万円までかからない', () => {
    expect(pensionNet(1_550_000).residentTax).toBe(0);
    expect(pensionNet(1_560_000).residentTax).toBeGreaterThan(0);
    expect(pensionNet(2_140_000 - 10_000).incomeTax).toBe(0);
  });
  it('在職老齢年金（日本年金機構の例。年金10万円・給料58万円で1.5万円が止まる）', () => {
    expect(suspendedPension(100_000, 580_000)).toBe(15_000);
    expect(suspendedPension(100_000, 550_000)).toBe(0);
    expect(suspendedPension(100_000, 2_000_000)).toBe(100_000);
  });
});

it('高額療養費（厚生労働省の例。医療費100万円で92,940円）', () => {
  const u = CARE_LIMITS_2026[2];
  expect(monthlyCareLimit(u, 1_000_000)).toBe(92_940);
  expect(monthlyCareLimit(u, 3_000_000)).toBe(112_940);
  expect(careRefund(u, 300_000)).toEqual({ max: 92_940, burden: 92_940, refund: 207_060 });
  // 上限の額 ÷ 0.3 が、1%を足し始める医療費になっている
  for (const l of [...CARE_LIMITS_2026, ...CARE_LIMITS_2027]) if (l.over) expect(Math.round(l.base / 0.3)).toBe(l.over);
});

it('インボイスの2割特例・3割特例・簡易課税', () => {
  expect(salesTaxDue(5_500_000, '2wari')).toBe(100_000);
  expect(salesTaxDue(5_500_000, '3wari')).toBe(150_000);
  expect(salesTaxDue(5_500_000, 'kani5')).toBe(250_000);
  expect(salesTaxDue(5_500_000, 'ippan', 1_100_000)).toBe(400_000);
  expect(salesTaxDue(1_100_000, 'ippan', 5_500_000)).toBe(0);
});

it('期限を過ぎた申告の加算税と延滞税（国税庁 No.2024）', () => {
  expect(lateFilingPenalty(200_000, 'voluntary')).toBe(10_000);
  expect(lateFilingPenalty(1_000_000, 'notified')).toBe(125_000);
  expect(lateFilingPenalty(4_000_000, 'audited')).toBe(75_000 + 500_000 + 300_000);
  expect(lateFilingPenalty(90_000, 'voluntary')).toBe(0);
  expect(lateInterest(200_000, 30, [3.2, 9.5])).toBe(0);
  expect(lateInterest(1_000_000, 61, [3.2, 9.5])).toBe(5_300);
});

it('所得控除で減る税金は、限界税率と合う', () => {
  const s = deductionSaving(5_000_000, 380_000, 330_000);
  expect(s.residentTax).toBe(33_000);
  expect(s.incomeTax).toBeGreaterThan(18_000);
  expect(s.incomeTax).toBeLessThan(40_000);
});
