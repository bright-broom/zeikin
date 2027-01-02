import { StrictMode } from 'react';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import App from './App.tsx';
import { TaxCatalog } from '@features/tax-catalog';
import { MultiTaxCalculator } from '@features/tax-calculators';
import { SituationGuide } from '@features/situation-guide';
import { TaxDiagnosis } from '@features/tax-diagnosis';
import { WorldTools } from '@features/world-tools';
import { buildPages, SiteFooter, SiteHeader } from './site/content';
import type { OgSpec, TextSources } from './site/content';
import { absoluteUrl, ADSENSE_CLIENT, ADSENSE_SLOT, APP_STORE_ID, BING_VERIFICATION, CF_ANALYTICS_TOKEN, GA4_ID, GSC_VERIFICATION, SITE_NAME, SITE_URL } from './site/config';
import { CalcContext, PathContext, Peers, ReadNext, Siblings } from './site/blocks';
import { rowIcon } from './site/rowIcons';
import { renderSearchIndex } from './site/search-index';
import { AREAS } from './site/tree';
import { PAGE_DATE, PAGE_DATE_JA, pageLd } from './site/ld';
import { NENSHU_LIST, POLICY_PATH } from './site/pages';
import { buildPeers, buildUnlisted, listedAlternates } from './site/indexing';
import { PREFECTURES, TAX_YEAR, TAX_YEAR_LABEL } from '@domain/tax';
import { DEMO_CLIENT, EMBED_TOOLS, embedHeaders, embedPath, parseEmbedClients } from './site/embeds';
import { CalendarClock, ShieldCheck } from '@icons';
import type { PageData } from './pageData';

/*
 * ビルドのときだけ使う入口（vite build --ssr）。scripts/prerender.mjs が呼び、ページごとの HTML の部品を受け取る。
 */

const escapeAttr = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** JSON-LD を script に入れるとき、</script> で途切れないようにする */
const safeJson = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c');

/** タグを除いた文字だけを、属性に入れられる形で返す。`<` で区切るので、結果に `<` は残らない */
const attrText = (html: string) =>
  html
    .split('<')
    .map((part, i) => (i === 0 ? part : part.slice(part.indexOf('>') + 1)))
    .join('')
    .replace(/"/g, '&quot;');

/** 行の見出しに付ける絵。半分ほどしか付かない表や、同じ絵が続く表には付けない */
const rowIconsFor = (body: string): string[] | null => {
  const labels = [...body.matchAll(/<th scope="row"[^>]*>([\s\S]*?)<\/th>/g)].map((m) => attrText(m[1]));
  const icons = labels.map(rowIcon);
  const found = icons.filter((i) => i !== null);
  if (labels.length < 3 || found.length < labels.length * 0.6 || new Set(found).size < found.length * 0.7) return null;
  return icons.map((Icon) => `<span class="rowicon">${Icon ? renderToStaticMarkup(<Icon size={30} aria-hidden="true" />) : ''}</span>`);
};

/** 文章の表は、スマホで1行ずつのカードにする（app.css）。列の名前をマスごとに持たせておく */
const labelCells = (html: string) =>
  html.replace(/<table class="doc__table tax-nonstat">[\s\S]*?<\/table>/g, (table) => {
    const heads = [...table.matchAll(/<th scope="col"[^>]*>([\s\S]*?)<\/th>/g)].map((m) => attrText(m[1]));
    return table.replace(/<tbody>[\s\S]*<\/tbody>/, (raw) => {
      const icons = rowIconsFor(raw);
      let n = 0;
      const body = icons ? raw.replace(/<th scope="row"([^>]*)>([\s\S]*?)<\/th>/g, (_, attrs: string, inner: string) => `<th scope="row"${attrs}><span class="rowhead">${icons[n++]}<span>${inner}</span></span></th>`) : raw;
      return body.replace(/<tr[^>]*>[\s\S]*?<\/tr>/g, (row) => {
        let i = 0;
        return row.replace(/<(th|td)(?=[ >])/g, (tag, name: string) => {
          const label = heads[i++];
          return name === 'td' && label && !row.includes(`${tag} data-label=`) ? `${tag} data-label="${label}"` : tag;
        });
      });
    });
  });

/** 見出しが3つ以上あるページに目次を置く。パソコンは本文の横、スマホは本文の前（signs.css）。入口のページには付けない */
const addToc = (html: string, path: string): string => {
  const heads = [...html.matchAll(/<h2 class="doc__title">[\s\S]*?<\/h2>/g)];
  // 入口が並ぶだけのページは、絵がそのまま目次になる
  const signs = html.split('doc__section--signs').length - 1;
  if (heads.length < 3 || signs >= heads.length / 2 || path === '/' || AREAS.some((a) => a.path === path)) return html;
  const items: { id: string; label: string }[] = [];
  // id は、見出しの入った区画に付ける。区画にすでに id があれば、それを使う
  const body = html.replace(/<section class="([^"]*)"(?: id="([^"]*)")?>((?:(?!<section)[\s\S])*?<h2 class="doc__title">)([\s\S]*?)(<\/h2>)/g, (_, cls: string, own: string | undefined, before: string, title: string, close: string) => {
    const id = own ?? `s${items.length + 1}`;
    items.push({ id, label: attrText(title).trim() });
    return `<section class="${cls}" id="${id}">${before}${title}${close}`;
  });
  if (items.length < 3) return html;
  const toc = `<nav class="toc" aria-label="このページの内容"><p>このページの内容</p><ol>${items.map((i) => `<li><a href="#${i.id}">${i.label}</a></li>`).join('')}</ol></nav>`;
  return body.replace('<div class="read">', (tag) => tag + toc);
};

