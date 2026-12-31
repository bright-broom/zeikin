/*
 * 申告・年金・医療費・国民健康保険など、暮らしの場面で調べるお金の計算。
 *   国民健康保険料：令和8年度・特別区の基準料率。軽減（7割・5割・2割）と未就学児の半額は、中央区の案内
 *   高額療養費：厚生労働省「高額療養費制度の概要」（令和8年8月〜令和9年7月、令和9年8月〜）
 *   在職老齢年金：日本年金機構（令和8年4月から、基準額は65万円）
 *   介護保険料（65歳以上）：第9期の標準13段階と全国平均の基準額 月6,225円
 *   インボイスの2割特例・3割特例、簡易課税：国税庁
 *   期限後申告：国税庁 No.2024
 */
import { NHI_2026 } from './tax/rates';
import { calculateIncomeTaxFromIncome, salaryIncome } from './tax/income-tax';
import { residentTaxFor } from './tax/resident-tax';

const floorTo = (n: number, unit: number) => Math.floor(n / unit) * unit;

/* ───── 国民健康保険料 ───── */
export interface KokuhoInput {
  /** 働いている人の、前の年の総所得金額等。ほかの人は所得なしとして計算する */
  income: number;
  /** 加入する人数（18歳以下と未就学児を含む） */
  members: number;
  /** うち40〜64歳の人数。earnerCare は、所得のある人がこの年齢か */
  care: number;
  earnerCare: boolean;
  /** うち18歳以下の人数（未就学児を含む） */
  children?: number;
  /** うち未就学児の人数 */
  preschool?: number;
  /** 65歳以上の年金の所得なら、軽減の判定で15万円を引く */
  pensioner?: boolean;
  /** 会社都合で辞めた人。給与所得を30%とみなす（income は給与所得のとき） */
  laidOff?: boolean;
}
export const kokuhoReduction = (income: number, members: number): 0 | 0.2 | 0.5 | 0.7 => {
  if (income <= 430_000) return 0.7;
  if (income <= 430_000 + 310_000 * members) return 0.5;
  if (income <= 430_000 + 570_000 * members) return 0.2;
  return 0;
};
export const kokuho = ({ income: raw, members, care, earnerCare, children = 0, preschool = 0, pensioner = false, laidOff = false }: KokuhoInput) => {
  const income = laidOff ? Math.floor(raw * 0.3) : raw;
  const base = Math.max(0, income - NHI_2026.basicDeduction);
  const cut = kokuhoReduction(Math.max(0, income - (pensioner ? 150_000 : 0)), members);
  const heads = members - preschool + preschool * 0.5;
  const part = (s: { rate: number; perPerson: number; cap: number }, n: number, levied = true) => Math.min(s.cap, floorTo((levied ? base * s.rate : 0) + s.perPerson * n * (1 - cut), 100));
  const medical = part(NHI_2026.medical, heads);
  const support = part(NHI_2026.elderlySupport, heads);
  // 子ども・子育て支援の均等割は、18歳以下は全額が軽減される
  const child = part(NHI_2026.childSupport, members - children);
  const careLevy = care > 0 ? part(NHI_2026.care, care, earnerCare) : 0;
  const annual = medical + support + child + careLevy;
  return { annual, monthly: Math.round(annual / 12), reduction: cut };
};

