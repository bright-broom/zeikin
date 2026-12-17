import { MAN } from '@domain/tax';
import type {
  AgeGroup,
  BlueReturnDeduction,
  BusinessTaxRate,
  Industry,
  Prefecture,
  ResidentTaxPayment,
  SelfStatus,
  TaxCalculationInput,
  WorkStyle,
} from '@domain/tax';

/*
 * 画面の入力（文字のまま持つ）と、計算に渡す値（数値）のあいだの変換。
 * 細かい条件（家族・控除・保険・手当）は extra にまとめ、何も入れていなければ従来どおりの計算になる。
 */

export type SalaryInputMode = 'monthly' | 'annual';

export interface ExtraInputs {
  workStyle: WorkStyle;
  inputMode: SalaryInputMode;
  age: AgeGroup;
  hasEmploymentInsurance: boolean;
  residentTaxPayment: ResidentTaxPayment;
  /** フリーランスの年間経費（万円） */
  annualExpenses: string;
  blueReturnDeduction: BlueReturnDeduction;
  businessTaxRate: BusinessTaxRate;
  hasNationalHealth: boolean;
  hasNationalPension: boolean;
  nhiMembers: string;
  /** 通勤手当（月額・円） */
  commuting: string;
  healthPlan: 'kyokai' | 'kumiai';
  /** 健康保険組合の料率（%）。本人・会社それぞれ */
  kumiaiHealthEmployee: string;
  kumiaiHealthEmployer: string;
  kumiaiCareEmployee: string;
  kumiaiCareEmployer: string;
  industry: Industry;
  spouse: boolean;
  /** 配偶者の年収（万円・給与だけ） */
  spouseIncome: string;
  spouseElderly: boolean;
  depUnder16: string;
  depGeneral: string;
  depSpecific: string;
  depElderlyLiving: string;
  depElderly: string;
  disability: SelfStatus['disability'];
  family: SelfStatus['family'];
  workingStudent: boolean;
  /** iDeCo の掛金（月額・円） */
  ideco: string;
  /** 小規模企業共済の掛金（月額・円） */
  smallBusiness: string;
  /** 生命保険料（年額・円）。新制度の 3区分 */
  lifeGeneral: string;
  lifeMedical: string;
  lifePension: string;
  /** 地震保険料（年額・円） */
  earthquake: string;
  /** 医療費（年額・円） */
  medical: string;
  /** ふるさと納税（年額・円） */
  furusato: string;
  /** 住宅ローン控除（年額・円） */
  housingLoan: string;
}

export const DEFAULT_EXTRA: ExtraInputs = {
  workStyle: 'employee',
  inputMode: 'monthly',
  age: 'under40',
  hasEmploymentInsurance: true,
  residentTaxPayment: 'special',
  annualExpenses: '',
  blueReturnDeduction: 650_000,
  businessTaxRate: 0.05,
  hasNationalHealth: true,
  hasNationalPension: true,
  nhiMembers: '1',
  commuting: '',
  healthPlan: 'kyokai',
  kumiaiHealthEmployee: '',
  kumiaiHealthEmployer: '',
  kumiaiCareEmployee: '',
  kumiaiCareEmployer: '',
  industry: 'general',
  spouse: false,
  spouseIncome: '',
  spouseElderly: false,
  depUnder16: '0',
  depGeneral: '0',
  depSpecific: '0',
  depElderlyLiving: '0',
  depElderly: '0',
  disability: 'none',
  family: 'none',
  workingStudent: false,
  ideco: '',
  smallBusiness: '',
  lifeGeneral: '',
  lifeMedical: '',
  lifePension: '',
  earthquake: '',
  medical: '',
  furusato: '',
  housingLoan: '',
};

export interface ConditionInputs {
  salary: string;
  bonus: string;
  prefecture: Prefecture;
  hasSocialInsurance: boolean;
  /** 40〜64歳か。extra.age と同じことを表す（古いリンク・書き出しのために残す） */
  isCareInsured: boolean;
  extra: ExtraInputs;
}

const int = (v: string) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
};
const percent = (v: string) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n / 100 : 0;
};

/** 健康保険組合の料率が 1つでも入っているか（空なら協会けんぽの料率を使う） */
const kumiaiFilled = (x: ExtraInputs) =>
  x.healthPlan === 'kumiai' && [x.kumiaiHealthEmployee, x.kumiaiHealthEmployer].some((v) => percent(v) > 0);

/** 画面の入力を計算に渡す形にする（月給・賞与以外） */
export const toBaseInput = (inputs: ConditionInputs, annualBonus: number): Omit<TaxCalculationInput, 'monthlySalary'> => {
  const x = inputs.extra;
  const isFreelance = x.workStyle === 'freelance';
  return {
    ...(isFreelance ? { workStyle: 'freelance' as const } : {}),
    annualBonus: isFreelance ? 0 : annualBonus,
    prefecture: inputs.prefecture,
    hasSocialInsurance: inputs.hasSocialInsurance,
    ...(x.hasEmploymentInsurance ? {} : { hasEmploymentInsurance: false }),
    isCareInsured: x.age === '40to64',
    ageGroup: x.age,
    ...(x.residentTaxPayment !== 'special' ? { residentTaxPayment: x.residentTaxPayment } : {}),
    ...(isFreelance
      ? {
          freelance: {
            annualExpenses: int(x.annualExpenses) * MAN,
            blueReturnDeduction: x.blueReturnDeduction,
            businessTaxRate: x.businessTaxRate,
            hasNationalHealth: x.hasNationalHealth,
            hasNationalPension: x.hasNationalPension,
            nhiMembers: Math.max(1, int(x.nhiMembers) || 1),
          },
        }
      : {}),
    commuting: isFreelance ? 0 : int(x.commuting),
    healthPlan: kumiaiFilled(x)
      ? {
          kind: 'kumiai',
          healthEmployee: percent(x.kumiaiHealthEmployee),
          healthEmployer: percent(x.kumiaiHealthEmployer),
          careEmployee: percent(x.kumiaiCareEmployee),
          careEmployer: percent(x.kumiaiCareEmployer),
        }
      : { kind: 'kyokai' },
    industry: x.industry,
    spouse: x.spouse ? { income: int(x.spouseIncome) * MAN, elderly: x.spouseElderly } : null,
    dependents: {
      under16: int(x.depUnder16),
      general: int(x.depGeneral),
      specific: int(x.depSpecific),
      elderlyLiving: int(x.depElderlyLiving),
      elderly: int(x.depElderly),
    },
    self: { disability: x.disability, family: x.family, workingStudent: x.workingStudent },
    deductions: {
      idecoMonthly: int(x.ideco),
      ...(int(x.smallBusiness) > 0 ? { smallBusinessMutualAidMonthly: int(x.smallBusiness) } : {}),
      lifeGeneral: int(x.lifeGeneral),
      lifeMedical: int(x.lifeMedical),
      lifePension: int(x.lifePension),
      earthquake: int(x.earthquake),
      ...(int(x.medical) > 0 ? { medicalExpenses: int(x.medical) } : {}),
      ...(int(x.furusato) > 0 ? { furusato: int(x.furusato) } : {}),
      ...(int(x.housingLoan) > 0 ? { housingLoanCredit: int(x.housingLoan) } : {}),
    },
  };
};

/** 細かい条件のうち、初期値から変えた項目の数（「細かい条件」の見出しに出す） */
export const changedExtraCount = (x: ExtraInputs) =>
  (Object.keys(DEFAULT_EXTRA) as (keyof ExtraInputs)[]).filter((k) => k !== 'age' && x[k] !== DEFAULT_EXTRA[k]).length;
