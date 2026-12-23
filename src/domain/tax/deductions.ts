import { INCOME_ADJUSTMENT, PERSONAL_DEDUCTIONS, SPOUSE_DEDUCTION, STATUS_INCOME_LIMIT } from './rates';
import { salaryIncome } from './income-tax';
import type { DeductionBreakdown, Dependents, OtherDeductions, SelfStatus, Spouse } from './tax';

/*
 * 社会保険料控除と基礎控除のほかの所得控除。所得税と住民税で額が違うので、両方を一度に出す。
 * diff は住民税の調整控除に使う「人的控除額の差」（基礎控除の 5万円は resident-tax.ts で足す）。
 */

export interface Deductions {
  incomeTax: DeductionBreakdown;
  residentTax: DeductionBreakdown;
  /** 人的控除額の差（基礎控除の分を除く） */
  diff: number;
  /** 住民税の非課税の判定に使う人数（同一生計配偶者＋扶養親族。16歳未満も入る） */
  familyCount: number;
  /** 障害者・寡婦・ひとり親（住民税の非課税の判定が別になる） */
  specialStatus: boolean;
  /** 源泉徴収の「扶養親族等の数」（配偶者を除く） */
  withholdingCount: number;
  /** 源泉控除対象配偶者がいるか */
  withholdingSpouse: boolean;
}

const EMPTY: DeductionBreakdown = { spouse: 0, dependents: 0, self: 0, ideco: 0, lifeInsurance: 0, earthquake: 0 };

const total = (b: DeductionBreakdown) =>
  b.spouse +
  b.dependents +
  b.self +
  b.ideco +
  b.lifeInsurance +
  b.earthquake +
  (b.smallBusiness ?? 0) +
  (b.medical ?? 0) +
  (b.furusato ?? 0);
export const sumDeductions = total;

/** 本人の合計所得で、配偶者控除の表のどの列か（1,000万円超は対象外 = -1） */
const ownerColumn = (ownerIncome: number) => SPOUSE_DEDUCTION.ownerIncomeLimits.findIndex((limit) => ownerIncome <= limit);

/** 配偶者控除・配偶者特別控除 */
export const spouseDeduction = (ownerIncome: number, spouse: Spouse | null | undefined) => {
  const none = { incomeTax: 0, residentTax: 0, diff: 0, dependentSpouse: false, withholding: false };
  if (!spouse) return none;
  const col = ownerColumn(ownerIncome);
  const spouseIncome = salaryIncome(Math.max(0, spouse.income));
  // 同一生計配偶者（住民税の非課税の判定・源泉控除対象配偶者の判定に使う）は、本人の所得に関係なく配偶者の所得で決まる
  const dependentSpouse = spouseIncome <= SPOUSE_DEDUCTION.spouseIncomeLimit;
  // 源泉控除対象配偶者：本人の合計所得 900万円以下、配偶者の合計所得 95万円以下
  const withholding = ownerIncome <= SPOUSE_DEDUCTION.ownerIncomeLimits[0] && spouseIncome <= 950_000;
  if (col < 0) return { ...none, dependentSpouse, withholding: false };
  if (dependentSpouse) {
    const row = spouse.elderly ? SPOUSE_DEDUCTION.elderly : SPOUSE_DEDUCTION.general;
    return { incomeTax: row.incomeTax[col], residentTax: row.residentTax[col], diff: row.diff[col], dependentSpouse, withholding };
  }
  const special = SPOUSE_DEDUCTION.special.find(([upTo]) => spouseIncome <= upTo);
  if (!special) return { ...none, withholding };
  return { incomeTax: special[1][col], residentTax: special[2][col], diff: 0, dependentSpouse, withholding };
};

/**
 * 生命保険料控除（新制度）。1区分ごとの額。所得税は 1区分 4万円・合計 12万円、住民税は 1区分 2.8万円・合計 7万円が上限。
 * 23歳未満の扶養親族がいる人は、令和8・9年分の所得税に限り一般の区分が最高 6万円（国税庁 No.1140）。合計の上限と住民税は変わらない
 */
