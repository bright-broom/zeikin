import type { Industry, Prefecture } from './rates';

/** 年齢の区分。保険料のかかり方が変わる境目で分ける */
export type AgeGroup = 'under40' | '40to64' | '65to69' | '70to74' | '75plus';

/** 健康保険の料率。協会けんぽは都道府県で決まる。健康保険組合は料率を入れる（小数。0.05 = 5%） */
export type HealthPlan =
  | { kind: 'kyokai' }
  | { kind: 'kumiai'; healthEmployee: number; healthEmployer: number; careEmployee: number; careEmployer: number };

/** 配偶者。年収は給与だけの額 */
export interface Spouse {
  income: number;
  /** 70歳以上（老人控除対象配偶者） */
  elderly: boolean;
}

/** 扶養している親族の人数（収入がほとんどない人） */
export interface Dependents {
  /** 16歳未満（所得税の控除はないが、住民税の非課税の判定に入る） */
  under16: number;
  /** 16〜18歳・23〜69歳 */
  general: number;
  /** 19〜22歳（特定扶養親族） */
  specific: number;
  /** 70歳以上で同居の親など */
  elderlyLiving: number;
  /** 70歳以上（上以外） */
  elderly: number;
}

/** 本人の区分 */
export interface SelfStatus {
  disability: 'none' | 'normal' | 'special';
  family: 'none' | 'widow' | 'singleParentMother' | 'singleParentFather';
  workingStudent: boolean;
}

/** 年間の支払い額（円）。iDeCo は月額 */
export interface OtherDeductions {
  idecoMonthly: number;
  lifeGeneral: number;
  lifeMedical: number;
  lifePension: number;
  earthquake: number;
}

export interface TaxCalculationInput {
  /** 月給（額面・円） */
  monthlySalary: number;
  /** 賞与の年間合計（額面・円）。夏冬 2回に等分して計算する */
  annualBonus: number;
  /** 健康保険・厚生年金に加入しているか（会社員の通常の働き方なら加入） */
  hasSocialInsurance: boolean;
  /** 40〜64歳か（介護保険料がかかる） */
  isCareInsured: boolean;
  /** 協会けんぽの加入支部 */
  prefecture: Prefecture;
  /** 年齢の区分。省くと isCareInsured から決める（40〜64歳か、40歳未満） */
  ageGroup?: AgeGroup;
  /** 通勤手当（月額）。所得税は月15万円まで非課税、社会保険料・雇用保険料はかかる */
  commuting?: number;
  /** 健康保険。省くと協会けんぽ */
  healthPlan?: HealthPlan;
  /** 雇用保険の事業の種類。省くと一般の事業 */
  industry?: Industry;
  /** 配偶者。省くといない（または控除の対象にならない） */
  spouse?: Spouse | null;
  dependents?: Partial<Dependents>;
  self?: Partial<SelfStatus>;
  deductions?: Partial<OtherDeductions>;
}

export interface MonthlyAnnual {
  /** 賞与のない月の 1か月分 */
  monthly: number;
  /** 月給 12か月分と賞与を合わせた 1年分 */
  annual: number;
}

export interface TaxCalculationResult {
  employee: {
    salary: MonthlyAnnual;
    /** 通勤手当（非課税の分も含む）。ないときは省く */
    commuting?: MonthlyAnnual;
    bonus: MonthlyAnnual;
    grossIncome: MonthlyAnnual;
    incomeTax: MonthlyAnnual;
    residentTax: MonthlyAnnual;
    healthInsurance: MonthlyAnnual;
    careInsurance?: MonthlyAnnual;
    childSupport?: MonthlyAnnual;
    pensionInsurance?: MonthlyAnnual;
    employmentInsurance: MonthlyAnnual;
    totalTax: MonthlyAnnual;
    takeHome: MonthlyAnnual;
  };
  employer: {
    healthInsurance: MonthlyAnnual;
    careInsurance?: MonthlyAnnual;
    childSupport?: MonthlyAnnual;
    pensionInsurance?: MonthlyAnnual;
    childContribution?: MonthlyAnnual;
    employmentInsurance: MonthlyAnnual;
    workersComp: MonthlyAnnual;
    total: MonthlyAnnual;
  };
  /** 計算の途中の値。画面の「計算の前提」で使う */
  basis: {
    standardMonthly: number;
    pensionStandardMonthly: number;
    salaryIncome: number;
    basicDeduction: number;
    socialInsuranceDeduction: number;
    taxableIncome: number;
    residentTaxableIncome: number;
    healthRate: number;
    /** 所得税の所得控除の内訳（社会保険料と基礎控除を除く）。ないものは 0 */
    incomeTaxDeductions: DeductionBreakdown;
    /** 住民税の所得控除の内訳（同上） */
    residentTaxDeductions: DeductionBreakdown;
    /** 所得金額調整控除 */
    incomeAdjustment: number;
    /** 毎月の給与から実際に引かれる所得税（月額表 甲欄・電算機特例）。年税額との差は年末調整で精算される */
    monthlyWithholding: number;
    /** 住民税の基礎控除 */
    residentBasicDeduction: number;
  };
}

export interface DeductionBreakdown {
  spouse: number;
  dependents: number;
  self: number;
  ideco: number;
  lifeInsurance: number;
  earthquake: number;
}
