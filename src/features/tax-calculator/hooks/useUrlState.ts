import { useEffect } from 'react';
import { PREFECTURES } from '@domain/tax';
import type { AgeGroup, BlueReturnDeduction, BusinessTaxRate, Industry, Prefecture, ResidentTaxPayment } from '@domain/tax';
import { DEFAULT_EXTRA } from '../inputs';
import type { ConditionInputs, ExtraInputs } from '../inputs';

// URL に残す条件の名前。短くしておくと、共有したときに読みやすい
const KEY = {
  salary: 's',
  bonus: 'b',
  prefecture: 'pref',
  hasSocialInsurance: 'si',
  /** 古いリンク用（40〜64歳） */
  isCareInsured: 'care',
} as const;

const AGE_CODES: Record<AgeGroup, string> = { under40: '', '40to64': '40', '65to69': '65', '70to74': '70', '75plus': '75' };
const INDUSTRY_CODES: Record<Industry, string> = { general: '', agriculture: 'a', construction: 'c' };
const DISABILITY_CODES: Record<ExtraInputs['disability'], string> = { none: '', normal: '1', special: '2' };
const FAMILY_CODES: Record<ExtraInputs['family'], string> = { none: '', widow: 'w', singleParentMother: 'm', singleParentFather: 'f' };
const RESIDENT_PAY_CODES: Record<ResidentTaxPayment, string> = { special: '', ordinary: 'o', none: 'n' };
const BLUE_RETURN_CODES: Record<BlueReturnDeduction, string> = { 750_000: '75', 650_000: '', 550_000: '10', 100_000: '10', 0: '0' };
const BUSINESS_TAX_CODES: Record<BusinessTaxRate, string> = { 0.05: '', 0.04: '4', 0.03: '3', 0: '0' };

/** 細かい条件の URL の名前と、文字の値の検査 */
const EXTRA_TEXT: [keyof ExtraInputs, string, RegExp][] = [
  ['annualExpenses', 'exp', /^\d{1,6}$/],
  ['nhiMembers', 'nm', /^[1-9]$/],
  ['commuting', 'c', /^\d{1,7}$/],
  ['kumiaiHealthEmployee', 'he', /^\d{1,2}(\.\d{1,3})?$/],
  ['kumiaiHealthEmployer', 'hr', /^\d{1,2}(\.\d{1,3})?$/],
  ['kumiaiCareEmployee', 'ce', /^\d{1,2}(\.\d{1,3})?$/],
  ['kumiaiCareEmployer', 'cr', /^\d{1,2}(\.\d{1,3})?$/],
  ['spouseIncome', 'spi', /^\d{1,4}$/],
  ['depUnder16', 'd0', /^[0-6]$/],
  ['depGeneral', 'd1', /^[0-6]$/],
  ['depSpecific', 'd2', /^[0-6]$/],
  ['depElderlyLiving', 'd3', /^[0-6]$/],
  ['depElderly', 'd4', /^[0-6]$/],
  ['ideco', 'ideco', /^\d{1,6}$/],
  ['smallBusiness', 'sb', /^\d{1,6}$/],
  ['lifeGeneral', 'lg', /^\d{1,7}$/],
  ['lifeMedical', 'lm', /^\d{1,7}$/],
  ['lifePension', 'lp', /^\d{1,7}$/],
  ['earthquake', 'eq', /^\d{1,7}$/],
  ['medical', 'med', /^\d{1,8}$/],
  ['furusato', 'fur', /^\d{1,8}$/],
  ['housingLoan', 'hl', /^\d{1,7}$/],
];

const isPrefecture = (value: string): value is Prefecture => (PREFECTURES as readonly string[]).includes(value);

const digits = (value: string | null) => (value && /^\d{1,6}$/.test(value) ? value : null);

const decode = <T extends string>(codes: Record<T, string>, value: string | null, fallback: T): T =>
  (Object.keys(codes) as T[]).find((k) => codes[k] !== '' && codes[k] === value) ?? fallback;

/**
 * 条件は URL の # より後ろに置く。# より後ろはサーバーに送られず、解析や広告のタグにも渡さない（public/zk.js）。
 * 以前のリンクは ? に条件が付いているので、読むだけは続ける
 */
const conditionQuery = () => {
  const hash = new URLSearchParams(window.location.hash.slice(1));
  return hash.has(KEY.prefecture) ? hash : new URLSearchParams(window.location.search);
};

/** URL に計算の条件が付いているか（付いていれば書き出し済みの HTML は使えない） */
export const hasConditionsInUrl = () => {
  const q = conditionQuery();
  return q.has(KEY.prefecture) || q.has(KEY.salary);
};

