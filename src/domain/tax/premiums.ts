import {
  BONUS_CAP,
  BONUS_PAYMENTS_PER_YEAR,
  CARE_INSURANCE_RATE,
  CHILD_CONTRIBUTION_RATE,
  CHILD_SUPPORT_RATE,
  EMPLOYMENT_INSURANCE_BY_INDUSTRY,
  HEALTH_INSURANCE_RATES,
  NATIONAL_PENSION_MONTHLY,
  NHI_2026,
  PENSION_RATE,
  PENSION_STANDARD_RANGE,
  STANDARD_MONTHLY_GRADES,
  WORKERS_COMP_RATE,
} from './rates';
import { floorTo, roundEmployeeShare } from './rounding';
import type { AgeGroup, MonthlyAnnual, TaxCalculationInput } from './tax';

/**
 * 社会保険・労働保険の保険料。
 *
 * 「どの保険料を、何に掛けて、だれが払うか」を下の PREMIUMS の表 1つで決める。
 * 合計（本人の控除合計・会社の負担）はこの表を足し上げて作るので、
 * 項目を足し忘れたり、会社が払う分を本人の控除に入れたりする間違いが起きない。
 */

/** 1回の支払い（毎月の給与、または賞与 1回）での負担額 */
export interface Burden {
  /** 本人が払う額（給与から天引き） */
  employee: number;
  /** 会社が払う額（本人の手取りには関係しない） */
  employer: number;
}

/** だれが払うか */
type Sharing =
  /** 労使折半。本人が半分（端数処理あり）、残りを会社が払う */
  | { kind: 'split'; rate: number }
  /** 本人と会社で料率が別（雇用保険） */
  | { kind: 'separate'; employeeRate: number; employerRate: number }
  /** 全額を会社が払う。本人の負担は必ず 0 */
  | { kind: 'employerOnly'; rate: number };

/** 料率を掛ける金額。health＝健康保険の標準報酬、pension＝厚生年金の標準報酬、wage＝実際に支払われた額 */
type BaseKind = 'health' | 'pension' | 'wage';
type Bases = Record<BaseKind, number>;

interface PremiumDefinition {
  base: BaseKind;
  /** この人にこの保険料がかかるか */
  applies: (input: TaxCalculationInput) => boolean;
  sharing: (input: TaxCalculationInput) => Sharing;
}

/** 年齢の区分。指定がなければ「40〜64歳か」から決める */
export const ageGroupOf = (input: TaxCalculationInput): AgeGroup => input.ageGroup ?? (input.isCareInsured ? '40to64' : 'under40');

/*
 * 年齢で変わること
 *   介護保険：40〜64歳だけ給与から引く（65歳からは年金から）
 *   厚生年金・子ども・子育て拠出金：70歳になると被保険者でなくなる
 *   健康保険・子ども・子育て支援金：75歳になると後期高齢者医療制度に移る（給与からは引かない）
 *   雇用保険：年齢にかかわらずかかる
 */
const age = (input: TaxCalculationInput) => ageGroupOf(input);
const healthInsured = (input: TaxCalculationInput) => input.hasSocialInsurance && age(input) !== '75plus';
const careInsured = (input: TaxCalculationInput) => input.hasSocialInsurance && age(input) === '40to64';
const pensionInsured = (input: TaxCalculationInput) =>
  input.hasSocialInsurance && (['under40', '40to64', '65to69'] as AgeGroup[]).includes(age(input));
const employmentInsured = (input: TaxCalculationInput) => input.hasEmploymentInsurance !== false;
const always = () => true;

/** 健康保険・介護保険の料率。協会けんぽは折半、健康保険組合は本人・会社の率を入れてもらう */
const healthSharing = (input: TaxCalculationInput): Sharing =>
  input.healthPlan?.kind === 'kumiai'
    ? { kind: 'separate', employeeRate: input.healthPlan.healthEmployee, employerRate: input.healthPlan.healthEmployer }
    : { kind: 'split', rate: HEALTH_INSURANCE_RATES[input.prefecture] };
