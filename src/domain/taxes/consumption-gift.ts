/*
 * 消費税・贈与税・相続税の純粋計算ロジック（2026年・令和8年時点の法定税率ベース）。
 */

/* ───────── 1. 消費税 ───────── */

export type ConsumptionMode = 'exclusive' | 'inclusive';
/** 0.01 は 2027年4月1日〜2029年3月31日の飲食料品（国税庁「消費税率引下げ特設サイト」） */
export type ConsumptionRate = 0.1 | 0.08 | 0.01;

export interface ConsumptionTaxResult {
  taxExcluded: number;
  taxIncluded: number;
  taxAmount: number;
  nationalTax: number;
  localTax: number;
  /** インボイス2割特例での納税目安（売上税額の20%） */
  invoiceSpecialPay: number;
  /** インボイス3割特例での納税目安（個人事業者の令和9・10年分。売上税額の30%） */
  invoiceSpecialPay30: number;
}

export const calculateConsumptionTax = (
  amount: number,
  rate: ConsumptionRate,
  mode: ConsumptionMode,
): ConsumptionTaxResult => {
  const safe = Math.max(0, Math.floor(amount));
  const percent = Math.round(rate * 100);
  const taxExcluded = mode === 'exclusive' ? safe : Math.ceil((safe * 100) / (100 + percent));
  const taxAmount = mode === 'exclusive' ? Math.floor((safe * percent) / 100) : safe - taxExcluded;
  const taxIncluded = mode === 'exclusive' ? safe + taxAmount : safe;
  // 標準10% = 国税7.8% + 地方2.2%、軽減8% = 国税6.24% + 地方1.76%、飲食料品1% = 国税0.78% + 地方0.22%
  const nationalRatio = 78 / 100;
  const nationalTax = Math.floor(taxAmount * nationalRatio);
  const localTax = taxAmount - nationalTax;
  const invoiceSpecialPay = Math.floor((taxAmount * 2) / 10);
  const invoiceSpecialPay30 = Math.floor((taxAmount * 3) / 10);
  return { taxExcluded, taxIncluded, taxAmount, nationalTax, localTax, invoiceSpecialPay, invoiceSpecialPay30 };
};

/* ───────── 2. 贈与税（暦年課税） ───────── */

export type GiftTaxType = 'general' | 'special';

export interface GiftTaxResult {
  giftAmount: number;
  basicDeduction: number;
  taxableAmount: number;
  rate: number;
  deduction: number;
  taxAmount: number;
  netReceived: number;
  effectiveRate: number;
}

const GIFT_BASIC_DEDUCTION = 1_100_000;

const GIFT_GENERAL_BRACKETS: readonly [number, number, number][] = [
  [2_000_000, 0.1, 0],
  [3_000_000, 0.15, 100_000],
  [4_000_000, 0.2, 250_000],
  [6_000_000, 0.3, 650_000],
  [10_000_000, 0.4, 1_250_000],
  [15_000_000, 0.45, 1_750_000],
  [30_000_000, 0.5, 2_500_000],
  [Infinity, 0.55, 4_000_000],
];

const GIFT_SPECIAL_BRACKETS: readonly [number, number, number][] = [
  [2_000_000, 0.1, 0],
  [4_000_000, 0.15, 100_000],
  [6_000_000, 0.2, 300_000],
  [10_000_000, 0.3, 900_000],
  [15_000_000, 0.4, 1_900_000],
  [30_000_000, 0.45, 2_650_000],
  [45_000_000, 0.5, 4_150_000],
  [Infinity, 0.55, 6_400_000],
];

export const calculateGiftTax = (giftAmount: number, type: GiftTaxType): GiftTaxResult => {
  const safe = Math.max(0, Math.floor(giftAmount));
  const taxableAmount = Math.max(0, safe - GIFT_BASIC_DEDUCTION);
  if (taxableAmount === 0) {
    return {
      giftAmount: safe,
      basicDeduction: GIFT_BASIC_DEDUCTION,
      taxableAmount: 0,
      rate: 0,
      deduction: 0,
      taxAmount: 0,
      netReceived: safe,
      effectiveRate: 0,
    };
  }
  const brackets = type === 'special' ? GIFT_SPECIAL_BRACKETS : GIFT_GENERAL_BRACKETS;
  const [, rate, deduction] = brackets.find(([limit]) => taxableAmount <= limit)!;
  const taxAmount = Math.max(0, Math.floor(taxableAmount * rate - deduction));
  return {
    giftAmount: safe,
    basicDeduction: GIFT_BASIC_DEDUCTION,
    taxableAmount,
    rate,
    deduction,
    taxAmount,
    netReceived: safe - taxAmount,
    effectiveRate: safe > 0 ? Math.round((taxAmount / safe) * 1000) / 10 : 0,
  };
};

