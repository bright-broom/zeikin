/*
 * 休んだとき・辞めたときに受け取るお金と、残業代の計算。
 *   基本手当（失業保険）・育児休業給付：厚生労働省「雇用保険の基本手当日額の変更」（令和8年8月1日から）
 *   傷病手当金・出産手当金：協会けんぽの計算例（30分の1は10円未満を、3分の2は1円未満を四捨五入）
 *   残業代：労働基準法の割増率
 * 雇用保険の上限額は、毎年8月1日に変わる。
 */
export type BenefitAge = 'under30' | '30to44' | '45to59' | '60to64';

/** 賃金日額の下限と、給付率が80%から下がり始める額（令和8年8月1日から） */
const WAGE_MIN = 3_203;
const RATE_FALLS_FROM = 5_480;
/** 給付率が下がり終わる額 */
const RATE_FALLS_TO = { normal: 13_490, senior: 12_120 } as const;
export const DAILY_WAGE_MAX: Record<BenefitAge, number> = { under30: 14_900, '30to44': 16_540, '45to59': 18_220, '60to64': 17_400 };

/** 基本手当の1日分。wage は辞める前6か月の賃金（賞与を除く）を180で割った額 */
export const unemploymentDaily = (dailyWage: number, age: BenefitAge): number => {
  if (dailyWage <= 0) return 0;
  const w = Math.min(DAILY_WAGE_MAX[age], Math.max(WAGE_MIN, Math.floor(dailyWage)));
  if (w < RATE_FALLS_FROM) return Math.floor(w * 0.8);
  if (age === '60to64') {
    const to = RATE_FALLS_TO.senior;
    if (w > to) return Math.floor(w * 0.45);
    return Math.floor(Math.min(0.8 * w - 0.35 * ((w - RATE_FALLS_FROM) / (to - RATE_FALLS_FROM)) * w, 0.05 * w + to * 0.4));
  }
  const to = RATE_FALLS_TO.normal;
  if (w > to) return Math.floor(w * 0.5);
  return Math.floor(0.8 * w - 0.3 * ((w - RATE_FALLS_FROM) / (to - RATE_FALLS_FROM)) * w);
};
/** 月給（賞与を除く総支給）が6か月同じだったときの1日分 */
export const unemploymentDailyFromSalary = (monthly: number, age: BenefitAge): number => unemploymentDaily((monthly * 6) / 180, age);

/** 雇用保険に入っていた年数の区分 */
export type InsuredYears = 'under1' | '1to4' | '5to9' | '10to19' | '20plus';
const YEARS: InsuredYears[] = ['under1', '1to4', '5to9', '10to19', '20plus'];
export type LeaveReason = 'own' | 'company';
/** 会社都合（特定受給資格者など）の日数。30歳未満と35〜44歳は別の行 */
export const COMPANY_DAYS: readonly (readonly [string, readonly (number | null)[]])[] = [
  ['30歳未満', [90, 90, 120, 180, null]],
  ['30〜34歳', [90, 120, 180, 210, 240]],
  ['35〜44歳', [90, 150, 180, 240, 270]],
  ['45〜59歳', [90, 180, 240, 270, 330]],
  ['60〜64歳', [90, 150, 180, 210, 240]],
];
/** 自己都合・定年など。1年未満は、原則として受けられない */
export const OWN_DAYS: readonly (number | null)[] = [null, 90, 90, 120, 150];
export const benefitDays = (reason: LeaveReason, ageRow: number, years: InsuredYears): number | null =>
  reason === 'own' ? OWN_DAYS[YEARS.indexOf(years)] : COMPANY_DAYS[ageRow][1][YEARS.indexOf(years)];

/** 育児休業給付。休み始める前の賃金月額の上限と下限（令和8年8月1日から） */
export const CHILDCARE_WAGE = { max: 496_200, min: 96_090 } as const;
/** 出生後休業支援給付（28日まで、13%の上乗せ）の上限 */
const POSTNATAL_CAP = 60_205;
export const childcareBenefit = (monthly: number) => {
  const wage = monthly <= 0 ? 0 : Math.min(CHILDCARE_WAGE.max, Math.max(CHILDCARE_WAGE.min, monthly));
  return {
    /** 最初の180日。30日あたり */
    first: Math.floor(wage * 0.67),
    /** 181日目から。30日あたり */
    later: Math.floor(wage * 0.5),
    /** 28日分の上乗せ */
    extra: Math.min(POSTNATAL_CAP, Math.floor((wage / 30) * 28 * 0.13)),
  };
};

/** 傷病手当金・出産手当金の1日分。standard は支給が始まる前12か月の標準報酬月額の平均 */
export const sicknessDaily = (standard: number): number => Math.round((Math.round(standard / 300) * 10 * 2) / 3);
/** 出産手当金の日数（単胎。予定日どおりに生まれたとき） */
export const MATERNITY_DAYS = { before: 42, after: 56, twinsBefore: 98 } as const;

export const OVERTIME_RATE = { normal: 1.25, over60: 1.5, night: 0.25, holiday: 1.35 } as const;
export interface OvertimeInput {
  /** 残業代のもとになる月給（家族手当・通勤手当などを除く） */
  salary: number;
  /** 1か月の平均の所定労働時間 */
  hours: number;
  /** 法定の時間（1日8時間・週40時間）を超えた時間 */
  overtime: number;
  /** そのうち22時から5時までの時間 */
  night?: number;
  /** 法定休日に働いた時間 */
  holiday?: number;
}
export const overtimePay = ({ salary, hours, overtime, night = 0, holiday = 0 }: OvertimeInput) => {
  const hourly = hours > 0 ? salary / hours : 0;
  const normal = Math.min(60, overtime);
  const over = Math.max(0, overtime - 60);
  const base = Math.round(hourly * OVERTIME_RATE.normal * normal + hourly * OVERTIME_RATE.over60 * over);
  const nightPay = Math.round(hourly * OVERTIME_RATE.night * Math.min(night, overtime));
  const holidayPay = Math.round(hourly * OVERTIME_RATE.holiday * holiday);
  return { hourly: Math.round(hourly), base, nightPay, holidayPay, total: base + nightPay + holidayPay };
};
