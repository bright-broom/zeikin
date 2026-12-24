/*
 * 退職金・株式/新NISA・暗号資産・医療費控除・iDeCo・税金クレカ納付の純粋計算ロジック。
 */

/* ───────── 7. 退職金の手取り・退職所得控除 ───────── */

export interface RetirementTaxResult {
  amount: number;
  years: number;
  deduction: number;
  taxableRetirementIncome: number;
  incomeTax: number;
  residentTax: number;
  totalTax: number;
  takeHome: number;
}

const RETIREMENT_INCOME_BRACKETS: readonly [number, number, number][] = [
  [1_949_000, 0.05, 0],
  [3_299_000, 0.1, 97_500],
  [6_949_000, 0.2, 427_500],
  [8_999_000, 0.23, 636_000],
  [17_999_000, 0.33, 1_536_000],
  [39_999_000, 0.4, 2_796_000],
  [Infinity, 0.45, 4_796_000],
];

export const calculateRetirementTax = (
  amount: number,
  years: number,
  isOfficerShort = false,
): RetirementTaxResult => {
  const safeAmount = Math.max(0, Math.floor(amount));
  const safeYears = Math.max(1, Math.min(60, Math.floor(years)));
  const deduction =
    safeYears <= 20
      ? Math.max(800_000, 400_000 * safeYears)
      : 8_000_000 + 700_000 * (safeYears - 20);
  const excess = Math.max(0, safeAmount - deduction);
  // 1/2 にするのが原則。勤続5年以下は、役員なら 1/2 にせず、役員でない人も控除後 300万円を超える部分は 1/2 にしない
  // （国税庁 No.2737・No.2740）。千円未満は切り捨て
  const isShort = safeYears <= 5;
  const halvable = isShort ? (isOfficerShort ? 0 : Math.min(excess, 3_000_000)) : excess;
  const rawTaxable = Math.floor(halvable / 2) + (excess - halvable);
  const taxableRetirementIncome = Math.floor(rawTaxable / 1000) * 1000;

  let incomeTax = 0;
  if (taxableRetirementIncome > 0) {
    const [, rate, quickDed] = RETIREMENT_INCOME_BRACKETS.find(([limit]) => taxableRetirementIncome <= limit)!;
    const base = Math.max(0, taxableRetirementIncome * rate - quickDed);
    incomeTax = Math.floor(base * 1.021);
  }
  const residentTax = Math.floor(taxableRetirementIncome * 0.1 / 100) * 100;
  const totalTax = incomeTax + residentTax;

  return {
    amount: safeAmount,
    years: safeYears,
    deduction,
    taxableRetirementIncome,
    incomeTax,
    residentTax,
    totalTax,
    takeHome: Math.max(0, safeAmount - totalTax),
  };
};

/* ───────── 8. 株式・投信・新NISA 節税シミュレーター ───────── */

export interface InvestmentTaxResult {
  profit: number;
  taxableAccountTax: number;
  incomeTaxPart: number;
  residentTaxPart: number;
  taxableAccountNet: number;
  nisaNet: number;
  nisaTaxSaved: number;
}

export const calculateInvestmentTax = (profit: number): InvestmentTaxResult => {
  const safeProfit = Math.max(0, Math.floor(profit));
  // 申告分離課税 20.315%（所得税・復興特別所得税 15.315% ＋ 住民税 5%）
  const incomeTaxPart = Math.floor(safeProfit * 0.15315);
  const residentTaxPart = Math.floor(safeProfit * 0.05);
  const taxableAccountTax = incomeTaxPart + residentTaxPart;
  return {
    profit: safeProfit,
    taxableAccountTax,
    incomeTaxPart,
    residentTaxPart,
    taxableAccountNet: safeProfit - taxableAccountTax,
    nisaNet: safeProfit,
    nisaTaxSaved: taxableAccountTax,
  };
};

/* ───────── 12. 暗号資産（仮想通貨）の税金（総合課税・雑所得） ───────── */

export interface CryptoTaxResult {
  cryptoProfit: number;
  additionalIncomeTax: number;
  additionalResidentTax: number;
  totalAdditionalTax: number;
  netCryptoProfit: number;
  effectiveRate: number;
}

const calcIncomeTaxQuick = (taxable: number): number => {
  if (taxable <= 0) return 0;
  const rounded = Math.floor(taxable / 1000) * 1000;
  const [, rate, ded] = RETIREMENT_INCOME_BRACKETS.find(([limit]) => rounded <= limit)!;
  return Math.floor(Math.max(0, rounded * rate - ded) * 1.021);
};

export const calculateCryptoTax = (baseTaxableIncome: number, cryptoProfit: number): CryptoTaxResult => {
  const safeBase = Math.max(0, Math.floor(baseTaxableIncome));
  const safeProfit = Math.max(0, Math.floor(cryptoProfit));
  const taxBefore = calcIncomeTaxQuick(safeBase);
  const taxAfter = calcIncomeTaxQuick(safeBase + safeProfit);
  const additionalIncomeTax = Math.max(0, taxAfter - taxBefore);
  const additionalResidentTax = Math.floor(safeProfit * 0.1);
  const totalAdditionalTax = additionalIncomeTax + additionalResidentTax;
  return {
    cryptoProfit: safeProfit,
    additionalIncomeTax,
    additionalResidentTax,
    totalAdditionalTax,
    netCryptoProfit: Math.max(0, safeProfit - totalAdditionalTax),
    effectiveRate: safeProfit > 0 ? Math.round((totalAdditionalTax / safeProfit) * 1000) / 10 : 0,
  };
};

/* ───────── 13. 医療費控除の還付金シミュレーター ───────── */

