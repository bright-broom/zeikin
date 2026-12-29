import { describe, expect, it } from 'vitest';
import { calculatePay } from './calculate';
import { monthlyWithholding } from './withholding';
import { earthquakeDeduction, lifeInsuranceDeduction, spouseDeduction } from './deductions';
import type { TaxCalculationInput } from './tax';

/*
 * 2026-12-17 に足した入力（家族・本人の区分・ほかの控除・年齢・通勤手当・健康保険組合・業種・源泉徴収）を、手計算と照合する。
 * 前提はすべて 月給30万円・東京都・賞与なし。
 *   給与所得 = 3,600,000×70% − 80,000 = 2,440,000
 *   本人の保険料（月）= 健保＋支援金 300,000×10.08%÷2 = 15,120、厚年 27,450、雇用 1,500 → 44,070（年 528,840）
 *   控除なしの課税所得：所得税 2,440,000 − 528,840 − 1,040,000 = 871,160、住民税 2,440,000 − 528,840 − 430,000 = 1,481,160
 */
const base: TaxCalculationInput = {
  monthlySalary: 300_000,
  annualBonus: 0,
  prefecture: '東京都',
  hasSocialInsurance: true,
  isCareInsured: false,
};
const pay = (extra: Partial<TaxCalculationInput>) => calculatePay({ ...base, ...extra });

describe('前提（控除なし）', () => {
  it('所得税 44,400円・住民税 150,500円', () => {
    const e = pay({}).employee;
    expect(e.incomeTax.annual).toBe(44_400); // 871,000×5%×1.021 = 44,464 → 百円未満切り捨て
    expect(e.residentTax.annual).toBe(150_500); // 市 88,860−1,500 → 87,300、県 59,240−1,000 → 58,200、＋5,000
  });
});

describe('配偶者', () => {
  it('配偶者控除（配偶者の年収 0）：所得税 38万円・住民税 33万円、人的控除の差 5万円', () => {
    const e = pay({ spouse: { income: 0, elderly: false } }).employee;
    expect(e.incomeTax.annual).toBe(25_000); // 491,000×5%×1.021 = 25,065
    expect(e.residentTax.annual).toBe(115_000); // 1,151,000：市 69,060−3,000 → 66,000、県 46,040−2,000 → 44,000
  });
  it('配偶者特別控除（配偶者の年収 150万円＝所得 76万円）：控除額は同じ、人的控除の差はない', () => {
    const e = pay({ spouse: { income: 1_500_000, elderly: false } }).employee;
    expect(e.incomeTax.annual).toBe(25_000);
    expect(e.residentTax.annual).toBe(117_500); // 市 69,060−1,500 → 67,500、県 46,040−1,000 → 45,000
  });
  it('控除額の表（本人の所得・配偶者の所得の区分）', () => {
    expect(spouseDeduction(9_000_000, { income: 0, elderly: true }).incomeTax).toBe(480_000);
    expect(spouseDeduction(9_400_000, { income: 0, elderly: false }).residentTax).toBe(220_000);
    expect(spouseDeduction(10_000_001, { income: 0, elderly: false }).incomeTax).toBe(0);
    // 配偶者の年収 136万円（所得 62万円）までは配偶者控除、それを超えると特別控除
    expect(spouseDeduction(5_000_000, { income: 1_360_000, elderly: false }).diff).toBe(50_000);
    expect(spouseDeduction(5_000_000, { income: 1_364_000, elderly: false }).diff).toBe(0);
    // 配偶者の所得 100万円超 105万円以下 → 31万円
    expect(spouseDeduction(5_000_000, { income: 1_780_000, elderly: false }).incomeTax).toBe(310_000);
    // 所得 133万円を超えると 0
    expect(spouseDeduction(5_000_000, { income: 2_100_000, elderly: false }).incomeTax).toBe(0);
  });
});

describe('扶養親族', () => {
  it('特定扶養（19〜22歳）1人：所得税 63万円・住民税 45万円・差 18万円', () => {
    const e = pay({ dependents: { specific: 1 } }).employee;
    expect(e.incomeTax.annual).toBe(12_300); // 241,000×5%×1.021 = 12,303
    expect(e.residentTax.annual).toBe(96_500); // 1,031,000：市 61,860−6,900 → 54,900、県 41,240−4,600 → 36,600
  });
  it('16歳未満は所得税・住民税の控除はないが、住民税の非課税の判定に入る', () => {
    const single = calculatePay({ ...base, monthlySalary: 100_000 }).employee;
    const withChild = calculatePay({ ...base, monthlySalary: 100_000, dependents: { under16: 1 } }).employee;
    expect(single.incomeTax.annual).toBe(withChild.incomeTax.annual);
    expect(single.residentTax.annual).toBeGreaterThan(0); // 給与所得 46万円 > 45万円
    expect(withChild.residentTax.annual).toBe(0); // 35万円×2＋10万円＋21万円 = 101万円以下
  });
});

describe('本人の区分', () => {
  it('ひとり親（母）：所得税 38万円・住民税 33万円・差 5万円', () => {
    const e = pay({ self: { family: 'singleParentMother' } }).employee;
    expect(e.incomeTax.annual).toBe(25_000); // 491,000×5%×1.021 = 25,065
    // 1,151,000：市 69,060−3,000 → 66,000、県 46,040−2,000 → 44,000、＋5,000
    expect(e.residentTax.annual).toBe(115_000);
  });
  it('勤労学生は合計所得 89万円を超えると使えない', () => {
    expect(pay({ self: { workingStudent: true } }).employee.incomeTax.annual).toBe(44_400);
  });
});

