import {
  BASIC_DEDUCTION_RESIDENT_TAX,
  FURUSATO_SPECIAL_CAP,
  HOUSING_LOAN_RESIDENT_CAP,
  RECONSTRUCTION_TAX_RATE,
  RESIDENT_EXEMPT,
  RESIDENT_TAX,
} from './rates';
import { floorTo } from './rounding';

/** 住民税の基礎控除。合計所得 2,400万円を超えると減る */
export const residentBasicDeduction = (totalIncome: number) =>
  BASIC_DEDUCTION_RESIDENT_TAX.find((row) => totalIncome <= row.upTo)?.amount ?? 0;

export interface ResidentTaxOptions {
  /** 社会保険料控除・基礎控除のほかの所得控除の合計（住民税の額） */
  otherDeductions?: number;
  /** 人的控除額の差（基礎控除の 5万円は含めない。ここで足す） */
  personalDiff?: number;
  /** 同一生計配偶者＋扶養親族の人数（16歳未満も入れる） */
  familyCount?: number;
  /** 障害者・寡婦・ひとり親 */
  specialStatus?: boolean;
  /** 住宅ローン控除のうち、所得税から引ききれなかった残額 */
  housingLoanRemaining?: number;
  /** ふるさと納税の年間寄附額 */
  furusato?: number;
  /** 所得税の限界税率（ふるさと納税の特例控除の計算に使う） */
  marginalRate?: number;
}

/**
 * 調整控除（市町村 3/5、都道府県 2/5）。
 *   合計課税所得 200万円以下：人的控除額の差と課税所得の小さいほう × 5%
 *   200万円超：{人的控除額の差 −（課税所得 − 200万円）} × 5%（5万円 × 5% を下回らない）
 *   合計所得 2,500万円超：なし
 */
const adjustmentCredit = (taxable: number, diff: number, totalIncome: number) => {
  if (totalIncome > 25_000_000) return { city: 0, pref: 0 };
  const base = taxable <= 2_000_000 ? Math.min(diff, taxable) : Math.max(diff - (taxable - 2_000_000), 50_000);
  return { city: base * 0.03, pref: base * 0.02 };
};

/**
 * 住民税の年額（所得割＋均等割＋森林環境税）。本人だけが払う。
 * 前年も同じ給与だったと仮定し、今年の所得にかかる分（来年6月から天引き）を今の天引き額とみなす。
 * 非課税の限度は 1級地の額。自治体の超過課税は考えない
 */
