import { memo } from 'react';
import { texts } from '@constants';
import { webPageUrl } from '../../../platform';

/**
 * 計算機だけで動かすとき（iPhone アプリなど）の足。計算の方法・プライバシー・サポートの Web のページへのリンク。
 * 書き出し済みのページ（embedded）では、ページの側に同じ足があるので出さない
 */
export const AppFooter = memo(() => (
  <footer className="site-footer">
    <div className="site-footer__mat">
      <ul className="site-footer__links">
        {texts.footer.links.map((link) => (
          <li key={link.path}>
            <a href={webPageUrl(link.path)} target="_blank" rel="noopener noreferrer">
              {link.label}
            </a>
          </li>
        ))}
      </ul>
      <p className="site-footer__note">{texts.footer.note}</p>
    </div>
  </footer>
));
AppFooter.displayName = 'AppFooter';
