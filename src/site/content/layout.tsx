import { BookOpen, Calculator, Globe, Menu, Table2 } from '@icons';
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
        { href: EN_TAXES_PATH, label: 'All 53 Taxes', full: 'All 53 Taxes', active: currentPath === EN_TAXES_PATH, Icon: BookOpen },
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
          <a className="masthead__button" href={isEn ? EN_HOME_PATH : CALC_PATH} aria-label={isEn ? 'Calculate' : '手取りを計算'}>
            <Calculator size={26} aria-hidden="true" />
          </a>
        )}
        <button type="button" className="masthead__button" popoverTarget="site-menu" aria-label={isEn ? 'Menu' : 'メニュー'}>
          <Menu size={24} aria-hidden="true" />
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
                <Icon size={24} aria-hidden="true" />
                <span className="masthead__short">{label}</span>
                <span className="masthead__full">{full}</span>
              </a>
            </li>
          ))}
          <li className="masthead__lang-item">
            <a href={switchHref} className="masthead__link" hrefLang={isEn ? 'ja' : 'en'} aria-label={isEn ? '日本語' : 'English'}>
              <Globe size={22} aria-hidden="true" />
              <span className="masthead__full">{isEn ? '日本語' : 'English'}</span>
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
};

type Lang = 'ja' | 'en' | 'zh-Hans' | 'ko' | 'vi' | 'pt';

const LANGS: { lang: Lang; href: string; label: string }[] = [
  { lang: 'ja', href: '/', label: '日本語' },
  { lang: 'en', href: EN_HOME_PATH, label: 'English' },
  { lang: 'zh-Hans', href: ZH_HOME_PATH, label: '中文' },
  { lang: 'ko', href: KO_HOME_PATH, label: '한국어' },
  { lang: 'vi', href: VI_HOME_PATH, label: 'Tiếng Việt' },
  { lang: 'pt', href: PT_HOME_PATH, label: 'Português' },
];

const FOOTER_LINKS = {
  ja: [
    { href: QA_PATH, label: 'よくある質問' },
    { href: METHOD_PATH, label: '計算の方法と出典' },
    { href: POLICY_PATH, label: '運営と編集の方針' },
    { href: PRIVACY_PATH, label: 'プライバシー' },
    { href: SUPPORT_PATH, label: 'お問い合わせ' },
    { href: SEISAKU_PATH, label: '計算ツールの制作' },
    { href: EMBED_PATH, label: '計算機の設置' },
    { href: 'https://bright-broom.com/', label: '運営者のほかのサービス' },
    ...(APP_STORE_URL ? [{ href: APP_STORE_URL, label: 'iPhone アプリ' }] : []),
  ],
  en: [
    { href: EN_TAXES_PATH, label: 'All 53 Taxes' },
    { href: PRIVACY_PATH, label: 'Privacy' },
  ],
};

/** 足。分野は絵の入口だけにし、分野の中のページは並べない（分野のページから進む） */
export const SiteFooter = ({ currentPath = '', lang = 'ja' }: { currentPath?: string; lang?: Lang }) => {
  const isJa = lang === 'ja';
  const calcPath = isJa ? CALC_PATH : EN_HOME_PATH;
  const here = areaOf(currentPath)?.path;
  return (
    <footer className="site-footer">
      <ZeikinMascot variant="full" size={104} className="site-footer__mascot" />
      <div className="site-footer__mat">
        <div className="site-footer__top">
          <div className="site-footer__lead">
            <a className="site-footer__brand" href={isJa ? '/' : EN_HOME_PATH}>{SITE_NAME}</a>
            {currentPath !== calcPath && (
              <a className="site-footer__cta" href={calcPath}>
                <Calculator size={20} aria-hidden="true" />
                {isJa ? '手取りを計算' : 'Salary Calculator'}
              </a>
            )}
          </div>
          {isJa && (
            <nav className="site-footer__areas" aria-label="分野">
              <ul>
                {AREAS.map((a) => (
                  <li key={a.path}>
                    <a href={a.path} className={here === a.path ? 'site-footer__here' : undefined} aria-current={currentPath === a.path ? 'page' : undefined}>
                      <a.Icon size={28} aria-hidden="true" />
                      <span className="site-footer__full">{a.name}</span>
                      <span className="site-footer__short">{a.short}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
        <nav className="site-footer__links" aria-label={isJa ? 'サイトの案内' : 'Site navigation'}>
          <ul>
            {FOOTER_LINKS[isJa ? 'ja' : 'en'].map((l) => <li key={l.href}><a href={l.href}>{l.label}</a></li>)}
          </ul>
        </nav>
        <div className="site-footer__end">
          <nav className="site-footer__langs" aria-label={isJa ? '言語' : 'Language'}>
            <Globe size={20} aria-hidden="true" />
            <ul>
              {LANGS.filter((l) => l.lang !== lang).map((l) => <li key={l.lang}><a href={l.href} hrefLang={l.lang} lang={l.lang}>{l.label}</a></li>)}
            </ul>
          </nav>
          <p className="site-footer__note">
            {isJa
              ? '計算は目安です。一部に広告（PR）があります。'
              : 'Estimates based on 2027 Japanese tax and social insurance rates. Some links are sponsored (marked PR).'}
          </p>
        </div>
      </div>
    </footer>
  );
};
