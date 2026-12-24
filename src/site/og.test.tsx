import { describe, expect, it } from 'vitest';
import { renderPages } from '../entry-server';

const pages = renderPages({ method: '<p>m</p>', policy: '<p>u</p>', privacy: '<p>p</p>', support: '<p>{{CONTACT}}</p>' });

describe('ページ別の OGP 画像', () => {
  it('日本語・英語・ポルトガル語のページは自分の画像を指し、og:image と twitter:image が同じ', () => {
    for (const page of pages) {
      const og = page.head.match(/property="og:image" content="([^"]+)"/)?.[1];
      const tw = page.head.match(/name="twitter:image" content="([^"]+)"/)?.[1];
      expect(og).toBe(tw);
      if (['ja', 'en', 'pt'].includes(page.lang)) {
        expect(page.og, page.path).not.toBeNull();
        expect(page.ogImage).toBe(`${page.path}ogp.png`);
        expect(og?.endsWith(page.ogImage)).toBe(true);
      } else {
        // 同梱の書体にない字（ハングル・簡体字・ベトナム語の声調記号）のページは共通の画像
        expect(page.og).toBeNull();
        expect(page.ogImage).toBe('/og.png');
      }
    }
  });

  it('画像の見出しが空でなく、金額のページは数字を載せる', () => {
    for (const page of pages) if (page.og) expect(page.og.title.length).toBeGreaterThan(0);
    const gekkyu = pages.find((p) => p.path === '/tedori/gekkyu-30man/')!;
    expect(gekkyu.og?.figure).toMatch(/万円/);
    expect(gekkyu.og?.bar?.takeHome).toBeGreaterThan(0);
  });

  it('日本語以外のタイトルに「年」が混ざらない', () => {
    for (const page of pages.filter((p) => ['en', 'pt', 'vi', 'ko'].includes(p.lang))) {
      expect(page.head.match(/<title>([^<]*)/)?.[1], page.path).not.toContain('年');
    }
  });
});
