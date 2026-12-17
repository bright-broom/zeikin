import { COMMUTING_TAX_FREE_MONTHLY, HEALTH_INSURANCE_RATES } from './rates';
import { calculateDeductions, incomeAdjustment, normalizeDependents, normalizeSelf, sumDeductions } from './deductions';
import { calculateIncomeTax, salaryIncome } from './income-tax';
import { calculatePremiums } from './premiums';
import { residentTaxFor, residentTaxMonthly } from './resident-tax';
import { monthlyWithholding } from './withholding';
import type { MonthlyAnnual, TaxCalculationInput, TaxCalculationResult } from './tax';

/*
 * 計算の入口。ここでは順番に呼んで結果をまとめるだけにする。
 *   1. 保険料（premiums.ts）       本人と会社に分ける。通勤手当も保険料の対象に入る
 *   2. 所得控除（deductions.ts）   配偶者・扶養・本人の区分・iDeCo・生命保険・地震保険
 *   3. 所得税（income-tax.ts）      本人だけ。本人が払った保険料とほかの所得控除を引いてから計算する
 *   4. 住民税（resident-tax.ts）    本人だけ
 *   5. 手取り ＝ 額面 − 本人の保険料 − 所得税 − 住民税。会社の負担はここに入らない
 */

const ma = (monthly: number, annual: number): MonthlyAnnual => ({ monthly, annual });

export const calculatePay = (input: TaxCalculationInput): TaxCalculationResult => {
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

  // 3. 所得税（年末調整後の年税額）
  const incomeTax = calculateIncomeTax(revenue, own.annual, sumDeductions(deductions.incomeTax), adjustment);
  // 1か月分は、給与と賞与の「課税される額面 − 社会保険料」の割合で年税額を配る
  const monthlyTaxable = (salary + taxableCommuting) * 12;
  const salaryShare = revenue - own.annual > 0 ? Math.max(0, monthlyTaxable - own.monthly * 12) / (revenue - own.annual) : 1;
  const incomeTaxMonthly = Math.floor((incomeTax.annual * Math.min(1, salaryShare)) / 12);

  // 4. 住民税
  const resident = residentTaxFor(incomeTax.salaryIncome, own.annual, {
    otherDeductions: sumDeductions(deductions.residentTax),
    personalDiff: deductions.diff,
    familyCount: deductions.familyCount,
    specialStatus: deductions.specialStatus,
  });
  const residentMonthly = residentTaxMonthly(resident.annual);

  // 5. 本人の控除合計と手取り
  const totalMonthly = incomeTaxMonthly + residentMonthly + own.monthly;
  const totalAnnual = incomeTax.annual + resident.annual + own.annual;

  /** かからない保険料は項目ごと出さない */
  const shown = (key: keyof typeof items, side: 'employee' | 'employer') => (applies[key] ? items[key][side] : undefined);

  return {
    employee: {
      salary: ma(salary, salary * 12),
      ...(commuting > 0 ? { commuting: ma(commuting, commuting * 12) } : {}),
      bonus: ma(0, bonusTotal),
      grossIncome: ma(salary + commuting, gross),
      incomeTax: ma(incomeTaxMonthly, incomeTax.annual),
      residentTax: ma(residentMonthly, resident.annual),
      healthInsurance: items.healthInsurance.employee,
      careInsurance: shown('careInsurance', 'employee'),
      childSupport: shown('childSupport', 'employee'),
      pensionInsurance: shown('pensionInsurance', 'employee'),
      employmentInsurance: items.employmentInsurance.employee,
      totalTax: ma(totalMonthly, totalAnnual),
      takeHome: ma(salary + commuting - totalMonthly, gross - totalAnnual),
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
    },
  };
};
