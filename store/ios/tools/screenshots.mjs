/*
 * App Store 用のスクリーンショット（6.9インチ 1320×2868）を作る。
 *   npm run build:app && (cd dist-app && python3 -m http.server 4174) &
 *   npm i --no-save puppeteer-core
 *   CHROME=/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome node store/ios/tools/screenshots.mjs
 */
import puppeteer from 'puppeteer-core';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const FRAME = readFileSync(join(here, 'frame.html'), 'utf8');
const OUT = join(here, '..', 'screenshots', 'ja');
const app = 'http://localhost:4174/';
// 枠をアプリと同じ場所（オリジン）から出す。file:// から出すと中のアプリが別プロセスで描かれ、3倍の指定が効かず縮んで写る
const frameUrl = `${app}__frame.html`;
// [番号, 見出し, 補足, 条件, 見せる場所, 位置の調整, 先に押すボタンやタブ]
const scenes = [
  ['01', '月給を入れるだけで\n手取りがすぐわかる', '2026年（令和8年）の税率・保険料率', '#s=30&pref=東京都', '.slip', -10],
  ['02', '税金と社会保険料を\n給与明細の形で', '所得税・住民税・健康保険・厚生年金・雇用保険', '#s=30&pref=東京都', '.slip', 330],
  ['03', '昇給すると\n手取りはいくら増える？', '年収の変化から、毎月と年間の差を計算', '#s=30&pref=東京都', '.tabs', -10, '昇給'],
  ['04', '会社が払っている額まで\n見える', '社会保険料の会社負担・労災保険・拠出金', '#s=30&pref=東京都', '.tabs', -10, '会社負担'],
  ['05', 'フリーランスの\n手取りも計算できる', '売上と経費から、税金と国民健康保険・国民年金', '#s=60&pref=東京都', '.slip', -10, 'フリーランス'],
  ['06', 'CSV・Excel で\n書き出して共有', '通信なし。入れた金額は端末の外に送りません', '#s=30&pref=東京都', '.tabs', -10, '保存'],
];
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME ?? '/usr/bin/google-chrome',
  args: ['--no-sandbox'],
});
for (const [id, t, s, query, sel, offset, press] of scenes) {
  const page = await browser.newPage();
  await page.evaluateOnNewDocument(() => { window.Capacitor = { isNativePlatform: () => true }; });
  await page.setViewport({ width: 440, height: 956, deviceScaleFactor: 3 });
  const u = app + query;
  await page.setRequestInterception(true);
  page.on('request', (req) =>
    req.url().startsWith(frameUrl) ? req.respond({ contentType: 'text/html; charset=utf-8', body: FRAME }) : req.continue(),
  );
  await page.goto(`${frameUrl}?t=${encodeURIComponent(t)}&s=${encodeURIComponent(s)}&u=${encodeURIComponent(u)}`, { waitUntil: 'networkidle0' });
  const frame = page.frames().find((f) => f !== page.mainFrame());
  await frame.waitForSelector(sel);
  if (press) {
    const target = await frame.evaluateHandle(
      (name) => [...document.querySelectorAll('button, [role="tab"], [role="radio"]')].find((el) => el.textContent.trim() === name),
      press,
    );
    await target.evaluate((el) => el.click());
    await new Promise((r) => setTimeout(r, 600));
  }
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
