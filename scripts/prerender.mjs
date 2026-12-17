/*
 * ビルドの最後に、すべてのページを HTML に書き出す。
 *   1. vite build           → dist/（ブラウザ用。dist/index.html がひな形）
 *   2. vite build --ssr     → dist-ssr/entry-server.js（ページの HTML を作る関数）
 *   3. このスクリプト        → dist/<ページ>/index.html、sitemap.xml、robots.txt
 * 検索エンジンや SNS は JavaScript を動かさずに HTML を読むことが多いので、中身の入った HTML を配る。
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { marked } from 'marked';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const ssrDir = join(root, 'dist-ssr');

const { renderPages, SITE_URL } = await import(pathToFileURL(join(ssrDir, 'entry-server.js')).href);

const md = (name) => marked.parse(readFileSync(join(root, 'content', `${name}.md`), 'utf8'), { async: false });
const pages = renderPages({ method: md('keisan-houhou'), privacy: md('privacy'), support: md('support') });

const template = readFileSync(join(dist, 'index.html'), 'utf8');
if (!template.includes('<!--head:start-->') || !template.includes('<div id="root"></div>')) {
  throw new Error('dist/index.html にページを差し込む目印がありません');
}

for (const page of pages) {
  let html = template
    .replace(/<!--head:start-->[\s\S]*?<!--head:end-->/, page.head)
    .replace('<div id="root"></div>', page.body);
  // 計算機のないページは JavaScript を読まない（文章だけなので要らない）
  if (!page.hasApp) {
    html = html.replace(/\s*<script type="module"[^>]*><\/script>/g, '').replace(/\s*<link rel="modulepreload"[^>]*>/g, '');
  }
  const file = join(dist, page.path, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

// サイトマップと robots.txt。URL は src/site/config.ts の SITE_URL（環境変数 VITE_SITE_URL）
const origin = SITE_URL;
const today = new Date().toISOString().slice(0, 10);
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...pages.map(
    (p) => `  <url><loc>${origin}${p.path}</loc><lastmod>${today}</lastmod><priority>${p.priority.toFixed(1)}</priority></url>`,
  ),
  '</urlset>',
  '',
].join('\n');
writeFileSync(join(dist, 'sitemap.xml'), sitemap);
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);

rmSync(ssrDir, { recursive: true, force: true });
console.log(`prerender: ${pages.length} ページ、sitemap.xml、robots.txt を書き出しました（${origin}）`);
