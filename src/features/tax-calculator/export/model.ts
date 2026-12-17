import type { MonthlyAnnual, TaxCalculationInput, TaxCalculationResult } from '@domain/tax';
import { takeHomeRate, TAX_YEAR_LABEL } from '@domain/tax';
import { texts } from '@constants';

/**
 * 書き出しの中身。CSV・Excel・JSON・Markdown はすべてこれを書式に変えるだけにして、
 * 形式によって数字や項目が食い違わないようにする。画面（DOM）には依存しない。
 */

/** JSON の `schema` と `version`。項目の意味を変えたり消したりしたら version を上げる */
export const EXPORT_SCHEMA = 'zeikin.payslip' as const;
export const EXPORT_VERSION = 1 as const;

export type SectionKey = 'pay' | 'deduction' | 'summary' | 'employer';

export interface ExportRow {
  section: SectionKey;
  /** 機械で扱うための名前（JSON の利用者が日本語の見出しに頼らなくてよいように） */
  key: string;
  label: string;
  /** 賞与のない月の 1か月分（円）。賞与のように月額がないものは null */
  monthly: number | null;
  /** 1年分（円） */
  annual: number;
  /** 合計の行か */
  isTotal: boolean;
}

export interface ExportDocument {
  schema: typeof EXPORT_SCHEMA;
  version: typeof EXPORT_VERSION;
  taxYear: string;
  /** 書き出した日時（ISO 8601、UTC） */
  generatedAt: string;
  /** この条件で開き直せる URL */
  sourceUrl: string | null;
  conditions: TaxCalculationInput;
  summary: {
    grossIncome: MonthlyAnnual;
    totalDeductions: MonthlyAnnual;
    takeHome: MonthlyAnnual;
    /** 手取り ÷ 額面（%、小数第 1 位まで） */
    takeHomeRate: MonthlyAnnual;
    employerBurden: MonthlyAnnual;
    employerTotalCost: MonthlyAnnual;
  };
  rows: ExportRow[];
  basis: TaxCalculationResult['basis'];
}

export const SECTION_LABEL: Record<SectionKey, string> = {
  pay: texts.slip.pay,
  deduction: texts.slip.deduction,
  summary: texts.exporting.sectionSummary,
  employer: texts.exporting.sectionEmployer,
};


const row = (
  section: SectionKey,
  key: string,
  label: string,
  value: MonthlyAnnual | undefined,
  isTotal = false,
): ExportRow[] => (value ? [{ section, key, label, monthly: value.monthly, annual: value.annual, isTotal }] : []);

export interface BuildExportOptions {
  /** 書き出した日時。テストで固定できるよう、呼ぶ側から渡す */
  now: Date;
  sourceUrl: string | null;
}