/** URL の条件を読み、足りないところは初期値で埋める。おかしな値は無視する */
export const readInputsFromUrl = (fallback: ConditionInputs): ConditionInputs => {
  if (typeof window === 'undefined') return fallback;
  const q = conditionQuery();
  const prefecture = q.get(KEY.prefecture);
  const fx = fallback.extra;
  const legacyCare = q.has(KEY.isCareInsured) ? q.get(KEY.isCareInsured) === '1' : null;
  const age = q.has('age') ? decode(AGE_CODES, q.get('age'), 'under40') : legacyCare === null ? fx.age : legacyCare ? '40to64' : 'under40';

  const extra: ExtraInputs = { ...fx, age };
  for (const [key, name, pattern] of EXTRA_TEXT) {
    const v = q.get(name);
    if (v && pattern.test(v)) (extra[key] as string) = v;
  }
  // 働き方と入力の単位は、会社員・月給のときは URL に書かない。条件の付いた URL で省かれていれば会社員・月給とみなす
  if (hasConditionsInUrl()) {
    extra.workStyle = q.get('w') === 'f' ? 'freelance' : 'employee';
    extra.inputMode = q.get('im') === 'a' ? 'annual' : 'monthly';
  }
  if (q.has('ei')) extra.hasEmploymentInsurance = q.get('ei') !== '0';
  extra.residentTaxPayment = decode(RESIDENT_PAY_CODES, q.get('rt'), fx.residentTaxPayment);
  const br = q.get('br');
  if (br === '75') extra.blueReturnDeduction = 750_000;
  // 55万円（複式簿記・書面で提出）は、2027年分から10万円になる。前の URL はそう読む
  else if (br === '55' || br === '10') extra.blueReturnDeduction = 100_000;
  else if (br === '0') extra.blueReturnDeduction = 0;
  const bt = q.get('bt');
  if (bt === '4') extra.businessTaxRate = 0.04;
  else if (bt === '3') extra.businessTaxRate = 0.03;
  else if (bt === '0') extra.businessTaxRate = 0;
  if (q.has('nh')) extra.hasNationalHealth = q.get('nh') !== '0';
  if (q.has('np')) extra.hasNationalPension = q.get('np') !== '0';
  if (q.get('hp') === 'k') extra.healthPlan = 'kumiai';
  extra.industry = decode(INDUSTRY_CODES, q.get('ind'), fx.industry);
  if (q.has('sp')) extra.spouse = q.get('sp') === '1';
  if (q.has('spo')) extra.spouseElderly = q.get('spo') === '1';
  extra.disability = decode(DISABILITY_CODES, q.get('dis'), fx.disability);
  extra.family = decode(FAMILY_CODES, q.get('fam'), fx.family);
  if (q.has('stu')) extra.workingStudent = q.get('stu') === '1';

  return {
    salary: digits(q.get(KEY.salary)) ?? fallback.salary,
    bonus: digits(q.get(KEY.bonus)) ?? fallback.bonus,
    prefecture: prefecture && isPrefecture(prefecture) ? prefecture : fallback.prefecture,
    hasSocialInsurance: q.has(KEY.hasSocialInsurance) ? q.get(KEY.hasSocialInsurance) !== '0' : fallback.hasSocialInsurance,
    isCareInsured: age === '40to64',
    extra,
  };
};

/** 入力を URL に残す文字列にする。初期値のままの項目は書かない */
export const inputsToQuery = (inputs: ConditionInputs): URLSearchParams => {
  const q = new URLSearchParams();
  if (inputs.salary) q.set(KEY.salary, inputs.salary);
  if (inputs.bonus) q.set(KEY.bonus, inputs.bonus);
  q.set(KEY.prefecture, inputs.prefecture);
  if (!inputs.hasSocialInsurance) q.set(KEY.hasSocialInsurance, '0');
  const x = inputs.extra;
  if (AGE_CODES[x.age]) q.set('age', AGE_CODES[x.age]);
  for (const [key, name] of EXTRA_TEXT) {
    const v = x[key] as string;
    if (v && v !== DEFAULT_EXTRA[key]) q.set(name, v);
  }
  if (x.workStyle === 'freelance') q.set('w', 'f');
  if (x.inputMode === 'annual') q.set('im', 'a');
  if (!x.hasEmploymentInsurance) q.set('ei', '0');
  if (RESIDENT_PAY_CODES[x.residentTaxPayment]) q.set('rt', RESIDENT_PAY_CODES[x.residentTaxPayment]);
  if (BLUE_RETURN_CODES[x.blueReturnDeduction]) q.set('br', BLUE_RETURN_CODES[x.blueReturnDeduction]);
  if (BUSINESS_TAX_CODES[x.businessTaxRate]) q.set('bt', BUSINESS_TAX_CODES[x.businessTaxRate]);
  if (!x.hasNationalHealth) q.set('nh', '0');
  if (!x.hasNationalPension) q.set('np', '0');
  if (x.healthPlan === 'kumiai') q.set('hp', 'k');
  if (INDUSTRY_CODES[x.industry]) q.set('ind', INDUSTRY_CODES[x.industry]);
  if (x.spouse) q.set('sp', '1');
  if (x.spouseElderly) q.set('spo', '1');
  if (DISABILITY_CODES[x.disability]) q.set('dis', DISABILITY_CODES[x.disability]);
  if (FAMILY_CODES[x.family]) q.set('fam', FAMILY_CODES[x.family]);
  if (x.workingStudent) q.set('stu', '1');
  return q;
};

export const sameInputs = (a: ConditionInputs, b: ConditionInputs) => JSON.stringify(a) === JSON.stringify(b);

/**
 * 条件が変わるたびに URL を書き換える。履歴は増やさない（戻るボタンで入力を1文字ずつ戻らないように）。
 * ページの初期値のままのあいだは URL に条件を付けない（検索から来たページの URL をきれいなままにするため）
 */
export const useSyncInputsToUrl = (inputs: ConditionInputs, initial: ConditionInputs) => {
  useEffect(() => {
    if (sameInputs(inputs, initial)) {
      if (hasConditionsInUrl()) window.history.replaceState(null, '', window.location.pathname);
      return;
    }
    window.history.replaceState(null, '', `${window.location.pathname}#${inputsToQuery(inputs).toString()}`);
  }, [inputs, initial]);
};
