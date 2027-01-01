import { describe, expect, it } from 'vitest';
import { calculatePay, FILING_YEAR, TAX_YEAR } from './index';
import { estimateFurusatoLimit, residentTaxFor } from './resident-tax';

describe('2027年分から変わる制度', () => {
  it('申告のページの年分は、計算の年より前か同じ', () => {
    expect(TAX_YEAR - FILING_YEAR).toBeGreaterThanOrEqual(0);
    expect(TAX_YEAR - FILING_YEAR).toBeLessThanOrEqual(1);
  });

  it('青色申告特別控除は75万円まで選べ、所得から同じ額が引かれる', () => {
    const at = (blueReturnDeduction: 750_000 | 650_000 | 100_000) =>
      calculatePay({
        workStyle: 'freelance', monthlySalary: 500_000, annualBonus: 0, hasSocialInsurance: false, isCareInsured: false, prefecture: '東京都',
        freelance: { annualExpenses: 1_200_000, blueReturnDeduction },
      });
    expect(at(650_000).basis.salaryIncome - at(750_000).basis.salaryIncome).toBe(100_000);
    expect(at(750_000).employee.takeHome.annual).toBeGreaterThan(at(650_000).employee.takeHome.annual);
    expect(at(100_000).employee.takeHome.annual).toBeLessThan(at(650_000).employee.takeHome.annual);
  });

  it('ふるさと納税の特例控除は193万円で頭打ちになる', () => {
    // 所得割の20%が193万円を超える人（所得割 1,000万円）
    expect(estimateFurusatoLimit(10_000_000, 0.45)).toBe(Math.floor((1_930_000 / (0.9 - 0.45 * 1.021) + 2_000) / 1_000) * 1_000);
    // 超えない人は、これまでと同じ
    expect(estimateFurusatoLimit(300_000, 0.1)).toBe(Math.floor((60_000 / (0.9 - 0.1021) + 2_000) / 1_000) * 1_000);
    const r = residentTaxFor(120_000_000, 0, { furusato: 10_000_000, marginalRate: 0.45 });
    expect(r.furusatoCredit).toBe(Math.floor(9_998_000 * 0.1 + 1_930_000));
  });
});