export const buildExportDocument = (
  input: TaxCalculationInput,
  result: TaxCalculationResult,
  { now, sourceUrl }: BuildExportOptions,
): ExportDocument => {
  const e = result.employee;
  const r = result.employer;
  const L = texts.labels;
  const isFreelance = input.workStyle === 'freelance';

  const rows: ExportRow[] = [
    ...row('pay', 'salary', isFreelance ? L.sales : L.salary, e.salary),
    ...row('pay', 'commuting', L.commuting, e.commuting),
    // 賞与は年に 2回なので「賞与のない月」の月額はない
    ...(e.bonus.annual > 0
      ? [{ section: 'pay' as const, key: 'bonus', label: L.bonus, monthly: null, annual: e.bonus.annual, isTotal: false }]
      : []),
    ...row('pay', 'grossIncome', isFreelance ? texts.slip.freelancePayTotal : texts.slip.payTotal, e.grossIncome, true),

    ...row('deduction', 'expenses', L.expenses, e.expenses),
    ...row('deduction', 'incomeTax', L.incomeTax, e.incomeTax),
    ...row('deduction', 'residentTax', e.residentTaxSeparate ? L.residentTaxSeparate : L.residentTax, e.residentTax),
    ...row('deduction', 'businessTax', L.businessTax, e.businessTax),
    ...row('deduction', 'healthInsurance', isFreelance ? L.nationalHealthInsurance : L.healthInsurance, e.healthInsurance),
    ...row('deduction', 'careInsurance', L.careInsurance, e.careInsurance),
    ...row('deduction', 'childSupport', L.childSupport, e.childSupport),
    ...row('deduction', 'pensionInsurance', isFreelance ? L.nationalPension : L.pensionInsurance, e.pensionInsurance),
    ...(!isFreelance ? row('deduction', 'employmentInsurance', L.employmentInsurance, e.employmentInsurance) : []),
    ...row('deduction', 'totalDeductions', isFreelance ? texts.slip.freelanceDeductionTotal : texts.slip.deductionTotal, e.totalTax, true),

    ...row('summary', 'takeHome', texts.exporting.takeHome, e.takeHome, true),
    ...row('summary', 'residentTaxSeparate', L.residentTaxSeparate, e.residentTaxSeparate),
    ...row('summary', 'netAfterSeparateResidentTax', texts.exporting.netAfterSeparate, e.netAfterSeparateResidentTax),

    ...(!isFreelance
      ? [
          ...row('employer', 'healthInsurance', L.healthInsurance, r.healthInsurance),
          ...row('employer', 'careInsurance', L.careInsurance, r.careInsurance),
          ...row('employer', 'childSupport', L.childSupport, r.childSupport),
          ...row('employer', 'pensionInsurance', L.pensionInsurance, r.pensionInsurance),
          ...row('employer', 'employmentInsurance', L.employmentInsurance, r.employmentInsurance),
          ...row('employer', 'workersComp', L.workersComp, r.workersComp),
          ...row('employer', 'childContribution', L.childContribution, r.childContribution),
          ...row('employer', 'employerBurden', texts.employer.burden, r.total, true),
        ]
      : []),
  ];

  return {
    schema: EXPORT_SCHEMA,
    version: EXPORT_VERSION,
    taxYear: TAX_YEAR_LABEL,
    generatedAt: now.toISOString(),
    sourceUrl,
    conditions: { ...input },
    summary: {
      grossIncome: { ...e.grossIncome },
      totalDeductions: { ...e.totalTax },
      takeHome: { ...e.takeHome },
      takeHomeRate: {
        monthly: takeHomeRate(e.takeHome.monthly, e.grossIncome.monthly),
        annual: takeHomeRate(e.takeHome.annual, e.grossIncome.annual),
      },
      employerBurden: { ...r.total },
      employerTotalCost: {
        monthly: e.grossIncome.monthly + r.total.monthly,
        annual: e.grossIncome.annual + r.total.annual,
      },
    },
    rows,
    basis: { ...result.basis },
  };
};

/** 条件を人が読む形の行にする（Excel の「条件」シートと Markdown で使う） */
export const describeConditions = (doc: ExportDocument): [string, string][] => {
  const c = doc.conditions;
  const yen = (v: number) => `${v.toLocaleString('ja-JP')}円`;
  return [
    [texts.exporting.taxYear, doc.taxYear],
    [texts.form.salary.label, yen(c.monthlySalary)],
    [texts.form.bonus.label, yen(c.annualBonus)],
    [texts.form.prefecture.label, c.prefecture],
    [texts.form.options.socialInsurance.title, c.hasSocialInsurance ? texts.exporting.yes : texts.exporting.no],
    [texts.form.age.label, texts.form.age.options[c.ageGroup ?? (c.isCareInsured ? '40to64' : 'under40')]],
    ...extraConditionRows(c),
    [texts.exporting.generatedAt, doc.generatedAt],
    ...(doc.sourceUrl ? [[texts.exporting.sourceUrl, doc.sourceUrl] as [string, string]] : []),
  ];
};

