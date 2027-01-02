import { calculatePay, MAN } from '@domain/tax';
import type { TaxCalculationInput } from '@domain/tax';

export { AVERAGE_SALARY, classShares, SALARY_CLASSES, SALARY_SURVEY, salaryRank } from '@domain/income-rank';
export type { SalaryRank } from '@domain/income-rank';

/*
 * 手取りを見たあとに知りたくなること（年収の位置・使いみち・年収が変わったとき）の計算。
 * 統計の値を更新するときは、このファイルだけを直す。
 */

/** 単身・勤労者世帯の 1か月の平均（円）。総務省「家計調査年報」2025年 */
export const SINGLE_SPENDING = { total: 191_500, housing: 30_300, food: 45_800 } as const;

export const SPENDING_SURVEY = {
  href: 'https://www.jili.or.jp/lifeplan/houseeconomy/941.html',
  label: '生命保険文化センター（総務省「家計調査年報」2025年）',
} as const;

/** 毎月の手取りを、家賃・貯金・残りに分ける（100円単位） */
export const splitBudget = (monthly: number, rentPercent: number, savingPercent: number) => {
  const net = Math.max(0, monthly);
  const rent = Math.round((net * rentPercent) / 100 / 100) * 100;
  const saving = Math.round((net * savingPercent) / 100 / 100) * 100;
  return { rent, saving, rest: net - rent - saving };
};

export interface RaiseEffect {
  annualTakeHome: number;
  takeHomeDiff: number;
  monthlyDiff: number;
  /** 増えた額面のうち、手取りになる割合（%） */
  keep: number;
}

/** 賞与はそのままで、月給の分だけ年収が変わったときの手取り */
export const raiseEffect = (input: TaxCalculationInput, diffMan: number): RaiseEffect | null => {
  const monthlySalary = input.monthlySalary + Math.round((diffMan * MAN) / 12);
  if (monthlySalary < MAN) return null;
  const before = calculatePay(input).employee.takeHome;
  const after = calculatePay({ ...input, monthlySalary }).employee.takeHome;
  const takeHomeDiff = after.annual - before.annual;
  return {
    annualTakeHome: after.annual,
    takeHomeDiff,
    monthlyDiff: after.monthly - before.monthly,
    keep: Math.round((takeHomeDiff / (diffMan * MAN)) * 100),
  };
};
