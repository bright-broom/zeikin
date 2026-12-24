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

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const ssrDir = join(root, 'dist-ssr');

const { renderPages, renderEmbeds, SITE_URL } = await import(pathToFileURL(join(ssrDir, 'entry-server.js')).href);

const md = (name) => marked.parse(readFileSync(join(root, 'content', `${name}.md`), 'utf8'), { async: false });
const pages = renderPages({ method: md('keisan-houhou'), privacy: md('privacy'), support: md('support') });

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
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' }).format(new Date());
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
  let made = 0;
  for (const page of pages) {
    if (!page.og) continue;
    const png = await renderOg({ ...page.og, site: `${host}${page.path}` }, root);
    const file = join(dist, page.ogImage);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, png);
    made += 1;
  }
  console.log(`prerender: OGP 画像 ${made} 枚（${((Date.now() - started) / 1000).toFixed(1)} 秒）`);
}

// サイトマップ・robots.txt・llms.txt・404.html。URL は src/site/config.ts の SITE_URL（環境変数 VITE_SITE_URL）
const origin = SITE_URL;
// 実際の内容更新日をページ単位で管理するまでは lastmod を出さない。
// ビルド日時を使うと、変更していないページまで更新扱いになってしまう。
const changefreqFor = (priority) => (priority >= 0.9 ? 'weekly' : 'monthly');
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ...pages.map((p) => {
    const alts = p.alternates
      ? [
          `    <xhtml:link rel="alternate" hreflang="ja" href="${origin}${p.alternates.ja}" />`,
          `    <xhtml:link rel="alternate" hreflang="en" href="${origin}${p.alternates.en}" />`,
          ...(p.alternates['zh-Hans']
            ? [`    <xhtml:link rel="alternate" hreflang="zh-Hans" href="${origin}${p.alternates['zh-Hans']}" />`]
            : []),
          ...(p.alternates.ko
            ? [`    <xhtml:link rel="alternate" hreflang="ko" href="${origin}${p.alternates.ko}" />`]
            : []),
          ...(p.alternates.vi
            ? [`    <xhtml:link rel="alternate" hreflang="vi" href="${origin}${p.alternates.vi}" />`]
            : []),
          ...(p.alternates.pt
            ? [`    <xhtml:link rel="alternate" hreflang="pt" href="${origin}${p.alternates.pt}" />`]
            : []),
          `    <xhtml:link rel="alternate" hreflang="x-default" href="${origin}${p.alternates.en}" />`,
        ].join('\n')
      : '';
    return alts
      ? `  <url>\n    <loc>${origin}${p.path}</loc>\n    <changefreq>${changefreqFor(p.priority)}</changefreq>\n    <priority>${p.priority.toFixed(1)}</priority>\n${alts}\n  </url>`
      : `  <url><loc>${origin}${p.path}</loc><changefreq>${changefreqFor(p.priority)}</changefreq><priority>${p.priority.toFixed(1)}</priority></url>`;
  }),
  '</urlset>',
  '',
].join('\n');
writeFileSync(join(dist, 'sitemap.xml'), sitemap);
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);

// Google AdSense 用の ads.txt（VITE_ADSENSE_CLIENT が設定されている場合に自動生成）
const adsenseClient = (process.env.VITE_ADSENSE_CLIENT || '').trim();
if (adsenseClient) {
  const pubId = adsenseClient.replace(/^ca-/, '');
  writeFileSync(join(dist, 'ads.txt'), `google.com, ${pubId}, DIRECT, f08c47fec0942fa0\n`);
}

