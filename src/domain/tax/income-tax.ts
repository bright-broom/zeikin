import { BASIC_DEDUCTION_INCOME_TAX, INCOME_TAX_BRACKETS, RECONSTRUCTION_TAX_RATE, SALARY_DEDUCTION } from './rates';
import { floorTo } from './rounding';

/**
 * 給与所得の金額（所得税法 28条、別表第五）。令和8・9年分の給与所得控除で計算する。
 * 660万円未満は、収入を 4,000円単位に切り捨ててから率を掛ける（別表第五の作り方に合わせる）。
 * 住民税もこの金額を使う。
 */
export const salaryIncome = (revenue: number) => {
  if (revenue <= SALARY_DEDUCTION.minimumUntil) return Math.max(0, revenue - SALARY_DEDUCTION.minimum);
  if (revenue < 6_600_000) {
    const base = floorTo(revenue, 4_000);
    if (revenue <= 3_600_000) return Math.floor(base * 0.7 - 80_000);
    return Math.floor(base * 0.8 - 440_000);
  }
  if (revenue <= 8_500_000) return Math.floor(revenue * 0.9 - 1_100_000);
  return revenue - SALARY_DEDUCTION.max;
};

/** 所得税の基礎控除。合計所得金額で決まる */
export const basicDeduction = (totalIncome: number) =>
  BASIC_DEDUCTION_INCOME_TAX.find((row) => totalIncome <= row.upTo)?.amount ?? 0;

/** 課税所得に対する所得税の限界税率（5%〜45%。課税所得 0 なら 0） */
export const marginalIncomeTaxRate = (taxableIncome: number) => {
  const taxable = floorTo(Math.max(0, taxableIncome), 1_000);
  if (taxable === 0) return 0;
  const bracket = INCOME_TAX_BRACKETS.find((row) => taxable <= row.upTo) ?? INCOME_TAX_BRACKETS[INCOME_TAX_BRACKETS.length - 1];
  return bracket.rate;
};

/** 基準所得税額（防衛特別所得税・復興特別所得税を掛ける前） */
export const baseIncomeTaxFor = (taxableIncome: number) => {
  const taxable = floorTo(Math.max(0, taxableIncome), 1_000);
  if (taxable === 0) return 0;
  const bracket = INCOME_TAX_BRACKETS.find((row) => taxable <= row.upTo) ?? INCOME_TAX_BRACKETS[INCOME_TAX_BRACKETS.length - 1];
  return Math.max(0, taxable * bracket.rate - bracket.deduction);
};

/** 年税額（所得税＋防衛特別所得税・復興特別所得税）。課税所得は千円未満、税額は百円未満を切り捨てる */
export const incomeTaxFor = (taxableIncome: number, taxCredit = 0) => {
  const base = baseIncomeTaxFor(taxableIncome);
  const afterCredit = Math.max(0, base - Math.max(0, Math.floor(taxCredit)));
  return floorTo(afterCredit * (1 + RECONSTRUCTION_TAX_RATE), 100);
};

export interface IncomeTaxResult {
  /** 合計所得金額（会社員は給与所得−所得金額調整控除、フリーランスは事業所得） */
  salaryIncome: number;
  basicDeduction: number;
  /** 課税所得（千円未満切り捨て） */
  taxableIncome: number;
  /** 年末調整・確定申告後の年税額 */
  annual: number;
  /** 住宅ローン控除などで基準所得税額から差し引いた額 */
  creditUsed: number;
  /** 所得税から引ききれなかった税額控除の残額（住民税の控除に回す） */
  creditRemaining: number;
  /** 適用された限界税率 */
  marginalRate: number;
}

/** 合計所得金額から所得税を計算する（会社員・フリーランス共通） */
export const calculateIncomeTaxFromIncome = (
  totalIncome: number,
  socialInsuranceAnnual: number,
  otherDeductions = 0,
  taxCredit = 0,
): IncomeTaxResult => {
  const income = Math.max(0, Math.floor(totalIncome));
  const basic = basicDeduction(income);
  const taxableIncome = floorTo(Math.max(0, income - socialInsuranceAnnual - otherDeductions - basic), 1_000);
  const base = baseIncomeTaxFor(taxableIncome);
  const credit = Math.max(0, Math.floor(taxCredit));
  const creditUsed = Math.min(base, credit);
  const creditRemaining = credit - creditUsed;
  const annual = floorTo((base - creditUsed) * (1 + RECONSTRUCTION_TAX_RATE), 100);
  return {
    salaryIncome: income,
    basicDeduction: basic,
    taxableIncome,
    annual,
    creditUsed,
    creditRemaining,
    marginalRate: marginalIncomeTaxRate(taxableIncome),
  };
};

/**
 * 所得税（年末調整後の年税額）。本人だけが払う。
 * 引くのは本人が払った社会保険料だけで、会社が払った分は関係しない。
 */
export const calculateIncomeTax = (
  revenue: number,
  employeePremiumsAnnual: number,
  /** 社会保険料控除・基礎控除のほかの所得控除の合計（配偶者・扶養・iDeCo など） */
  otherDeductions = 0,
  /** 所得金額調整控除（給与所得から引く） */
  adjustment = 0,
  /** 住宅ローン控除などの税額控除 */
  taxCredit = 0,
): IncomeTaxResult =>
  calculateIncomeTaxFromIncome(
    Math.max(0, salaryIncome(revenue) - adjustment),
    employeePremiumsAnnual,
    otherDeductions,
    taxCredit,
  );