export const residentTaxFor = (totalIncome: number, socialInsurance: number, options: ResidentTaxOptions = {}) => {
  const {
    otherDeductions = 0,
    personalDiff = 0,
    familyCount = 0,
    specialStatus = false,
    housingLoanRemaining = 0,
    furusato = 0,
    marginalRate = 0,
  } = options;
  const n = familyCount + 1;
  const hasFamily = familyCount > 0;
  // 均等割も所得割もかからない
  const perCapitaExempt = hasFamily
    ? totalIncome <= RESIDENT_EXEMPT.perPerson * n + RESIDENT_EXEMPT.base + RESIDENT_EXEMPT.perCapitaAddition
    : totalIncome <= RESIDENT_TAX.exemptIncomeLimit;
  if (perCapitaExempt || (specialStatus && totalIncome <= RESIDENT_EXEMPT.specialStatusLimit)) {
    return {
      annual: 0,
      taxable: 0,
      basicDeduction: residentBasicDeduction(totalIncome),
      incomePartBeforeCredits: 0,
      housingLoanUsed: 0,
      furusatoCredit: 0,
    };
  }
  const basic = residentBasicDeduction(totalIncome);
  const taxable = floorTo(Math.max(0, totalIncome - socialInsurance - otherDeductions - basic), 1_000);
  // 所得割だけかからない（総所得 ≦ 35万円×人数＋10万円＋32万円）
  const incomePartExempt =
    hasFamily && totalIncome <= RESIDENT_EXEMPT.perPerson * n + RESIDENT_EXEMPT.base + RESIDENT_EXEMPT.incomeAddition;
  if (incomePartExempt) {
    return {
      annual: RESIDENT_TAX.perCapita,
      taxable,
      basicDeduction: basic,
      incomePartBeforeCredits: 0,
      housingLoanUsed: 0,
      furusatoCredit: 0,
    };
  }
  const adj = adjustmentCredit(taxable, personalDiff + 50_000, totalIncome);
  const cityBefore = Math.max(0, taxable * RESIDENT_TAX.cityRate - adj.city);
  const prefBefore = Math.max(0, taxable * RESIDENT_TAX.prefRate - adj.pref);
  const incomePartBeforeCredits = cityBefore + prefBefore;

  // 住宅ローン控除（所得税から引ききれなかった分。上限：課税総所得の 5%、最大 97,500円）
  const housingCap = Math.min(HOUSING_LOAN_RESIDENT_CAP.max, Math.floor(taxable * HOUSING_LOAN_RESIDENT_CAP.rate));
  const housingLoanUsed = Math.min(
    Math.floor(incomePartBeforeCredits),
    Math.min(Math.max(0, Math.floor(housingLoanRemaining)), housingCap),
  );
  const cityAfterHousing = Math.max(0, cityBefore - housingLoanUsed * 0.6);
  const prefAfterHousing = Math.max(0, prefBefore - housingLoanUsed * 0.4);

  // ふるさと納税の税額控除（基本控除 10% ＋ 特例控除、特例控除の上限は調整控除後所得割の 20%、最大 193万円）
  const donation = Math.max(0, Math.floor(furusato));
  let furusatoCredit = 0;
  if (donation > 2_000 && cityAfterHousing + prefAfterHousing > 0) {
    const baseTarget = Math.max(0, Math.min(donation, Math.floor(totalIncome * 0.3)) - 2_000);
    const basicCredit = baseTarget * 0.1;
    const specialRate = Math.max(0, 0.9 - marginalRate * (1 + RECONSTRUCTION_TAX_RATE));
    const specialCap = Math.min(FURUSATO_SPECIAL_CAP.max, incomePartBeforeCredits * FURUSATO_SPECIAL_CAP.rate);
    const specialCredit = Math.min(specialCap, Math.max(0, donation - 2_000) * specialRate);
    furusatoCredit = Math.min(Math.floor(cityAfterHousing + prefAfterHousing), Math.floor(basicCredit + specialCredit));
  }

  const city = floorTo(Math.max(0, cityAfterHousing - furusatoCredit * 0.6), 100);
  const pref = floorTo(Math.max(0, prefAfterHousing - furusatoCredit * 0.4), 100);
  return {
    annual: city + pref + RESIDENT_TAX.perCapita,
    taxable,
    basicDeduction: basic,
    incomePartBeforeCredits: Math.floor(incomePartBeforeCredits),
    housingLoanUsed,
    furusatoCredit,
  };
};

/** 毎月の天引き額。年税額の 12分の1 の百円未満を切り捨てる（端数は 6月分に寄るため） */
export const residentTaxMonthly = (annual: number) => floorTo(annual / 12, 100);

/**
 * ふるさと納税の控除上限額の目安（円、千円未満切り捨て）。
 * 住民税所得割額 × 20%（最大 193万円）÷ (90% − 所得税の限界税率 × 1.021) ＋ 2,000円。
 */
export const estimateFurusatoLimit = (residentIncomePart: number, marginalRate: number) => {
  if (residentIncomePart <= 0) return 0;
  const denom = 0.9 - marginalRate * (1 + RECONSTRUCTION_TAX_RATE);
  if (denom <= 0) return 0;
  return floorTo(Math.min(FURUSATO_SPECIAL_CAP.max, residentIncomePart * FURUSATO_SPECIAL_CAP.rate) / denom + 2_000, 1_000);
};
