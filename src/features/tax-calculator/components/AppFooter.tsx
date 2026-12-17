import { memo } from 'react';
import { texts } from '@constants';
import { webPageUrl } from '../../../platform';

/**
 * 計算機だけで動かすとき（iPhone アプリなど）の足。計算の方法・プライバシー・サポートの Web のページへのリンク。
 * 書き出し済みのページ（embedded）では、ページの側に同じ足があるので出さない
 */
export const AppFooter = memo(() => (
  <footer className="site-footer">
    <ul>
      {texts.footer.links.map((link) => (
        <li key={link.path}>
          <a href={webPageUrl(link.path)} target="_blank" rel="noopener noreferrer">
            {link.label}
          </a>
        </li>
      ))}
    </ul>
    <p>{texts.footer.note}</p>
  </footer>
));
AppFooter.displayName = 'AppFooter';
