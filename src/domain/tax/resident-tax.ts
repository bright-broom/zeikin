import { BASIC_DEDUCTION_RESIDENT_TAX, RESIDENT_EXEMPT, RESIDENT_TAX } from './rates';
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
}

/**
 * 調整控除（市町村 3/5、都道府県 2/5）。
 *   合計課税所得 200万円以下：人的控除額の差と課税所得の小さいほう × 5%
 *   200万円超：{人的控除額の差 −（課税所得 − 200万円）} × 5%（5万円 × 5% を下回らない）
 *   合計所得 2,500万円超：なし
 */
export const adjustmentCredit = (taxable: number, diff: number, totalIncome: number) => {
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
  const { otherDeductions = 0, personalDiff = 0, familyCount = 0, specialStatus = false } = options;
  const n = familyCount + 1;
  const hasFamily = familyCount > 0;
  // 均等割も所得割もかからない
  const perCapitaExempt = hasFamily
    ? totalIncome <= RESIDENT_EXEMPT.perPerson * n + RESIDENT_EXEMPT.base + RESIDENT_EXEMPT.perCapitaAddition
    : totalIncome <= RESIDENT_TAX.exemptIncomeLimit;
  if (perCapitaExempt || (specialStatus && totalIncome <= RESIDENT_EXEMPT.specialStatusLimit)) {
    return { annual: 0, taxable: 0, basicDeduction: residentBasicDeduction(totalIncome) };
  }
  const basic = residentBasicDeduction(totalIncome);
  const taxable = floorTo(Math.max(0, totalIncome - socialInsurance - otherDeductions - basic), 1_000);
  // 所得割だけかからない（総所得 ≦ 35万円×人数＋10万円＋32万円）
  const incomePartExempt =
    hasFamily && totalIncome <= RESIDENT_EXEMPT.perPerson * n + RESIDENT_EXEMPT.base + RESIDENT_EXEMPT.incomeAddition;
  if (incomePartExempt) return { annual: RESIDENT_TAX.perCapita, taxable, basicDeduction: basic };
  const adj = adjustmentCredit(taxable, personalDiff + 50_000, totalIncome);
  const city = floorTo(Math.max(0, taxable * RESIDENT_TAX.cityRate - adj.city), 100);
  const pref = floorTo(Math.max(0, taxable * RESIDENT_TAX.prefRate - adj.pref), 100);
  return { annual: city + pref + RESIDENT_TAX.perCapita, taxable, basicDeduction: basic };
};

/** 毎月の天引き額。年税額の 12分の1 の百円未満を切り捨てる（端数は 6月分に寄るため） */
export const residentTaxMonthly = (annual: number) => floorTo(annual / 12, 100);
