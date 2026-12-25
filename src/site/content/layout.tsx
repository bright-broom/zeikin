import { BookOpen, Calculator, Globe, Menu, Table2 } from 'lucide-react';
import { ZeikinMascot } from '../../components/ZeikinMascot';
import { APP_STORE_URL, SITE_NAME } from '../config';
import { EN_HOME_PATH, EN_TAXES_PATH, enSalaryPath, SEISAKU_PATH, EMBED_PATH, KO_HOME_PATH, METHOD_PATH, PRIVACY_PATH, PT_HOME_PATH, SUPPORT_PATH, VI_HOME_PATH, ZH_HOME_PATH, POLICY_PATH, QA_PATH, CALC_PATH } from '../pages';
import { areaOf, AREAS } from '../tree';

export const SiteHeader = ({
  currentPath = '',
  lang = 'ja',
  alternateHref,
}: {
  currentPath?: string;
  lang?: 'ja' | 'en' | 'zh-Hans' | 'ko' | 'vi' | 'pt';
  alternateHref?: string;
}) => {
  const isEn = lang !== 'ja';
  const navItems = isEn
    ? [
        { href: EN_HOME_PATH, label: 'Salary Calculator', full: 'Salary Calculator', active: currentPath === EN_HOME_PATH, Icon: Calculator },
        { href: EN_TAXES_PATH, label: 'All 52 Taxes', full: 'All 52 Taxes', active: currentPath === EN_TAXES_PATH, Icon: BookOpen },
        { href: enSalaryPath(5), label: '5M JPY Net', full: '5M JPY Net', active: currentPath.startsWith('/en/salary-'), Icon: Table2 },
      ]
    : [
        { href: CALC_PATH, label: '計算', full: '手取りを計算', active: currentPath === CALC_PATH, Icon: Calculator },
        ...AREAS.map((a) => ({ href: a.path, label: a.short, full: a.name, active: currentPath !== CALC_PATH && areaOf(currentPath)?.path === a.path, Icon: a.Icon })),
      ];

  const switchHref = alternateHref ?? (isEn ? '/' : EN_HOME_PATH);

  return (
    <header className="masthead">
      <div className="masthead__top">
        <a className="masthead__brand" href={isEn ? EN_HOME_PATH : '/'}>
          <ZeikinMascot variant="icon" size={34} className="masthead__mascot" />
          <span className="masthead__name">{SITE_NAME}</span>
        </a>
      </div>
      <div className="masthead__buttons">
        {currentPath !== CALC_PATH && currentPath !== EN_HOME_PATH && (
          <a className="masthead__button" href={isEn ? EN_HOME_PATH : CALC_PATH}>
            <Calculator size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>{isEn ? 'Calculate' : '計算'}</span>
          </a>
        )}
        <button type="button" className="masthead__button" popoverTarget="site-menu">
          <Menu size={18} strokeWidth={1.75} aria-hidden="true" />
          <span>{isEn ? 'Menu' : 'メニュー'}</span>
        </button>
      </div>
      <nav className="masthead__nav" id="site-menu" popover="auto" aria-label={isEn ? 'Main navigation' : '主なページ'}>
        <ul>
          {navItems.map(({ href, label, full, active, Icon }) => (
            <li key={href}>
              <a
                href={href}
                className={active ? 'masthead__link masthead__link--active' : 'masthead__link'}
                aria-current={active ? 'page' : undefined}
              >
                <Icon size={15} strokeWidth={1.75} aria-hidden="true" />
                <span className="masthead__short">{label}</span>
                <span className="masthead__full">{full}</span>
              </a>
            </li>
          ))}
          <li className="masthead__lang-item">
            <a href={switchHref} className="masthead__link" hrefLang={isEn ? 'ja' : 'en'}>
              <Globe size={15} strokeWidth={1.75} aria-hidden="true" />
              <span>{isEn ? '日本語' : 'English'}</span>
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
};

export const SiteFooter = ({ lang = 'ja' }: { lang?: 'ja' | 'en' | 'zh-Hans' | 'ko' | 'vi' | 'pt' }) => {
  if (lang !== 'ja') {
    return (
      <footer className="site-footer">
        <nav aria-label="Site navigation">
          <ul>
            <li><a href={EN_HOME_PATH}>English</a></li>
            <li><a href={ZH_HOME_PATH}>中文</a></li>
            <li><a href={KO_HOME_PATH}>한국어</a></li>
            <li><a href={VI_HOME_PATH}>Tiếng Việt</a></li>
            <li><a href={PT_HOME_PATH}>Português</a></li>
            <li><a href={EN_TAXES_PATH}>All 52 Taxes</a></li>
            <li><a href="/">日本語</a></li>
            <li><a href={PRIVACY_PATH}>Privacy</a></li>
          </ul>
        </nav>
        <p>
          {SITE_NAME} figures are estimates based on 2026 Japanese tax and social insurance rates. Some links on this
          site are sponsored affiliate links (marked PR).
        </p>
      </footer>
    );
  }

  return (
    <footer className="site-footer">
      <nav className="site-footer__grid" aria-label="サイトの案内">
        {[AREAS.slice(0, 3), AREAS.slice(3, 6), AREAS.slice(6)].map((list) => (
          <div key={list[0].path} className="site-footer__col">
            {list.map((a) => (
              <div key={a.path} className="site-footer__area">
                <h2 className="site-footer__heading"><a href={a.path}>{a.name}</a></h2>
                <ul>
                  {a.groups.flatMap((g) => g.items).filter((x) => !x.also).slice(0, 4).map((x) => <li key={x.path}><a href={x.path}>{x.label}</a></li>)}
                </ul>
              </div>
            ))}
          </div>
        ))}
        <div className="site-footer__col">
          <h2 className="site-footer__heading">サイト情報・多言語</h2>
          <ul>
            <li><a href={QA_PATH}>税金・手取り・金利のよくある質問</a></li>
            <li><a href={METHOD_PATH}>計算の方法と出典</a></li>
            <li><a href={POLICY_PATH}>運営と編集の方針</a></li>
            <li><a href={PRIVACY_PATH}>プライバシー</a></li>
            <li><a href={SUPPORT_PATH}>サポート・お問い合わせ</a></li>
            <li><a href={SEISAKU_PATH}>計算ツール・Webアプリの制作</a></li>
            <li><a href={EMBED_PATH}>計算機を自社サイトに設置</a></li>
            {APP_STORE_URL && <li><a href={APP_STORE_URL}>iPhone アプリ</a></li>}
            <li><a href={EN_HOME_PATH}>English</a></li>
            <li><a href={ZH_HOME_PATH}>中文</a></li>
            <li><a href={KO_HOME_PATH}>한국어</a></li>
            <li><a href={VI_HOME_PATH}>Tiếng Việt</a></li>
            <li><a href={PT_HOME_PATH}>Português</a></li>
          </ul>
        </div>
      </nav>
      <div className="site-footer__note">
        <ZeikinMascot variant="icon" size={26} className="site-footer__mascot" />
        <p>
          {SITE_NAME}の計算は目安です。実際の金額は勤務先の健康保険・扶養・各種控除によって変わります。一部ページには広告（PR）リンクを含みます。
        </p>
      </div>
    </footer>
  );
};
