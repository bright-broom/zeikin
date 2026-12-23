import { PREFECTURES } from '@domain/tax';
import type { AgeGroup, Prefecture } from '@domain/tax';
import { DEFAULT_EXTRA } from './inputs';
import type { ConditionInputs } from './inputs';

/*
 * 最後に入れた条件を端末の中だけに残し、別のページや次に来たときに 1回で入れ直せるようにする。
 * 残すのは金額・都道府県・年齢の区分だけ。家族・障害者などの区分や控除は残さない。
 */

const STORAGE_KEY = 'zeikin.last';

export interface LastInputs {
  salary: string;
  bonus: string;
  mode: 'monthly' | 'annual';
  prefecture: Prefecture;
  age: AgeGroup;
}

const AGES: readonly AgeGroup[] = ['under40', '40to64', '65to69', '70to74', '75plus'];

export const parseLast = (raw: string | null): LastInputs | null => {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Partial<Record<keyof LastInputs, unknown>>;
    if (typeof v.salary !== 'string' || !/^[1-9]\d{0,5}$/.test(v.salary)) return null;
    if (typeof v.bonus !== 'string' || !/^\d{0,6}$/.test(v.bonus)) return null;
    if (v.mode !== 'monthly' && v.mode !== 'annual') return null;
    if (!(PREFECTURES as readonly unknown[]).includes(v.prefecture) || !AGES.includes(v.age as AgeGroup)) return null;
    return v as LastInputs;
  } catch {
    return null;
  }
};

export const toLast = (inputs: ConditionInputs): LastInputs | null =>
  inputs.extra.workStyle === 'employee' && /^[1-9]\d{0,5}$/.test(inputs.salary)
    ? {
        salary: inputs.salary,
        bonus: inputs.bonus,
        mode: inputs.extra.inputMode,
        prefecture: inputs.prefecture,
        age: inputs.extra.age,
      }
    : null;

/** 端末の保存領域が使えない設定でも動くよう、失敗は無視する */
export const readLast = (): LastInputs | null => {
  try {
    return parseLast(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
};

export const saveLast = (inputs: ConditionInputs): void => {
  const last = toLast(inputs);
  if (!last) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(last));
  } catch {
    // 保存できなくても計算には影響しない
  }
};

export const applyLast = (last: LastInputs): ConditionInputs => ({
  salary: last.salary,
  bonus: last.bonus,
  prefecture: last.prefecture,
  hasSocialInsurance: true,
  isCareInsured: last.age === '40to64',
  extra: { ...DEFAULT_EXTRA, inputMode: last.mode, age: last.age },
});

export const lastLabel = (last: LastInputs) =>
  `${last.mode === 'annual' ? '年収' : '月給'}${Number(last.salary).toLocaleString('ja-JP')}万円・${last.prefecture}`;
