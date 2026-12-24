/*
 * 各種税金の純粋な計算ロジック（2026年・令和8年時点の法定税率ベース）。
 * 消費税・贈与税・相続税・印紙税・自動車税（種別割）・固定資産税（都市計画税含む）。
 */

export type TaxToolId =
  | 'shohizei'
  | 'zoyozei'
  | 'sozokuzei'
  | 'inshizei'
  | 'jidoshazei-shubetsuwari'
  | 'koteishisanzei'
  | 'taishokukin'
  | 'toushi'
  | 'housing-loan'
  | 'home-budget'
  | 'deposit-interest'
  | 'fudosan-shutokuzei'
  | 'toroku-menkyozei'
  | 'crypto'
  | 'medical'
  | 'filing-check'
  | 'ideco'
  | 'tenshoku'
  | 'card-pay'
  | 'gensen'
  | 'change-2027'
  | 'shienkin';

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
  const invoiceSpecialPay = Math.floor(taxAmount * 0.2);
  return { taxExcluded, taxIncluded, taxAmount, nationalTax, localTax, invoiceSpecialPay };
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

/* ───────── 4. 印紙税 ───────── */

export type StampDocType = 'receipt' | 'real-estate' | 'contract' | 'loan';

export interface StampDutyResult {
  amount: number;
  stampTax: number;
  isExempt: boolean;
  note: string;
}

const STAMP_RECEIPT_TABLE: readonly [number, number][] = [
  [49_999, 0],
  [1_000_000, 200],
  [2_000_000, 400],
  [3_000_000, 600],
  [5_000_000, 1_000],
  [10_000_000, 2_000],
  [20_000_000, 4_000],
  [30_000_000, 6_000],
  [50_000_000, 10_000],
  [100_000_000, 20_000],
  [200_000_000, 40_000],
  [300_000_000, 60_000],
  [500_000_000, 100_000],
  [1_000_000_000, 150_000],
  [Infinity, 200_000],
];

// 不動産譲渡（第1号）・建設工事請負（第2号）の軽減税率（令和9年3月31日まで延長）
const STAMP_REDUCED_CONTRACT_TABLE: readonly [number, number][] = [
  [9_999, 0],
  [100_000, 200],
  [500_000, 200],
  [1_000_000, 500],
  [5_000_000, 1_000],
  [10_000_000, 5_000],
  [50_000_000, 10_000],
  [100_000_000, 30_000],
  [500_000_000, 60_000],
  [1_000_000_000, 160_000],
  [5_000_000_000, 320_000],
  [Infinity, 480_000],
];

// 金銭消費貸借契約書（第1号・本則税率）
const STAMP_LOAN_TABLE: readonly [number, number][] = [
  [9_999, 0],
  [100_000, 200],
  [500_000, 400],
  [1_000_000, 1_000],
  [5_000_000, 2_000],
  [10_000_000, 10_000],
  [50_000_000, 20_000],
  [100_000_000, 60_000],
  [500_000_000, 100_000],
  [1_000_000_000, 200_000],
  [5_000_000_000, 400_000],
  [Infinity, 600_000],
];

export const calculateStampDuty = (amount: number, docType: StampDocType, isElectronic = false): StampDutyResult => {
  const safe = Math.max(0, Math.floor(amount));
  if (isElectronic) {
    return {
      amount: safe,
      stampTax: 0,
      isExempt: true,
      note: 'PDF などの電子文書・電子契約は紙の課税文書に当たらないため原則非課税です。',
    };
  }
  const table =
    docType === 'receipt'
      ? STAMP_RECEIPT_TABLE
      : docType === 'loan'
        ? STAMP_LOAN_TABLE
        : STAMP_REDUCED_CONTRACT_TABLE;
  const [, stampTax] = table.find(([limit]) => safe <= limit)!;
  const note =
    docType === 'receipt'
      ? stampTax === 0
        ? '記載金額が5万円未満の領収書は非課税です。'
        : '第17号文書（売上代金に係る金銭の受取書）。消費税額が区分記載されていれば税抜金額で判定します。'
      : docType === 'loan'
        ? '第1号文書（金銭消費貸借契約書・本則税率）。1万円未満は非課税です。'
        : '軽減税率（不動産売買・建設工事請負契約書）を適用した金額です。1万円未満は非課税です。';

  return { amount: safe, stampTax, isExempt: stampTax === 0, note };
};

/* ───────── 5. 自動車税（種別割・自家用乗用車） ───────── */

export type EngineBand =
  | '1000'
  | '1500'
  | '2000'
  | '2500'
  | '3000'
  | '3500'
  | '4000'
  | '4500'
  | '6000'
  | 'over6000';

export type CarTaxCondition = 'new-era' | 'old-era' | 'over-13y' | 'ev-green';

