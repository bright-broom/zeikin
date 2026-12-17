import { describe, expect, it } from 'vitest';
import { calculatePay, furusatoLimitFor } from './calculate';
import { NATIONAL_PENSION_MONTHLY } from './rates';

const base = { annualBonus: 0, hasSocialInsurance: true, isCareInsured: false, prefecture: '東京都' as const };

describe('住民税の納め方（特別徴収・普通徴収・なし）', () => {
  it('普通徴収（別払い）は給与天引きに住民税を含めず、別途納付額と実質手取りを返す', () => {
    const special = calculatePay({ ...base, monthlySalary: 700_000 });
    const ordinary = calculatePay({ ...base, monthlySalary: 700_000, residentTaxPayment: 'ordinary' });

    expect(ordinary.employee.residentTax).toEqual({ monthly: 0, annual: 0 });
    expect(ordinary.employee.residentTaxSeparate).toEqual(special.employee.residentTax);
    expect(ordinary.employee.takeHome.monthly).toBe(special.employee.takeHome.monthly + special.employee.residentTax.monthly);
    expect(ordinary.employee.takeHome.annual).toBe(special.employee.takeHome.annual + special.employee.residentTax.annual);
    expect(ordinary.employee.netAfterSeparateResidentTax).toEqual(special.employee.takeHome);
  });

  it('なし（新卒1年目など）は住民税 0円で手取りが増える', () => {
    const special = calculatePay({ ...base, monthlySalary: 300_000 });
    const none = calculatePay({ ...base, monthlySalary: 300_000, residentTaxPayment: 'none' });

    expect(none.employee.residentTax).toEqual({ monthly: 0, annual: 0 });
    expect(none.employee.residentTaxSeparate).toBeUndefined();
    expect(none.employee.takeHome.annual).toBe(special.employee.takeHome.annual + special.employee.residentTax.annual);
  });
});

describe('雇用保険の加入有無', () => {
  it('未加入（役員など）は雇用保険 0円になり、その分社会保険料控除が減る', () => {
    const r = calculatePay({ ...base, monthlySalary: 500_000, hasEmploymentInsurance: false });
    expect(r.employee.employmentInsurance).toEqual({ monthly: 0, annual: 0 });
    expect(r.employer.employmentInsurance).toEqual({ monthly: 0, annual: 0 });
  });
});

describe('医療費控除・ふるさと納税・住宅ローン控除', () => {
  it('医療費控除は 10万円（または所得の 5%）を超えた分が所得税・住民税の両方から控除される', () => {
    const without = calculatePay({ ...base, monthlySalary: 400_000 });
    const withMed = calculatePay({ ...base, monthlySalary: 400_000, deductions: { medicalExpenses: 300_000 } });

    expect(withMed.basis.incomeTaxDeductions.medical).toBe(200_000);
    expect(withMed.basis.residentTaxDeductions.medical).toBe(200_000);
    expect(withMed.employee.incomeTax.annual).toBeLessThan(without.employee.incomeTax.annual);
    expect(withMed.employee.residentTax.annual).toBeLessThan(without.employee.residentTax.annual);
  });

  it('ふるさと納税は上限内なら自己負担 2,000円を除いた額にほぼ近い減税になる', () => {
    const input = { ...base, monthlySalary: 500_000 };
    const limit = furusatoLimitFor(input);
    expect(limit).toBeGreaterThan(50_000);

    const without = calculatePay(input);
    const donation = 50_000;
    const withFur = calculatePay({ ...input, deductions: { furusato: donation } });
    const taxSaved =
      without.employee.incomeTax.annual -
      withFur.employee.incomeTax.annual +
      (without.employee.residentTax.annual - withFur.employee.residentTax.annual);

    // 端数処理の誤差（数百円）の範囲で donation - 2,000 に一致
    expect(taxSaved).toBeGreaterThanOrEqual(donation - 2_500);
    expect(taxSaved).toBeLessThanOrEqual(donation - 1_500);
  });

  it('住宅ローン控除は所得税から優先して引き、引ききれない分は住民税から最大 97,500円まで引く', () => {
    const without = calculatePay({ ...base, monthlySalary: 300_000 });
    const withLoan = calculatePay({ ...base, monthlySalary: 300_000, deductions: { housingLoanCredit: 200_000 } });

    // 月給30万円は基準所得税額が約4.3万円なので、所得税は 0円になり残額が住民税から引かれる
    expect(withLoan.employee.incomeTax.annual).toBe(0);
    expect(withLoan.basis.housingLoanIncomeCredit).toBeGreaterThan(0);
    expect(withLoan.basis.housingLoanResidentCredit).toBeGreaterThan(0);
    expect(withLoan.basis.housingLoanResidentCredit).toBeLessThanOrEqual(97_500);
    expect(withLoan.employee.residentTax.annual).toBeLessThan(without.employee.residentTax.annual);
  });
});

describe('フリーランス（個人事業主）', () => {
  const flBase = {
    ...base,
    workStyle: 'freelance' as const,
    monthlySalary: 700_000, // 年商 840万円
    freelance: {
      annualExpenses: 1_200_000,
      blueReturnDeduction: 650_000 as const,
      businessTaxRate: 0.05 as const,
      hasNationalHealth: true,
      hasNationalPension: true,
      nhiMembers: 1,
    },
  };

  it('事業所得・個人事業税（青色控除前で計算）・国民年金・国民健康保険・会社負担 0円が正しく計算される', () => {
    const r = calculatePay(flBase);

    // 売上 840万 − 経費 120万 − 青色 65万 ＝ 事業所得 655万円
    expect(r.basis.salaryIncome).toBe(6_550_000);
    expect(r.basis.blueReturnDeduction).toBe(650_000);
    // 個人事業税：(840万 − 120万 − 290万) × 5% ＝ 430万 × 5% ＝ 215,000円
    expect(r.employee.businessTax?.annual).toBe(215_000);
    // 国民年金：17,920円 × 12 ＝ 215,040円
    expect(r.employee.pensionInsurance).toEqual({
      monthly: NATIONAL_PENSION_MONTHLY,
      annual: NATIONAL_PENSION_MONTHLY * 12,
    });
    // 国民健康保険は上限以下で正の額
    expect(r.employee.healthInsurance.annual).toBeGreaterThan(0);
    // 会社負担はすべて 0
    expect(r.employer.total).toEqual({ monthly: 0, annual: 0 });
    // 売上 ＝ 手取り ＋ 控除合計（経費・税・社会保険）
    expect(r.employee.takeHome.annual + r.employee.totalTax.annual).toBe(r.employee.grossIncome.annual);
    expect(r.employee.takeHome.monthly + r.employee.totalTax.monthly).toBe(r.employee.grossIncome.monthly);
  });

  it('非課税業種は個人事業税がかからない、小規模企業共済で税額が減る', () => {
    const taxFree = calculatePay({
      ...flBase,
      freelance: { ...flBase.freelance, businessTaxRate: 0 },
    });
    expect(taxFree.employee.businessTax).toBeUndefined();

    const withMutual = calculatePay({
      ...flBase,
      deductions: { smallBusinessMutualAidMonthly: 70_000 },
    });
    expect(withMutual.basis.incomeTaxDeductions.smallBusiness).toBe(840_000);
    expect(withMutual.employee.incomeTax.annual).toBeLessThan(calculatePay(flBase).employee.incomeTax.annual);
  });
});
