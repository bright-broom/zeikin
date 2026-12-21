import type { ConditionInputs } from '@features/tax-calculator';
import type { TaxToolId } from '@domain/taxes';

/** 書き出し済みのページが root の data-page 属性に入れておく値 */
export type PageData =
  | {
      kind?: 'calculator';
      initial: ConditionInputs;
      embedded: boolean;
    }
  | {
      kind: 'tax-catalog';
    }
  | {
      kind: 'tax-tool';
      tool: TaxToolId;
    }
  | {
      kind: 'tax-diagnosis';
    };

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
