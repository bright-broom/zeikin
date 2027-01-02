/*
 * ビルドの最後に、すべてのページを HTML に書き出す。
 *   1. vite build           → dist/（ブラウザ用。dist/index.html がひな形）
 *   2. vite build --ssr     → dist-ssr/entry-server.js（ページの HTML を作る関数）
 *   3. このスクリプト        → dist/<ページ>/index.html、sitemap.xml、robots.txt
 * 検索エンジンや SNS は JavaScript を動かさずに HTML を読むことが多いので、中身の入った HTML を配る。
 */
import { appendFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { marked } from 'marked';
import { renderOg } from './og.mjs';
import { datePages } from './page-dates.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const ssrDir = join(root, 'dist-ssr');

const { renderPages, renderEmbeds, renderDataFiles, renderLlms, renderSearch, PAGE_DATE, PAGE_DATE_JA, SITE_URL } = await import(pathToFileURL(join(ssrDir, 'entry-server.js')).href);

const md = (name) => marked.parse(readFileSync(join(root, 'content', `${name}.md`), 'utf8'), { async: false });
const texts = { method: md('keisan-houhou'), policy: md('unei'), privacy: md('privacy'), support: md('support') };
const pages = renderPages(texts);
writeFileSync(join(dist, 'search.json'), renderSearch(texts));

// 最終更新日。本文が前の記録と違うページだけ、今日の日付にする（scripts/page-dates.mjs）
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' }).format(new Date());
const datesFile = join(root, 'scripts', 'page-dates.json');
const dates = datePages(pages, JSON.parse(readFileSync(datesFile, 'utf8')), today);
writeFileSync(datesFile, `{\n${Object.entries(dates).map(([path, d]) => `  ${JSON.stringify(path)}: ${JSON.stringify(d)}`).join(',\n')}\n}\n`);
const jaDate = (d) => d.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, '$1年$2月$3日');
const withDate = (html, d) => html.replaceAll(PAGE_DATE_JA, jaDate(d)).replaceAll(PAGE_DATE, d);
for (const page of pages) {
  const { date } = dates[page.path];
  page.date = date;
  page.head = withDate(page.head, date);
  page.body = withDate(page.body, date);
}

// 見た目の指定（CSS）は HTML に直接入れる。検索から来た人の1ページ目で、取りに行く往復の分だけ早く文字が出る
const template = readFileSync(join(dist, 'index.html'), 'utf8').replace(
  /<link rel="stylesheet"[^>]*href="\/(assets\/[^"]+\.css)"[^>]*>/,
  (_, file) => `<style>${readFileSync(join(dist, file), 'utf8').trim()}</style>`,
);
if (!template.includes('<style>')) throw new Error('dist/index.html に CSS のリンクがありません');
if (!template.includes('<!--head:start-->') || !template.includes('<div id="root"></div>')) {
  throw new Error('dist/index.html にページを差し込む目印がありません');
}

// ページの部品（src/main.tsx の loadView）を、main.tsx が動き出す前に読み始める。
// 画面を描くのに要る CSS と回線を取り合わないよう、優先度は下げる
const manifestFile = join(dist, '.vite', 'manifest.json');
const manifest = JSON.parse(readFileSync(manifestFile, 'utf8'));
const entryOf = {
  calculator: 'src/App.tsx',
  'tax-catalog': 'src/features/tax-catalog/index.ts',
  'tax-tool': 'src/features/tax-calculators/index.ts',
  'tax-diagnosis': 'src/features/tax-diagnosis/index.ts',
  'situation-guide': 'src/features/situation-guide/index.ts',
  world: 'src/features/world-tools/index.ts',
};
const filesFor = (key, seen = new Set()) => {
  const chunk = manifest[key];
  if (!chunk) throw new Error(`manifest に ${key} がありません`);
  if (seen.has(chunk.file)) return seen;
  seen.add(chunk.file);
  for (const next of chunk.imports ?? []) filesFor(next, seen);
  return seen;
};
const preloadOf = Object.fromEntries(
  Object.entries(entryOf).map(([kind, key]) => [
    kind,
    [...filesFor(key)].filter((f) => !template.includes(f)).map((f) => `<link rel="modulepreload" fetchpriority="low" crossorigin href="/${f}">`),
  ]),
);
rmSync(join(dist, '.vite'), { recursive: true });