const careSharing = (input: TaxCalculationInput): Sharing =>
  input.healthPlan?.kind === 'kumiai'
    ? { kind: 'separate', employeeRate: input.healthPlan.careEmployee, employerRate: input.healthPlan.careEmployer }
    : { kind: 'split', rate: CARE_INSURANCE_RATE };

export const PREMIUMS = {
  healthInsurance: {
    base: 'health',
    applies: healthInsured,
    sharing: healthSharing,
  },
  careInsurance: {
    base: 'health',
    applies: careInsured,
    sharing: careSharing,
  },
  childSupport: {
    base: 'health',
    applies: healthInsured,
    sharing: () => ({ kind: 'split', rate: CHILD_SUPPORT_RATE }),
  },
  pensionInsurance: {
    base: 'pension',
    applies: pensionInsured,
    sharing: () => ({ kind: 'split', rate: PENSION_RATE }),
  },
  childContribution: {
    base: 'pension',
    applies: pensionInsured,
    sharing: () => ({ kind: 'employerOnly', rate: CHILD_CONTRIBUTION_RATE }),
  },
  employmentInsurance: {
    base: 'wage',
    applies: employmentInsured,
    sharing: (input) => {
      const rate = EMPLOYMENT_INSURANCE_BY_INDUSTRY[input.industry ?? 'general'];
      return { kind: 'separate', employeeRate: rate.employee, employerRate: rate.employer };
    },
  },
  workersComp: {
    base: 'wage',
    applies: always,
    sharing: () => ({ kind: 'employerOnly', rate: WORKERS_COMP_RATE }),
  },
} as const satisfies Record<string, PremiumDefinition>;

export type PremiumKey = keyof typeof PREMIUMS;
export const PREMIUM_KEYS = Object.keys(PREMIUMS) as PremiumKey[];

/** 1回の支払いの保険料を、本人と会社に分ける */
export const shareBurden = (base: number, sharing: Sharing): Burden => {
  switch (sharing.kind) {
    case 'split': {
      const total = base * sharing.rate;
      const employee = roundEmployeeShare(total / 2);
      return { employee, employer: Math.round(total) - employee };
    }
    case 'separate':
      return {
        employee: roundEmployeeShare(base * sharing.employeeRate),
        employer: Math.round(base * sharing.employerRate),
      };
    case 'employerOnly':
      return { employee: 0, employer: Math.round(base * sharing.rate) };
  }
};

/** 報酬月額から標準報酬月額を引く（健康保険の等級表） */
export const standardMonthly = (salary: number) => {
  let grade = STANDARD_MONTHLY_GRADES[0][1];
  for (const [lower, standard] of STANDARD_MONTHLY_GRADES) {
    if (salary >= lower) grade = standard;
  }
  return grade;
};

/** 厚生年金の標準報酬月額。健康保険の等級を 88,000円〜650,000円の範囲に収める */
export const pensionStandardMonthly = (healthStandard: number) =>
  Math.min(PENSION_STANDARD_RANGE.max, Math.max(PENSION_STANDARD_RANGE.min, healthStandard));

/** 毎月の給与で、料率を掛ける金額 */
const monthlyBases = (salary: number): Bases => {
  const health = standardMonthly(salary);
  return { health, pension: pensionStandardMonthly(health), wage: salary };
};

/**
 * 賞与 1回ごとの、料率を掛ける金額。標準賞与額は千円未満を切り捨てる。
 * 上限は、健康保険（介護・支援金も同じ）が年度の累計 573万円、厚生年金が 1回 150万円。
 */
const bonusBases = (bonusEach: number): Bases[] => {
  const standard = floorTo(bonusEach, 1_000);
  let healthRemaining: number = BONUS_CAP.healthAnnual;
  return Array.from({ length: BONUS_PAYMENTS_PER_YEAR }, () => {
    const health = Math.min(standard, healthRemaining);
    healthRemaining -= health;
    return { health, pension: Math.min(standard, BONUS_CAP.pensionPerPayment), wage: bonusEach };
  });
};

