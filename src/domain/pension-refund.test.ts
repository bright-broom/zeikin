import { describe, expect, it } from 'vitest';
import { averageRemuneration, calculatePensionRefund, EMPLOYEE_REFUND_RATES, refundStep } from './pension-refund';
import type { PensionRefundInput } from './pension-refund';

const base: PensionRefundInput = { plan: 'employee', months: 36, monthly: 300_000, bonusAnnual: 0, lastYear: 2026 };
const calc = (o: Partial<PensionRefundInput>) => calculatePensionRefund({ ...base, ...o });

describe('脱退一時金（日本年金機構 2026年4月1日更新の表）', () => {
  it('国民年金：年度と月数の表に一致する', () => {
    const at = (months: number, lastYear: 2024 | 2025 | 2026) => calc({ plan: 'national', months, lastYear }).gross;
    expect([6, 12, 18, 24, 30, 36, 42, 48, 54, 60].map((m) => at(m, 2026))).toEqual([53_760, 107_520, 161_280, 215_040, 268_800, 322_560, 376_320, 430_080, 483_840, 537_600]);
    expect([at(11, 2025), at(59, 2025), at(119, 2025)]).toEqual([52_530, 472_770, 525_300]);
    expect([at(17, 2024), at(60, 2024)]).toEqual([101_880, 509_400]);
    expect(calc({ plan: 'national' }).withheld).toBe(0);
  });
  it('厚生年金：平均標準報酬額に支給率をかけ、20.42%を引く', () => {
    expect(EMPLOYEE_REFUND_RATES[refundStep(35) - 1]).toBe(2.7);
    expect(EMPLOYEE_REFUND_RATES[refundStep(36) - 1]).toBe(3.3);
    expect(calc({})).toMatchObject({ status: 'ok', gross: 990_000, withheld: 202_158, net: 787_842 });
    expect(calc({ months: 60 }).gross).toBe(1_650_000);
    expect(calc({ months: 100 }).gross).toBe(1_650_000);
  });
  it('平均標準報酬額：等級の上限と、賞与の上限で止まる', () => {
    expect(averageRemuneration(300_000, 600_000)).toBe(350_000);
    expect(averageRemuneration(2_000_000, 0)).toBe(650_000);
    expect(averageRemuneration(300_000, 9_000_000)).toBe(550_000);
    expect(averageRemuneration(0, 500_000)).toBe(0);
  });
  it('6か月未満と10年以上は受け取れない。次の段までの月数を出す', () => {
    expect(calc({ months: 5 })).toMatchObject({ status: 'short', gross: 0, next: { months: 1, gain: 150_000 } });
    expect(calc({ months: 120 })).toMatchObject({ status: 'pension', gross: 0, next: null });
    expect(calc({ months: 34 }).next).toEqual({ months: 2, gain: 180_000 });
    expect(calc({ months: 60 }).next).toBeNull();
  });
});