export const ENGINE_BAND_LABELS: Record<EngineBand, string> = {
  '1000': '1.0L 以下（EV含む）',
  '1500': '1.0L 超 〜 1.5L 以下',
  '2000': '1.5L 超 〜 2.0L 以下',
  '2500': '2.0L 超 〜 2.5L 以下',
  '3000': '2.5L 超 〜 3.0L 以下',
  '3500': '3.0L 超 〜 3.5L 以下',
  '4000': '3.5L 超 〜 4.0L 以下',
  '4500': '4.0L 超 〜 4.5L 以下',
  '6000': '4.5L 超 〜 6.0L 以下',
  over6000: '6.0L 超',
};

const CAR_TAX_NEW: Record<EngineBand, number> = {
  '1000': 25_000,
  '1500': 30_500,
  '2000': 36_000,
  '2500': 43_500,
  '3000': 50_000,
  '3500': 57_000,
  '4000': 65_500,
  '4500': 75_500,
  '6000': 87_000,
  over6000: 110_000,
};

const CAR_TAX_OLD: Record<EngineBand, number> = {
  '1000': 29_500,
  '1500': 34_500,
  '2000': 39_500,
  '2500': 45_000,
  '3000': 51_000,
  '3500': 58_000,
  '4000': 66_500,
  '4500': 76_500,
  '6000': 88_000,
  over6000: 111_000,
};

export interface CarTaxResult {
  baseTax: number;
  annualTax: number;
  monthlyEquivalent: number;
  note: string;
}

export const calculateCarTax = (band: EngineBand, condition: CarTaxCondition): CarTaxResult => {
  if (condition === 'ev-green') {
    const baseTax = CAR_TAX_NEW['1000'];
    // グリーン化特例（おおむね75%軽減、百円未満切捨て）
    const annualTax = Math.floor((baseTax * 0.25) / 100) * 100;
    return {
      baseTax,
      annualTax,
      monthlyEquivalent: Math.round(annualTax / 12),
      note: '電気自動車等のグリーン化特例（翌年度1回限りおおむね75%軽減）。翌々年度以降は25,000円です。',
    };
  }
  if (condition === 'over-13y') {
    const baseTax = CAR_TAX_OLD[band];
    // 新規登録から13年超のガソリン車等はおおむね15%重課（百円未満切捨て）
    const annualTax = Math.floor((baseTax * 1.15) / 100) * 100;
    return {
      baseTax,
      annualTax,
      monthlyEquivalent: Math.round(annualTax / 12),
      note: '新車新規登録から13年を超えたガソリン車・LPG車（重課約15%）の目安です。ハイブリッド車・EVは重課対象外です。',
    };
  }
  if (condition === 'old-era') {
    const baseTax = CAR_TAX_OLD[band];
    return {
      baseTax,
      annualTax: baseTax,
      monthlyEquivalent: Math.round(baseTax / 12),
      note: '2019年9月30日以前に初回新規登録された自家用乗用車の標準税額です。',
    };
  }
  const baseTax = CAR_TAX_NEW[band];
  return {
    baseTax,
    annualTax: baseTax,
    monthlyEquivalent: Math.round(baseTax / 12),
    note: '2019年10月1日以降に初回新規登録された自家用乗用車の標準税額です。',
  };
};

/* ───────── 6. 固定資産税・都市計画税 ───────── */

export interface PropertyTaxInput {
  landValue: number;
  buildingValue: number;
  isResidentialLand: boolean;
  isNewBuilding: boolean;
  inUrbanizationArea: boolean;
}

export interface PropertyTaxResult {
  landFixedTax: number;
  buildingFixedTax: number;
  fixedAssetTax: number;
  cityPlanningTax: number;
  totalAnnualTax: number;
  quarterlyInstallment: number;
}

export const calculatePropertyTax = (input: PropertyTaxInput): PropertyTaxResult => {
  const land = Math.max(0, Math.floor(input.landValue));
  const building = Math.max(0, Math.floor(input.buildingValue));

  // 小規模住宅用地（200㎡以下）特例：固定資産税 1/6、都市計画税 1/3
  const landFixedBase = input.isResidentialLand ? Math.floor(land / 6) : land;
  const landFixedTax = Math.floor(landFixedBase * 0.014);

  // 新築住宅の軽減（床面積120㎡相当分まで3年間/マンション5年間 1/2）
  const rawBuildingFixedTax = Math.floor(building * 0.014);
  const buildingFixedTax = input.isNewBuilding ? Math.floor(rawBuildingFixedTax / 2) : rawBuildingFixedTax;
  const fixedAssetTax = landFixedTax + buildingFixedTax;

  let cityPlanningTax = 0;
  if (input.inUrbanizationArea) {
    const landCityBase = input.isResidentialLand ? Math.floor(land / 3) : land;
    cityPlanningTax = Math.floor(landCityBase * 0.003) + Math.floor(building * 0.003);
  }

  const totalAnnualTax = fixedAssetTax + cityPlanningTax;
  return {
    landFixedTax,
    buildingFixedTax,
    fixedAssetTax,
    cityPlanningTax,
    totalAnnualTax,
    quarterlyInstallment: Math.round(totalAnnualTax / 4),
  };
};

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
  // 勤続5年以下の特定役員退職手当等は1/2課税なし、一般は1/2（千円未満切捨て）
  const rawTaxable = isOfficerShort && safeYears <= 5 ? excess : Math.floor(excess / 2);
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

