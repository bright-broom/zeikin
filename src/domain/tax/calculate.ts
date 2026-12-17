import { BUSINESS_TAX_DEDUCTION, COMMUTING_TAX_FREE_MONTHLY, HEALTH_INSURANCE_RATES } from './rates';
import { calculateDeductions, incomeAdjustment, normalizeDependents, normalizeSelf, sumDeductions } from './deductions';
import { calculateIncomeTax, calculateIncomeTaxFromIncome, salaryIncome } from './income-tax';
import { calculateFreelancePremiums, calculatePremiums } from './premiums';
import { estimateFurusatoLimit, residentTaxFor, residentTaxMonthly } from './resident-tax';
import { floorTo } from './rounding';
import { monthlyWithholding } from './withholding';
import type { MonthlyAnnual, TaxCalculationInput, TaxCalculationResult } from './tax';

/*
 * 計算の入口。ここでは順番に呼んで結果をまとめるだけにする。
 *   1. 保険料（premiums.ts）       本人と会社に分ける。通勤手当も保険料の対象に入る（フリーランスは国保・国民年金）
 *   2. 所得控除（deductions.ts）   配偶者・扶養・本人の区分・iDeCo・小規模企業共済・生命保険・地震保険・医療費・ふるさと納税
 *   3. 所得税（income-tax.ts）      本人だけ。本人が払った保険料とほかの所得控除を引いてから計算する（住宅ローン控除対応）
 *   4. 住民税（resident-tax.ts）    本人だけ（特別徴収・普通徴収・なしに対応）
 *   5. 手取り ＝ 額面 − 本人の保険料 − 所得税 − 住民税（普通徴収のときは別途納付として分けて表示）。会社の負担はここに入らない
 */

const ma = (monthly: number, annual: number): MonthlyAnnual => ({ monthly, annual });
const ZERO_MA: MonthlyAnnual = { monthly: 0, annual: 0 };

const calculateFreelance = (input: TaxCalculationInput): TaxCalculationResult => {
  const monthlySales = Math.max(0, Math.floor(input.monthlySalary));
  const annualSales = monthlySales * 12;
  const f = input.freelance ?? {};
  const annualExpenses = Math.max(0, Math.floor(f.annualExpenses ?? 0));
  const monthlyExpenses = Math.floor(annualExpenses / 12);
  const rawProfit = Math.max(0, annualSales - annualExpenses);
  const blueReturn = Math.min(rawProfit, f.blueReturnDeduction ?? 650_000);
  const businessIncome = Math.max(0, rawProfit - blueReturn);

  // 1. 国民健康保険・国民年金
  const premiums = calculateFreelancePremiums(input, businessIncome);
  const own = premiums.total;

  // 2. 所得控除
  const dependents = normalizeDependents(input.dependents);
  const self = normalizeSelf(input.self);
  const deductions = calculateDeductions(businessIncome, input.spouse, dependents, self, input.deductions);

  // 3. 所得税（確定申告後の年税額）
  const housingLoanCredit = Math.max(0, Math.floor(input.deductions?.housingLoanCredit ?? 0));
  const incomeTax = calculateIncomeTaxFromIncome(businessIncome, own.annual, sumDeductions(deductions.incomeTax), housingLoanCredit);
  const incomeTaxMonthly = Math.floor(incomeTax.annual / 12);

  // 4. 住民税（新卒・前年無収入などで「なし」を選んだ場合のみ 0）
  const residentPayment = input.residentTaxPayment ?? 'special';
  const resident =
    residentPayment === 'none'
      ? { annual: 0, taxable: 0, basicDeduction: 430_000, incomePartBeforeCredits: 0, housingLoanUsed: 0, furusatoCredit: 0 }
      : residentTaxFor(businessIncome, own.annual, {
          otherDeductions: sumDeductions(deductions.residentTax),
          personalDiff: deductions.diff,
          familyCount: deductions.familyCount,
          specialStatus: deductions.specialStatus,
          housingLoanRemaining: incomeTax.creditRemaining,
          furusato: input.deductions?.furusato ?? 0,
          marginalRate: incomeTax.marginalRate,
        });
  const residentMonthly = residentTaxMonthly(resident.annual);

  // 5. 個人事業税（青色申告特別控除前の所得から 290万円を引いた額に課税）
  const businessTaxRate = f.businessTaxRate ?? 0.05;
  const businessTaxAnnual = floorTo(Math.max(0, rawProfit - BUSINESS_TAX_DEDUCTION) * businessTaxRate, 100);
  const businessTaxMonthly = Math.floor(businessTaxAnnual / 12);

  // 6. 控除合計と手取り（売上 − 経費 − 税 − 社会保険）
  const totalMonthly = monthlyExpenses + incomeTaxMonthly + residentMonthly + businessTaxMonthly + own.monthly;
  const totalAnnual = annualExpenses + incomeTax.annual + resident.annual + businessTaxAnnual + own.annual;

  return {
    employee: {
      salary: ma(monthlySales, annualSales),
      bonus: ZERO_MA,
      grossIncome: ma(monthlySales, annualSales),
      ...(annualExpenses > 0 ? { expenses: ma(monthlyExpenses, annualExpenses) } : {}),
      incomeTax: ma(incomeTaxMonthly, incomeTax.annual),
      residentTax: ma(residentMonthly, resident.annual),
      ...(businessTaxAnnual > 0 ? { businessTax: ma(businessTaxMonthly, businessTaxAnnual) } : {}),
      healthInsurance: premiums.healthInsurance,
      careInsurance: premiums.careInsurance,
      childSupport: premiums.childSupport,
      pensionInsurance: premiums.pensionInsurance,
      employmentInsurance: ZERO_MA,
      totalTax: ma(totalMonthly, totalAnnual),
      takeHome: ma(monthlySales - totalMonthly, annualSales - totalAnnual),
    },
    employer: {
      healthInsurance: ZERO_MA,
      employmentInsurance: ZERO_MA,
      workersComp: ZERO_MA,
      total: ZERO_MA,
    },
    basis: {
      standardMonthly: 0,
      pensionStandardMonthly: 0,
      salaryIncome: businessIncome,
      basicDeduction: incomeTax.basicDeduction,
      socialInsuranceDeduction: own.annual,
      taxableIncome: incomeTax.taxableIncome,
      residentTaxableIncome: resident.taxable,
      healthRate: 0,
      incomeTaxDeductions: deductions.incomeTax,
      residentTaxDeductions: deductions.residentTax,
      incomeAdjustment: 0,
      monthlyWithholding: 0,
      residentBasicDeduction: resident.basicDeduction,
      ...(incomeTax.creditUsed > 0 ? { housingLoanIncomeCredit: incomeTax.creditUsed } : {}),
      ...(resident.housingLoanUsed > 0 ? { housingLoanResidentCredit: resident.housingLoanUsed } : {}),
      ...(resident.furusatoCredit > 0 ? { furusatoResidentCredit: resident.furusatoCredit } : {}),
      blueReturnDeduction: blueReturn,
    },
  };
};