for (const page of pages) {
  const kind = page.body.match(/data-page="\{&quot;kind&quot;:&quot;([a-z-]+)&quot;/)?.[1];
  let html = template
    .replace('<html lang="ja">', `<html lang="${page.lang || 'ja'}">`)
    .replace(/<!--head:start-->[\s\S]*?<!--head:end-->/, () => [page.head, ...(kind ? preloadOf[kind] : [])].join('\n    '))
    .replace('<div id="root"></div>', page.body);
  // 計算機のないページは JavaScript を読まない（文章だけなので要らない）
  if (!page.hasApp) {
    html = html.replace(/\s*<script type="module"[^>]*><\/script>/g, '').replace(/\s*<link rel="modulepreload"[^>]*>/g, '');
  }
  const file = join(dist, page.path, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

// 契約先のサイトに置く計算機（/embed/<番号>/<計算機>/）。契約先は環境変数 EMBED_CLIENTS で渡す（公開リポジトリに書かない）
const embeds = renderEmbeds(process.env.EMBED_CLIENTS, today);
for (const page of embeds.pages) {
  // 契約先の色がひな形の <style> に負けないよう、head の最後に入れる
  const html = template
    .replace(/\s*<!--head:start-->[\s\S]*?<!--head:end-->/, '')
    .replace('</head>', () => `  ${[page.head, ...preloadOf['tax-tool']].join('\n    ')}\n  </head>`)
    .replace('<div id="root"></div>', () => page.body);
  const file = join(dist, page.path, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}
appendFileSync(join(dist, '_headers'), `\n${embeds.headers}`);

// ページ別の OGP 画像（<ページ>/ogp.png）。VITE_SKIP_OG=1 で省ける（手元で急ぐとき）
if (process.env.VITE_SKIP_OG !== '1') {
  const host = SITE_URL.replace(/^https?:\/\//, '');
  const started = Date.now();
  const targets = pages.filter((p) => p.og);
  const CONCURRENCY = 8;
  for (let i = 0; i < targets.length; i += CONCURRENCY) {
    await Promise.all(
      targets.slice(i, i + CONCURRENCY).map(async (page) => {
        const png = await renderOg({ ...page.og, site: `${host}${page.path}` }, root);
        const file = join(dist, page.ogImage);
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, png);
      }),
    );
  }
  console.log(`prerender: OGP 画像 ${targets.length} 枚（${((Date.now() - started) / 1000).toFixed(1)} 秒）`);
}

// サイトマップ・robots.txt・llms.txt・404.html。URL は src/site/config.ts の SITE_URL（環境変数 VITE_SITE_URL）
const origin = SITE_URL;
// lastmod は、本文が変わった日（page-dates.json）。ビルドした日ではない
const changefreqFor = (priority) => (priority >= 0.9 ? 'weekly' : 'monthly');
const HREFLANGS = ['ja', 'en', 'zh-Hans', 'ko', 'vi', 'pt'];
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ...pages.filter((p) => p.listed).map((p) => {
    const alts = p.alternates
      ? [
          ...HREFLANGS.filter((lang) => p.alternates[lang]).map(
            (lang) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${origin}${p.alternates[lang]}" />`,
          ),
          `    <xhtml:link rel="alternate" hreflang="x-default" href="${origin}${p.alternates.en}" />`,
        ].join('\n')
      : '';
    return alts
      ? `  <url>\n    <loc>${origin}${p.path}</loc>\n    <lastmod>${p.date}</lastmod>\n    <changefreq>${changefreqFor(p.priority)}</changefreq>\n    <priority>${p.priority.toFixed(1)}</priority>\n${alts}\n  </url>`
      : `  <url><loc>${origin}${p.path}</loc><lastmod>${p.date}</lastmod><changefreq>${changefreqFor(p.priority)}</changefreq><priority>${p.priority.toFixed(1)}</priority></url>`;
  }),
  '</urlset>',
  '',
].join('\n');
writeFileSync(join(dist, 'sitemap.xml'), sitemap);
// AI の検索と、利用者の質問に答えるための取得は、名前を挙げて許可する（docs/seo.md「AI の検索」）。
// 名前のないものは * の許可が当たる
const AI_AGENTS = [
  'OAI-SearchBot', 'ChatGPT-User', // OpenAI
  'Claude-SearchBot', 'Claude-User', // Anthropic
  'PerplexityBot', 'Perplexity-User',
  'Bingbot', // Bing と Copilot
  'Googlebot', // Google 検索と AI による概要
  'Applebot', 'DuckAssistBot', 'MistralAI-User',
];
writeFileSync(
  join(dist, 'robots.txt'),
  ['User-agent: *', 'Allow: /', '', ...AI_AGENTS.map((a) => `User-agent: ${a}`), 'Allow: /', '', `Sitemap: ${origin}/sitemap.xml`, ''].join('\n'),
);

// Google AdSense 用の ads.txt（VITE_ADSENSE_CLIENT が設定されている場合に自動生成）
const adsenseClient = (process.env.VITE_ADSENSE_CLIENT || '').trim();
if (adsenseClient) {
  const pubId = adsenseClient.replace(/^ca-/, '');
  writeFileSync(join(dist, 'ads.txt'), `google.com, ${pubId}, DIRECT, f08c47fec0942fa0\n`);
}

// 主な表の CSV と、サイトの概要（llms.txt）・まとめ（llms-full.txt）。中身は src/site/data-files.ts
mkdirSync(join(dist, 'data'), { recursive: true });
for (const file of renderDataFiles()) writeFileSync(join(dist, file.path), file.body);
const llms = renderLlms(pages.map((p) => p.date).sort().at(-1));
writeFileSync(join(dist, 'llms.txt'), llms.index);
writeFileSync(join(dist, 'llms-full.txt'), llms.full);

// Cloudflare Pages 用カスタム 404 ページ
const notFoundHead = [
  '<title>ページが見つかりません｜ZEIKIN</title>',
  '<meta name="robots" content="noindex,follow" />',
  '<script defer src="/site.js?v=1"></script>',
].join('\n    ');
// 頭と下のメニューは、ほかのページと同じものを使う（検索でそのまま探せるようにするため）
const sample = pages.find((p) => p.path === '/unei/').body;
const chrome = sample.slice(sample.indexOf('<header'), sample.indexOf('<div class="lede'));
const notFoundBody = `<div class="site">${chrome}<main class="doc"><section class="doc__section"><h1 class="intro__title">ページが見つかりません</h1><p>ページが移動したか、なくなった可能性があります。上の「さがす」に言葉を入れると、近いページが見つかります。</p><ul class="links"><li><a href="/">給与・手取り計算トップ</a></li><li><a href="/zeikin/">日本のすべての税金一覧</a></li><li><a href="/tedori/">手取り早見表</a></li></ul></section></main></div>`;
const notFoundHtml = template
  .replace(/<!--head:start-->[\s\S]*?<!--head:end-->/, notFoundHead)
  .replace('<div id="root"></div>', notFoundBody)
  .replace(/\s*<script type="module"[^>]*><\/script>/g, '')
  .replace(/\s*<link rel="modulepreload"[^>]*>/g, '');
writeFileSync(join(dist, '404.html'), notFoundHtml);

rmSync(ssrDir, { recursive: true, force: true });
console.log(`prerender: ${pages.length} ページ（検索の対象は ${pages.filter((p) => p.listed).length}）、sitemap.xml、robots.txt、llms.txt、CSV、404.html を書き出しました（${origin}）`);
