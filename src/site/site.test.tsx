import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { buildPages } from './content';
import { calcGekkyu, GEKKYU_LIST, gekkyuPath, neighbors, NENSHU_LIST } from './pages';
import { formatYen } from '@utils';

const pages = buildPages({ method: '<p>m</p>', privacy: '<p>p</p>', support: '<p>{{CONTACT}}</p>' });

describe('検索から来る人のためのページ', () => {
  it('URL・タイトル・説明が重ならない', () => {
    for (const key of ['path', 'title', 'description'] as const) {
      expect(new Set(pages.map((p) => p[key])).size).toBe(pages.length);
    }
  });

  it('月給・年収のページがすべてある', () => {
    expect(pages.length).toBe(GEKKYU_LIST.length + NENSHU_LIST.length + 5);
  });

  it('URL は / で終わる（Cloudflare Pages の index.html と canonical をそろえる）', () => {
    for (const p of pages) expect(p.path).toMatch(/\/$/);
  });

  it('検索結果に出る説明が長すぎない', () => {
    for (const p of pages) expect(p.description.length).toBeLessThanOrEqual(170);
  });

  it('ページに書く手取りは計算機と同じ値', () => {
    const page = pages.find((p) => p.path === gekkyuPath(30))!;
    const html = renderToStaticMarkup(<>{page.top}</>);
    expect(html).toContain(`${formatYen(calcGekkyu(30).employee.takeHome.monthly)}円`);
    expect(page.app?.salary).toBe('30');
  });

  it('近い金額は自分を含まず、リストの端でも欠けない', () => {
    expect(neighbors(GEKKYU_LIST, 15)).toEqual([16, 17, 18]);
    expect(neighbors(GEKKYU_LIST, 30)).toEqual([27, 28, 29, 31, 32, 33]);
    expect(neighbors(GEKKYU_LIST, 100)).toEqual([85, 90, 95]);
  });
});