export const calculatePay = (input: TaxCalculationInput): TaxCalculationResult => {
  if (input.workStyle === 'freelance') return calculateFreelance(input);

  const salary = Math.max(0, Math.floor(input.monthlySalary));
  const bonusTotal = Math.max(0, Math.floor(input.annualBonus));
  const commuting = Math.max(0, Math.floor(input.commuting ?? 0));
  // 所得税・住民税の対象になる収入（通勤手当は月15万円までは非課税）
  const taxableCommuting = Math.max(0, commuting - COMMUTING_TAX_FREE_MONTHLY);
  const revenue = (salary + taxableCommuting) * 12 + bonusTotal;
  const gross = (salary + commuting) * 12 + bonusTotal;

  // 1. 保険料（報酬月額には通勤手当も入る）
  const premiums = calculatePremiums(input, salary + commuting, bonusTotal);
  const { items, applies } = premiums;
  const own = premiums.employeeTotal;

  // 2. 所得控除
  const dependents = normalizeDependents(input.dependents);
  const self = normalizeSelf(input.self);
  const adjustment = incomeAdjustment(revenue, dependents, self);
  const ownerIncome = Math.max(0, salaryIncome(revenue) - adjustment);
  const deductions = calculateDeductions(ownerIncome, input.spouse, dependents, self, input.deductions);

  // 3. 所得税（年末調整・確定申告後の年税額）
  const housingLoanCredit = Math.max(0, Math.floor(input.deductions?.housingLoanCredit ?? 0));
  const incomeTax = calculateIncomeTax(
    revenue,
    own.annual,
    sumDeductions(deductions.incomeTax),
    adjustment,
    housingLoanCredit,
  );
  // 1か月分は、給与と賞与の「課税される額面 − 社会保険料」の割合で年税額を配る
  const monthlyTaxable = (salary + taxableCommuting) * 12;
  const salaryShare = revenue - own.annual > 0 ? Math.max(0, monthlyTaxable - own.monthly * 12) / (revenue - own.annual) : 1;
  const incomeTaxMonthly = Math.floor((incomeTax.annual * Math.min(1, salaryShare)) / 12);

  // 4. 住民税（特別徴収＝給与天引き／普通徴収＝別払い／なし）
  const residentPayment = input.residentTaxPayment ?? 'special';
  const resident =
    residentPayment === 'none'
      ? { annual: 0, taxable: 0, basicDeduction: 430_000, incomePartBeforeCredits: 0, housingLoanUsed: 0, furusatoCredit: 0 }
      : residentTaxFor(incomeTax.salaryIncome, own.annual, {
          otherDeductions: sumDeductions(deductions.residentTax),
          personalDiff: deductions.diff,
          familyCount: deductions.familyCount,
          specialStatus: deductions.specialStatus,
          housingLoanRemaining: incomeTax.creditRemaining,
          furusato: input.deductions?.furusato ?? 0,
          marginalRate: incomeTax.marginalRate,
        });
  const residentMonthly = residentTaxMonthly(resident.annual);
  const isOrdinary = residentPayment === 'ordinary';
  const deductedResidentMonthly = isOrdinary ? 0 : residentMonthly;
  const deductedResidentAnnual = isOrdinary ? 0 : resident.annual;

  // 5. 本人の控除合計と手取り
  const totalMonthly = incomeTaxMonthly + deductedResidentMonthly + own.monthly;
  const totalAnnual = incomeTax.annual + deductedResidentAnnual + own.annual;
  const takeHomeMonthly = salary + commuting - totalMonthly;
  const takeHomeAnnual = gross - totalAnnual;

  /** かからない保険料は項目ごと出さない */
  const shown = (key: keyof typeof items, side: 'employee' | 'employer') => (applies[key] ? items[key][side] : undefined);

  return {
    employee: {
      salary: ma(salary, salary * 12),
      ...(commuting > 0 ? { commuting: ma(commuting, commuting * 12) } : {}),
      bonus: ma(0, bonusTotal),
      grossIncome: ma(salary + commuting, gross),
      incomeTax: ma(incomeTaxMonthly, incomeTax.annual),
      residentTax: ma(deductedResidentMonthly, deductedResidentAnnual),
      ...(isOrdinary
        ? {
            residentTaxSeparate: ma(residentMonthly, resident.annual),
            netAfterSeparateResidentTax: ma(takeHomeMonthly - residentMonthly, takeHomeAnnual - resident.annual),
          }
        : {}),
      healthInsurance: items.healthInsurance.employee,
      careInsurance: shown('careInsurance', 'employee'),
      childSupport: shown('childSupport', 'employee'),
      pensionInsurance: shown('pensionInsurance', 'employee'),
      employmentInsurance: items.employmentInsurance.employee,
      totalTax: ma(totalMonthly, totalAnnual),
      takeHome: ma(takeHomeMonthly, takeHomeAnnual),
    },
    employer: {
      healthInsurance: items.healthInsurance.employer,
      careInsurance: shown('careInsurance', 'employer'),
      childSupport: shown('childSupport', 'employer'),
      pensionInsurance: shown('pensionInsurance', 'employer'),
      childContribution: shown('childContribution', 'employer'),
      employmentInsurance: items.employmentInsurance.employer,
      workersComp: items.workersComp.employer,
      total: premiums.employerTotal,
    },
    basis: {
      standardMonthly: applies.healthInsurance ? premiums.standard.health : 0,
      pensionStandardMonthly: applies.pensionInsurance ? premiums.standard.pension : 0,
      salaryIncome: incomeTax.salaryIncome,
      basicDeduction: incomeTax.basicDeduction,
      socialInsuranceDeduction: own.annual,
      taxableIncome: incomeTax.taxableIncome,
      residentTaxableIncome: resident.taxable,
      healthRate:
        input.healthPlan?.kind === 'kumiai'
          ? input.healthPlan.healthEmployee + input.healthPlan.healthEmployer
          : HEALTH_INSURANCE_RATES[input.prefecture],
      incomeTaxDeductions: deductions.incomeTax,
      residentTaxDeductions: deductions.residentTax,
      incomeAdjustment: adjustment,
      monthlyWithholding: monthlyWithholding(
        salary + taxableCommuting - own.monthly,
        deductions.withholdingSpouse,
        deductions.withholdingCount,
      ),
      residentBasicDeduction: resident.basicDeduction,
      ...(incomeTax.creditUsed > 0 ? { housingLoanIncomeCredit: incomeTax.creditUsed } : {}),
      ...(resident.housingLoanUsed > 0 ? { housingLoanResidentCredit: resident.housingLoanUsed } : {}),
      ...(resident.furusatoCredit > 0 ? { furusatoResidentCredit: resident.furusatoCredit } : {}),
    },
  };
};

/** 現在の条件でのふるさと納税の控除上限額（目安・円、千円未満切り捨て） */
export const furusatoLimitFor = (input: TaxCalculationInput): number => {
  const withoutFurusato: TaxCalculationInput = {
    ...input,
    residentTaxPayment: input.residentTaxPayment === 'none' ? 'none' : 'special',
    deductions: { ...input.deductions, furusato: 0 },
  };
  const r = calculatePay(withoutFurusato);
  if (r.basis.residentTaxableIncome <= 0 || r.employee.residentTax.annual <= 5_000) return 0;
  const residentIncomePart = Math.max(0, r.employee.residentTax.annual - 5_000);
  const incomeTaxRes = calculateIncomeTaxFromIncome(
    r.basis.salaryIncome,
    r.basis.socialInsuranceDeduction,
    sumDeductions(r.basis.incomeTaxDeductions),
  );
  return estimateFurusatoLimit(residentIncomePart, incomeTaxRes.marginalRate);
};