// AI検索クローラー・LLM 向けのサイト概要ファイル（llms.txt）
const llmsTxt = [
  '# ZEIKIN',
  '',
  '> 2026年（令和8年）の日本の税制・社会保険料率に対応した、給与・フリーランスの手取り計算機、日本に存在する全52法定税目一覧、および各種税金シミュレーター（消費税・贈与税・相続税・印紙税・自動車税・固定資産税）を提供する日本語 Web サイト。',
  '',
  '## 主なツール・ハブページ',
  `- [給与・手取り計算（トップ）](${origin}/): 月給・年収・賞与・47都道府県・フリーランス・普通徴収・各種控除対応`,
  `- [30秒パーソナライズ節税・手取り診断](${origin}/shindan/): 働き方・年収・目的から優先アクションTOP3を提案`,
  `- [日本に存在するすべての税金一覧（全52種＋法定外税）](${origin}/zeikin/): 国税・道府県税・市町村税の検索・絞り込み`,
  `- [節税・確定申告・転職・住宅ローン・暗号資産サービス比較ハブ](${origin}/hikaku/)`,
  `- [転職エージェント・スカウト比較](${origin}/hikaku/tenshoku/)`,
  `- [住宅ローンの選び方（金利と事務手数料の総額）](${origin}/hikaku/housing-loan/)`,
  `- [仮想通貨（暗号資産）の損益計算のやり方とツールの選び方](${origin}/hikaku/crypto/)`,
  `- [月給・年収別の手取り早見表](${origin}/tedori/)`,
  `- [ボーナス（賞与）の手取り計算と早見表](${origin}/tedori/bonus/)`,
  `- [年収の壁（106万円の壁の撤廃後の、週20時間・119万・130万・178万円）の比較](${origin}/tedori/nenshu-no-kabe/)`,
  `- [ボーナス1回の額別（10万〜200万円）の手取りと内訳](${origin}/tedori/bonus/50man/)`,
  `- [時給別（1,000円〜3,000円）の月収・年収・手取りと扶養内の時間](${origin}/tedori/jikyu-1200yen/)`,
  `- [副業の税金（20万円ルール・住民税普通徴収）](${origin}/tedori/fukugyo/)`,
  `- [フリーランス・個人事業主の手取り計算](${origin}/freelance/)`,
  `- [ふるさと納税の控除上限額と手取り計算](${origin}/tedori/furusato/)`,
  `- [確定申告（2026年分）の期限・必要な人・やり方まとめ](${origin}/kakutei-shinkoku/): 副業の所得別の税金、青色申告と白色申告の差`,
  `- [個人事業主・フリーランスのはじめての確定申告（2026年分・青色申告のやり方・必要書類）](${origin}/kakutei-shinkoku/kojin-jigyo/)`,
  `- [住宅ローン控除1年目の確定申告（2026年入居・必要書類・上限額）](${origin}/kakutei-shinkoku/jutaku-loan/)`,
  `- [副業の所得別の税金と確定申告の要否（年5万〜300万円）](${origin}/kakutei-shinkoku/fukugyo-50man/)`,
  `- [フリーランス年商別 青色申告65万円控除と白色申告の差](${origin}/kakutei-shinkoku/aoiro-500man/)`,
  `- [年収別ふるさと納税の上限額（家族構成別・200万〜2000万円）](${origin}/tedori/furusato/nenshu-500man/)`,
  `- [住民税の普通徴収（別払い）計算](${origin}/tedori/juminzei-futsuchoshu/)`,
  `- [新卒1年目の手取り計算](${origin}/tedori/shinsotsu/)`,
  '',
  '## 各種税金シミュレーター',
  `- [所得税の税率と計算](${origin}/zeikin/shotokuzei/)`,
  `- [住民税の計算・非課税の年収・いつから](${origin}/zeikin/juminzei/)`,
  `- [法人税の税率と計算](${origin}/zeikin/hojinzei/)`,
  `- [酒税（2026年10月から）](${origin}/zeikin/shuzei/)`,
  `- [たばこ税（2027年4月からの引き上げ）](${origin}/zeikin/tabakozei/)`,
  `- [消費税計算（10%・8%・税抜/税込・インボイス2割特例）](${origin}/zeikin/shohizei/)`,
  `- [贈与税計算（暦年課税・特例/一般）](${origin}/zeikin/zoyozei/)`,
  `- [相続税計算（基礎控除・配偶者軽減）](${origin}/zeikin/sozokuzei/)`,
  `- [印紙税計算（領収書・売買/請負契約書・電子契約非課税）](${origin}/zeikin/inshizei/)`,
  `- [自動車税（種別割）計算](${origin}/zeikin/jidoshazei-shubetsuwari/)`,
  `- [固定資産税・都市計画税計算](${origin}/zeikin/koteishisanzei/)`,
  `- [退職金の手取り・退職所得控除計算](${origin}/tedori/taishokukin/)`,
  `- [株・投資信託の税金と新NISA節税計算](${origin}/tedori/toushi-zeikin/)`,
  `- [年収と手取りから考える住宅ローンの借入額・毎月の返済額](${origin}/tedori/jutaku-yosan/)`,
  `- [金利の一覧（政策金利・預金・住宅ローン・国債・延滞税）](${origin}/kinri/)`,
  `- [全国の銀行一覧と預金金利（普通預金・定期1年）](${origin}/kinri/ginko/)`,
  `- [預金の利息の計算（税引後）](${origin}/kinri/risoku/)`,
  `- [住宅ローンの金利（変動金利・フラット35）](${origin}/kinri/jutaku-loan/)`,
  `- [住宅ローン控除（減税）13年間シミュレーター](${origin}/tedori/housing-loan/)`,
  `- [不動産取得税計算](${origin}/zeikin/fudosan-shutokuzei/)`,
  `- [登録免許税計算](${origin}/zeikin/toroku-menkyozei/)`,
  `- [仮想通貨（暗号資産）の税金計算](${origin}/tedori/crypto-tax/)`,
  `- [医療費控除の還付金シミュレーター](${origin}/tedori/iryouhi-koujo/)`,
  `- [確定申告が必要か30秒判定](${origin}/tedori/kakutei-shinkoku/)`,
  `- [iDeCo（イデコ）60歳までの累計節税シミュレーター](${origin}/tedori/ideco/)`,
  `- [職業別のiDeCo掛金の上限と年収別の節税額（会社員・公務員・自営業・専業主婦）](${origin}/tedori/ideco/kaishain/)`,
  `- [転職で年収が上がると手取りはいくら増えるか](${origin}/tedori/tenshoku/)`,
  `- [税金クレジットカード納付の損益分岐点計算](${origin}/tedori/tax-card-pay/)`,
  `- [個人事業主の法人化（法人成り）シミュレーション](${origin}/freelance/houjinka/)`,
  `- [家族構成別（独身・夫婦・子あり）年収手取り比較](${origin}/tedori/kazoku/nenshu-500man/)`,
  `- [47都道府県別の手取り・協会けんぽ健康保険料率](${origin}/tedori/prefecture/tokyo/)`,
  '',
  '## 計算方法と出典',
  `- [計算の方法と出典](${origin}/keisan-houhou/): 財務省・国税庁・協会けんぽ・厚生労働省・日本年金機構の一次資料に基づく2026年（令和8年）基準`,
  '',
  '## Global / Multilingual Pages (EN / ZH / KO / VI / PT)',
  `- [Japan Salary & Take-Home Pay Calculator (English)](${origin}/en/)`,
  `- [Complete List of All 52 Taxes in Japan (English)](${origin}/en/taxes/)`,
  `- [日本工资税后计算器 (简体中文)](${origin}/zh/)`,
  `- [일본 연봉 실수령액 계산기 (한국어)](${origin}/ko/)`,
  `- [Tính Lương Thực Nhận Tại Nhật Bản (Tiếng Việt)](${origin}/vi/)`,
  `- [Calculadora de Salário Líquido no Japão (Português)](${origin}/pt/)`,
  '',
].join('\n');
writeFileSync(join(dist, 'llms.txt'), llmsTxt);