/* ───── 年金 ───── */
/** 公的年金等の雑所得（ほかの所得が1,000万円以下の人） */
export const pensionIncome = (pension: number, over65: boolean): number => {
  const [floorAt, minimum] = over65 ? [3_300_000, 1_100_000] : [1_300_000, 600_000];
  let deduction: number;
  if (pension < floorAt) deduction = minimum;
  else if (pension < 4_100_000) deduction = pension * 0.25 + 275_000;
  else if (pension < 7_700_000) deduction = pension * 0.15 + 685_000;
  else if (pension < 10_000_000) deduction = pension * 0.05 + 1_455_000;
  else deduction = 1_955_000;
  return Math.max(0, Math.floor(pension - deduction));
};
const CARE_BASE_MONTHLY = 6_225;
/** 介護保険料（65歳以上・ひとり暮らし・年金だけ）。基準額にかける率 */
export const careRate = (pension: number, income: number, residentTaxed: boolean): number => {
  if (!residentTaxed) return pension <= 826_500 ? 0.285 : pension <= 1_200_000 ? 0.485 : 0.685;
  const steps: [number, number][] = [[1_200_000, 1.2], [2_100_000, 1.3], [3_200_000, 1.5], [4_200_000, 1.7], [5_200_000, 1.9], [6_200_000, 2.1], [7_200_000, 2.3]];
  return steps.find(([limit]) => income < limit)?.[1] ?? 2.4;
};
/** 65〜74歳・ひとり暮らし・年金だけの人の、1年の手取りの目安 */
export const pensionNet = (pension: number) => {
  const income = pensionIncome(pension, true);
  const health = kokuho({ income, members: 1, care: 0, earnerCare: false, pensioner: true }).annual;
  const care = floorTo(CARE_BASE_MONTHLY * 12 * careRate(pension, income, residentTaxFor(income, 0).annual > 0), 100);
  const social = health + care;
  const incomeTax = calculateIncomeTaxFromIncome(income, social).annual;
  const residentTax = residentTaxFor(income, social).annual;
  return { income, health, care, incomeTax, residentTax, net: pension - social - incomeTax - residentTax };
};
/** 在職老齢年金の基準額（月。令和8年4月から） */
export const ZAISHOKU_LIMIT = 650_000;
/** 止まる厚生年金の月額。pension は老齢厚生年金（基礎年金を除く）の月額、pay は標準報酬月額＋1年の賞与÷12 */
export const suspendedPension = (pension: number, pay: number): number => Math.min(pension, Math.max(0, Math.floor((pension + pay - ZAISHOKU_LIMIT) / 2)));

/* ───── 高額療養費（70歳未満） ───── */
export interface CareLimit {
  id: string;
  label: string;
  /** 標準報酬月額 */
  standard: string;
  base: number;
  /** この額を超えた医療費（10割）の1%を足す。0 は足さない */
  over: number;
  /** 4回目からの額 */
  many: number;
  /** 8月から翌年7月までの上限 */
  yearly: number;
}
export const CARE_LIMITS_2026: readonly CareLimit[] = [
  { id: 'a', label: '約1,160万円から', standard: '83万円以上', base: 270_300, over: 901_000, many: 140_100, yearly: 1_680_000 },
  { id: 'i', label: '約770万〜約1,160万円', standard: '53万〜79万円', base: 179_100, over: 597_000, many: 93_000, yearly: 1_110_000 },
  { id: 'u', label: '約370万〜約770万円', standard: '28万〜50万円', base: 85_800, over: 286_000, many: 44_400, yearly: 530_000 },
  { id: 'e', label: '約370万円まで', standard: '26万円以下', base: 61_500, over: 0, many: 44_400, yearly: 530_000 },
  { id: 'o', label: '住民税がかからない', standard: '—', base: 36_900, over: 0, many: 24_600, yearly: 290_000 },
];
export const CARE_LIMITS_2027: readonly Omit<CareLimit, 'id'>[] = [
  { label: '約1,650万円から', standard: '127万円以上', base: 342_000, over: 1_140_000, many: 140_100, yearly: 1_680_000 },
  { label: '約1,410万〜約1,650万円', standard: '103万〜121万円', base: 303_000, over: 1_010_000, many: 140_100, yearly: 1_680_000 },
  { label: '約1,160万〜約1,410万円', standard: '83万〜98万円', base: 270_300, over: 901_000, many: 140_100, yearly: 1_680_000 },
  { label: '約1,040万〜約1,160万円', standard: '71万〜79万円', base: 209_400, over: 698_000, many: 93_000, yearly: 1_110_000 },
  { label: '約950万〜約1,040万円', standard: '62万〜68万円', base: 194_400, over: 648_000, many: 93_000, yearly: 1_110_000 },
  { label: '約770万〜約950万円', standard: '53万〜59万円', base: 179_100, over: 597_000, many: 93_000, yearly: 1_110_000 },
  { label: '約650万〜約770万円', standard: '44万〜50万円', base: 110_400, over: 368_000, many: 44_400, yearly: 530_000 },
  { label: '約510万〜約650万円', standard: '36万〜41万円', base: 98_100, over: 327_000, many: 44_400, yearly: 530_000 },
  { label: '約370万〜約510万円', standard: '28万〜34万円', base: 85_800, over: 286_000, many: 44_400, yearly: 530_000 },
  { label: '約260万〜約370万円', standard: '20万〜26万円', base: 69_600, over: 0, many: 44_400, yearly: 530_000 },
  { label: '約200万〜約260万円', standard: '16万〜19万円', base: 65_400, over: 0, many: 44_400, yearly: 530_000 },
  { label: '約200万円まで', standard: '15万円以下', base: 61_500, over: 0, many: 34_500, yearly: 410_000 },
  { label: '住民税がかからない', standard: '—', base: 36_900, over: 0, many: 24_600, yearly: 290_000 },
];
/** 1か月の上限。cost は医療費の全体（10割） */
export const monthlyCareLimit = (limit: Pick<CareLimit, 'base' | 'over' | 'many'>, cost: number, fourth = false): number =>
  fourth ? limit.many : limit.base + (limit.over ? Math.round(Math.max(0, cost - limit.over) * 0.01) : 0);