/* ───────── 9. 住宅ローン控除（減税）13年間シミュレーター ───────── */

/** existing-* は中古。existing は省エネ基準に当てはまらない中古 */
export type HousingType = 'long-term' | 'zeh' | 'energy' | 'existing-certified' | 'existing-energy' | 'existing';

export interface HousingLoanCreditResult {
  loanAmount: number;
  capAmount: number;
  eligibleBalance: number;
  years: number;
  firstYearMaxCredit: number;
  estimatedTotalCredit: number;
}

/**
 * 2026年（令和8年）に入居した場合の借入限度額と控除期間。familyCap は子育て世帯・若者夫婦世帯（床面積50㎡以上）。
 * 出典：令和8年度税制改正の大綱、国税庁 No.1211-1・No.1211-3
 */
const HOUSING_CAP: Record<HousingType, { cap: number; familyCap: number; years: number }> = {
  'long-term': { cap: 45_000_000, familyCap: 50_000_000, years: 13 },
  zeh: { cap: 35_000_000, familyCap: 45_000_000, years: 13 },
  energy: { cap: 20_000_000, familyCap: 30_000_000, years: 13 },
  'existing-certified': { cap: 35_000_000, familyCap: 45_000_000, years: 13 },
  'existing-energy': { cap: 20_000_000, familyCap: 30_000_000, years: 13 },
  existing: { cap: 20_000_000, familyCap: 20_000_000, years: 10 },
};

export const calculateHousingLoanCredit = (
  loanAmount: number,
  housingType: HousingType,
  isChildRaising = false,
): HousingLoanCreditResult => {
  const safeLoan = Math.max(0, Math.floor(loanAmount));
  const spec = HOUSING_CAP[housingType];
  const capAmount = isChildRaising ? spec.familyCap : spec.cap;
  const eligibleBalance = Math.min(safeLoan, capAmount);
  const firstYearMaxCredit = Math.floor(eligibleBalance * 0.007);
  // 35年元利均等返済を想定した残高逓減係数（約0.82）で控除期間合計を概算
  let total = 0;
  for (let y = 0; y < spec.years; y++) {
    const remainingRatio = Math.max(0, 1 - y / 35);
    const bal = Math.min(Math.floor(safeLoan * remainingRatio), capAmount);
    total += Math.floor(bal * 0.007);
  }
  return {
    loanAmount: safeLoan,
    capAmount,
    eligibleBalance,
    years: spec.years,
    firstYearMaxCredit,
    estimatedTotalCredit: total,
  };
};

/* ───────── 10. 不動産取得税 ───────── */

export interface RealEstateAcquisitionTaxResult {
  landTax: number;
  buildingTax: number;
  totalTax: number;
}

export const calculateRealEstateAcquisitionTax = (
  landValue: number,
  buildingValue: number,
  isNewResidence = true,
): RealEstateAcquisitionTaxResult => {
  const safeLand = Math.max(0, Math.floor(landValue));
  const safeBldg = Math.max(0, Math.floor(buildingValue));
  // 宅地の課税標準1/2特例 × 3%、新築住宅は建物評価額から1,200万円控除 × 3%
  const landBase = Math.floor(safeLand / 2);
  const rawLandTax = Math.floor(landBase * 0.03);
  const landTax = isNewResidence ? Math.max(0, rawLandTax - 45_000) : rawLandTax;
  const bldgBase = isNewResidence ? Math.max(0, safeBldg - 12_000_000) : safeBldg;
  const buildingTax = Math.floor(bldgBase * 0.03);
  return { landTax, buildingTax, totalTax: landTax + buildingTax };
};

/* ───────── 11. 登録免許税（不動産登記） ───────── */

export interface RegistrationTaxResult {
  landTransferTax: number;
  buildingPreserveTax: number;
  mortgageTax: number;
  totalTax: number;
}

export const calculateRegistrationTax = (
  landValue: number,
  buildingValue: number,
  loanAmount: number,
  useReduction = true,
): RegistrationTaxResult => {
  const safeLand = Math.max(0, Math.floor(landValue));
  const safeBldg = Math.max(0, Math.floor(buildingValue));
  const safeLoan = Math.max(0, Math.floor(loanAmount));
  // 土地売買移転：軽減1.5%（本則2.0%）、新築保存：軽減0.15%（本則0.4%）、抵当権設定：軽減0.1%（本則0.4%）
  const landTransferTax = Math.floor((safeLand * (useReduction ? 0.015 : 0.02)) / 100) * 100;
  const buildingPreserveTax = Math.floor((safeBldg * (useReduction ? 0.0015 : 0.004)) / 100) * 100;
  const mortgageTax = Math.floor((safeLoan * (useReduction ? 0.001 : 0.004)) / 100) * 100;
  return {
    landTransferTax,
    buildingPreserveTax,
    mortgageTax,
    totalTax: landTransferTax + buildingPreserveTax + mortgageTax,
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
