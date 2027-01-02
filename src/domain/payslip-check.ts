/*
 * 給与明細の答え合わせ。明細に書いてある控除の額が、公表されている料率と表に合うかを確かめる。
 *
 * 健康保険と厚生年金は、その月の給料ではなく「標準報酬月額」で決まる。残業や昇給で総支給額が変わっても額は変わらないので、
 * 厚生年金の額から標準報酬月額を逆に求め、それを使って健康保険を確かめる。
 * 合わないことは間違いとは限らない（健康保険組合、会社の端数の決まりなど）ので、考えられる理由を一緒に返す。
 */
import {
  CARE_INSURANCE_RATE, CHILD_SUPPORT_RATE, EMPLOYMENT_INSURANCE_BY_INDUSTRY, HEALTH_INSURANCE_RATES, PENSION_RATE, PREFECTURES, STANDARD_MONTHLY_GRADES,
} from './tax/rates';
import type { Prefecture } from './tax/rates';
import { pensionStandardMonthly, standardMonthly } from './tax/premiums';
import { roundEmployeeShare } from './tax/rounding';
import { monthlyWithholding } from './tax/withholding';

export interface PayslipInput {
  /** 給料を受け取った年。所得税の表が変わる */
  year: 2026 | 2027;
  /** 総支給額 */
  gross: number;
  /** 総支給額のうち、税金のかからない通勤手当 */
  commuting: number;
  prefecture: Prefecture;
  /** 40〜64歳（介護保険がかかる） */
  care: boolean;
  /** 会社に届け出た扶養の人数（配偶者を含む） */
  dependents: number;
  /** 健康保険料・介護保険料・子ども・子育て支援金の合計 */
  health: number;
  pension: number;
  employment: number;
  incomeTax: number;
  residentTax: number;
}

export type CheckStatus = 'ok' | 'look' | 'none';
export interface HealthCheck { status: CheckStatus; expected: number | null; /** 額が合う、ほかの都道府県 */ matches: Prefecture[]; /** 明細の額から求めた、本人の率（%） */ rate: number | null }
export interface PayslipCheck {
  pension: { status: CheckStatus; standard: number | null; /** いまの総支給額をあてはめた等級 */ current: number; gradeGap: number };
  health: HealthCheck;
  employment: { status: CheckStatus; expected: number; /** 農林水産・建設などの率なら合う */ otherIndustry: boolean };
  incomeTax: { status: CheckStatus; expected: number; taxable: number; /** 額が合う扶養の人数 */ fits: number | null };
  takeHome: number;
  /** 確かめた項目の数と、そのうち合っていた数 */
  checked: number;
  matched: number;
}

const near = (a: number, b: number, yen: number) => Math.abs(a - b) <= yen;
const standards = STANDARD_MONTHLY_GRADES.map(([, standard]) => standard);
const gradeOf = (standard: number) => standards.indexOf(standard as (typeof standards)[number]);
const pensionFor = (standard: number) => roundEmployeeShare((standard * PENSION_RATE) / 2);
const healthRate = (prefecture: Prefecture, care: boolean) => (HEALTH_INSURANCE_RATES[prefecture] + CHILD_SUPPORT_RATE + (care ? CARE_INSURANCE_RATE : 0)) / 2;

/** 表は課税対象額を最大3,000円の幅で区切っているので、その幅の中で変わる分は合っているとみなす */
const TAX_BAND = 3_000;
const taxFits = (actual: number, taxable: number, dependents: number, year: 2026 | 2027) =>
  actual >= monthlyWithholding(taxable - TAX_BAND, false, dependents, year) - 10 && actual <= monthlyWithholding(taxable + TAX_BAND, false, dependents, year) + 10;

export const checkPayslip = (i: PayslipInput): PayslipCheck => {
  const current = standardMonthly(i.gross);

  /* 厚生年金：額に合う等級があるか */
  const standard = i.pension > 0 ? (standards.find((s) => s === pensionStandardMonthly(s) && near(pensionFor(s), i.pension, 1)) ?? null) : null;
  const pension = {
    status: (i.pension === 0 ? 'none' : standard === null ? 'look' : 'ok') as CheckStatus,
    standard,
    current,
    gradeGap: standard === null ? 0 : gradeOf(pensionStandardMonthly(current)) - gradeOf(standard),
  };

  /* 健康保険：厚生年金には上限と下限があるので、その外側の等級も候補にする */
  const candidates = standard === null ? [current] : standards.filter((s) => pensionStandardMonthly(s) === standard);
  const pick = candidates.reduce((best, s) => (Math.abs(s * healthRate(i.prefecture, i.care) - i.health) < Math.abs(best * healthRate(i.prefecture, i.care) - i.health) ? s : best), candidates[0]);
  const healthFor = (p: Prefecture, s: number) => roundEmployeeShare(s * healthRate(p, i.care));
  const healthOk = near(healthFor(i.prefecture, pick), i.health, 2);
  const health: HealthCheck = {
    status: i.health === 0 ? 'none' : healthOk ? 'ok' : 'look',
    expected: i.health === 0 ? null : healthFor(i.prefecture, pick),
    // 等級の候補が1つに決まらないときは、たまたま合う県が出るので調べない
    matches: i.health > 0 && !healthOk && standard !== null && candidates.length === 1 ? PREFECTURES.filter((p) => near(healthFor(p, pick), i.health, 2)) : [],
    rate: i.health === 0 || standard === null ? null : (i.health / pick) * 100,
  };

  /* 雇用保険：その月の総支給額（通勤手当を含む）にかかる */
  const rates = EMPLOYMENT_INSURANCE_BY_INDUSTRY;
  const expectedEmployment = roundEmployeeShare(i.gross * rates.general.employee);
  const employmentOk = near(expectedEmployment, i.employment, 1);
  const otherIndustry = !employmentOk && near(roundEmployeeShare(i.gross * rates.construction.employee), i.employment, 1);
  const employment = {
    status: (i.employment === 0 ? 'none' : employmentOk || otherIndustry ? 'ok' : 'look') as CheckStatus,
    expected: expectedEmployment,
    otherIndustry,
  };

  /* 所得税：明細の社会保険料を引いた額を、表にあてはめる */
  const taxable = Math.max(0, i.gross - i.commuting - i.health - i.pension - i.employment);
  const taxOk = taxFits(i.incomeTax, taxable, i.dependents, i.year);
  const fits = taxOk ? i.dependents : ([0, 1, 2, 3, 4, 5, 6, 7].find((n) => n !== i.dependents && i.incomeTax > 0 && taxFits(i.incomeTax, taxable, n, i.year)) ?? null);
  const incomeTax = {
    status: (taxOk ? 'ok' : 'look') as CheckStatus,
    expected: monthlyWithholding(taxable, false, i.dependents, i.year),
    taxable,
    fits,
  };

  const statuses = [pension.status, health.status, employment.status, incomeTax.status].filter((s) => s !== 'none');
  return {
    pension, health, employment, incomeTax,
    takeHome: i.gross - i.health - i.pension - i.employment - i.incomeTax - i.residentTax,
    checked: statuses.length,
    matched: statuses.filter((s) => s === 'ok').length,
  };
};

/** 計算機にはじめに入れておく例。月給30万円＋通勤手当1万円、東京都・40歳未満・扶養なし。料率が変わったら直す（テストが知らせる） */
export const PAYSLIP_EXAMPLE = { gross: '310000', commuting: '10000', health: '16128', pension: '29280', employment: '1550', incomeTax: '6060', residentTax: '13000' };
