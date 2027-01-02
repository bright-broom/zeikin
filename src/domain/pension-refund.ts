/*
 * 脱退一時金（日本を出る外国人が、納めた年金保険料の一部を受け取る制度）の計算。
 *   日本年金機構「脱退一時金の制度」「国民年金の脱退一時金額」（2026年4月1日更新）
 *   厚生年金：平均標準報酬額 × 支給率。国民年金：最後に納めた月の年度と、納めた月数で決まる額
 * 国民年金の額は毎年4月に足す。上限を60か月から96か月に延ばす改正は、施行日が決まってから直す。
 */
import { pensionStandardMonthly, standardMonthly } from './tax';

/** 最後の月が2021年4月以後の人の支給率。6か月ごとに上がり、60か月で止まる */
export const EMPLOYEE_REFUND_RATES = [0.5, 1.1, 1.6, 2.2, 2.7, 3.3, 3.8, 4.4, 4.9, 5.5] as const;
export const REFUND_STEPS = EMPLOYEE_REFUND_RATES.length;
/** 国民年金。6か月分の額（年度の保険料 × 1/2 × 6）。12か月なら2倍、60か月以上は10倍 */
export const NATIONAL_REFUND_UNIT = { 2026: 53_760, 2025: 52_530, 2024: 50_940 } as const;
export type RefundYear = keyof typeof NATIONAL_REFUND_UNIT;

/** 厚生年金の脱退一時金から引かれる所得税（復興特別所得税を含む）。国民年金からは引かれない */
export const REFUND_TAX_RATE = 0.2042;
const MIN_MONTHS = 6;
/** 年金を受け取る資格（10年）がつくので、脱退一時金は受け取れない */
export const PENSION_RIGHT_MONTHS = 120;
/** 標準賞与額は1回150万円まで。年2回として数える */
const BONUS_MAX = 3_000_000;

/** 1〜10の段。6か月未満は0 */
export const refundStep = (months: number): number => Math.min(REFUND_STEPS, Math.floor(months / MIN_MONTHS));

/** 平均標準報酬額の目安。給料と賞与が、加入のあいだ変わらなかったとして出す */
export const averageRemuneration = (monthly: number, bonusAnnual: number): number =>
  monthly <= 0 ? 0 : pensionStandardMonthly(standardMonthly(monthly)) + Math.floor(Math.min(BONUS_MAX, Math.max(0, bonusAnnual)) / 12);

export type RefundStatus = 'ok' | 'short' | 'pension';
export interface PensionRefundInput {
  plan: 'employee' | 'national';
  months: number;
  monthly: number;
  bonusAnnual: number;
  lastYear: RefundYear;
}
export interface PensionRefund {
  status: RefundStatus;
  gross: number;
  /** 差し引かれる所得税。申告すると、多くは戻る */
  withheld: number;
  net: number;
  /** 次の段まであと何か月で、いくら増えるか（税金を引く前） */
  next: { months: number; gain: number } | null;
}

export const calculatePensionRefund = ({ plan, months, monthly, bonusAnnual, lastYear }: PensionRefundInput): PensionRefund => {
  const at = (step: number) => {
    if (step === 0) return 0;
    return plan === 'national'
      ? NATIONAL_REFUND_UNIT[lastYear] * step
      // 小数の誤差を避けるため、率を10倍の整数にしてからかける
      : Math.floor((averageRemuneration(monthly, bonusAnnual) * Math.round(EMPLOYEE_REFUND_RATES[step - 1] * 10)) / 10);
  };
  const step = refundStep(months);
  const status: RefundStatus = months >= PENSION_RIGHT_MONTHS ? 'pension' : step === 0 ? 'short' : 'ok';
  const gross = status === 'ok' ? at(step) : 0;
  const withheld = plan === 'employee' ? Math.floor(gross * REFUND_TAX_RATE) : 0;
  const next = status !== 'pension' && step < REFUND_STEPS ? { months: (step + 1) * MIN_MONTHS - months, gain: at(step + 1) - gross } : null;
  return { status, gross, withheld, net: gross - withheld, next };
};