export interface PremiumAmounts {
  employee: MonthlyAnnual;
  employer: MonthlyAnnual;
}

export interface PremiumsResult {
  /** 保険料ごとの本人・会社の負担。かからない保険料は 0 */
  items: Record<PremiumKey, PremiumAmounts>;
  /** その保険料がこの人にかかるか（かからないものは画面に出さない） */
  applies: Record<PremiumKey, boolean>;
  /** 本人が払う保険料の合計（＝社会保険料控除の額） */
  employeeTotal: MonthlyAnnual;
  /** 会社が払う保険料の合計 */
  employerTotal: MonthlyAnnual;
  /** 標準報酬月額（健康保険・厚生年金） */
  standard: { health: number; pension: number };
}

const NONE: Burden = { employee: 0, employer: 0 };

/** 健康保険・介護保険・子ども・子育て支援金。健康保険料として 1つの率でまとめて徴収される */
const HEALTH_GROUP: PremiumKey[] = ['healthInsurance', 'careInsurance', 'childSupport'];

const rateOf = (sharing: Sharing, side: 'employee' | 'employer') => {
  switch (sharing.kind) {
    case 'split':
      return sharing.rate / 2;
    case 'separate':
      return side === 'employee' ? sharing.employeeRate : sharing.employerRate;
    case 'employerOnly':
      return side === 'employee' ? 0 : sharing.rate;
  }
};

/**
 * 健康保険・介護保険・支援金は、合計の率（例：東京都で 40〜64歳なら 9.85%＋1.62%＋0.23%）で 1つの額にしてから
 * 端数を処理する（協会けんぽの保険料額表と同じ）。内訳は介護・支援金を先に出し、残りを健康保険とする
 */
const combineHealthGroup = (bursts: Record<PremiumKey, Burden>, base: number, sharings: Record<PremiumKey, Sharing>, on: Record<PremiumKey, boolean>) => {
  const keys = HEALTH_GROUP.filter((k) => on[k]);
  if (keys.length === 0) return;
  const allSplit = keys.every((k) => sharings[k].kind === 'split');
  const empRate = keys.reduce((sum, k) => sum + rateOf(sharings[k], 'employee'), 0);
  const erRate = keys.reduce((sum, k) => sum + rateOf(sharings[k], 'employer'), 0);
  const employee = roundEmployeeShare(base * empRate);
  const employer = allSplit ? Math.round(base * (empRate + erRate)) - employee : Math.round(base * erRate);
  const others = keys.filter((k) => k !== 'healthInsurance');
  const otherEmp = others.reduce((sum, k) => sum + bursts[k].employee, 0);
  const otherEr = others.reduce((sum, k) => sum + bursts[k].employer, 0);
  if (on.healthInsurance) bursts.healthInsurance = { employee: employee - otherEmp, employer: employer - otherEr };
};

