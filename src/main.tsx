import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.tsx';
import { TaxCatalog } from '@features/tax-catalog';
import { MultiTaxCalculator } from '@features/tax-calculators';
import { TaxDiagnosis } from '@features/tax-diagnosis';
import { hasConditionsInUrl } from '@features/tax-calculator/hooks/useUrlState';
import { readPageData } from './pageData';
// 書体はアプリに同梱する（CSP で外部フォントを読まないため）。
// 本文の BIZ UDPゴシックは Windows に標準で入っているのでそれを使い、Mac ではヒラギノに任せる
// 金額は英数字しか使わないので、英数字の分だけ同梱する（数百 KB の日本語の分は読まない）
import '@fontsource/biz-udpgothic/latin-400.css';
import '@fontsource/biz-udpgothic/latin-700.css';
import './styles/app.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Failed to find the root element. Ensure there is an element with id="root" in index.html.');
}

// ビルドのときに HTML にしたページ（scripts/prerender.mjs）は、その初期値を root の data 属性に持っている
const page = readPageData(rootElement);
const app = (
  <StrictMode>
    {page?.kind === 'tax-catalog' ? (
      <TaxCatalog />
    ) : page?.kind === 'tax-tool' ? (
      <MultiTaxCalculator tool={page.tool} />
    ) : page?.kind === 'tax-diagnosis' ? (
      <TaxDiagnosis />
    ) : (
      <App initial={page?.initial} embedded={page?.embedded} />
    )}
  </StrictMode>
);

// 書き出し済みの HTML があり、URL に条件が付いていなければ、その HTML をそのまま使って動かす。
// 条件付きのリンクから開いたときは、中身が変わるので描き直す
if (rootElement.hasChildNodes() && !(page?.kind === 'tax-catalog' ? window.location.search : hasConditionsInUrl())) {
  hydrateRoot(rootElement, app);
} else {
  rootElement.textContent = '';
  createRoot(rootElement).render(app);
}