export type SiteLang = 'ja' | 'en' | 'zh-Hans' | 'ko' | 'vi' | 'pt';

export interface PageAlternates {
  ja: string;
  en: string;
  'zh-Hans'?: string;
  ko?: string;
  vi?: string;
  pt?: string;
}

export interface RenderedPage {
  path: string;
  lang: SiteLang;
  alternates?: PageAlternates;
  /** 検索エンジンに登録してもらうページか（src/site/indexing.ts）。false はサイトマップに載せない */
  listed: boolean;
  priority: number;
  head: string;
  body: string;
  hasApp: boolean;
  /** ページ別の OGP 画像。null のページは共通の /og.png を使う */
  og: OgSpec | null;
  /** OGP 画像の URL のパス（/og.png または <ページ>/ogp.png） */
  ogImage: string;
}

/** ページ別の画像を作る言語（同梱の書体で描ける字だけのもの）。韓国語・ベトナム語・簡体字は共通の画像 */
const OG_LANGS: SiteLang[] = ['ja', 'en', 'pt'];

/** 説明文の最初の 1文（長ければ切る） */
const firstSentence = (text: string, lang: SiteLang) => {
  const first = (lang === 'ja' ? text.split('。')[0] : text.split(/\.\s/)[0]).trim();
  const max = lang === 'ja' ? 46 : 90;
  return first.length > max ? `${first.slice(0, max - 1)}…` : first;
};

const defaultOg = (title: string, description: string, lang: SiteLang): OgSpec => ({
  kicker: lang === 'ja' ? `${TAX_YEAR_LABEL}の税制` : `Japan Tax ${TAX_YEAR}`,
  title: title.split(/[｜|]/)[0].trim(),
  note: firstSentence(description, lang),
});

const OG_LOCALE: Record<SiteLang, string> = {
  ja: 'ja_JP',
  en: 'en_US',
  'zh-Hans': 'zh_CN',
  ko: 'ko_KR',
  vi: 'vi_VN',
  pt: 'pt_BR',
};

export interface RenderedEmbeds {
  pages: { path: string; head: string; body: string }[];
  headers: string;
}

