/*
 * サイトマップの URL を IndexNow（Bing・Yandex・Seznam など）に知らせる。公開したあとに手で動かす。
 *   node scripts/indexnow.mjs
 * 鍵は public/<鍵>.txt に置いてあり、その中身が鍵そのもの（IndexNow の決まり）。
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const keyFile = readdirSync(join(root, 'public')).find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (!keyFile) throw new Error('public/ に IndexNow の鍵のファイルがありません');
const key = readFileSync(join(root, 'public', keyFile), 'utf8').trim();

const site = process.env.SITE_URL ?? 'https://zeikin-tedori.pages.dev';
const sitemap = await (await fetch(`${site}/sitemap.xml`)).text();
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(site).host, key, keyLocation: `${site}/${keyFile}`, urlList }),
});
console.log(`IndexNow: ${urlList.length} 件を送信 → HTTP ${res.status}`);
