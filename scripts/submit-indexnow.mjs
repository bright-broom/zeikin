/*
 * dist/sitemap.xml の URL を IndexNow（Bing / Yahoo! / DuckDuckGo / Yandex / Naver 等）へ一括通知する。
 * 使い方: npm run seo:indexnow                … 直近2日に本文が変わったページだけ（sitemap の lastmod で選ぶ）
 *         npm run seo:indexnow -- --all       … 全ページ
 */
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const KEY = '8f3b2e7a9c1d4f6a0e5b8c2d7a4f1e9b';
const sitemap = readFileSync(join(root, 'dist', 'sitemap.xml'), 'utf8');
const since = new Date(Date.now() - 2 * 86_400_000).toISOString().slice(0, 10);
const urlList = [...sitemap.matchAll(/<loc>(.*?)<\/loc>\s*<lastmod>(.*?)<\/lastmod>/g)]
  .filter(([, , date]) => process.argv.includes('--all') || date >= since)
  .map((m) => m[1]);

if (urlList.length === 0) {
  throw new Error('dist/sitemap.xml に、送る URL がありません。npm run build の後に実行してください（全ページなら --all）。');
}

const origin = new URL(urlList[0]).origin;
const host = new URL(urlList[0]).host;
const keyLocation = `${origin}/${KEY}.txt`;

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key: KEY, keyLocation, urlList }),
});

const text = await res.text();
console.log(`IndexNow: status=${res.status} urls=${urlList.length} host=${host}${text ? ` body=${text}` : ''}`);
if (!res.ok) {
  process.exit(1);
}
