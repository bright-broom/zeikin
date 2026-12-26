/*
 * 車にかかるお金。自動車重量税、軽自動車税、月割り、自賠責保険料、等級、燃料の税金、維持費。
 * 2026年12月26日に確認した額。出典は src/site/content/kuruma.tsx の各ページに載せる。
 */
import { calculateCarTax } from './property-car';
import type { CarTaxCondition, EngineBand } from './property-car';

const floor100 = (n: number) => Math.floor(n / 100) * 100;

/* ───────── 自動車重量税（2026年5月1日から） ───────── */

/** eco：エコカーの本則税率、normal：エコカー以外、over13・over18：登録から13年・18年を過ぎた車 */
export type WeightTaxRank = 'eco' | 'normal' | 'over13' | 'over18';

const PER_HALF_TON: Record<WeightTaxRank, number> = { eco: 2_500, normal: 4_100, over13: 5_700, over18: 6_300 };
const KEI_YEAR: Record<WeightTaxRank, number> = { eco: 2_500, normal: 3_300, over13: 4_100, over18: 4_400 };
const BIKE_YEAR: Record<Exclude<WeightTaxRank, 'eco'>, number> = { normal: 1_900, over13: 2_300, over18: 2_500 };

/** 自家用の乗用車。kg は車検証の「車両重量」 */
export const weightTax = (kg: number, rank: WeightTaxRank, years = 2): number => Math.ceil(kg / 500) * PER_HALF_TON[rank] * years;
export const keiWeightTax = (rank: WeightTaxRank, years = 2): number => KEI_YEAR[rank] * years;
export const bikeWeightTax = (rank: Exclude<WeightTaxRank, 'eco'>, years = 2): number => BIKE_YEAR[rank] * years;

/** 新車の3年分に対するエコカー減税。本則税率から引き、100円未満は切り捨て */
export const newCarWeightTax = (kg: number, cut: 0 | 25 | 50 | 75 | 100): number => floor100((weightTax(kg, 'eco', 3) * (100 - cut)) / 100);

/** 解体したときに戻る重量税。残りの月数は1か月未満を切り捨てた数 */
export const weightTaxRefund = (paid: number, monthsLeft: number, term = 24): number => (monthsLeft < 1 ? 0 : Math.floor((paid * monthsLeft) / term));

/* ───────── 自動車税の月割り ───────── */

/** 登録した月（1〜12）から、その年度に課税される月数。翌月から3月まで */
export const monthsAfterRegistration = (month: number): number => (month >= 4 ? 15 - month : 3 - month);
/** 抹消した月までに課税される月数。4月から数える */
export const monthsUntilScrapped = (month: number): number => (month >= 4 ? month - 3 : month + 9);
export const proratedCarTax = (annual: number, months: number): number => floor100((annual * months) / 12);

/* ───────── 軽自動車税 ───────── */

export const KEI_CAR_TAX = [
  { label: '乗用・自家用', old: 7_200, now: 10_800, over13: 12_900, ev: 2_700 },
  { label: '貨物・自家用', old: 4_000, now: 5_000, over13: 6_000, ev: 1_300 },
  { label: '乗用・営業用', old: 5_500, now: 6_900, over13: 8_200, ev: 1_800 },
  { label: '貨物・営業用', old: 3_000, now: 3_800, over13: 4_500, ev: 1_000 },
  { label: '三輪', old: 3_100, now: 3_900, over13: 4_600, ev: 1_000 },
] as const;

export const BIKE_TAX = [
  { label: '原付 50cc以下、電動キックボード', amount: 2_000 },
  { label: '新基準の原付（125cc以下、出力4kW以下）', amount: 2_000 },
  { label: '原付 50cc超90cc以下', amount: 2_000 },
  { label: '原付 90cc超125cc以下', amount: 2_400 },
  { label: 'バイク 125cc超250cc以下', amount: 3_600 },
  { label: 'バイク 250cc超', amount: 6_000 },
  { label: 'ミニカー', amount: 3_700 },
  { label: 'トラクターなど農作業用の小型特殊', amount: 2_400 },
  { label: 'フォークリフトなどの小型特殊', amount: 5_900 },
] as const;

/* ───────── 自賠責保険（2026年11月1日以後に始まる契約。沖縄県と離島を除く） ───────── */

export const JIBAISEKI_CAR = [
  { label: '普通の乗用車', m12: 12_250, m13: 12_770, m24: 18_560, m25: 19_070, m36: 24_690, m37: 25_180 },
  { label: '軽自動車', m12: 12_300, m13: 12_830, m24: 18_660, m25: 19_170, m36: 24_830, m37: 25_330 },
  { label: 'バイク 250cc超', m12: 7_730, m13: 7_890, m24: 9_640, m25: 9_800, m36: 11_510, m37: 11_660 },
] as const;
/** 車検のない乗り物。1〜5年 */
export const JIBAISEKI_BIKE = [
  { label: 'バイク 125cc超250cc以下', years: [7_800, 9_780, 11_700, 13_560, 15_370] },
  { label: '原付（125cc以下）', years: [7_730, 9_630, 11_480, 13_280, 15_030] },
  { label: '電動キックボードなど', years: [7_430, 9_040, 10_610, 12_130, 13_620] },
] as const;

