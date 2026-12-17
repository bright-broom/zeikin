import type { ConditionInputs } from '@features/tax-calculator';

/** 書き出し済みのページが root の data-page 属性に入れておく値 */
export interface PageData {
  initial: ConditionInputs;
  embedded: boolean;
}

export const PAGE_DATA_ATTR = 'data-page';

export const readPageData = (root: HTMLElement): PageData | null => {
  const raw = root.getAttribute(PAGE_DATA_ATTR);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as PageData;
  } catch {
    return null;
  }
};