describe('ほかの控除', () => {
  it('iDeCo 月2万円は全額が所得控除', () => {
    expect(pay({ deductions: { idecoMonthly: 20_000 } }).employee.incomeTax.annual).toBe(32_200); // 631,000×5%×1.021
  });
  it('生命保険料控除（新制度）', () => {
    expect(lifeInsuranceDeduction({ lifeGeneral: 100_000 })).toEqual({ incomeTax: 40_000, residentTax: 28_000 });
    expect(lifeInsuranceDeduction({ lifeGeneral: 30_000 })).toEqual({ incomeTax: 25_000, residentTax: 21_000 });
    expect(lifeInsuranceDeduction({ lifeGeneral: 200_000, lifeMedical: 200_000, lifePension: 200_000 })).toEqual({
      incomeTax: 120_000,
      residentTax: 70_000,
    });
  });
  it('生命保険料控除：23歳未満の扶養親族がいると一般の区分だけ最高6万円（所得税のみ・合計12万円は同じ）', () => {
    const it8 = (lifeGeneral: number) => lifeInsuranceDeduction({ lifeGeneral }, true).incomeTax;
    expect([30_000, 60_000, 90_000, 120_000, 200_000].map(it8)).toEqual([30_000, 45_000, 52_500, 60_000, 60_000]);
    expect(lifeInsuranceDeduction({ lifeGeneral: 200_000 }, true).residentTax).toBe(28_000);
    expect(lifeInsuranceDeduction({ lifeMedical: 200_000 }, true).incomeTax).toBe(40_000);
    expect(lifeInsuranceDeduction({ lifeGeneral: 200_000, lifeMedical: 200_000, lifePension: 200_000 }, true).incomeTax).toBe(120_000);
    const life = (dependents: { under16?: number; elderly?: number }) =>
      pay({ dependents, deductions: { lifeGeneral: 120_000 } }).basis.incomeTaxDeductions.lifeInsurance;
    expect(life({ under16: 1 })).toBe(60_000);
    expect(life({ elderly: 1 })).toBe(40_000);
  });
  it('地震保険料控除', () => {
    expect(earthquakeDeduction(60_000)).toEqual({ incomeTax: 50_000, residentTax: 25_000 });
    expect(earthquakeDeduction(30_000)).toEqual({ incomeTax: 30_000, residentTax: 15_000 });
  });
  it('所得金額調整控除：給与 1,000万円超で 23歳未満の扶養親族がいると 15万円', () => {
    const r = calculatePay({ ...base, monthlySalary: 900_000, dependents: { under16: 1 } });
    expect(r.basis.incomeAdjustment).toBe(150_000);
    expect(calculatePay({ ...base, monthlySalary: 900_000 }).basis.incomeAdjustment).toBe(0);
  });
});

describe('年齢', () => {
  it('70〜74歳：厚生年金・拠出金はかからない', () => {
    const r = pay({ ageGroup: '70to74' });
    expect(r.employee.pensionInsurance).toBeUndefined();
    expect(r.employer.childContribution).toBeUndefined();
    expect(r.employee.healthInsurance.monthly).toBe(14_775);
  });
  it('75歳以上：健康保険・支援金も給与から引かない（後期高齢者医療制度）', () => {
    const r = pay({ ageGroup: '75plus' });
    expect(r.employee.healthInsurance.monthly).toBe(0);
    expect(r.employee.childSupport).toBeUndefined();
    expect(r.employee.employmentInsurance.monthly).toBe(1_500);
  });
  it('65〜69歳：介護保険は給与から引かない', () => {
    expect(pay({ ageGroup: '65to69' }).employee.careInsurance).toBeUndefined();
    expect(pay({ ageGroup: '40to64' }).employee.careInsurance?.monthly).toBe(2_430); // 300,000×1.62%÷2
  });
});

describe('通勤手当・健康保険組合・業種', () => {
  it('通勤手当 2万円：保険料は 32万円で計算し、所得税はかからない', () => {
    const r = pay({ commuting: 20_000 });
    expect(r.basis.standardMonthly).toBe(320_000);
    expect(r.employee.employmentInsurance.monthly).toBe(1_600); // 320,000×0.5%
    expect(r.basis.salaryIncome).toBe(2_440_000);
    expect(r.employee.grossIncome.monthly).toBe(320_000);
    expect(r.employee.takeHome.monthly + r.employee.totalTax.monthly).toBe(320_000);
  });
  it('健康保険組合（本人 4%・会社 5%）', () => {
    const r = pay({ healthPlan: { kind: 'kumiai', healthEmployee: 0.04, healthEmployer: 0.05, careEmployee: 0.009, careEmployer: 0.009 } });
    expect(r.employee.healthInsurance.monthly).toBe(12_000); // (4%＋支援金 0.115%)×300,000 = 12,345 − 支援金 345
    expect(r.employer.healthInsurance.monthly).toBe(15_000);
  });
  it('建設の事業：雇用保険は本人 0.6%', () => {
    expect(pay({ industry: 'construction' }).employee.employmentInsurance.monthly).toBe(1_800);
  });
});

describe('毎月の源泉徴収（電算機計算の特例・令和9年分）', () => {
  it('国税庁の計算例：社会保険料控除後 775,200円・配偶者＋扶養 2人 → 58,790円（令和8年分は 59,470円）', () => {
    expect(monthlyWithholding(775_200, true, 2)).toBe(58_790);
    expect(monthlyWithholding(775_200, true, 2, 2026)).toBe(59_470);
  });
  it('月給30万円・扶養なし：255,930円 → 6,170円', () => {
    // 給与所得控除 255,930×30%＋6,667 = 83,446、基礎控除 51,667、課税 120,817×5.105% = 6,167.7 → 10円未満四捨五入
    expect(pay({}).basis.monthlyWithholding).toBe(6_170);
  });
});
