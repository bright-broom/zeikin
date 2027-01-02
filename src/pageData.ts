import type { ConditionInputs } from '@features/tax-calculator';
import type { TaxToolId } from '@domain/taxes';
import type { WorldTool } from '@features/world-tools';

/** 書き出し済みのページが root の data-page 属性に入れておく値 */
export type PageData =
  | {
      kind?: 'calculator';
      initial: ConditionInputs;
      embedded: boolean;
      /** 手取りの代わりに主役にする結果。ふるさと納税のページでは上限額を先に見せる */
      focus?: 'furusato';
    }
  | {
      kind: 'tax-catalog';
    }
  | {
      kind: 'tax-tool';
      tool: TaxToolId;
      /** 契約先のサイトに置く計算機。案内と PR を出さない */
      plain?: boolean;
    }
  | {
      kind: 'tax-diagnosis';
    }
  | {
      kind: 'situation-guide';
    }
  | {
      kind: 'world';
      world: WorldTool;
    };

const PAGE_DATA_ATTR = 'data-page';

export const readPageData = (root: HTMLElement): PageData | null => {
  const raw = root.getAttribute(PAGE_DATA_ATTR);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as PageData;
  } catch {
    return null;
  }
};