/** 契約先のサイトに置く計算機。広告・解析・サイトの案内を入れず、検索にも出さない */
export const renderEmbeds = (raw: string | undefined, today: string): RenderedEmbeds => {
  const clients = [DEMO_CLIENT, ...parseEmbedClients(raw, today)];
  return {
    headers: clients.map(embedHeaders).join('\n'),
    pages: clients.flatMap((client) =>
      client.tools.map((tool) => {
        const data: PageData = { kind: 'tax-tool', tool, plain: true };
        const app = renderToString(
          <StrictMode>
            <MultiTaxCalculator tool={tool} plain />
          </StrictMode>,
        );
        const logo = client.logo ? renderToStaticMarkup(<img className="embed__logo" src={client.logo.src} alt={client.logo.alt} />) : '';
        const foot = renderToStaticMarkup(
          <footer className="embed__foot">
            {client.cta && (
              <a className="embed__cta" href={client.cta.href} target="_blank" rel="noopener noreferrer">
                {client.cta.label}
              </a>
            )}
            <p>
              一般的な条件での目安です。実際の税額は、税務署か税理士に確認してください。
              {client.credit !== false && (
                <>
                  {' '}
                  提供：
                  <a href={SITE_URL} target="_blank" rel="noopener noreferrer">
                    {SITE_NAME}
                  </a>
                </>
              )}
            </p>
          </footer>,
        );
        return {
          path: embedPath(client.id, tool),
          head: [
            `<title>${EMBED_TOOLS[tool]}の計算</title>`,
            '<meta name="robots" content="noindex" />',
            ...(client.color ? [`<style>:root{--ai:${client.color}}</style>`] : []),
            '<script defer src="/embed-frame.js"></script>',
          ].join('\n    '),
          body: `<div class="embed"${client.until ? ` data-until="${client.until}"` : ''}>${logo}<div id="root" data-page="${escapeAttr(JSON.stringify(data))}">${app}</div>${foot}</div>`,
        };
      }),
    ),
  };
};

const DATE_LABEL: Record<SiteLang, string> = {
  ja: '最終更新：',
  en: 'Last updated: ',
  'zh-Hans': '最后更新：',
  ko: '최종 업데이트: ',
  vi: 'Cập nhật lần cuối: ',
  pt: 'Última atualização: ',
};

/** 本文が変わった日と、数字の確かめ方へのリンク。日付は scripts/prerender.mjs が入れる */
const pageDate = (lang: SiteLang) => (
  <p className="page-date">
    <span>
      <CalendarClock size={18} aria-hidden="true" />
      <span className="sr-only">{DATE_LABEL[lang]}</span>
      <time dateTime={PAGE_DATE}>{lang === 'ja' ? PAGE_DATE_JA : PAGE_DATE}</time>
    </span>
    {lang === 'ja' && <a href={POLICY_PATH}><ShieldCheck size={18} aria-hidden="true" /><span>数字の確かめ方</span></a>}
  </p>
);

const UNLISTED = buildUnlisted(NENSHU_LIST, PREFECTURES);
const PEERS = buildPeers(NENSHU_LIST, PREFECTURES);

/** 金額を計算できるページ。入口の絵の面を金色にする */
const calcPaths = (pages: ReturnType<typeof buildPages>) => new Set(pages.filter((p) => p.app || p.tool || p.diagnosis || p.world).map((p) => p.path));

/** サイト内の検索が読む一覧（/search.json） */
export const renderSearch = (text: TextSources): string => {
  const pages = buildPages(text);
  return renderSearchIndex(pages, calcPaths(pages));
};