/** 窓口で3割を払ったときに、上限を超えて戻る額 */
export const careRefund = (limit: CareLimit, paid: number, fourth = false) => {
  const max = monthlyCareLimit(limit, Math.round(paid / 0.3), fourth);
  return { max, burden: Math.min(paid, max), refund: Math.max(0, paid - max) };
};

/* ───── インボイスに登録した個人の消費税 ───── */
export type SalesTaxMethod = '2wari' | '3wari' | 'kani1' | 'kani2' | 'kani3' | 'kani4' | 'kani5' | 'kani6' | 'ippan';
const DEEMED: Record<Exclude<SalesTaxMethod, 'ippan'>, number> = { '2wari': 0.8, '3wari': 0.7, kani1: 0.9, kani2: 0.8, kani3: 0.7, kani4: 0.6, kani5: 0.5, kani6: 0.4 };
/** 売上がすべて10%のときに納める消費税（国税7.8%と地方2.2%の合計）。金額は税込み */
export const salesTaxDue = (sales: number, method: SalesTaxMethod, purchases = 0): number => {
  const base = floorTo((sales * 100) / 110, 1_000);
  const national = Math.round(base * 0.078);
  const credit = method === 'ippan' ? Math.floor((purchases * 7.8) / 110) : Math.floor(national * DEEMED[method]);
  const due = floorTo(Math.max(0, national - credit), 100);
  return due + floorTo((due * 22) / 78, 100);
};

/* ───── 期限を過ぎた申告 ───── */
/** 無申告加算税。税務署から連絡が来る前に自分で出すと5% */
export const lateFilingPenalty = (tax: number, when: 'voluntary' | 'notified' | 'audited'): number => {
  const t = floorTo(tax, 10_000);
  const rates = when === 'voluntary' ? [0.05, 0.05, 0.05] : when === 'notified' ? [0.1, 0.15, 0.25] : [0.15, 0.2, 0.3];
  const amount = Math.min(t, 500_000) * rates[0] + Math.max(0, Math.min(t, 3_000_000) - 500_000) * rates[1] + Math.max(0, t - 3_000_000) * rates[2];
  const due = floorTo(Math.round(amount), 100);
  return due < 5_000 ? 0 : due;
};
/** 延滞税。rates は2か月までと、その後の割合（%） */
export const lateInterest = (tax: number, days: number, rates: readonly [number, number]): number => {
  const t = floorTo(tax, 10_000);
  const early = Math.floor((t * rates[0] * Math.min(days, 61)) / 36_500);
  const after = Math.floor((t * rates[1] * Math.max(0, days - 61)) / 36_500);
  const due = floorTo(early + after, 100);
  return due < 1_000 ? 0 : due;
};

/* ───── 所得控除で減る税金 ───── */
/** 給与だけの会社員で、所得控除が増えたときに減る所得税と住民税。社会保険料は年収の15%として計算する */
export const deductionSaving = (revenue: number, incomeTaxDeduction: number, residentDeduction: number) => {
  const income = salaryIncome(revenue);
  const social = Math.floor(revenue * 0.15);
  const it = (d: number) => calculateIncomeTaxFromIncome(income, social, d).annual;
  const rt = (d: number) => residentTaxFor(income, social, { otherDeductions: d }).annual;
  const incomeTax = it(0) - it(incomeTaxDeduction);
  const residentTax = rt(0) - rt(residentDeduction);
  return { incomeTax, residentTax, total: incomeTax + residentTax };
};