export interface MedicalDeductionResult {
  medicalCost: number;
  reimbursed: number;
  threshold: number;
  deductionAmount: number;
  incomeTaxRefund: number;
  residentTaxReduction: number;
  totalBenefit: number;
}

/** 令和8年分の基礎控除（合計所得 489万円以下） */
const MEDICAL_BASIC_DEDUCTION = 1_040_000;

export const calculateMedicalDeduction = (
  taxableIncome: number,
  medicalCost: number,
  reimbursed = 0,
): MedicalDeductionResult => {
  const safeTaxable = Math.max(0, Math.floor(taxableIncome));
  const safeCost = Math.max(0, Math.floor(medicalCost));
  const safeReimbursed = Math.max(0, Math.floor(reimbursed));
  // 基準額：10万円と「総所得金額等の5%」の小さいほう（国税庁 No.1120）。課税所得は所得控除を引いた後の額なので、
  // 少なくとも引かれている基礎控除を足し戻して総所得を見積もる（ほかの控除がある人の基準額はこれより高くなる）
  const threshold = Math.min(100_000, Math.floor((safeTaxable + MEDICAL_BASIC_DEDUCTION) * 0.05));
  const deductionAmount = Math.min(2_000_000, Math.max(0, safeCost - safeReimbursed - threshold));

  if (deductionAmount === 0) {
    return {
      medicalCost: safeCost,
      reimbursed: safeReimbursed,
      threshold,
      deductionAmount: 0,
      incomeTaxRefund: 0,
      residentTaxReduction: 0,
      totalBenefit: 0,
    };
  }

  const taxBefore = calcIncomeTaxQuick(safeTaxable);
  const taxAfter = calcIncomeTaxQuick(Math.max(0, safeTaxable - deductionAmount));
  const incomeTaxRefund = Math.max(0, taxBefore - taxAfter);
  const residentTaxReduction = Math.floor(deductionAmount * 0.1);
  return {
    medicalCost: safeCost,
    reimbursed: safeReimbursed,
    threshold,
    deductionAmount,
    incomeTaxRefund,
    residentTaxReduction,
    totalBenefit: incomeTaxRefund + residentTaxReduction,
  };
};

/* ───────── 14. iDeCo（イデコ）60歳までの累計節税シミュレーター ───────── */

export type IdecoOccupation = 'employee' | 'civil' | 'freelance';

export interface IdecoSavingResult {
  monthlyContribution: number;
  annualContribution: number;
  yearsUntil60: number;
  marginalRate: number;
  annualTaxSaving: number;
  totalTaxSaving: number;
  totalContribution: number;
}

/** 掛金の上限（2026年12月分＝2027年1月引き落とし分から）。公務員は 6.2万円から共済の掛金相当額 8,000円を引いた額。厚生労働省「2025年の制度改正」 */
export const IDECO_MAX_MONTHLY: Record<IdecoOccupation, number> = {
  employee: 62_000,
  civil: 54_000,
  freelance: 75_000,
};

export const calculateIdecoTaxSaving = (
  currentAge: number,
  taxableIncome: number,
  monthlyContribution: number,
): IdecoSavingResult => {
  const safeAge = Math.max(20, Math.min(59, Math.floor(currentAge)));
  const yearsUntil60 = Math.max(1, 60 - safeAge);
  const safeMonthly = Math.max(5_000, Math.min(IDECO_MAX_MONTHLY.freelance, Math.floor(monthlyContribution)));
  const annualContribution = safeMonthly * 12;
  const safeTaxable = Math.max(0, Math.floor(taxableIncome));

  const taxBefore = calcIncomeTaxQuick(safeTaxable);
  const taxAfter = calcIncomeTaxQuick(Math.max(0, safeTaxable - annualContribution));
  const incomeSaving = Math.max(0, taxBefore - taxAfter);
  const residentSaving = safeTaxable > 0 ? Math.floor(Math.min(safeTaxable, annualContribution) * 0.1) : 0;
  const annualTaxSaving = incomeSaving + residentSaving;
  const totalTaxSaving = annualTaxSaving * yearsUntil60;
  const totalContribution = annualContribution * yearsUntil60;
  const marginalRate = annualContribution > 0 ? Math.round((annualTaxSaving / annualContribution) * 1000) / 10 : 0;

  return {
    monthlyContribution: safeMonthly,
    annualContribution,
    yearsUntil60,
    marginalRate,
    annualTaxSaving,
    totalTaxSaving,
    totalContribution,
  };
};

/* ───────── 17. 税金クレジットカード納付 損益分岐点シミュレーター ───────── */

export interface TaxCardPayResult {
  taxAmount: number;
  fee: number;
  pointsEarned: number;
  netGain: number;
  isProfitable: boolean;
  breakEvenRatePct: number;
}

export const calculateTaxCardPay = (taxAmount: number, pointRatePct: number): TaxCardPayResult => {
  const safeTax = Math.max(0, Math.floor(taxAmount));
  const safeRate = Math.max(0, pointRatePct) / 100;
  // 国税クレジットカードお支払サイトの決済手数料：1万円ごとに99円（税込）
  const units = safeTax === 0 ? 0 : Math.ceil(safeTax / 10_000);
  const fee = units * 99;
  const pointsEarned = Math.floor(safeTax * safeRate);
  const netGain = pointsEarned - fee;
  const breakEvenRatePct = safeTax > 0 ? Math.round((fee / safeTax) * 10000) / 100 : 0;
  return {
    taxAmount: safeTax,
    fee,
    pointsEarned,
    netGain,
    isProfitable: netGain > 0,
    breakEvenRatePct,
  };
};
