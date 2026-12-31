import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { renderSearch } from '../entry-server';
import { buildPages } from './content';
import { iconOf } from './pageIcon';
import { siblingsOf, treePaths } from './tree';

const texts = { method: '', policy: '', privacy: '', support: '' };
const index = JSON.parse(renderSearch(texts)) as { icons: [string, string][]; calc: number; pages: [string, string, string, number, 0 | 1, string, string, string][] };
const paths = new Set(buildPages(texts).map((p) => p.path));

describe('サイト内の検索（/search.json）', () => {
  it('地図にあるページが、名前・絵つきで1回ずつ入っている', () => {
    const found = index.pages.map((p) => p[0]);
    expect(new Set(found).size).toBe(found.length);
    expect(treePaths().filter((p) => p !== '/' && !found.includes(p))).toEqual([]);
    for (const [to, label, group, icon] of index.pages) {
      expect(paths.has(to), to).toBe(true);
      expect(label.length, to).toBeGreaterThan(0);
      expect(group.length, to).toBeGreaterThan(0);
      expect(index.icons[icon]?.[0].length, to).toBeGreaterThan(10);
    }
  });

  it('計算できるページに印があり、読みでも探せる', () => {
    const of = (to: string) => index.pages.find((p) => p[0] === to)!;
    expect(of('/keisan/')[4]).toBe(1);
    expect(of('/tedori/iryouhi-koujo/')[4]).toBe(1);
    expect(of('/shinkoku/kanpu/')[4]).toBe(0);
    expect(of('/zeikin/sozokuzei/')[7]).toContain('そうぞくぜい');
  });

  it('site.js が出す「よく使われるページ」は実在する', () => {
    const js = readFileSync(path.resolve(__dirname, '../../public/site.js'), 'utf8');
    const popular = [.../const POPULAR = \[([^\]]+)\]/.exec(js)![1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
    expect(popular.length).toBeGreaterThan(4);
    for (const p of popular) expect(paths.has(p), p).toBe(true);
  });
});

describe('隣のページと、ページの絵', () => {
  it('隣のページの並びに自分か、自分の上のページが入っていて、リンク先がある', () => {
    for (const to of ['/shinkoku/kanpu/', '/zeikin/sozokuzei/', '/tedori/nenshu-500man/', '/kakutei-shinkoku/etax/']) {
      const group = siblingsOf(to);
      expect(group?.items.length, to).toBeGreaterThan(1);
      for (const i of group!.items) expect(paths.has(i.path), i.path).toBe(true);
    }
    expect(siblingsOf('/zeikin/sozokuzei/')!.items.some((i) => i.path === '/zeikin/sozokuzei/')).toBe(true);
  });

  it('金額ごとのページは、1つ上のページと同じ絵を使う', () => {
    expect(iconOf('/tedori/nenshu-500man/')).toBe(iconOf('/tedori/nenshu/'));
    expect(iconOf('/navi/#ie')).toBe(iconOf('/navi/'));
  });
});