// Cloudflare Pages 用カスタム 404 ページ
const notFoundHead = [
  '<title>ページが見つかりません｜ZEIKIN</title>',
  '<meta name="robots" content="noindex,follow" />',
].join('\n    ');
const notFoundBody = `<div class="site"><header class="masthead"><div class="masthead__top"><a class="masthead__name" href="/">ZEIKIN</a></div></header><main class="doc"><section class="doc__section"><h1 class="intro__title">ページが見つかりません</h1><p>お探しのページは移動または削除された可能性があります。</p><ul class="links"><li><a href="/">給与・手取り計算トップ</a></li><li><a href="/zeikin/">日本のすべての税金一覧</a></li><li><a href="/tedori/">手取り早見表</a></li></ul></section></main></div>`;
const notFoundHtml = template
  .replace(/<!--head:start-->[\s\S]*?<!--head:end-->/, notFoundHead)
  .replace('<div id="root"></div>', notFoundBody)
  .replace(/\s*<script type="module"[^>]*><\/script>/g, '')
  .replace(/\s*<link rel="modulepreload"[^>]*>/g, '');
writeFileSync(join(dist, '404.html'), notFoundHtml);

rmSync(ssrDir, { recursive: true, force: true });
console.log(`prerender: ${pages.length} ページ、sitemap.xml、robots.txt、llms.txt、404.html を書き出しました（${origin}）`);
