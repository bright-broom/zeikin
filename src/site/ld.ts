/*
 * 全ページに入れる構造化データ。運営者・サイト・ページを @id でつなぐ。
 * 画面に出ていることだけを書く（評価・資格・監修者など、ないものは書かない）。
 */
import { absoluteUrl, SITE_NAME, SITE_URL } from './config';

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/** 最終更新日の入る場所。scripts/prerender.mjs が、本文が変わった日に置き換える */
export const PAGE_DATE = '__PAGE_DATE__';
/** 画面に出す日付（日本語のページは「2026年12月24日」、ほかは 2026-12-24） */
export const PAGE_DATE_JA = '__PAGE_DATE_JA__';

const organization = {
  '@type': 'Organization',
  '@id': ORG_ID,
  name: 'BrightBroom',
  url: `${SITE_URL}/unei/`,
  logo: { '@type': 'ImageObject', url: `${SITE_URL}/icon-512.png`, width: 512, height: 512 },
  publishingPrinciples: `${SITE_URL}/unei/`,
};

/** タグを除く。`<` で区切るので、結果に `<` は残らない */
const textOf = (html: string) =>
  html
    .split('<')
    .map((part, i) => (i === 0 ? part : part.slice(part.indexOf('>') + 1)))
    .join('');

const decode = (s: string) => textOf(s).replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, '&').trim();

/** 本文の「出典：」に並ぶ外部リンク */
export const citationsIn = (html: string) => {
  const seen = new Map<string, string>();
  for (const [, note] of html.matchAll(/<p class="doc__note">\s*出典：([\s\S]*?)<\/p>/g)) {
    for (const [, href, label] of note.matchAll(/<a href="(https:\/\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/g)) seen.set(decode(href), decode(label));
  }
  return [...seen].map(([url, name]) => ({ '@type': 'CreativeWork', name, url }));
};

export const pageLd = (page: { path: string; title: string; description: string; lang: string; image: string; html: string }) => {
  const url = absoluteUrl(page.path);
  const citation = citationsIn(page.html);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      organization,
      ...(page.path === '/' ? [] : [{ '@type': 'WebSite', '@id': WEBSITE_ID, name: SITE_NAME, url: `${SITE_URL}/`, publisher: { '@id': ORG_ID } }]),
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: page.title,
        description: page.description,
        inLanguage: page.lang,
        dateModified: PAGE_DATE,
        isPartOf: { '@id': WEBSITE_ID },
        publisher: { '@id': ORG_ID },
        primaryImageOfPage: { '@type': 'ImageObject', url: page.image, width: 1200, height: 630 },
        ...(citation.length ? { citation } : {}),
      },
    ],
  };
};
