import { describe, expect, it } from 'vitest';
import { medicalDeduction, returnLines } from './return-lines';

/** 年収500万円・社会保険料75万円・扶養なし。手で計算した額と比べる */
const base = { revenue: 5_000_000, social: 750_000 };

describe('確定申告書の欄の額（2026年分）', () => {
  it('控除を足さなければ、納める額も戻る額もほぼ0円', () => {
    const r = returnLines(base);
    expect(r).toMatchObject({ salary: 3_560_000, basic: 1_040_000, taxable: 1_770_000, tax: 88_500, reconstruction: 1_858, total: 90_358, withheld: 90_300, pay: 0, refund: 0 });
  });
  it('医療費控除15万円', () => {
    expect(medicalDeduction(300_000, 50_000, 3_560_000)).toBe(150_000);
    expect(returnLines({ ...base, deduction: 150_000 })).toMatchObject({ taxable: 1_620_000, tax: 81_000, total: 82_701, refund: 7_599 });
  });
  it('所得の少ない人の医療費控除は、所得の5%から', () => {
    expect(medicalDeduction(100_000, 0, 1_000_000)).toBe(50_000);
    expect(medicalDeduction(5_000_000, 0, 9_000_000)).toBe(2_000_000);
  });
  it('住宅ローン控除が税額より大きければ、天引きの全額が戻る', () => {
    expect(returnLines({ ...base, credit: 210_000 })).toMatchObject({ afterCredit: 0, total: 0, refund: 90_300 });
  });
  it('副業の所得38万円。天引きが多ければ戻る', () => {
    const r = returnLines({ ...base, side: { sales: 500_000, costs: 120_000, withheld: 51_050 } });
    expect(r).toMatchObject({ income: 3_940_000, taxable: 2_150_000, tax: 117_500, reconstruction: 2_467, total: 119_967, withheld: 141_350, refund: 21_383, pay: 0 });
  });
  it('フリマの利益22万円。納める額は100円未満を切り捨てる', () => {
    expect(returnLines({ ...base, side: { sales: 600_000, costs: 380_000 } })).toMatchObject({ taxable: 1_990_000, tax: 101_500, total: 103_631, pay: 13_300, refund: 0 });
  });
});