const lifeIncomeTax = (paid: number) =>
  paid <= 20_000 ? paid : paid <= 40_000 ? paid / 2 + 10_000 : paid <= 80_000 ? paid / 4 + 20_000 : 40_000;
const lifeIncomeTaxWithChild = (paid: number) =>
  paid <= 30_000 ? paid : paid <= 60_000 ? paid / 2 + 15_000 : paid <= 120_000 ? paid / 4 + 30_000 : 60_000;
const lifeResidentTax = (paid: number) =>
  paid <= 12_000 ? paid : paid <= 32_000 ? paid / 2 + 6_000 : paid <= 56_000 ? paid / 4 + 14_000 : 28_000;

export const lifeInsuranceDeduction = (d: Partial<OtherDeductions>, hasChildUnder23 = false) => {
  const paid = [d.lifeGeneral ?? 0, d.lifeMedical ?? 0, d.lifePension ?? 0].map((v) => Math.max(0, v));
  return {
    incomeTax: Math.min(120_000, paid.reduce((s, v, i) => s + Math.ceil(i === 0 && hasChildUnder23 ? lifeIncomeTaxWithChild(v) : lifeIncomeTax(v)), 0)),
    residentTax: Math.min(70_000, paid.reduce((s, v) => s + Math.ceil(lifeResidentTax(v)), 0)),
  };
};

/** 地震保険料控除。所得税は全額（上限 5万円）、住民税は半額（上限 2.5万円） */
export const earthquakeDeduction = (paid: number) => {
  const p = Math.max(0, paid);
  return { incomeTax: Math.min(50_000, p), residentTax: Math.min(25_000, Math.ceil(p / 2)) };
};

/** 医療費控除。年間医療費 − min(10万円, 総所得 × 5%)、上限 200万円 */
export const medicalDeduction = (ownerIncome: number, paid: number) => {
  const p = Math.max(0, Math.floor(paid));
  if (p === 0) return 0;
  const threshold = Math.min(100_000, Math.floor(Math.max(0, ownerIncome) * 0.05));
  return Math.min(2_000_000, Math.max(0, p - threshold));
};

/** ふるさと納税（所得税の寄附金控除）。min(寄附額, 総所得 × 40%) − 2,000円 */
export const furusatoIncomeDeduction = (ownerIncome: number, paid: number) => {
  const p = Math.max(0, Math.floor(paid));
  if (p <= 2_000) return 0;
  return Math.max(0, Math.min(p, Math.floor(Math.max(0, ownerIncome) * 0.4)) - 2_000);
};

/** 23歳未満の扶養親族がいるか。general は16〜18歳と23〜69歳をまとめて受け取るため、子どもがいるものとして扱う */
const hasDependentUnder23 = (d: Dependents) => d.under16 + d.general + d.specific > 0;

/** 所得金額調整控除（子ども・特別障害者等）。23歳未満の扶養親族か、本人・家族が特別障害者で、給与収入が 850万円を超えるとき */
export const incomeAdjustment = (revenue: number, dependents: Dependents, self: SelfStatus) => {
  const eligible = hasDependentUnder23(dependents) || self.disability === 'special';
  if (!eligible || revenue <= INCOME_ADJUSTMENT.threshold) return 0;
  return Math.ceil((Math.min(revenue, INCOME_ADJUSTMENT.cap) - INCOME_ADJUSTMENT.threshold) * INCOME_ADJUSTMENT.rate);
};

export const normalizeDependents = (d: Partial<Dependents> | undefined): Dependents => ({
  under16: Math.max(0, Math.floor(d?.under16 ?? 0)),
  general: Math.max(0, Math.floor(d?.general ?? 0)),
  specific: Math.max(0, Math.floor(d?.specific ?? 0)),
  elderlyLiving: Math.max(0, Math.floor(d?.elderlyLiving ?? 0)),
  elderly: Math.max(0, Math.floor(d?.elderly ?? 0)),
});

export const normalizeSelf = (s: Partial<SelfStatus> | undefined): SelfStatus => ({
  disability: s?.disability ?? 'none',
  family: s?.family ?? 'none',
  workingStudent: s?.workingStudent ?? false,
});

/**
 * 社会保険料控除・基礎控除のほかの所得控除。
 * ownerIncome は本人の合計所得（給与所得 − 所得金額調整控除）。控除の要件の判定に使う
 */