/** 細かい条件のうち、指定されたものだけを行にする */
const extraConditionRows = (c: TaxCalculationInput): [string, string][] => {
  const yen = (v: number) => `${v.toLocaleString('ja-JP')}円`;
  const F = texts.form;
  const rows: [string, string][] = [];
  if (c.workStyle === 'freelance') {
    rows.push([F.workStyle.label, F.workStyle.freelance]);
    if (c.freelance?.annualExpenses) rows.push([F.expenses.label, yen(c.freelance.annualExpenses)]);
    const br = String(c.freelance?.blueReturnDeduction ?? 650_000) as keyof typeof F.blueReturn.options;
    rows.push([F.blueReturn.label, F.blueReturn.options[br]]);
    const bt = String(c.freelance?.businessTaxRate ?? 0.05) as keyof typeof F.businessTax.options;
    rows.push([F.businessTax.label, F.businessTax.options[bt]]);
  }
  if (c.residentTaxPayment && c.residentTaxPayment !== 'special') {
    rows.push([F.residentTaxPayment.label, F.residentTaxPayment.options[c.residentTaxPayment]]);
  }
  if (c.hasEmploymentInsurance === false) {
    rows.push([F.options.employmentInsurance.title, texts.exporting.no]);
  }
  if (c.commuting) rows.push([F.commuting.label, yen(c.commuting)]);
  if (c.healthPlan?.kind === 'kumiai') {
    const p = (v: number) => `${(v * 100).toFixed(3).replace(/\.?0+$/, '')}%`;
    const h = c.healthPlan;
    rows.push([F.healthPlan.label, `${F.healthPlan.kumiai.replace(/（.*）/, '')}（健康 本人${p(h.healthEmployee)}・会社${p(h.healthEmployer)}、介護 本人${p(h.careEmployee)}・会社${p(h.careEmployer)}）`]);
  }
  if (c.industry && c.industry !== 'general') rows.push([F.industry.label, F.industry.options[c.industry]]);
  if (c.spouse) rows.push([F.spouse.title, `年収 ${yen(c.spouse.income)}${c.spouse.elderly ? '・70歳以上' : ''}`]);
  const d = c.dependents ?? {};
  const deps = (
    [
      [F.dependents.under16, d.under16],
      [F.dependents.general, d.general],
      [F.dependents.specific, d.specific],
      [F.dependents.elderlyLiving, d.elderlyLiving],
      [F.dependents.elderly, d.elderly],
    ] as const
  ).filter(([, n]) => (n ?? 0) > 0);
  if (deps.length) rows.push([F.dependents.legend, deps.map(([k, n]) => `${k} ${n}人`).join('、')]);
  const s = c.self ?? {};
  if (s.disability && s.disability !== 'none') rows.push([F.self.disability, F.self.disabilityOptions[s.disability]]);
  if (s.family && s.family !== 'none') rows.push([F.self.family, F.self.familyOptions[s.family]]);
  if (s.workingStudent) rows.push([F.self.student, texts.exporting.yes]);
  const o = c.deductions ?? {};
  if (o.idecoMonthly) rows.push([F.deductions.ideco, yen(o.idecoMonthly)]);
  if (o.smallBusinessMutualAidMonthly) rows.push([F.deductions.smallBusiness, yen(o.smallBusinessMutualAidMonthly)]);
  if (o.furusato) rows.push([F.deductions.furusato, yen(o.furusato)]);
  if (o.housingLoanCredit) rows.push([F.deductions.housingLoan, yen(o.housingLoanCredit)]);
  if (o.medicalExpenses) rows.push([F.deductions.medical, yen(o.medicalExpenses)]);
  if (o.lifeGeneral || o.lifeMedical || o.lifePension)
    rows.push([F.deductions.life, `一般 ${yen(o.lifeGeneral ?? 0)}・介護医療 ${yen(o.lifeMedical ?? 0)}・個人年金 ${yen(o.lifePension ?? 0)}`]);
  if (o.earthquake) rows.push([F.deductions.earthquake, yen(o.earthquake)]);
  return rows;
};
