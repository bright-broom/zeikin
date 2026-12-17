/*
 * App Store 用のスクリーンショット（6.9インチ 1320×2868）を作る。
 *   npm run build:app && (cd dist-app && python3 -m http.server 4174) &
 *   npm i --no-save puppeteer-core
 *   CHROME=/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome node store/ios/tools/screenshots.mjs
 */
import puppeteer from 'puppeteer-core';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const FRAME = join(here, 'frame.html');
const OUT = join(here, '..', 'screenshots', 'ja');
const app = 'http://localhost:4174/';
const scenes = [
  ['01', '月給を入れるだけで\n手取りがすぐわかる', '2026年（令和8年）の税率・保険料率', '?s=30&pref=東京都', '.slip', 0],
  ['02', '税金と社会保険料を\n給与明細の形で', '所得税・住民税・健康保険・厚生年金・雇用保険', '?s=30&pref=東京都', '.slip', 330],
  ['03', '1万円の昇給で\n手取りはいくら増える？', '月給10万〜120万円の内訳を図で', '?s=30&pref=東京都', '.curve', -10],
  ['04', '会社が払っている額まで\n見える', '社会保険料の会社負担・労災保険・拠出金', '?s=30&pref=東京都', '.employer', -10],
  ['05', '都道府県と年齢の\n違いにも対応', '協会けんぽの都道府県別の保険料率', '?s=45&b=90&pref=大阪府&care=1', '.conditions', -10],
  ['06', 'CSV・Excel で\n書き出して共有', '通信なし。入れた金額は端末の外に送りません', '?s=30&pref=東京都', '.export', -10],
];
const browser = await puppeteer.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] });
for (const [id, t, s, query, sel, offset] of scenes) {
  const page = await browser.newPage();
  await page.evaluateOnNewDocument(() => { window.Capacitor = { isNativePlatform: () => true }; });
  await page.setViewport({ width: 440, height: 956, deviceScaleFactor: 3 });
  const u = app + query;
  await page.goto(`file://${FRAME}?t=${encodeURIComponent(t)}&s=${encodeURIComponent(s)}&u=${encodeURIComponent(u)}`, { waitUntil: 'networkidle0' });
  const frame = page.frames().find((f) => f.url().startsWith(app));
  await frame.waitForSelector(sel);
  await frame.evaluate((sel, offset) => {
    const el = document.querySelector(sel);
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY + offset);
    document.querySelector('.dock')?.remove();
  }, sel, offset);
  await new Promise((r) => setTimeout(r, 500));
  await page.screenshot({ path: join(OUT, `iphone69-${id}.png`) });
  await page.close();
}
await browser.close();
console.log('done');
