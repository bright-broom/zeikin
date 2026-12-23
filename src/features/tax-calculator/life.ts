import { calculatePay, MAN } from '@domain/tax';
import type { TaxCalculationInput } from '@domain/tax';

/*
 * 手取りを見たあとに知りたくなること（年収の位置・使いみち・年収が変わったとき）の計算。
 * 統計の値を更新するときは、このファイルだけを直す。
 */

/**
 * 給与階級別の人数（千人）。1年を通じて勤務した給与所得者・男女計。
 * 国税庁「令和7年分 民間給与実態統計調査」第16表（2026年9月公表）
 */
export const SALARY_CLASSES: readonly { over: number; upTo: number | null; people: number }[] = [
  { over: 0, upTo: 100, people: 3703 },
  { over: 100, upTo: 200, people: 5825 },
  { over: 200, upTo: 300, people: 6746 },
  { over: 300, upTo: 400, people: 7987 },
  { over: 400, upTo: 500, people: 7918 },
  { over: 500, upTo: 600, people: 6145 },
  { over: 600, upTo: 700, people: 4035 },
  { over: 700, upTo: 800, people: 2777 },
  { over: 800, upTo: 900, people: 1834 },
  { over: 900, upTo: 1000, people: 1266 },
  { over: 1000, upTo: 1500, people: 2422 },
  { over: 1500, upTo: 2000, people: 610 },
  { over: 2000, upTo: 2500, people: 167 },
  { over: 2500, upTo: null, people: 196 },
];

/** 平均給与（万円）。同じ調査の第8表 */
export const AVERAGE_SALARY = { all: 487, regular: 559 } as const;

export const SALARY_SURVEY = {
  href: 'https://www.nta.go.jp/publication/statistics/kokuzeicho/minkan2025/minkan.htm',
  label: '国税庁「令和7年分 民間給与実態統計調査」',
} as const;

/** 単身・勤労者世帯の 1か月の平均（円）。総務省「家計調査年報」2025年 */
export const SINGLE_SPENDING = { total: 191_500, housing: 30_300, food: 45_800 } as const;

export const SPENDING_SURVEY = {
  href: 'https://www.jili.or.jp/lifeplan/houseeconomy/941.html',
  label: '生命保険文化センター（総務省「家計調査年報」2025年）',
} as const;

const TOTAL = SALARY_CLASSES.reduce((sum, c) => sum + c.people, 0);
const percent = (people: number) => Math.round((people / TOTAL) * 1000) / 10;

export const classLabel = ({ over, upTo }: { over: number; upTo: number | null }) =>
  upTo === null
    ? `${over.toLocaleString('ja-JP')}万円超`
    : over === 0
      ? `${upTo}万円以下`
      : `${over.toLocaleString('ja-JP')}万円超〜${upTo.toLocaleString('ja-JP')}万円`;

export interface SalaryRank {
  index: number;
  label: string;
  /** 同じ階級の人の割合（%） */
  share: number;
  /** その階級より多い人の割合（%） */
  above: number;
}

/** 年収（円）がどの階級に入り、それより多い人が何%いるか */
export const salaryRank = (annual: number): SalaryRank => {
  // 月給から年収を出すと 12で割った端数で数円足りなくなるため、100円未満の差はそろえる
  const man = Math.round(annual / 100) / 100;
  const found = SALARY_CLASSES.findIndex((c) => c.upTo === null || man <= c.upTo);
  const index = found === -1 ? SALARY_CLASSES.length - 1 : found;
  return {
    index,
    label: classLabel(SALARY_CLASSES[index]),
    share: percent(SALARY_CLASSES[index].people),
    above: percent(SALARY_CLASSES.slice(index + 1).reduce((sum, c) => sum + c.people, 0)),
  };
};

export const classShares = SALARY_CLASSES.map((c) => ({ label: classLabel(c), share: percent(c.people) }));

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