export const renderPages = (text: TextSources): RenderedPage[] => {
  const all = buildPages(text);
  const calc = calcPaths(all);
  return all.map((page) => {
    const lang: SiteLang = page.lang ?? 'ja';
    const url = absoluteUrl(page.path);
    const listed = !UNLISTED.has(page.path);
    const alternates = listedAlternates(page.alternates, UNLISTED);
    const og = OG_LANGS.includes(lang) ? (page.og ?? defaultOg(page.title, page.description, lang)) : null;
    const ogImage = og ? `${page.path}ogp.png` : '/og.png';
    const altLinks = alternates
      ? [
          `<link rel="alternate" hreflang="ja" href="${absoluteUrl(alternates.ja)}" />`,
          `<link rel="alternate" hreflang="en" href="${absoluteUrl(alternates.en)}" />`,
          ...(alternates['zh-Hans']
            ? [`<link rel="alternate" hreflang="zh-Hans" href="${absoluteUrl(alternates['zh-Hans'])}" />`]
            : []),
          ...(alternates.ko
            ? [`<link rel="alternate" hreflang="ko" href="${absoluteUrl(alternates.ko)}" />`]
            : []),
          ...(alternates.vi
            ? [`<link rel="alternate" hreflang="vi" href="${absoluteUrl(alternates.vi)}" />`]
            : []),
          ...(alternates.pt
            ? [`<link rel="alternate" hreflang="pt" href="${absoluteUrl(alternates.pt)}" />`]
            : []),
          `<link rel="alternate" hreflang="x-default" href="${absoluteUrl(alternates.en)}" />`,
        ]
      : [
          `<link rel="alternate" hreflang="${lang}" href="${url}" />`,
          `<link rel="alternate" hreflang="x-default" href="${url}" />`,
        ];
    const peers = PEERS.get(page.path);
    const bottom = renderToStaticMarkup(
      <CalcContext.Provider value={calc}>
        <PathContext.Provider value={page.path}>
          {page.path === '/' ? page.bottom : <div className="read">{page.bottom}{lang === 'ja' && <Siblings path={page.path} />}</div>}
        </PathContext.Provider>
        {peers && <Peers {...peers} />}
        {lang === 'ja' && page.path !== '/' && <ReadNext path={page.path} />}
        <SiteFooter currentPath={page.path} lang={lang} />
      </CalcContext.Provider>,
    );
    const head = [
      `<title>${escapeAttr(page.title)}</title>`,
      `<meta name="description" content="${escapeAttr(page.description)}" />`,
      `<meta name="robots" content="${listed ? 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1' : 'noindex,follow'}" />`,
      `<link rel="canonical" href="${url}" />`,
      // 検索、下のメニュー、画面の切り替え
      '<script defer src="/site.js?v=1"></script>',
      // 以前はトップが計算機だった。条件の付いた古いリンクは、計算機のページへ送る
      ...(page.path === '/' ? ['<script src="/home.js?v=2"></script>'] : []),
      ...altLinks,
      `<meta property="og:title" content="${escapeAttr(page.title)}" />`,
      `<meta property="og:description" content="${escapeAttr(page.description)}" />`,
      `<meta property="og:type" content="${page.path === '/' || page.path === '/en/' || page.path === '/zh/' || page.path === '/ko/' || page.path === '/vi/' || page.path === '/pt/' ? 'website' : 'article'}" />`,
      `<meta property="og:url" content="${url}" />`,
      `<meta property="og:site_name" content="${SITE_NAME}" />`,
      `<meta property="og:locale" content="${OG_LOCALE[lang]}" />`,
      `<meta property="og:image" content="${SITE_URL}${ogImage}" />`,
      `<meta property="og:image:width" content="1200" />`,
      `<meta property="og:image:height" content="630" />`,
      `<meta property="og:image:alt" content="${escapeAttr(page.title)}" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<meta name="twitter:title" content="${escapeAttr(page.title)}" />`,
      `<meta name="twitter:description" content="${escapeAttr(page.description)}" />`,
      `<meta name="twitter:image" content="${SITE_URL}${ogImage}" />`,
      ...(APP_STORE_ID ? [`<meta name="apple-itunes-app" content="app-id=${APP_STORE_ID}" />`] : []),
      ...(GSC_VERIFICATION ? [`<meta name="google-site-verification" content="${escapeAttr(GSC_VERIFICATION)}" />`] : []),
      ...(BING_VERIFICATION ? [`<meta name="msvalidate.01" content="${escapeAttr(BING_VERIFICATION)}" />`] : []),
      ...(ADSENSE_CLIENT
        ? [
            `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${escapeAttr(ADSENSE_CLIENT)}" crossorigin="anonymous"></script>`,
          ]
        : []),
      ...(CF_ANALYTICS_TOKEN
        ? [
            `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='${escapeAttr(JSON.stringify({ token: CF_ANALYTICS_TOKEN }))}'></script>`,
          ]
        : []),
      ...(GA4_ID
        ? [`<script async src="https://www.googletagmanager.com/gtag/js?id=${escapeAttr(GA4_ID)}"></script>`]
        : []),
      // gtag('config') と AdSense 明示スロットの push、PR クリック計測（public/zk.js）
      ...(GA4_ID || (ADSENSE_CLIENT && ADSENSE_SLOT)
        ? [
            `<script defer src="/zk.js"${GA4_ID ? ` data-ga4="${escapeAttr(GA4_ID)}"` : ''}${ADSENSE_CLIENT && ADSENSE_SLOT ? ' data-ads="1"' : ''}></script>`,
          ]
        : []),
      ...[pageLd({ path: page.path, title: page.title, description: page.description, lang, image: `${SITE_URL}${ogImage}`, html: bottom }), ...page.jsonLd].map((ld) => `<script type="application/ld+json">${safeJson(ld)}</script>`),
    ].join('\n    ');

    const top = renderToStaticMarkup(
      <CalcContext.Provider value={calc}>
        <SiteHeader
          currentPath={page.path}
          lang={lang}
          alternateHref={page.alternates ? (lang === 'ja' ? page.alternates.en : page.alternates.ja) : undefined}
        />
        <div className={page.path === '/' ? 'lede lede--home' : 'lede'}>
          <PathContext.Provider value={lang === 'ja' ? page.path : null}>{page.top}</PathContext.Provider>
          {page.path !== '/' && pageDate(lang)}
        </div>
      </CalcContext.Provider>,
    );

    let app = '';
    if (page.app) {
      const data: PageData = { kind: 'calculator', initial: page.app, embedded: true, ...(page.focus ? { focus: page.focus } : {}) };
      const html = renderToString(
        <StrictMode>
          <App initial={data.initial} embedded focus={data.focus} />
        </StrictMode>,
      );
      app = `<div id="root" data-page="${escapeAttr(JSON.stringify(data))}">${html}</div>`;
    } else if (page.catalog) {
      const data: PageData = { kind: 'tax-catalog' };
      const html = renderToString(
        <StrictMode>
          <TaxCatalog />
        </StrictMode>,
      );
      app = `<div id="root" data-page="${escapeAttr(JSON.stringify(data))}">${html}</div>`;
    } else if (page.tool) {
      const data: PageData = { kind: 'tax-tool', tool: page.tool };
      const html = renderToString(
        <StrictMode>
          <MultiTaxCalculator tool={page.tool} />
        </StrictMode>,
      );
      app = `<div id="root" data-page="${escapeAttr(JSON.stringify(data))}">${html}</div>`;
    } else if (page.diagnosis) {
      const data: PageData = { kind: 'tax-diagnosis' };
      const html = renderToString(
        <StrictMode>
          <TaxDiagnosis />
        </StrictMode>,
      );
      app = `<div id="root" data-page="${escapeAttr(JSON.stringify(data))}">${html}</div>`;
    } else if (page.navi) {
      const data: PageData = { kind: 'situation-guide' };
      const html = renderToString(
        <StrictMode>
          <SituationGuide />
        </StrictMode>,
      );
      app = `<div id="root" data-page="${escapeAttr(JSON.stringify(data))}">${html}</div>`;
    }

    if (page.world) {
      const data: PageData = { kind: 'world', world: page.world };
      const html = renderToString(
        <StrictMode>
          <WorldTools {...page.world} />
        </StrictMode>,
      );
      app = `<div id="root" data-page="${escapeAttr(JSON.stringify(data))}">${html}</div>`;
    }

    return {
      path: page.path,
      lang,
      alternates,
      listed,
      priority: page.priority,
      head,
      body: `<div class="site">${top}${app}${labelCells(lang === 'ja' ? addToc(bottom, page.path) : bottom)}</div>`,
      hasApp: Boolean(page.app || page.catalog || page.tool || page.diagnosis || page.navi || page.world),
      og,
      ogImage,
    };
  });
};
export { SITE_URL } from './site/config';
export { renderDataFiles, renderLlms } from './site/data-files';
export { PAGE_DATE, PAGE_DATE_JA } from './site/ld';