/** 月給と賞与（年間の合計）から、すべての保険料を本人・会社に分けて計算する。salary は保険料の対象になる月額（通勤手当を含む） */
export const calculatePremiums = (input: TaxCalculationInput, salary: number, bonusTotal: number): PremiumsResult => {
  const monthly = monthlyBases(salary);
  const bonuses = bonusTotal > 0 ? bonusBases(bonusTotal / BONUS_PAYMENTS_PER_YEAR) : [];

  const sharings = {} as Record<PremiumKey, Sharing>;
  const applies = {} as Record<PremiumKey, boolean>;
  for (const key of PREMIUM_KEYS) {
    const def: PremiumDefinition = PREMIUMS[key];
    applies[key] = def.applies(input);
    sharings[key] = def.sharing(input);
  }

  /** 1回の支払い（毎月か賞与 1回）の、保険料ごとの負担 */
  const perPayment = (bases: Bases) => {
    const bursts = {} as Record<PremiumKey, Burden>;
    for (const key of PREMIUM_KEYS) {
      bursts[key] = applies[key] ? shareBurden(bases[PREMIUMS[key].base], sharings[key]) : NONE;
    }
    combineHealthGroup(bursts, bases.health, sharings, applies);
    return bursts;
  };

  const perMonth = perPayment(monthly);
  const perBonus = bonuses.map(perPayment);

  const items = {} as Record<PremiumKey, PremiumAmounts>;
  const employeeTotal = { monthly: 0, annual: 0 };
  const employerTotal = { monthly: 0, annual: 0 };
  for (const key of PREMIUM_KEYS) {
    const sum = (side: keyof Burden) => perBonus.reduce((total, b) => total + b[key][side], 0);
    const amounts: PremiumAmounts = {
      employee: { monthly: perMonth[key].employee, annual: perMonth[key].employee * 12 + sum('employee') },
      employer: { monthly: perMonth[key].employer, annual: perMonth[key].employer * 12 + sum('employer') },
    };
    items[key] = amounts;
    employeeTotal.monthly += amounts.employee.monthly;
    employeeTotal.annual += amounts.employee.annual;
    employerTotal.monthly += amounts.employer.monthly;
    employerTotal.annual += amounts.employer.annual;
  }

  return { items, applies, employeeTotal, employerTotal, standard: { health: monthly.health, pension: monthly.pension } };
};

export interface FreelancePremiumsResult {
  healthInsurance: MonthlyAnnual;
  careInsurance?: MonthlyAnnual;
  childSupport?: MonthlyAnnual;
  pensionInsurance?: MonthlyAnnual;
  total: MonthlyAnnual;
}

/**
 * フリーランス（個人事業主）の国民健康保険料・国民年金保険料（令和8年度基準）。
 * 国民健康保険は東京23区の標準料率を目安として計算する。
 */
export const calculateFreelancePremiums = (input: TaxCalculationInput, businessIncome: number): FreelancePremiumsResult => {
  const f = input.freelance ?? {};
  const group = ageGroupOf(input);
  const hasNhi = f.hasNationalHealth !== false && group !== '75plus';
  const hasCare = hasNhi && group === '40to64';
  const hasPension = f.hasNationalPension !== false && (group === 'under40' || group === '40to64');
  const members = Math.max(1, Math.floor(f.nhiMembers ?? 1));

  const base = Math.max(0, businessIncome - NHI_2026.basicDeduction);
  const part = (spec: { rate: number; perPerson: number; cap: number }) =>
    Math.min(spec.cap, floorTo(base * spec.rate + spec.perPerson * members, 100));

  const healthAnnual = hasNhi ? part(NHI_2026.medical) + part(NHI_2026.elderlySupport) : 0;
  const careAnnual = hasCare ? part(NHI_2026.care) : 0;
  const childAnnual = hasNhi ? part(NHI_2026.childSupport) : 0;
  const pensionMonthly = hasPension ? NATIONAL_PENSION_MONTHLY : 0;
  const pensionAnnual = pensionMonthly * 12;

  const toMa = (annual: number): MonthlyAnnual => ({ monthly: Math.floor(annual / 12), annual });
  const health = toMa(healthAnnual);
  const care = hasCare ? toMa(careAnnual) : undefined;
  const child = hasNhi ? toMa(childAnnual) : undefined;
  const pension = hasPension ? { monthly: pensionMonthly, annual: pensionAnnual } : undefined;

  const totalAnnual = healthAnnual + careAnnual + childAnnual + pensionAnnual;
  const totalMonthly = health.monthly + (care?.monthly ?? 0) + (child?.monthly ?? 0) + (pension?.monthly ?? 0);

  return {
    healthInsurance: health,
    careInsurance: care,
    childSupport: child,
    pensionInsurance: pension,
    total: { monthly: totalMonthly, annual: totalAnnual },
  };
};
