/*
 * 印紙税・自動車税・固定資産税・住宅ローン控除・不動産取得税・登録免許税の純粋計算ロジック。
 */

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

// 建設工事請負（第2号）の軽減税率。500万円を超える区分は不動産譲渡と同じ（国税庁 No.7108）
const STAMP_REDUCED_CONSTRUCTION_TABLE: readonly [number, number][] = [
  [9_999, 0],
  [2_000_000, 200],
  [3_000_000, 500],
  [5_000_000, 1_000],
  [10_000_000, 5_000],
  [50_000_000, 10_000],
  [100_000_000, 30_000],
  [500_000_000, 60_000],
  [1_000_000_000, 160_000],
  [5_000_000_000, 320_000],
  [Infinity, 480_000],
];

// 不動産譲渡（第1号）の軽減税率（令和9年3月31日まで。国税庁 No.7108）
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
        : docType === 'contract'
          ? STAMP_REDUCED_CONSTRUCTION_TABLE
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

export type CarTaxCondition = 'new-era' | 'old-era' | 'over-13y' | 'ev-green' | 'phv-green';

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

/** グリーン化特例で軽くなった額。割り算ではなく、税額表の額（都道府県の令和8年度の税額表） */
const CAR_TAX_GREEN: Record<EngineBand, number> = {
  '1000': 6_500,
  '1500': 8_000,
  '2000': 9_000,
  '2500': 11_000,
  '3000': 12_500,
  '3500': 14_500,
  '4000': 16_500,
  '4500': 19_000,
  '6000': 22_000,
  over6000: 27_500,
};

export interface CarTaxResult {
  baseTax: number;
  annualTax: number;
  monthlyEquivalent: number;
  note: string;
}

export const calculateCarTax = (band: EngineBand, condition: CarTaxCondition): CarTaxResult => {
  if (condition === 'ev-green' || condition === 'phv-green') {
    // 電気自動車は排気量がないので、いちばん小さい区分と同じ
    const key = condition === 'ev-green' ? '1000' : band;
    const baseTax = CAR_TAX_NEW[key];
    const annualTax = CAR_TAX_GREEN[key];
    return {
      baseTax,
      annualTax,
      monthlyEquivalent: Math.round(annualTax / 12),
      note: `グリーン化特例で、新車で登録した翌年度の1回だけ、おおむね75%軽くなった額です。その次の年度からは${baseTax.toLocaleString('ja-JP')}円です。`,
    };
  }
  if (condition === 'over-13y') {
    const baseTax = CAR_TAX_OLD[band];
    // 新規登録から13年超のガソリン車等はおおむね15%重課（百円未満切捨て）
    const annualTax = Math.floor((baseTax * 115) / 10_000) * 100;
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

const floorTo100 = (amount: number) => Math.floor(amount / 100) * 100;

export const calculatePropertyTax = (input: PropertyTaxInput): PropertyTaxResult => {
  const land = Math.max(0, Math.floor(input.landValue));
  const building = Math.max(0, Math.floor(input.buildingValue));

  // 小規模住宅用地（200㎡以下）特例：固定資産税 1/6、都市計画税 1/3
  const landFixedBase = input.isResidentialLand ? Math.floor(land / 6) : land;
  const landFixedTax = Math.floor((landFixedBase * 14) / 1000);

  // 新築住宅の軽減（床面積120㎡相当分まで3年間/マンション5年間 1/2）
  const rawBuildingFixedTax = Math.floor((building * 14) / 1000);
  const buildingFixedTax = input.isNewBuilding ? Math.floor(rawBuildingFixedTax / 2) : rawBuildingFixedTax;
  // 納める額は、税目ごとに百円未満を切り捨てる
  const fixedAssetTax = floorTo100(landFixedTax + buildingFixedTax);

  let cityPlanningTax = 0;
  if (input.inUrbanizationArea) {
    const landCityBase = input.isResidentialLand ? Math.floor(land / 3) : land;
    cityPlanningTax = floorTo100(((landCityBase + building) * 3) / 1000);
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
  // 控除額は百円未満を切り捨てる
  const creditOf = (balance: number) => floorTo100((balance * 7) / 1000);
  const firstYearMaxCredit = creditOf(eligibleBalance);
  // 35年で残高が毎年同じ額ずつ減るとして、控除期間の合計を概算
  let total = 0;
  for (let y = 0; y < spec.years; y++) {
    const bal = Math.min(Math.round((safeLoan * (35 - y)) / 35), capAmount);
    total += creditOf(bal);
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
  const landTransferTax = Math.floor((safeLand * (useReduction ? 15 : 20)) / 100_000) * 100;
  const buildingPreserveTax = Math.floor((safeBldg * (useReduction ? 15 : 40)) / 1_000_000) * 100;
  const mortgageTax = Math.floor((safeLoan * (useReduction ? 1 : 4)) / 100_000) * 100;
  return {
    landTransferTax,
    buildingPreserveTax,
    mortgageTax,
    totalTax: landTransferTax + buildingPreserveTax + mortgageTax,
  };
};
