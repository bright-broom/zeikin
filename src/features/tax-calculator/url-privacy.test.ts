import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { hasConditionsInUrl, inputsToQuery, readInputsFromUrl } from './hooks/useUrlState';
import { DEFAULT_EXTRA } from './inputs';
import type { ConditionInputs } from './inputs';

const base: ConditionInputs = {
  salary: '30', bonus: '', prefecture: '東京都', hasSocialInsurance: true, isCareInsured: false, extra: DEFAULT_EXTRA,
};
const at = (search: string, hash: string) => vi.stubGlobal('window', { location: { search, hash } });
afterEach(() => vi.unstubAllGlobals());

describe('計算の条件を外に送らない', () => {
  it('# に置いた条件を読み戻せる。以前の ? のリンクも読める', () => {
    const inputs: ConditionInputs = { ...base, salary: '45', extra: { ...DEFAULT_EXTRA, family: 'singleParentMother' } };
    const q = inputsToQuery(inputs).toString();
    at('', `#${q}`);
    expect(hasConditionsInUrl()).toBe(true);
    expect(readInputsFromUrl(base)).toMatchObject({ salary: '45', extra: { family: 'singleParentMother' } });
    at(`?${q}`, '');
    expect(readInputsFromUrl(base).salary).toBe('45');
    at('?utm_source=zenn', '#faq');
    expect(hasConditionsInUrl()).toBe(false);
    expect(readInputsFromUrl(base).salary).toBe('30');
  });

  it('GA4 に渡す URL から条件を取り除き、流入元だけ残す', () => {
    const location = { origin: 'https://example.com', pathname: '/tedori/', search: '?s=45&dis=2&fam=m&utm_source=zenn', hash: '#s=45' };
    const window: { location: typeof location; dataLayer?: ArrayLike<unknown>[] } = { location };
    runInNewContext(readFileSync('public/zk.js', 'utf8'), {
      window, URLSearchParams, URL,
      document: { currentScript: { getAttribute: (n: string) => (n === 'data-ga4' ? 'G-TEST' : null) }, addEventListener: () => undefined },
    });
    const calls = (window.dataLayer ?? []).map((a) => Array.from(a));
    expect(calls[0]).toEqual(['set', { page_location: 'https://example.com/tedori/?utm_source=zenn' }]);
    expect(calls.at(-1)?.slice(0, 2)).toEqual(['config', 'G-TEST']);
  });
});