export const calculateDeductions = (
  ownerIncome: number,
  spouse: Spouse | null | undefined,
  dependents: Dependents,
  self: SelfStatus,
  other: Partial<OtherDeductions> | undefined,
): Deductions => {
  const P = PERSONAL_DEDUCTIONS;
  const sp = spouseDeduction(ownerIncome, spouse);

  const depRows: [number, (typeof P)[keyof typeof P]][] = [
    [dependents.general, P.dependentGeneral],
    [dependents.specific, P.dependentSpecific],
    [dependents.elderlyLiving, P.dependentElderlyLiving],
    [dependents.elderly, P.dependentElderly],
  ];
  const dep = depRows.reduce(
    (acc, [n, row]) => ({
      incomeTax: acc.incomeTax + n * row.incomeTax,
      residentTax: acc.residentTax + n * row.residentTax,
      diff: acc.diff + n * row.diff,
    }),
    { incomeTax: 0, residentTax: 0, diff: 0 },
  );

  const selfRows: (typeof P)[keyof typeof P][] = [];
  if (self.disability === 'normal') selfRows.push(P.disability);
  if (self.disability === 'special') selfRows.push(P.disabilitySpecial);
  const familyOk = ownerIncome <= STATUS_INCOME_LIMIT.widowOrSingleParent;
  if (familyOk && self.family === 'widow') selfRows.push(P.widow);
  if (familyOk && self.family === 'singleParentMother') selfRows.push(P.singleParentMother);
  if (familyOk && self.family === 'singleParentFather') selfRows.push(P.singleParentFather);
  const studentOk = self.workingStudent && ownerIncome <= STATUS_INCOME_LIMIT.workingStudent;
  if (studentOk) selfRows.push(P.workingStudent);
  const selfSum = selfRows.reduce(
    (acc, row) => ({ incomeTax: acc.incomeTax + row.incomeTax, residentTax: acc.residentTax + row.residentTax, diff: acc.diff + row.diff }),
    { incomeTax: 0, residentTax: 0, diff: 0 },
  );

  const ideco = Math.max(0, Math.floor(other?.idecoMonthly ?? 0)) * 12;
  const smallBusiness = Math.max(0, Math.floor(other?.smallBusinessMutualAidMonthly ?? 0)) * 12;
  const life = lifeInsuranceDeduction(other ?? {}, hasDependentUnder23(dependents));
  const quake = earthquakeDeduction(other?.earthquake ?? 0);
  const medical = medicalDeduction(ownerIncome, other?.medicalExpenses ?? 0);
  const furusato = furusatoIncomeDeduction(ownerIncome, other?.furusato ?? 0);

  const depCount = dependents.general + dependents.specific + dependents.elderlyLiving + dependents.elderly;
  const statusCount =
    (self.disability !== 'none' ? 1 : 0) + (familyOk && self.family !== 'none' ? 1 : 0) + (studentOk ? 1 : 0);

  return {
    incomeTax: {
      ...EMPTY,
      spouse: sp.incomeTax,
      dependents: dep.incomeTax,
      self: selfSum.incomeTax,
      ideco,
      lifeInsurance: life.incomeTax,
      earthquake: quake.incomeTax,
      ...(smallBusiness > 0 ? { smallBusiness } : {}),
      ...(medical > 0 ? { medical } : {}),
      ...(furusato > 0 ? { furusato } : {}),
    },
    residentTax: {
      ...EMPTY,
      spouse: sp.residentTax,
      dependents: dep.residentTax,
      self: selfSum.residentTax,
      ideco,
      lifeInsurance: life.residentTax,
      earthquake: quake.residentTax,
      ...(smallBusiness > 0 ? { smallBusiness } : {}),
      ...(medical > 0 ? { medical } : {}),
    },
    diff: sp.diff + dep.diff + selfSum.diff,
    familyCount: (sp.dependentSpouse ? 1 : 0) + depCount + dependents.under16,
    specialStatus: self.disability !== 'none' || self.family !== 'none',
    withholdingCount: depCount + statusCount,
    withholdingSpouse: sp.withholding,
  };
};
