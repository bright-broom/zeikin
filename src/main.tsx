import { StrictMode } from 'react';
import type { ReactElement } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { hasConditionsInUrl } from '@features/tax-calculator/hooks/useUrlState';
import { readPageData } from './pageData';
import type { PageData } from './pageData';
// 書体はアプリに同梱する（CSP で外部フォントを読まないため）。
// 本文の BIZ UDPゴシックは Windows に標準で入っているのでそれを使い、Mac ではヒラギノに任せる
// 金額は英数字しか使わないので、英数字の分だけ同梱する（数百 KB の日本語の分は読まない）
import './styles/fonts.css';
import './styles/app.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Failed to find the root element. Ensure there is an element with id="root" in index.html.');
}

/** ページで使う部品だけを読む。まとめて読むと、どのページでも全部の計算機の分だけ遅くなる */
const loadView = async (page: PageData | null): Promise<ReactElement> => {
  if (page?.kind === 'tax-catalog') {
    const { TaxCatalog } = await import('@features/tax-catalog');
    return <TaxCatalog />;
  }
  if (page?.kind === 'tax-tool') {
    const { MultiTaxCalculator } = await import('@features/tax-calculators');
    return <MultiTaxCalculator tool={page.tool} plain={page.plain} />;
  }
  if (page?.kind === 'tax-diagnosis') {
    const { TaxDiagnosis } = await import('@features/tax-diagnosis');
    return <TaxDiagnosis />;
  }
  if (page?.kind === 'situation-guide') {
    const { SituationGuide } = await import('@features/situation-guide');
    return <SituationGuide />;
  }
  if (page?.kind === 'world') {
    const { WorldTools } = await import('@features/world-tools');
    return <WorldTools {...page.world} />;
  }
  const { default: App } = await import('./App.tsx');
  return <App initial={page?.initial} embedded={page?.embedded} focus={page?.focus} />;
};

// ビルドのときに HTML にしたページ（scripts/prerender.mjs）は、その初期値を root の data 属性に持っている
const page = readPageData(rootElement);

const start = async () => {
  const app = <StrictMode>{await loadView(page)}</StrictMode>;
  // 書き出し済みの HTML があり、URL に条件が付いていなければ、その HTML をそのまま使って動かす。
  // 条件付きのリンクから開いたときは、中身が変わるので描き直す
  if (rootElement.hasChildNodes() && !(page?.kind === 'tax-catalog' ? window.location.search : hasConditionsInUrl())) {
    hydrateRoot(rootElement, app);
  } else {
    rootElement.textContent = '';
    createRoot(rootElement).render(app);
  }
};

void start();