/* ───────── 3. 相続税（法定相続分による総額試算） ───────── */

export interface InheritanceTaxResult {
  estateAmount: number;
  heirCount: number;
  basicDeduction: number;
  taxableEstate: number;
  totalTaxBeforeSpouseRelief: number;
  spouseTaxRelief: number;
  estimatedTotalTax: number;
  effectiveRate: number;
}

const INHERITANCE_BRACKETS: readonly [number, number, number][] = [
  [10_000_000, 0.1, 0],
  [30_000_000, 0.15, 500_000],
  [50_000_000, 0.2, 2_000_000],
  [100_000_000, 0.3, 7_000_000],
  [200_000_000, 0.4, 17_000_000],
  [300_000_000, 0.45, 27_000_000],
  [600_000_000, 0.5, 42_000_000],
  [Infinity, 0.55, 72_000_000],
];

const inheritanceTaxForShare = (shareAmount: number): number => {
  if (shareAmount <= 0) return 0;
  const [, rate, deduction] = INHERITANCE_BRACKETS.find(([limit]) => shareAmount <= limit)!;
  return Math.max(0, Math.floor(shareAmount * rate - deduction));
};

export const calculateInheritanceTax = (
  estateAmount: number,
  hasSpouse: boolean,
  childrenCount: number,
): InheritanceTaxResult => {
  const safeEstate = Math.max(0, Math.floor(estateAmount));
  const safeChildren = Math.max(0, Math.min(10, Math.floor(childrenCount)));
  const heirCount = (hasSpouse ? 1 : 0) + safeChildren;
  const basicDeduction = 30_000_000 + 6_000_000 * heirCount;
  const taxableEstate = Math.max(0, safeEstate - basicDeduction);

  if (taxableEstate === 0 || heirCount === 0) {
    return {
      estateAmount: safeEstate,
      heirCount,
      basicDeduction,
      taxableEstate,
      totalTaxBeforeSpouseRelief: 0,
      spouseTaxRelief: 0,
      estimatedTotalTax: 0,
      effectiveRate: 0,
    };
  }

  let spouseShare = 0;
  let eachChildShare = 0;
  if (hasSpouse && safeChildren > 0) {
    spouseShare = Math.floor(taxableEstate / 2);
    eachChildShare = Math.floor((taxableEstate - spouseShare) / safeChildren);
  } else if (hasSpouse) {
    spouseShare = taxableEstate;
  } else {
    eachChildShare = Math.floor(taxableEstate / safeChildren);
  }

  const spousePartTax = inheritanceTaxForShare(spouseShare);
  const childrenPartTax = inheritanceTaxForShare(eachChildShare) * safeChildren;
  const totalTaxBeforeSpouseRelief = spousePartTax + childrenPartTax;

  // 配偶者の税額軽減：法定相続分または1億6,000万円まで非課税（ここでは法定相続分通り相続する前提）
  const spouseTaxRelief = hasSpouse
    ? safeChildren === 0
      ? totalTaxBeforeSpouseRelief
      : Math.floor(totalTaxBeforeSpouseRelief / 2)
    : 0;
  const estimatedTotalTax = Math.max(0, totalTaxBeforeSpouseRelief - spouseTaxRelief);

  return {
    estateAmount: safeEstate,
    heirCount,
    basicDeduction,
    taxableEstate,
    totalTaxBeforeSpouseRelief,
    spouseTaxRelief,
    estimatedTotalTax,
    effectiveRate: safeEstate > 0 ? Math.round((estimatedTotalTax / safeEstate) * 1000) / 10 : 0,
  };
};