/** 検査手数料。指定工場の窓口申請（2026年4月1日から） */
export const INSPECTION_FEE = 2_100;

/* ───────── 任意保険の等級（損害保険料率算出機構の参考純率による割引・割増の例） ───────── */

/** [等級, 無事故, 事故有]。％。マイナスは割引。6等級以下は区別がない */
export const GRADES: readonly (readonly [number, number, number])[] = [
  [20, -63, -51], [19, -57, -50], [18, -56, -46], [17, -55, -44], [16, -54, -32], [15, -53, -28], [14, -52, -25], [13, -51, -24], [12, -50, -22], [11, -48, -20],
  [10, -46, -19], [9, -44, -18], [8, -38, -15], [7, -27, -14], [6, -13, -13], [5, -2, -2], [4, 7, 7], [3, 38, 38], [2, 63, 63], [1, 108, 108],
];
export const gradePremium = (base: number, grade: number, accident = false): number => {
  const row = GRADES.find(([g]) => g === grade)!;
  return Math.round((base * (100 + row[accident ? 2 : 1])) / 100);
};

/** 保険を使った後の数年と、使わなかったときの保険料。差が、使うことで増える額 */
export const accidentCost = (base: number, grade: number, down: 1 | 3) => {
  const rows = Array.from({ length: down }, (_, i) => {
    const usedGrade = Math.min(20, Math.max(1, grade - down) + i);
    const keptGrade = Math.min(20, grade + 1 + i);
    return { year: i + 1, usedGrade, keptGrade, used: gradePremium(base, usedGrade, true), kept: gradePremium(base, keptGrade) };
  });
  return { rows, extra: rows.reduce((s, r) => s + r.used - r.kept, 0) };
};

/* ───────── 燃料の税金 ───────── */

export const GAS_TAX = 28.7;
export const DIESEL_TAX = 15;
export const OIL_COAL_TAX = 2.8;

/** 店頭の値段（税込み）に含まれる税金。軽油引取税の分には、消費税がかからない */
export const fuelTaxPerLiter = (price: number, fuel: 'gas' | 'diesel') => {
  const own = fuel === 'gas' ? GAS_TAX : DIESEL_TAX;
  const consumption = fuel === 'gas' ? price - price / 1.1 : (price - DIESEL_TAX) - (price - DIESEL_TAX) / 1.1;
  return { own, oil: OIL_COAL_TAX, consumption, total: own + OIL_COAL_TAX + consumption };
};

/* ───────── 決まっている維持費（1年分） ───────── */

export type YearlyCar = { kind: 'kei'; rank: WeightTaxRank } | { kind: 'car'; band: EngineBand; condition: CarTaxCondition; kg: number; rank: WeightTaxRank };

/** 毎年の税金と、車検のたびに払う額の1年分。任意保険・燃料・駐車場・整備は人によって違うので入れない */
export const yearlyFixedCost = (car: YearlyCar) => {
  const tax = car.kind === 'kei' ? (car.rank === 'over13' || car.rank === 'over18' ? KEI_CAR_TAX[0].over13 : KEI_CAR_TAX[0].now) : calculateCarTax(car.band, car.condition).annualTax;
  const weight = car.kind === 'kei' ? keiWeightTax(car.rank, 1) : weightTax(car.kg, car.rank, 1);
  const jibaiseki = JIBAISEKI_CAR[car.kind === 'kei' ? 1 : 0].m24 / 2;
  const fee = INSPECTION_FEE / 2;
  return { tax, weight, jibaiseki, fee, total: tax + weight + jibaiseki + fee };
};

/* ───────── 遅れたとき ───────── */

/** 地方税の延滞金（2026年の割合）。1,000円未満を切り捨てた額にかけ、100円未満は切り捨て、1,000円未満なら0円 */
export const localLateFee = (amount: number, days: number): number => {
  const base = amount < 2_000 ? 0 : Math.floor(amount / 1_000) * 1_000;
  const raw = (base * 0.028 * Math.min(days, 30)) / 365 + (base * 0.091 * Math.max(0, days - 30)) / 365;
  return raw < 1_000 ? 0 : floor100(raw);
};

/* ───────── 2028年からの案（与党の令和9年度税制改正大綱、2026年12月18日） ───────── */

export const EV_WEIGHT_PLAN: readonly (readonly [string, number])[] = [
  ['1トン以下', 27_000], ['1.25トン以下', 30_200], ['1.5トン以下', 33_400], ['1.75トン以下', 36_600], ['2トン以下', 39_800],
  ['2.25トン以下', 47_000], ['2.5トン以下', 57_400], ['2.75トン以下', 71_000], ['2.75トン超', 87_800],
];
/** 車検のときの上乗せ（電気自動車、1年分）。プラグインハイブリッド車は半額 */
export const EV_ADDITION_PLAN: readonly (readonly [string, number])[] = [
  ['軽自動車', 3_000], ['1.5トン以下', 4_200], ['1.5トン超2トン以下', 5_200], ['2トン超2.5トン以下', 7_600], ['2.5トン超', 9_400],
];
