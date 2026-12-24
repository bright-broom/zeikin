/* eslint-disable react-refresh/only-export-components -- ビルドのときだけ使う。部品と組み立ての関数を 1か所に置く */
import { embedPath } from './embeds';
import type { ReactNode } from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  Calculator,
  Car,
  ChevronDown,
  Coins,
  FileCheck2,
  FileSignature,
  Gift,
  Globe,
  Home,
  Landmark,
  Laptop,
  MapPin,
  Percent,
  Scale,
  ShoppingBag,
  SlidersHorizontal,
  Table2,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { BLUE_RETURN_MAX, bonusPayment, calculatePay, furusatoLimitFor, INCOME_TAX_BRACKETS, incomeTaxFor, MAN, marginalIncomeTaxRate, sideJobTax, PREFECTURES, splitDeductions, takeHomeRate, TAX_YEAR_LABEL } from '@domain/tax';
import type { BlueReturnDeduction, Prefecture, TaxCalculationInput, TaxCalculationResult } from '@domain/tax';
import {
  AUTHORITY_LABELS,
  calculateCarTax,
  calculateConsumptionTax,
  calculateCryptoTax,
  calculateGiftTax,
  calculateCorporateTax,
  calculateHomeBudget,
  calculateHousingLoanCredit,
  liquorTax,
  monthlyRepayment,
  TOBACCO_LOCAL,
  TOBACCO_STAGES,
  tobaccoPackTax,
  calculateInheritanceTax,
  calculateMedicalDeduction,
  calculatePropertyTax,
  calculateStampDuty,
  CATEGORY_LABELS,
  ENGINE_BAND_LABELS,
  getCategorySummaries,
  getTaxCatalogStats,
  JAPAN_TAXES,
  NON_STATUTORY_TAX_EXAMPLES,
  PURPOSE_LABELS,
  TAXPAYER_LABELS,
  calculateTaxCardPay,
  calculateChange2027,
  calculateShienkin,
  shienkinLimit,
} from '@domain/taxes';
import type { EngineBand, HousingType, ShienkinPhase, TaxItem, TaxToolId } from '@domain/taxes';
import {
  BANK_GROUPS,
  BANKS,
  BANKS_CHECKED,
  BANKS_NAME_ONLY,
  bankStats,
  DEPOSIT_AVERAGE,
  depositInterest,
  FLAT35,
  JGB_RETAIL,
  MORTGAGE_VARIABLE,
  POLICY_RATES,
  PRIME_RATES,
  TAX_INTEREST,
} from '@domain/banks';
import type { Bank } from '@domain/banks';
import { formatYen as yen } from '@utils';
import { ZeikinMascot } from '../components/ZeikinMascot';
import type { ConditionInputs } from '@features/tax-calculator';
import { DEFAULT_EXTRA } from '@features/tax-calculator/inputs';
import { absoluteUrl, ADSENSE_CLIENT, ADSENSE_SLOT, APP_STORE_URL, CONTACT_EMAIL, SITE_NAME, SITE_URL } from './config';
import { AFFILIATE_OFFERS, hasPartners, partneredFirst } from './affiliates';
import { AVERAGE_SALARY, salaryRank } from '@features/tax-calculator/life';
import { PrAnchor } from './PrAnchor';
import { RakutenShelf } from './RakutenShelf';
import { CompareCards, Fold, HeadingIcon, LinkList, TopicCards, useTopic } from './blocks';
import { offerImages } from './images';
import { TopicPhoto } from './TopicPhoto';
import type { AffiliateContext, AffKey } from './affiliates';
import {
  BASE_PREFECTURE,
  baseInput,
  BONUS_PATH,
  calcFreelanceNensho,
  calcGekkyu,
  calcSalary,
  calcNenshu,
  calcNenshuWithBonus,
  CRYPTO_TAX_PATH,
  EN_HOME_PATH,
  EN_SALARY_LIST,
  EN_TAXES_PATH,
  enSalaryPath,
  FAMILY_NENSHU_LIST,
  familyNenshuPath,
  FREELANCE_NENSHO_LIST,
  FREELANCE_PATH,
  freelanceNenshoPath,
  FUKUGYO_PATH,
  FURUSATO_PATH,
  idecoJobPath,
  BONUS_AMOUNT_LIST,
  bonusAmountPath,
  JIKYU_LIST,
  jikyuPath,
  FUKUGYO_SHOTOKU_LIST,
  KAKUTEI_HOUSING_PATH,
  KAKUTEI_KOJIN_PATH,
  KAKUTEI_HUB_PATH,
  kakuteiFukugyoPath,
  aoiroPath,
  furusatoNenshuPath,
  FUTSUCHOSHU_PATH,
  CHANGE_2027_PATH,
  SHIENKIN_PATH,
  SEISAKU_PATH,
  EMBED_PATH,
  GENSEN_PATH,
  ONESTOP_PATH,
  GEKKYU_LIST,
  gekkyuPath,
  HIKAKU_CARD_PATH,
  HIKAKU_CRYPTO_PATH,
  HIKAKU_FP_PATH,
  HIKAKU_FURUSATO_PATH,
  HIKAKU_HOUSING_PATH,
  HIKAKU_HUB_PATH,
  HIKAKU_KAIKEI_PATH,
  HIKAKU_SHOKEN_PATH,
  HIKAKU_TENSHOKU_PATH,
  HOUJINKA_PATH,
  HOME_BUDGET_PATH,
  KINRI_BANK_PATH,
  KINRI_LOAN_PATH,
  KINRI_PATH,
  KINRI_RISOKU_PATH,
  HOUSING_LOAN_PATH,
  HUB_PATH,
  IDECO_PATH,
  IRYOUHI_PATH,
  JUMINZEI_PATH,
  KABE_PATH,
  KAKUTEI_PATH,
  KO_HOME_PATH,
  koSalaryPath,
  METHOD_PATH,
  neighbors,
  NENSHU_LIST,
  nenshuPath,
  prefecturePath,
  PRIVACY_PATH,
  PT_HOME_PATH,
  requiredSalaryFor,
  SHINDAN_PATH,
  SHINSOTSU_LIST,
  SHINSOTSU_PATH,
  SUPPORT_PATH,
  TAISHOKUKIN_PATH,
  TAX_CARD_PAY_PATH,
  TAXES_PATH,
  taxDetailPath,
  TEDORI_LIST,
  tedoriPath,
  TENSHOKU_PATH,
  TOUSHI_PATH,
  VI_HOME_PATH,
  ZH_HOME_PATH,
  zhSalaryPath,
} from './pages';
import type { IdecoJobSlug } from './pages';
import { POLICY_PATH, QA_PATH } from './pages';
import { TAX_DETAILS } from '@domain/taxes';
import { DATA_FILES } from './data-files';
import { qaGroups } from './qa';
import { ORG_ID, PAGE_DATE, WEBSITE_ID } from './ld';

/*
 * 静的なページの中身。ビルドのときに HTML にする（scripts/prerender.mjs）。
 * 計算機（TaxCalculator）は app の部分に入り、ブラウザで動き出す。ここに書くのは計算機の上と下の文章だけ。
 * 書き方は docs/design.md の決まりに従う（飾らない、呼びかけない、数字と罫線で伝える）。
 */

/** ページ別の OGP 画像（scripts/og.mjs が 1200×630 の PNG にする） */
export interface OgSpec {
  /** 右上の小さな見出し */
  kicker: string;
  title: string;
  figure?: string;
  figureLabel?: string;
  note?: string;
  /** 手取り・税金・社会保険の割合の帯 */
  bar?: { takeHome: number; tax: number; insurance: number };
}

export interface PageSpec {
  path: string;
  /** OGP 画像の中身。省くとタイトルから作る（日本語・英語・ポルトガル語のページ） */
  og?: OgSpec;
  lang?: 'ja' | 'en' | 'zh-Hans' | 'ko' | 'vi' | 'pt';
  alternates?: { ja: string; en: string; 'zh-Hans'?: string; ko?: string; vi?: string; pt?: string };
  title: string;
  description: string;
  /** 構造化データ（JSON-LD） */
  jsonLd: object[];
  top: ReactNode;
  bottom: ReactNode;
  /** 計算機を置くページは、その初期値 */
  app?: ConditionInputs;
  /** 計算機で主役にする結果。省くと給与明細 */
  focus?: 'furusato';
  /** 日本のすべての税金一覧（インタラクティブ絞り込み）を置くページ */
  catalog?: boolean;
  /** 個別の税金計算機を置くページ */
  tool?: TaxToolId;
  /** 条件別の節税診断を置くページ */
  diagnosis?: boolean;
  /** サイトマップでの重み */
  priority: number;
}

const YEAR = '2026年';
/** 日本語・中国語以外のページで使う年（「年」の字を付けない） */
const YEAR_NUM = '2026';

/** 23万4,567円 → 「23.5万円」 */
const manLabel = (amount: number) => `${(Math.round(amount / 1000) / 10).toLocaleString('ja-JP')}万円`;

const defaultInputs = (salaryMan: number, bonusMan = 0): ConditionInputs => ({
  salary: String(salaryMan),
  bonus: bonusMan ? String(bonusMan) : '',
  prefecture: BASE_PREFECTURE,
  hasSocialInsurance: true,
  isCareInsured: false,
  extra: DEFAULT_EXTRA,
});

/** 年収のページの初期値。年収をそのまま入れ、本文の金額と計算機の結果をそろえる */
const annualInputs = (man: number): ConditionInputs => ({
  ...defaultInputs(man),
  extra: { ...DEFAULT_EXTRA, inputMode: 'annual' },
});

/** ページの中の移動先。計算機の区画（LifePanels など）の id に合わせる */
const PageJump = () => (
  <nav className="jump" aria-label="このページの内容">
    <a href="#slip">給与明細</a>
    <a href="#budget-title">家賃と貯金</a>
    <a href="#raise-title">年収が変わると</a>
    <a href="#rank-title">年収の位置</a>
    <a href="#faq">よくある質問</a>
  </nav>
);

/** 額面ごとの手取りの並び。いまのページの行は太字にし、ほかの行は各ページへつなぐ */
const NearbyTable = ({ rows, unit }: { unit: '年収' | '月給'; rows: { man: number; href: string | null; annual: number; monthly: number }[] }) => (
  <div className="doc__scroll">
    <table className="doc__table">
      <caption>{BASE_PREFECTURE}・40歳未満・扶養なし・賞与なし</caption>
      <thead>
        <tr>
          <th scope="col">{unit}</th>
          <th scope="col">毎月の手取り</th>
          <th scope="col">年間の手取り</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.man} className={r.href ? undefined : 'doc__total'}>
            <th scope="row">{r.href ? <a href={r.href}>{r.man.toLocaleString('ja-JP')}万円</a> : `${r.man.toLocaleString('ja-JP')}万円`}</th>
            <td className="num">{yen(r.monthly)}円</td>
            <td className="num">{yen(r.annual)}円</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const nearbyRows = (list: readonly number[], man: number, calc: (m: number) => TaxCalculationResult, path: (m: number) => string) =>
  [...neighbors([...list], man), man]
    .sort((a, b) => a - b)
    .map((m) => {
      const t = calc(m).employee.takeHome;
      return { man: m, href: m === man ? null : path(m), annual: t.annual, monthly: t.monthly };
    });

/* ───────── 構造化データ ───────── */

const breadcrumbLd = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: item.name,
    item: absoluteUrl(item.path),
  })),
});

/** 画面にある表と、その CSV ファイル。日付は scripts/prerender.mjs が入れる */
const datasetLd = (name: string, description: string, path: string, file: string, columns: string[]) => ({
  '@context': 'https://schema.org',
  '@type': 'Dataset',
  name,
  description,
  url: absoluteUrl(path),
  inLanguage: 'ja',
  isAccessibleForFree: true,
  creator: { '@id': ORG_ID },
  dateModified: PAGE_DATE,
  variableMeasured: columns,
  distribution: { '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: absoluteUrl(file) },
});

/** 表の下に置く、保存用のリンク */
const DataLink = ({ files }: { files: { href: string; label: string }[] }) => (
  <p className="doc__note">
    この表を保存する：
    {files.map((f, i) => (
      <span key={f.href}>
        {i > 0 && '、'}
        <a href={f.href} download>{f.label}（CSV）</a>
      </span>
    ))}
    。引用のしかたは<a href={POLICY_PATH}>運営と編集の方針</a>にあります。
  </p>
);

interface Faq {
  q: string;
  a: string;
}

const faqLd = (faqs: Faq[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
});

const appLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: SITE_NAME,
  alternateName: ['ZEIKIN 給与計算・手取り計算', '手取り計算 ZEIKIN', '給与計算ツール ZEIKIN'],
  url: `${SITE_URL}/`,
  applicationCategory: 'FinanceApplication',
  operatingSystem: 'Web, iOS',
  inLanguage: 'ja',
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'JPY' },
  description:
    '月給・年収・賞与から、所得税・住民税・健康保険・厚生年金・雇用保険と手取りを給与明細の形で計算します。2026年（令和8年）の税率・協会けんぽ47都道府県・住民税の普通徴収・フリーランス（個人事業主）・ふるさと納税上限・住宅ローン控除に対応。',
  featureList: [
    '月給・年収・賞与から手取りを計算',
    'フリーランス（個人事業主）の手取り・国民健康保険・国民年金・個人事業税・青色申告特別控除',
    '住民税の特別徴収（給与天引き）・普通徴収（別払い）・なし（新卒1年目）の切替',
    'ふるさと納税の控除上限目安・住宅ローン控除・医療費控除・iDeCo・小規模企業共済',
    '配偶者控除・扶養控除・障害者・寡婦・ひとり親・勤労学生',
    '年齢（介護保険・厚生年金・後期高齢者）、通勤手当、健康保険組合の料率、雇用保険の業種・加入有無',
    '毎月の源泉徴収額（月額表）',
    '協会けんぽの47都道府県別の健康保険料率',
    '会社が負担している社会保険料を表示',
    'CSV・Excel・JSON・Markdown で書き出し',
  ],
});

const websiteLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  name: SITE_NAME,
  alternateName: 'ZEIKIN 税金・手取り計算と日本の全税金一覧',
  url: `${SITE_URL}/`,
  inLanguage: 'ja',
  publisher: { '@id': ORG_ID },
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: `${SITE_URL}${TAXES_PATH}?q={search_term_string}`,
    },
    'query-input': 'required name=search_term_string',
  },
});

const toolAppLd = (name: string, path: string, description: string) => ({
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name,
  url: absoluteUrl(path),
  applicationCategory: 'FinanceApplication',
  operatingSystem: 'Web',
  inLanguage: 'ja',
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'JPY' },
  description,
});

const taxCatalogLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: `日本に存在するすべての税金一覧（全${JAPAN_TAXES.length}種・${YEAR}）`,
  url: absoluteUrl(TAXES_PATH),
  inLanguage: 'ja',
  mainEntity: {
    '@type': 'ItemList',
    numberOfItems: JAPAN_TAXES.length,
    itemListElement: JAPAN_TAXES.map((tax, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: tax.name,
      url: absoluteUrl(taxDetailPath(tax.slug)),
    })),
  },
});

/* ───────── 共通の部品 ───────── */

const Breadcrumb = ({ items }: { items: { name: string; path?: string }[] }) => (
  <nav className="crumbs" aria-label="現在の位置">
    <ol>
      {items.map((item) => (
        <li key={item.name}>{item.path ? <a href={item.path}>{item.name}</a> : <span aria-current="page">{item.name}</span>}</li>
      ))}
    </ol>
  </nav>
);

const Intro = ({ title, children }: { title: string; children?: ReactNode }) => (
  <div className="intro">
    <TopicPhoto name={useTopic()} className="intro__photo" eager />
    <div className="intro__body">
      <h1 className="intro__title">{title}</h1>
      {children}
    </div>
  </div>
);

const Section = ({ title, children, id }: { title: string; children: ReactNode; id?: string }) => (
  <section className="doc__section" id={id}>
    <h2 className="doc__title">
      <HeadingIcon title={title} />
      <span>{title}</span>
    </h2>
    {children}
  </section>
);

const FaqList = ({ faqs }: { faqs: Faq[] }) => (
  <div className="faq">
    {faqs.map((f, i) => (
      <details key={f.q} className="faq__item" open={i === 0}>
        <summary>
          <span>{f.q}</span>
          <ChevronDown size={18} strokeWidth={1.75} aria-hidden="true" />
        </summary>
        <p>{f.a}</p>
      </details>
    ))}
  </div>
);

const Premise = () => (
  <p className="doc__note">
    前提：{BASE_PREFECTURE}の協会けんぽ・40歳未満・扶養なし・給与のほかに収入のない会社員。{TAX_YEAR_LABEL}
    の税率と保険料率で計算しています。所得税は年末調整の後の金額、住民税は前の年も同じ収入だった場合の金額です。くわしくは
    <a href={METHOD_PATH}>計算の方法と出典</a>にあります。
  </p>
);

/** 明細の内訳の表。月額と年額 */
const BreakdownTable = ({ result, caption }: { result: TaxCalculationResult; caption: string }) => {
  const e = result.employee;
  const rows: [string, number | undefined, number | undefined][] = [
    ['額面', e.grossIncome.monthly, e.grossIncome.annual],
    ['所得税', e.incomeTax.monthly, e.incomeTax.annual],
    ['住民税', e.residentTax.monthly, e.residentTax.annual],
    ['健康保険', e.healthInsurance.monthly, e.healthInsurance.annual],
    ['介護保険', e.careInsurance?.monthly, e.careInsurance?.annual],
    ['子ども・子育て支援金', e.childSupport?.monthly, e.childSupport?.annual],
    ['厚生年金', e.pensionInsurance?.monthly, e.pensionInsurance?.annual],
    ['雇用保険', e.employmentInsurance.monthly, e.employmentInsurance.annual],
    ['控除合計', e.totalTax.monthly, e.totalTax.annual],
  ];
  return (
    <div className="doc__scroll">
      <table className="doc__table">
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">項目</th>
            <th scope="col">月額（賞与のない月）</th>
            <th scope="col">年額</th>
          </tr>
        </thead>
        <tbody>
          {rows
            .filter(([, m]) => m !== undefined)
            .map(([label, m, a]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td className="num">{yen(m ?? 0)}円</td>
                <td className="num">{yen(a ?? 0)}円</td>
              </tr>
            ))}
          <tr className="doc__total">
            <th scope="row">手取り</th>
            <td className="num">{yen(e.takeHome.monthly)}円</td>
            <td className="num">{yen(e.takeHome.annual)}円</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

/** 47都道府県で手取りがいちばん多いところと少ないところ（健康保険料率の違い） */
const prefectureSpread = (monthlySalary: number, annualBonus: number) => {
  const all = PREFECTURES.map((prefecture) => ({
    prefecture,
    takeHome: calculatePay({ monthlySalary, annualBonus, prefecture, hasSocialInsurance: true, isCareInsured: false })
      .employee.takeHome.annual,
  })).sort((a, b) => b.takeHome - a.takeHome);
  return { best: all[0], worst: all[all.length - 1] };
};

const PrefectureNote = ({ monthlySalary, annualBonus }: { monthlySalary: number; annualBonus: number }) => {
  const { best, worst } = prefectureSpread(monthlySalary, annualBonus);
  return (
    <p>
      協会けんぽの健康保険料率は都道府県ごとに違うので、同じ額面でも手取りが変わります。この額面では、年間の手取りがいちばん多いのは
      {best.prefecture}（{yen(best.takeHome)}円）、いちばん少ないのは{worst.prefecture}（{yen(worst.takeHome)}
      円）で、差は年{yen(best.takeHome - worst.takeHome)}円です。勤務先の加入支部は計算機の「健康保険の加入支部」で選べます。
    </p>
  );
};

const AdSlot = () => {
  if (!ADSENSE_CLIENT || !ADSENSE_SLOT) return null;
  return (
    <aside className="ad-slot" aria-label="広告">
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={ADSENSE_SLOT}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
};

/** 並び順に提携の有無が関わることを、比較表と紹介枠で読者に伝える */
const PR_ORDER_NOTE = '広告の提携があるサービスを先に表示しています。並び順は優劣や計算結果とは関係ありません。';

const PrOrderNote = () => (hasPartners ? <p className="doc__note">{PR_ORDER_NOTE}</p> : null);

const AffiliateSection = ({ context, heading }: { context: AffiliateContext; heading?: string }) => {
  const offers = partneredFirst(AFFILIATE_OFFERS[context]);
  const isEn = context === 'global-en';
  const photos = offerImages(offers.map((o) => o.offer));
  return (
    <section className="doc__section affiliate" aria-label={heading ?? (isEn ? 'Recommended Services (Sponsored)' : '関連サービス（PR）')}>
      <div className="affiliate__head">
        <h2 className="doc__title">
          <HeadingIcon title="関連サービス" />
          <span>{heading ?? (isEn ? 'Useful Services for Residents & Expats' : 'この条件で役立つ関連サービス')}</span>
        </h2>
        <span className="affiliate__pr">PR</span>
      </div>
      <ul className="affiliate__grid">
        {offers.map((offer, i) => (
          <li key={offer.id} className="affiliate__card">
            <TopicPhoto name={photos[i]} className="affiliate__photo" />
            <span className="affiliate__tag">{offer.tag}</span>
            <h3 className="affiliate__title">{offer.title}</h3>
            <p className="affiliate__summary">{offer.summary}</p>
            <PrAnchor offer={offer.offer} placement="section" cta={offer.cta} />
          </li>
        ))}
      </ul>
      {hasPartners && <p className="doc__note">{isEn ? 'Services we have an affiliate partnership with are listed first.' : PR_ORDER_NOTE}</p>}
      <AdSlot />
    </section>
  );
};

/* ───────── 月給のページ ───────── */

const gekkyuPage = (man: number): PageSpec => {
  const r = calcGekkyu(man);
  const e = r.employee;
  const { tax, insurance } = splitDeductions(e, 'monthly');
  const rate = takeHomeRate(e.takeHome.monthly, e.grossIncome.monthly);
  const care = calcGekkyu(man, { isCareInsured: true }).employee;
  const next = calcGekkyu(man + 1).employee;
  const bonus2 = calcGekkyu(man, { annualBonus: man * MAN * 2 }).employee;
  const bonus4 = calcGekkyu(man, { annualBonus: man * MAN * 4 }).employee;
  const change = calculateChange2027({ monthlySalary: man * MAN, spouse: false, dependents: 0, food: 0 });
  const title = `月給${man}万円の手取りは約${manLabel(e.takeHome.monthly)}`;

  const faqs: Faq[] = [
    {
      q: `月給${man}万円の手取りはいくらですか`,
      a: `${BASE_PREFECTURE}・40歳未満・扶養なしの会社員で、賞与のない月の手取りは${yen(e.takeHome.monthly)}円です（額面の${rate}%）。税金が${yen(tax)}円、社会保険料が${yen(insurance)}円引かれます。`,
    },
    {
      q: `月給${man}万円の年収と年間の手取りは`,
      a: `賞与がなければ年収は${man * 12}万円、年間の手取りは${yen(e.takeHome.annual)}円です。賞与が月給の4か月分あると年収は${man * 16}万円、年間の手取りは${yen(bonus4.takeHome.annual)}円になります。`,
    },
    {
      q: '40歳になると手取りは変わりますか',
      a: `40〜64歳は介護保険料がかかるため、月給${man}万円では手取りが毎月${yen(e.takeHome.monthly - care.takeHome.monthly)}円減って${yen(care.takeHome.monthly)}円になります。`,
    },
    {
      q: '新卒1年目でも同じ手取りですか',
      a: '住民税は前の年の所得にかかるので、働きはじめた年は住民税が引かれません。その分、1年目の手取りはこの金額より多くなります。2年目の6月から住民税の天引きが始まります。',
    },
    {
      q: '扶養している家族がいる場合は',
      a: 'このページの金額は扶養控除・配偶者控除を入れていません。控除がある人は所得税と住民税が少なくなり、手取りはこの金額より多くなります。下の計算機の「家族と本人の区分」で人数を入れると計算できます。',
    },
  ];

  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '手取り早見表', path: HUB_PATH },
    { name: `月給${man}万円`, path: gekkyuPath(man) },
  ];

  return {
    path: gekkyuPath(man),
    title: `月給${man}万円の手取りはいくら？税金・社会保険料の内訳と年収（${YEAR}）｜${SITE_NAME}`,
    description: `月給${man}万円の手取りは${yen(e.takeHome.monthly)}円（${YEAR}・${BASE_PREFECTURE}・40歳未満・賞与なし）。所得税・住民税・健康保険・厚生年金・雇用保険の内訳、年間の手取り、40歳以上や賞与ありの場合、会社が払っている額まで給与明細の形で計算します。`,
    og: { kicker: `月給の手取り（${YEAR}）`, title: `月給${man}万円の手取り`, figureLabel: '毎月の手取り', figure: `約${manLabel(e.takeHome.monthly)}`, note: '東京都・40歳未満・扶養なし・賞与なし', bar: { takeHome: e.takeHome.monthly, tax, insurance } },
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.8,
    app: defaultInputs(man),
    top: (
      <>
        <Breadcrumb items={crumbs.map((c, i) => (i === crumbs.length - 1 ? { name: c.name } : c))} />
        <Intro title={`${title}（${YEAR}）`}>
          <p className="intro__lead">
            {BASE_PREFECTURE}・40歳未満・扶養なしの会社員の場合、賞与のない月の手取りは
            <strong className="num">{yen(e.takeHome.monthly)}円</strong>
            、手取り率は{rate}%です。毎月引かれる{yen(e.totalTax.monthly)}円のうち、税金が{yen(tax)}円、社会保険料が
            {yen(insurance)}円です。賞与がなければ年間の手取りは{yen(e.takeHome.annual)}円になります。
          </p>
          <PageJump />
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title={`月給${man}万円の内訳`}>
          <BreakdownTable result={r} caption={`月給${man}万円・賞与なし・${BASE_PREFECTURE}・40歳未満`} />
          <Premise />
        </Section>
        <Section title="賞与があるとき">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>月給{man}万円で賞与の額を変えたときの1年分</caption>
              <thead>
                <tr>
                  <th scope="col">賞与（年間）</th>
                  <th scope="col">年収</th>
                  <th scope="col">年間の手取り</th>
                  <th scope="col">手取り率</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['なし', e],
                  [`月給の2か月分（${man * 2}万円）`, bonus2],
                  [`月給の4か月分（${man * 4}万円）`, bonus4],
                ].map(([label, x]) => {
                  const emp = x as TaxCalculationResult['employee'];
                  return (
                    <tr key={label as string}>
                      <th scope="row">{label as string}</th>
                      <td className="num">{yen(emp.grossIncome.annual)}円</td>
                      <td className="num">{yen(emp.takeHome.annual)}円</td>
                      <td className="num">{takeHomeRate(emp.takeHome.annual, emp.grossIncome.annual)}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="1万円上がると手取りはいくら増えるか">
          <p>
            月給が{man}万円から{man + 1}万円に上がると、手取りは毎月{yen(next.takeHome.monthly - e.takeHome.monthly)}
            円増えます。残りの{yen(MAN - (next.takeHome.monthly - e.takeHome.monthly))}
            円は税金と社会保険料に回ります。社会保険料は標準報酬月額の等級で段になって決まるので、昇給の額によっては手取りの増え方が小さくなることがあります。
          </p>
        </Section>
        <Section title="会社が払っている額">
          <p>
            会社は額面とは別に、社会保険料の会社負担分・労災保険・子ども・子育て拠出金を毎月
            {yen(r.employer.total.monthly)}円払っています。月給{man}万円の人を雇うのにかかる額は、毎月
            {yen(e.grossIncome.monthly + r.employer.total.monthly)}円です。
          </p>
        </Section>
        <Section title="2027年1月から変わる天引き額">
          <p>
            扶養なしの場合、月給{man}万円から天引きされる所得税は、2026年の{yen(change.withheld2026)}円から、2027年1月に
            {yen(change.withheld2027)}円へ、{yen(change.withholdingCut)}円減ります。
            {change.pensionIncrease > 0 && `9月分からは、厚生年金の上限が上がり、本人負担が月${yen(change.pensionIncrease)}円増えます。`}
          </p>
          <LinkList items={[{ href: CHANGE_2027_PATH, label: '2027年に手取りと食費がどう変わるかを計算する' }]} />
        </Section>
        <Section title="都道府県による違い">
          <PrefectureNote monthlySalary={man * MAN} annualBonus={0} />
        </Section>
        <Section title="よくある質問" id="faq">
          <FaqList faqs={faqs} />
        </Section>
        <Section title="近い月給の手取り">
          <NearbyTable unit="月給" rows={nearbyRows(GEKKYU_LIST, man, calcGekkyu, gekkyuPath)} />
          <p>
            <a href={HUB_PATH}>月給・年収別の手取り早見表</a>
          </p>
        </Section>
      </article>
    ),
  };
};

/* ───────── 年収のページ ───────── */

/** 住宅ローンの表で使う仮の金利（%）。銀行の金利ではなく、比べやすいように置いた値 */
const HOME_BUDGET_RATE = 2;
const homeBudgetAt = (man: number, rate = HOME_BUDGET_RATE, share = 0.25) =>
  calculateHomeBudget({ grossAnnual: man * MAN, takeHomeAnnual: calcNenshu(man).employee.takeHome.annual, share, rate, years: 35, otherMonthly: 0 });

const nenshuPage = (man: number): PageSpec => {
  const r = calcNenshu(man);
  const e = r.employee;
  const withBonus = calcNenshuWithBonus(man).employee;
  const care = calcNenshu(man, { isCareInsured: true }).employee;
  const { tax, insurance } = splitDeductions(e, 'annual');
  const rate = takeHomeRate(e.takeHome.annual, e.grossIncome.annual);
  const rank = salaryRank(man * MAN);
  const home = homeBudgetAt(man);
  const title = `年収${man}万円の手取りは約${manLabel(e.takeHome.annual)}`;

  const faqs: Faq[] = [
    {
      q: `年収${man}万円の手取りはいくらですか`,
      a: `${BASE_PREFECTURE}・40歳未満・扶養なしの会社員で賞与がない場合、年間の手取りは${yen(e.takeHome.annual)}円（額面の${rate}%）、毎月の手取りは${yen(e.takeHome.monthly)}円です。`,
    },
    {
      q: '賞与があると手取りは変わりますか',
      a: `同じ年収${man}万円でも、賞与が月給の4か月分ある場合は年間の手取りが${yen(withBonus.takeHome.annual)}円になります。毎月の手取りは${yen(withBonus.takeHome.monthly)}円に下がり、その分が賞与で支給されます。`,
    },
    {
      q: `年収${man}万円で引かれる税金と社会保険料は`,
      a: `1年で所得税と住民税が${yen(tax)}円、社会保険料が${yen(insurance)}円、合わせて${yen(e.totalTax.annual)}円です。`,
    },
    {
      q: `年収${man}万円の家賃の目安はいくらですか`,
      a: `手取りの25〜30%で考えると、毎月の手取り${yen(e.takeHome.monthly)}円に対して約${manLabel(e.takeHome.monthly * 0.25)}〜${manLabel(e.takeHome.monthly * 0.3)}です。賞与がある人は毎月の手取りが少なくなるため、賞与を除いた手取りで考えます。`,
    },
    {
      q: `年収${man}万円は全体のどのあたりですか`,
      a: `国税庁の令和7年分の調査では、年収${man.toLocaleString('ja-JP')}万円は「${rank.label}」の階級に入り、それより上の階級の人は全体の${rank.above}%です。1年を通じて勤務した給与所得者の平均は${AVERAGE_SALARY.all}万円です。`,
    },
    {
      q: '40歳以上の場合は',
      a: `40〜64歳は介護保険料がかかるため、年間の手取りは${yen(care.takeHome.annual)}円になります（賞与なしの場合）。`,
    },
  ];

  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '手取り早見表', path: HUB_PATH },
    { name: `年収${man}万円`, path: nenshuPath(man) },
  ];

  const enMillion = man % 100 === 0 && (EN_SALARY_LIST as readonly number[]).includes(man / 100) ? man / 100 : null;

  return {
    path: nenshuPath(man),
    alternates: enMillion
      ? { ja: nenshuPath(man), en: enSalaryPath(enMillion), 'zh-Hans': zhSalaryPath(enMillion), ko: koSalaryPath(enMillion) }
      : undefined,
    title: `年収${man}万円の手取りはいくら？月の手取りと内訳（${YEAR}）｜${SITE_NAME}`,
    description: `年収${man}万円の手取りは年${yen(e.takeHome.annual)}円、月${yen(e.takeHome.monthly)}円（${YEAR}・${BASE_PREFECTURE}・40歳未満・賞与なし）。賞与ありの場合、所得税・住民税・社会保険料の内訳、40歳以上の場合も計算します。`,
    og: { kicker: `年収の手取り（${YEAR}）`, title: `年収${man}万円の手取り`, figureLabel: '年間の手取り', figure: `約${manLabel(e.takeHome.annual)}`, note: `毎月 約${manLabel(e.takeHome.monthly)}・東京都・40歳未満・扶養なし・賞与なし`, bar: { takeHome: e.takeHome.annual, tax, insurance } },
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.8,
    app: annualInputs(man),
    top: (
      <>
        <Breadcrumb items={crumbs.map((c, i) => (i === crumbs.length - 1 ? { name: c.name } : c))} />
        <Intro title={`${title}（${YEAR}）`}>
          <p className="intro__lead">
            {BASE_PREFECTURE}・40歳未満・扶養なしの会社員で賞与がない場合、年間の手取りは
            <strong className="num">{yen(e.takeHome.annual)}円</strong>
            、毎月の手取りは{yen(e.takeHome.monthly)}円です。1年で税金が{yen(tax)}円、社会保険料が{yen(insurance)}
            円引かれ、手取り率は{rate}%です。
          </p>
          <PageJump />
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title={`年収${man}万円の内訳`}>
          <BreakdownTable result={r} caption={`年収${man}万円・賞与なし（年収 ÷ 12 を毎月）・${BASE_PREFECTURE}・40歳未満`} />
          <Premise />
        </Section>
        <Section title="賞与があるときとの比べ">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>同じ年収{man}万円で、賞与のあるなしを比べる</caption>
              <thead>
                <tr>
                  <th scope="col">もらい方</th>
                  <th scope="col">月給</th>
                  <th scope="col">毎月の手取り</th>
                  <th scope="col">年間の手取り</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">賞与なし</th>
                  <td className="num">{yen(e.salary.monthly)}円</td>
                  <td className="num">{yen(e.takeHome.monthly)}円</td>
                  <td className="num">{yen(e.takeHome.annual)}円</td>
                </tr>
                <tr>
                  <th scope="row">賞与が月給の4か月分</th>
                  <td className="num">{yen(withBonus.salary.monthly)}円</td>
                  <td className="num">{yen(withBonus.takeHome.monthly)}円</td>
                  <td className="num">{yen(withBonus.takeHome.annual)}円</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            年収が同じでも、賞与の割合で社会保険料が少し変わるため、年間の手取りにも差が出ます（厚生年金は標準報酬月額に65万円、賞与に1回150万円の上限があります）。
          </p>
        </Section>
        <Section title="会社が払っている額">
          <p>
            会社は額面とは別に、社会保険料の会社負担分などを年{yen(r.employer.total.annual)}円払っています。年収{man}
            万円の人を雇うのにかかる額は、年{yen(e.grossIncome.annual + r.employer.total.annual)}円です。
          </p>
        </Section>
        {man * MAN < shienkinLimit(2, 'full') && (
          <Section title={`年収${man}万円でもらえる支援金の目安`}>
            <div className="doc__scroll">
              <table className="doc__table">
                <caption>就業者負担軽減支援金（1人・1年あたり。2026年12月の政府案）</caption>
                <thead>
                  <tr>
                    <th scope="col">扶養する子ども</th>
                    <th scope="col">2027・2028年度</th>
                    <th scope="col">2029年度から</th>
                  </tr>
                </thead>
                <tbody>
                  {[0, 1, 2].map((n) => (
                    <tr key={n}>
                      <th scope="row">{n === 0 ? 'なし' : `${n}人`}</th>
                      <td className="num">{shienkinCell(shienkinAt(man, n, 'first'))}</td>
                      <td className="num">{shienkinCell(shienkinAt(man, n, 'full'))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>2027年の秋から年1回、現金で振り込まれる新しい給付です。正式な額は年明け以降に決まります。</p>
            <LinkList items={[{ href: SHIENKIN_PATH, label: '支援金の条件と、受け取るまでにすること' }]} />
          </Section>
        )}
        <Section title={`年収${man}万円の住宅ローンの目安`}>
          <p>
            手取りの25%を返済に回すと、毎月{yen(home.monthly)}円、借入額は約{yen(home.principal / MAN)}万円です（35年・金利{HOME_BUDGET_RATE}%で計算した場合）。フラット35の基準いっぱいまで借りると約
            {yen(home.ceiling.principal / MAN)}万円になり、返済は手取りの{Math.round(home.ceiling.shareOfTakeHome * 100)}%を占めます。
          </p>
          <LinkList items={[{ href: HOME_BUDGET_PATH, label: '金利と返済期間を変えて計算する' }]} />
        </Section>
        <Section title="都道府県による違い">
          <PrefectureNote monthlySalary={e.salary.monthly} annualBonus={0} />
        </Section>
        <Section title="よくある質問" id="faq">
          <FaqList faqs={faqs} />
        </Section>
        <Section title="近い年収の手取り">
          <NearbyTable unit="年収" rows={nearbyRows(NENSHU_LIST, man, calcNenshu, nenshuPath)} />
          <p>
            <a href={HUB_PATH}>月給・年収別の手取り早見表</a>
          </p>
        </Section>
      </article>
    ),
  };
};

/* ───────── 手取りから額面を逆算するページ ───────── */

const tedoriPage = (man: number): PageSpec => {
  const target = man * MAN;
  const salary = requiredSalaryFor(target);
  const r = calcSalary(salary);
  const e = r.employee;
  const careSalary = requiredSalaryFor(target, { isCareInsured: true });
  const bonus4 = calcSalary(salary, { annualBonus: salary * 4 }).employee;
  const salaryMan = Math.ceil(salary / MAN);
  const title = `手取り${man}万円の額面は約${manLabel(salary)}`;

  const faqs: Faq[] = [
    {
      q: `手取り${man}万円になる額面（月給）はいくらですか`,
      a: `${BASE_PREFECTURE}・40歳未満・扶養なしの会社員で、賞与のない月の手取りを${man}万円にするには、額面の月給が${yen(salary)}円必要です。このとき引かれるのは毎月${yen(e.totalTax.monthly)}円です。`,
    },
    {
      q: `手取り${man}万円の年収はいくらですか`,
      a: `賞与がなければ年収は${yen(e.grossIncome.annual)}円（年間の手取り${yen(e.takeHome.annual)}円）です。同じ月給で賞与が月給の4か月分あれば、年収は${yen(bonus4.grossIncome.annual)}円になります。`,
    },
    {
      q: '40歳以上だと必要な額面は変わりますか',
      a: `40〜64歳は介護保険料がかかるため、手取り${man}万円に必要な月給は${yen(careSalary)}円に上がります。`,
    },
    {
      q: '求人票の月給とどう比べればよいですか',
      a: '求人票の月給は額面です。固定残業代や手当が含まれているかを確かめたうえで、この額面と比べてください。通勤手当は非課税の範囲なら所得税はかかりませんが、社会保険料の計算には入ります。',
    },
  ];

  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '手取り早見表', path: HUB_PATH },
    { name: `手取り${man}万円の額面`, path: tedoriPath(man) },
  ];

  return {
    path: tedoriPath(man),
    title: `手取り${man}万円の額面・年収はいくら？必要な月給を逆算（${YEAR}）｜${SITE_NAME}`,
    description: `毎月の手取り${man}万円に必要な額面の月給は${yen(salary)}円、賞与なしの年収は約${manLabel(e.grossIncome.annual)}（${YEAR}・${BASE_PREFECTURE}・40歳未満）。税金・社会保険料の内訳、賞与ありの年収、40歳以上の場合も出します。`,
    og: { kicker: `手取りから額面を逆算（${YEAR}）`, title: `手取り${man}万円に必要な月給`, figureLabel: '額面の月給', figure: `約${manLabel(salary)}`, note: '東京都・40歳未満・扶養なし・賞与なし', bar: { takeHome: e.takeHome.monthly, ...splitDeductions(e, 'monthly') } },
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.8,
    app: defaultInputs(salaryMan),
    top: (
      <>
        <Breadcrumb items={crumbs.map((c, i) => (i === crumbs.length - 1 ? { name: c.name } : c))} />
        <Intro title={`${title}（${YEAR}）`}>
          <p className="intro__lead">
            {BASE_PREFECTURE}・40歳未満・扶養なしの会社員が、賞与のない月に手取り{man}万円を受け取るには、額面の月給が
            <strong className="num">{yen(salary)}円</strong>
            必要です。引かれるのは毎月{yen(e.totalTax.monthly)}円で、賞与がなければ年収は{yen(e.grossIncome.annual)}円です。
          </p>
          <p className="intro__note">
            下の計算機は月給{salaryMan}万円で始めています。月給を変えると、手取りがどう変わるかを確かめられます。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title={`月給${yen(salary)}円の内訳`}>
          <BreakdownTable result={r} caption={`手取り${man}万円になる月給・賞与なし・${BASE_PREFECTURE}・40歳未満`} />
          <Premise />
        </Section>
        <Section title="年収にすると">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>月給{yen(salary)}円のときの1年分</caption>
              <thead>
                <tr>
                  <th scope="col">賞与（年間）</th>
                  <th scope="col">年収</th>
                  <th scope="col">年間の手取り</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">なし</th>
                  <td className="num">{yen(e.grossIncome.annual)}円</td>
                  <td className="num">{yen(e.takeHome.annual)}円</td>
                </tr>
                <tr>
                  <th scope="row">月給の4か月分</th>
                  <td className="num">{yen(bonus4.grossIncome.annual)}円</td>
                  <td className="num">{yen(bonus4.takeHome.annual)}円</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="40歳以上のとき">
          <p>
            40〜64歳は介護保険料がかかるので、手取り{man}万円に必要な月給は{yen(careSalary)}円です（40歳未満より
            {yen(careSalary - salary)}円多い）。
          </p>
        </Section>
        <Section title="都道府県による違い">
          <PrefectureNote monthlySalary={salary} annualBonus={0} />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <Section title="近い手取りの額面">
          <LinkList
            items={neighbors(TEDORI_LIST, man).map((m) => ({
              href: tedoriPath(m),
              label: `手取り${m}万円の額面`,
            }))}
          />
          <p>
            <a href={HUB_PATH}>月給・年収・手取り別の早見表</a>
          </p>
        </Section>
      </article>
    ),
  };
};

/* ───────── 新卒1年目 ───────── */

const shinsotsuPage = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '手取り早見表', path: HUB_PATH },
    { name: '新卒1年目の手取り', path: SHINSOTSU_PATH },
  ];
  const r25 = calcGekkyu(25).employee;
  const faqs: Faq[] = [
    {
      q: '新卒1年目は手取りが多いのはなぜですか',
      a: '住民税は前の年の所得にかかるので、学生だった年に所得がなければ、働きはじめた年は住民税が引かれません。2年目の6月から天引きが始まり、手取りがその分だけ減ります。',
    },
    {
      q: '2年目の6月から手取りはいくら減りますか',
      a: `月給25万円なら、住民税の天引きが始まって毎月の手取りが${yen(r25.residentTax.monthly)}円減ります（${BASE_PREFECTURE}・40歳未満・扶養なしの場合）。昇給があっても、住民税の分で手取りが増えないように見えることがあります。`,
    },
    {
      q: '4月の初任給はもっと多いのはなぜですか',
      a: '社会保険料は翌月の給与から引く会社が多く、その場合4月の給与からは健康保険・厚生年金が引かれません。5月から引かれはじめます。',
    },
  ];
  return {
    path: SHINSOTSU_PATH,
    title: `新卒1年目の手取りはいくら？初任給と2年目の6月から減る額（${YEAR}）｜${SITE_NAME}`,
    description: `新卒1年目は住民税がかからないため、2年目より手取りが多くなります。初任給18万〜30万円の1年目と2年目6月以降の手取り、減る額を一覧にしました（${YEAR}・${BASE_PREFECTURE}・40歳未満）。`,
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.8,
    app: defaultInputs(25),
    top: (
      <>
        <Breadcrumb items={crumbs.map((c, i) => (i === crumbs.length - 1 ? { name: c.name } : c))} />
        <Intro title={`新卒1年目の手取り（${YEAR}）`}>
          <p className="intro__lead">
            新卒1年目は住民税が引かれないので、同じ月給でも2年目より手取りが多くなります。初任給25万円なら1年目の手取りは毎月
            <strong className="num">{yen(r25.takeHome.monthly + r25.residentTax.monthly)}円</strong>
            、2年目の6月からは{yen(r25.takeHome.monthly)}円です。
          </p>
          <p className="intro__note">下の計算機は2年目の6月以降（住民税あり）の金額です。</p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="初任給ごとの手取り（賞与のない月）">
          <div className="doc__scroll">
            <table className="doc__table">
              <thead>
                <tr>
                  <th scope="col">初任給</th>
                  <th scope="col">1年目の手取り</th>
                  <th scope="col">2年目6月からの手取り</th>
                  <th scope="col">減る額</th>
                </tr>
              </thead>
              <tbody>
                {SHINSOTSU_LIST.map((m) => {
                  const e = calcGekkyu(m).employee;
                  return (
                    <tr key={m}>
                      <th scope="row">
                        <a href={gekkyuPath(m)}>{m}万円</a>
                      </th>
                      <td className="num">{yen(e.takeHome.monthly + e.residentTax.monthly)}円</td>
                      <td className="num">{yen(e.takeHome.monthly)}円</td>
                      <td className="num">{yen(e.residentTax.monthly)}円</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="doc__note">
            2年目は1年目と同じ月給のままとして計算しています。1年目の所得税は1年分の給与があった場合の額です。4月入社の1年目は9か月分の給与しかないので、年末調整で少し戻ることがあります。
          </p>
          <Premise />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <Section title="関連する手取り">
          <LinkList
            items={[20, 22, 25, 28, 30].map((m) => ({ href: gekkyuPath(m), label: `月給${m}万円の手取り` }))}
          />
          <p>
            <a href={HUB_PATH}>月給・年収・手取り別の早見表</a>
          </p>
        </Section>
      </article>
    ),
  };
};

/* ───────── 早見表 ───────── */

const hubPage = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '手取り早見表', path: HUB_PATH },
  ];
  return {
    path: HUB_PATH,
    title: `手取り早見表（${YEAR}）月給15万〜100万円・年収200万〜2000万円｜${SITE_NAME}`,
    description: `月給15万〜100万円、年収200万〜2000万円の手取りと、手取り12万〜60万円に必要な額面を一覧にしました（${YEAR}・${BASE_PREFECTURE}・40歳未満・扶養なし）。所得税・住民税・社会保険料を引いた後の金額と手取り率。`,
    jsonLd: [
      breadcrumbLd(crumbs),
      datasetLd('年収別の手取り（2026年）', `年収200万〜2,000万円の会社員の手取り、所得税、住民税、社会保険料。${BASE_PREFECTURE}・40歳未満・扶養なし・賞与なし。`, HUB_PATH, DATA_FILES.nenshu, ['年収', '手取り', '所得税', '住民税', '社会保険料', '手取り率']),
      datasetLd('月給別の手取り（2026年）', `月給15万〜100万円の会社員の手取り、所得税、住民税、社会保険料。${BASE_PREFECTURE}・40歳未満・扶養なし・賞与なし。`, HUB_PATH, DATA_FILES.gekkyu, ['月給', '手取り', '所得税', '住民税', '社会保険料', '手取り率']),
    ],
    priority: 0.9,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[1].name }]} />
        <Intro title={`手取り早見表（${YEAR}）`}>
          <p className="intro__lead">
            月給30万円の手取りは{yen(calcGekkyu(30).employee.takeHome.monthly)}円、年収500万円の手取りは年{yen(calcNenshu(500).employee.takeHome.annual)}円です。{BASE_PREFECTURE}・40歳未満・扶養なしの会社員で計算しています。金額を押すと、内訳と賞与ありの場合を見られます。自分の条件で計算するときは
            <a href="/">計算機</a>を使ってください。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="月給別の手取り（賞与のない月）" id="gekkyu">
          <div className="doc__scroll">
            <table className="doc__table">
              <thead>
                <tr>
                  <th scope="col">月給</th>
                  <th scope="col">手取り</th>
                  <th scope="col">税金</th>
                  <th scope="col">社会保険料</th>
                  <th scope="col">手取り率</th>
                </tr>
              </thead>
              <tbody>
                {GEKKYU_LIST.map((m) => {
                  const e = calcGekkyu(m).employee;
                  const { tax, insurance } = splitDeductions(e, 'monthly');
                  return (
                    <tr key={m}>
                      <th scope="row">
                        <a href={gekkyuPath(m)}>{m}万円</a>
                      </th>
                      <td className="num">{yen(e.takeHome.monthly)}円</td>
                      <td className="num">{yen(tax)}円</td>
                      <td className="num">{yen(insurance)}円</td>
                      <td className="num">{takeHomeRate(e.takeHome.monthly, e.grossIncome.monthly)}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <DataLink files={[{ href: DATA_FILES.gekkyu, label: '月給別' }, { href: DATA_FILES.nenshu, label: '年収別' }]} />
        </Section>
        <Section title="手取りから額面を逆算（賞与のない月）" id="tedori">
          <div className="doc__scroll">
            <table className="doc__table">
              <thead>
                <tr>
                  <th scope="col">手取り</th>
                  <th scope="col">必要な月給（額面）</th>
                  <th scope="col">年収（賞与なし）</th>
                </tr>
              </thead>
              <tbody>
                {TEDORI_LIST.map((m) => {
                  const salary = requiredSalaryFor(m * MAN);
                  return (
                    <tr key={m}>
                      <th scope="row">
                        <a href={tedoriPath(m)}>{m}万円</a>
                      </th>
                      <td className="num">{yen(salary)}円</td>
                      <td className="num">{yen(salary * 12)}円</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="年収別の手取り（賞与なし）" id="nenshu">
          <div className="doc__scroll">
            <table className="doc__table">
              <thead>
                <tr>
                  <th scope="col">年収</th>
                  <th scope="col">年間の手取り</th>
                  <th scope="col">毎月の手取り</th>
                  <th scope="col">手取り率</th>
                </tr>
              </thead>
              <tbody>
                {NENSHU_LIST.map((m) => {
                  const e = calcNenshu(m).employee;
                  return (
                    <tr key={m}>
                      <th scope="row">
                        <a href={nenshuPath(m)}>{m.toLocaleString('ja-JP')}万円</a>
                      </th>
                      <td className="num">{yen(e.takeHome.annual)}円</td>
                      <td className="num">{yen(e.takeHome.monthly)}円</td>
                      <td className="num">{takeHomeRate(e.takeHome.annual, e.grossIncome.annual)}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Premise />
        </Section>
      </article>
    ),
  };
};

/* ───────── フリーランス（個人事業主） ───────── */

const freelanceInputs = (nenshoMan: number, expensesMan = 0): ConditionInputs => ({
  salary: String(nenshoMan),
  bonus: '',
  prefecture: BASE_PREFECTURE,
  hasSocialInsurance: true,
  isCareInsured: false,
  extra: {
    ...DEFAULT_EXTRA,
    workStyle: 'freelance',
    inputMode: 'annual',
    annualExpenses: expensesMan ? String(expensesMan) : '',
  },
});

const freelanceHubPage = (): PageSpec => {
  const faqs: Faq[] = [
    {
      q: 'フリーランスの手取りはどう計算しますか',
      a: '年間売上から必要経費、所得税、住民税、個人事業税、国民健康保険料、国民年金保険料を差し引いた金額が手取り（可処分所得）です。青色申告特別控除（最大65万円）は所得から差し引かれ、税金と国保の負担を下げます。',
    },
    {
      q: '会社員と同じ年収でもフリーランスの方が手取りが変わるのはなぜですか',
      a: '会社員には給与所得控除があり社会保険料も労使折半ですが、フリーランスは必要経費と青色申告特別控除を使える一方、国民健康保険と国民年金を全額自己負担し、所得が290万円を超えると個人事業税がかかります。',
    },
    {
      q: '国民健康保険の料率は地域によって違いますか',
      a: 'はい。市区町村ごとに所得割率と均等割額が異なります。このサイトでは東京23区の令和8年度標準料率（上限113万円）を目安として計算しています。',
    },
    {
      q: '個人事業税は青色申告特別控除の後の金額にかかりますか',
      a: 'いいえ。個人事業税は青色申告特別控除を差し引く前の所得から、事業主控除290万円を引いた額に業種別の税率（3%〜5%）を掛けます。文筆業や画家など非課税の業種もあります。',
    },
  ];
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: 'フリーランス手取り計算', path: FREELANCE_PATH },
  ];
  return {
    path: FREELANCE_PATH,
    title: `フリーランス・個人事業主の手取り計算（${YEAR}）｜税金・国保・年金シミュレーション｜${SITE_NAME}`,
    description: `フリーランス（個人事業主）の売上と経費から、所得税・住民税・個人事業税・国民健康保険・国民年金と手取りを計算。${TAX_YEAR_LABEL}の青色申告65万円控除・小規模企業共済・ふるさと納税に対応。`,
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.9,
    app: freelanceInputs(600, 120),
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[1].name }]} />
        <Intro title={`フリーランス・個人事業主の手取り計算（${YEAR}）`}>
          <p className="intro__lead">
            年間売上（または月商）と必要経費から、所得税・住民税・個人事業税・国民健康保険・国民年金と手取りをすぐに試算します。青色申告特別控除（65万・55万・10万円）、小規模企業共済、iDeCo、ふるさと納税にも対応しています。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="年商別のフリーランス手取り早見表（青色65万円控除・経費20%の目安）">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>東京23区標準の国保・40歳未満・扶養なし・個人事業税5%・経費率20%で計算</caption>
              <thead>
                <tr>
                  <th scope="col">年間売上</th>
                  <th scope="col">経費（20%）</th>
                  <th scope="col">年間の手取り</th>
                  <th scope="col">月換算の手取り</th>
                  <th scope="col">税金＋社保</th>
                </tr>
              </thead>
              <tbody>
                {FREELANCE_NENSHO_LIST.map((m) => {
                  const exp = Math.round(m * 0.2);
                  const e = calcFreelanceNensho(m, exp).employee;
                  const burden = e.totalTax.annual - (e.expenses?.annual ?? 0);
                  return (
                    <tr key={m}>
                      <th scope="row">
                        <a href={freelanceNenshoPath(m)}>{m.toLocaleString('ja-JP')}万円</a>
                      </th>
                      <td className="num">{exp.toLocaleString('ja-JP')}万円</td>
                      <td className="num">{yen(e.takeHome.annual)}円</td>
                      <td className="num">{yen(e.takeHome.monthly)}円</td>
                      <td className="num">{yen(burden)}円</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="doc__note">
            国民健康保険は東京23区の令和8年度標準料率、国民年金は月額17,920円、消費税（インボイス）は含めていません。
          </p>
        </Section>
        <Section title="年商ごとのくわしい内訳">
          <LinkList
            items={FREELANCE_NENSHO_LIST.map((m) => ({
              href: freelanceNenshoPath(m),
              label: `フリーランス年商${m.toLocaleString('ja-JP')}万円の手取り`,
            }))}
          />
        </Section>
        <Section title="確定申告の準備">
          <LinkList
            items={[
              { href: KAKUTEI_KOJIN_PATH, label: `はじめての確定申告（${YEAR}分）の流れと必要書類` },
              { href: aoiroPath(500), label: '青色申告と白色申告の手取りの差（年商500万円）' },
              { href: HIKAKU_KAIKEI_PATH, label: 'クラウド会計ソフトの比較（PR）' },
            ]}
          />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
      </article>
    ),
  };
};

const freelanceNenshoPage = (man: number): PageSpec => {
  const exp20 = Math.round(man * 0.2);
  const r0 = calcFreelanceNensho(man, 0);
  const r20 = calcFreelanceNensho(man, exp20);
  const emp = calcNenshu(man);
  const e20 = r20.employee;
  const e0 = r0.employee;
  const faqs: Faq[] = [
    {
      q: `フリーランスで年商${man}万円の手取りはいくらですか`,
      a: `青色申告65万円控除・個人事業税5%・東京23区標準の国保・40歳未満の場合、経費が20%（${exp20}万円）なら年間手取りは${yen(e20.takeHome.annual)}円（月換算${yen(e20.takeHome.monthly)}円）、経費なしなら${yen(e0.takeHome.annual)}円です。`,
    },
    {
      q: `同じ年収${man}万円の会社員と比べて手取りはどう違いますか`,
      a: `年収${man}万円の会社員（賞与なし）の年間手取りは${yen(emp.employee.takeHome.annual)}円です。フリーランスは経費の割合や小規模企業共済・iDeCoの活用によって手取りが大きく変わります。`,
    },
  ];
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: 'フリーランス手取り計算', path: FREELANCE_PATH },
    { name: `年商${man.toLocaleString('ja-JP')}万円`, path: freelanceNenshoPath(man) },
  ];
  return {
    path: freelanceNenshoPath(man),
    title: `フリーランス年商${man}万円の手取りはいくら？税金・国保・年金の内訳（${YEAR}）｜${SITE_NAME}`,
    description: `フリーランス年商${man}万円の手取りは経費20%で年${yen(e20.takeHome.annual)}円、経費なしで年${yen(e0.takeHome.annual)}円（${YEAR}・青色65万円控除）。所得税・住民税・個人事業税・国保・国民年金の内訳と会社員との比較。`,
    og: { kicker: `フリーランスの手取り（${YEAR}）`, title: `年商${man.toLocaleString('ja-JP')}万円のフリーランスの手取り`, figureLabel: '年間の手取り', figure: `約${manLabel(e20.takeHome.annual)}`, note: `経費${exp20}万円・青色申告65万円控除・国保・国民年金` },
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.7,
    app: freelanceInputs(man, exp20),
    top: (
      <>
        <Breadcrumb items={crumbs.map((c, i) => (i === crumbs.length - 1 ? { name: c.name } : c))} />
        <Intro title={`フリーランス年商${man.toLocaleString('ja-JP')}万円の手取りは約${manLabel(e20.takeHome.annual)}（${YEAR}）`}>
          <p className="intro__lead">
            青色申告65万円控除・経費20%（{exp20}万円）の場合、年間の手取りは
            <strong className="num">{yen(e20.takeHome.annual)}円</strong>
            （月換算 {yen(e20.takeHome.monthly)}円）です。経費がない場合は年 {yen(e0.takeHome.annual)}円になります。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title={`年商${man.toLocaleString('ja-JP')}万円の比較（経費20%・経費なし・会社員）`}>
          <div className="doc__scroll">
            <table className="doc__table">
              <thead>
                <tr>
                  <th scope="col">条件</th>
                  <th scope="col">所得税</th>
                  <th scope="col">住民税</th>
                  <th scope="col">個人事業税</th>
                  <th scope="col">社会保険</th>
                  <th scope="col">年間手取り</th>
                </tr>
              </thead>
              <tbody>
                {[
                  [`フリーランス（経費${exp20}万円）`, r20],
                  ['フリーランス（経費なし）', r0],
                  [`会社員（年収${man}万円・賞与なし）`, emp],
                ].map(([label, res]) => {
                  const x = (res as TaxCalculationResult).employee;
                  const s = splitDeductions(x, 'annual');
                  return (
                    <tr key={label as string}>
                      <th scope="row">{label as string}</th>
                      <td className="num">{yen(x.incomeTax.annual)}円</td>
                      <td className="num">{yen(x.residentTax.annual)}円</td>
                      <td className="num">{yen(x.businessTax?.annual ?? 0)}円</td>
                      <td className="num">{yen(s.insurance)}円</td>
                      <td className="num">{yen(x.takeHome.annual)}円</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <Section title="近い年商のフリーランス手取り">
          <LinkList
            items={neighbors([...FREELANCE_NENSHO_LIST], man).map((m) => ({
              href: freelanceNenshoPath(m),
              label: `フリーランス年商${m.toLocaleString('ja-JP')}万円の手取り`,
            }))}
          />
        </Section>
      </article>
    ),
  };
};

/* ───────── 住民税の普通徴収（別払い） ───────── */

const futsuchoshuPage = (): PageSpec => {
  const sample = calculatePay({ ...baseInput(30 * MAN), residentTaxPayment: 'ordinary' });
  const faqs: Faq[] = [
    {
      q: '住民税を普通徴収（別払い）にすると毎月の振込額はどう変わりますか',
      a: `住民税が給与から天引きされないため、毎月の振込額は特別徴収より住民税の分だけ増えます。月給30万円の場合は毎月${yen(sample.employee.residentTaxSeparate?.monthly ?? 0)}円多く振り込まれますが、年4回（6月・8月・10月・翌1月）に自分で納付するため、年間の実質手取りは同じです。`,
    },
    {
      q: '普通徴収の1回あたりの納付額はいくらですか',
      a: '年税額を4回に分けて納付します（端数は第1期に寄ります）。月給30万円（年額150,500円）なら1回あたり約37,600円です。',
    },
  ];
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '住民税を別払い（普通徴収）にする場合', path: FUTSUCHOSHU_PATH },
  ];
  return {
    path: FUTSUCHOSHU_PATH,
    title: `住民税を別払い（普通徴収）にしたときの手取り計算（${YEAR}）｜${SITE_NAME}`,
    description: `住民税を給与天引きせず普通徴収（別払い）で納める場合の毎月の振込額・年4回の納付目安・実質の手取りを計算します。${TAX_YEAR_LABEL}の税率に対応。`,
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.8,
    app: {
      ...defaultInputs(30),
      extra: { ...DEFAULT_EXTRA, residentTaxPayment: 'ordinary' },
    },
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[1].name }]} />
        <Intro title={`住民税を別払い（普通徴収）にしたときの手取り計算（${YEAR}）`}>
          <p className="intro__lead">
            住民税を給与から天引きせず自分で納付（普通徴収）する場合、毎月の給与口座に振り込まれる金額と、別途納める住民税、両方を差し引いた実質の手取りを分けて計算できます。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="月給別の振込額と別払い住民税（賞与なし）">
          <div className="doc__scroll">
            <table className="doc__table">
              <thead>
                <tr>
                  <th scope="col">月給</th>
                  <th scope="col">毎月の振込額（住民税除く）</th>
                  <th scope="col">別払い住民税（年額）</th>
                  <th scope="col">1期あたり目安（年4回）</th>
                  <th scope="col">実質手取り（月額換算）</th>
                </tr>
              </thead>
              <tbody>
                {[20, 25, 30, 35, 40, 50, 60, 70, 80, 100].map((m) => {
                  const e = calculatePay({ ...baseInput(m * MAN), residentTaxPayment: 'ordinary' }).employee;
                  const annualRes = e.residentTaxSeparate?.annual ?? 0;
                  return (
                    <tr key={m}>
                      <th scope="row">{m}万円</th>
                      <td className="num">{yen(e.takeHome.monthly)}円</td>
                      <td className="num">{yen(annualRes)}円</td>
                      <td className="num">{yen(Math.floor(annualRes / 4))}円</td>
                      <td className="num">{yen(e.netAfterSeparateResidentTax?.monthly ?? e.takeHome.monthly)}円</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Premise />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
      </article>
    ),
  };
};

/* ───────── ふるさと納税の上限と手取り ───────── */

/** ふるさと納税ポータル（比較表・年収別上限ページで共通） */
const FURUSATO_PORTALS = [
  {
    name: '楽天ふるさと納税',
    onestop: 'オンライン申請に対応する自治体がある',
    strength: '楽天アカウントで寄附でき、楽天市場の買い物と同じ手順で返礼品を選べる。',
    offer: 'rakutenFurusato' as AffKey,
  },
  {
    name: 'さとふる',
    onestop: 'アプリで申請できる',
    strength: 'アプリで寄附からワンストップ特例の申請まで進められる。',
    offer: 'satofull' as AffKey,
  },
  {
    name: 'ふるなび',
    onestop: 'オンライン対応',
    strength: '家電や旅行・食事の体験など、食品以外の返礼品も探せる。',
    offer: 'furunavi' as AffKey,
  },
  {
    name: 'ふるさとチョイス',
    onestop: 'オンライン対応',
    strength: '返礼品のある寄附のほか、災害支援の寄附も受け付けている。',
    offer: 'furusatoChoice' as AffKey,
  },
];

const furusatoPage = (): PageSpec => {
  const faqs: Faq[] = [
    {
      q: 'ふるさと納税の上限額はどう決まりますか',
      a: '住民税の所得割額の20%を基準に、所得税の限界税率に応じて決まります。配偶者控除・扶養控除・iDeCo・医療費控除・住宅ローン控除があると課税所得や住民税が減るため、上限額も下がります。',
    },
    {
      q: 'ふるさと納税をすると手取りは増えますか',
      a: '寄附額から自己負担2,000円を除いた金額が所得税と住民税から控除されます。寄附した分の出費はありますが、税金が減り返礼品を受け取れる仕組みです。',
    },
    {
      q: `${YEAR}分のふるさと納税はいつまでですか`,
      a: `${YEAR}12月31日までに支払いが済んだ寄附が${YEAR}分の控除の対象です。ワンストップ特例を使うなら、申請書を2027年1月10日必着で寄附先の自治体に出します。`,
    },
    ONESTOP_FAQ,
  ];
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: 'ふるさと納税の上限目安と手取り計算', path: FURUSATO_PATH },
  ];
  return {
    path: FURUSATO_PATH,
    title: `ふるさと納税の上限額シミュレーター（${YEAR}）｜年収と家族を選ぶだけ・寄附済みの残りも計算｜${SITE_NAME}`,
    description: `年収と家族の状況を選ぶと、ふるさと納税の上限額の目安がすぐ出ます。寄附済みの額を入れると、今年あといくら寄附できるかも計算。iDeCo・住宅ローン控除・医療費控除にも対応（${YEAR}）。`,
    focus: 'furusato',
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.8,
    app: {
      ...defaultInputs(500),
      extra: { ...DEFAULT_EXTRA, inputMode: 'annual' },
    },
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[1].name }]} />
        <Intro title={`ふるさと納税の上限額シミュレーター（${YEAR}）`}>
          <p className="intro__lead">
            年収と家族の状況を選ぶと、自己負担2,000円で寄附できる額の目安が出ます。iDeCo・住宅ローン控除・医療費控除がある人は「そのほかの控除」に入れてください。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="年収別のふるさと納税 控除上限目安（賞与なし・40歳未満）">
          <div className="doc__scroll">
            <table className="doc__table">
              <thead>
                <tr>
                  <th scope="col">年収</th>
                  <th scope="col">独身・共働き</th>
                  <th scope="col">夫婦（配偶者控除あり）</th>
                  <th scope="col">夫婦＋高校生1人</th>
                </tr>
              </thead>
              <tbody>
                {[300, 400, 500, 600, 700, 800, 1000, 1200, 1500].map((m) => {
                  const baseIn = baseInput(Math.floor((m * MAN) / 12));
                  const single = furusatoLimitFor(baseIn);
                  const couple = furusatoLimitFor({ ...baseIn, spouse: { income: 0, elderly: false } });
                  const family = furusatoLimitFor({
                    ...baseIn,
                    spouse: { income: 0, elderly: false },
                    dependents: { general: 1 },
                  });
                  return (
                    <tr key={m}>
                      <th scope="row">
                        <a href={furusatoNenshuPath(m)}>{m.toLocaleString('ja-JP')}万円</a>
                      </th>
                      <td className="num">{yen(single)}円</td>
                      <td className="num">{yen(couple)}円</td>
                      <td className="num">{yen(family)}円</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Premise />
        </Section>
        <Section title={`${YEAR}分の期限と控除の受け方`}>
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <thead>
                <tr>
                  <th scope="col">手続き</th>
                  <th scope="col">使える人</th>
                  <th scope="col">期限</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">寄附（支払い）</th>
                  <td>全員</td>
                  <td>{YEAR}12月31日</td>
                </tr>
                <tr>
                  <th scope="row">ワンストップ特例</th>
                  <td>寄附先が5自治体以内で、確定申告をしない会社員</td>
                  <td>2027年1月10日（日）必着</td>
                </tr>
                <tr>
                  <th scope="row">確定申告</th>
                  <td>6自治体以上に寄附した人、医療費控除や副業などで申告する人</td>
                  <td>2027年3月15日（月）。還付だけなら1月1日から5年間</td>
                </tr>
              </tbody>
            </table>
          </div>
          <Sources keys={['onestop']} />
          <LinkList
            items={[
              { href: ONESTOP_PATH, label: 'ワンストップ特例の必要書類と、間に合わないとき' },
              { href: GENSEN_PATH, label: '源泉徴収票から上限額を調べる' },
              { href: KAKUTEI_PATH, label: '確定申告が必要か30秒判定' },
              { href: IRYOUHI_PATH, label: '医療費控除で戻る税金の計算' },
            ]}
          />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
      </article>
    ),
  };
};

/* ───────── 2027年に変わること ───────── */

const CHANGES_2027 = [
  { when: '1月', what: '給料から天引きする所得税の表', detail: '基礎控除の引き上げが毎月の天引きに入り、天引き額が少し減る', who: '会社員・パート' },
  { when: '1月', what: '防衛特別所得税', detail: '所得税額の1%。復興特別所得税が2.1%から1.1%に下がるので、合計の2.1%は変わらない', who: '所得税を払う人' },
  { when: '1月', what: 'ひとり親控除', detail: '所得税の控除が35万円から38万円に上がる（2027年分から）', who: 'ひとり親' },
  { when: '4月', what: '食料品の消費税', detail: '8%から1%に下がる。2029年3月31日まで。外食とお酒は10%のまま', who: '全員' },
  { when: '4月', what: '子ども・子育て支援金', detail: '全体の額が約6,000億円から約8,000億円に増える予定。2027年度の率はまだ決まっていない', who: '健康保険に入っている人' },
  { when: '6月', what: '住民税', detail: '年収220万円以下の人は、給与所得控除が74万円に上がった分だけ下がる', who: 'パート・アルバイト・新社会人' },
  { when: '9月', what: '厚生年金の上限', detail: '保険料の計算に使う給料の上限が65万円から68万円に上がる', who: '月給66.5万円以上の人' },
  { when: '秋', what: '就業者負担軽減支援金', detail: '1人最大2.5万円程度の現金を年1回支給する案。正式な額は年明け以降に決まる', who: '年収56万円を超え480万円までの働く人' },
  { when: '10月', what: '社会保険に入るパートの範囲', detail: '従業員51人以上の会社から、36人以上の会社に広がる', who: '週20時間以上働くパート' },
];

const change2027Page = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '2027年に変わること', path: CHANGE_2027_PATH },
  ];
  const at = (man: number, food = 0) => calculateChange2027({ monthlySalary: man * MAN, spouse: false, dependents: 0, food });
  const base = at(30, 50_000);
  const faqs: Faq[] = [
    {
      q: '2027年1月の給料から手取りは増えますか',
      a: `少し増えます。扶養なしの会社員で月給30万円なら、天引きの所得税が${yen(base.withheld2026)}円から${yen(base.withheld2027)}円に、${yen(base.withholdingCut)}円減ります。1年分の所得税の計算は2026年と同じなので、その分、年末調整で戻る額は少なくなります。`,
    },
    {
      q: '防衛特別所得税で手取りは減りますか',
      a: '2027年に、この税で手取りが減ることはありません。所得税額の1%が新しくかかる一方で、復興特別所得税が2.1%から1.1%に下がり、合計は2.1%のままです。復興特別所得税の期間は2047年まで10年延びました。',
    },
    {
      q: '食料品の消費税はいつから1%になりますか',
      a: `2027年4月1日から2029年3月31日までです。いま8%の食料品と飲み物が対象で、外食とお酒は10%のままです。税込5万円の食費なら、税率どおりに値下がりすると月に約${yen(base.foodSaving)}円減ります。`,
    },
    {
      q: '年収の壁178万円は2027年も同じですか',
      a: '同じです。所得税がかからない年収の目安178万円は、2026年分と2027年分に決まっている特例です。社会保険の壁は、2027年10月から従業員36人以上の会社に広がります。',
    },
    {
      q: '健康保険料は2027年にいくらになりますか',
      a: '協会けんぽの料率は例年3月分から変わり、2027年度の率はまだ決まっていません。決まりしだい、このサイトの計算に反映します。',
    },
  ];
  return {
    path: CHANGE_2027_PATH,
    title: `2027年に手取りはどう変わる？1月の給料・食料品の消費税1%・社会保険を月給別に計算｜${SITE_NAME}`,
    description: `2027年（令和9年）に変わる税金と社会保険を時期の順に整理。1月から月給30万円の天引きは${yen(base.withholdingCut)}円減り、4月から食料品の消費税が1%に。月給と食費を入れると、1か月の差が分かります。`,
    og: { kicker: '2027年（令和9年）', title: '手取りと食費はどう変わる', figureLabel: '月給30万円・食費5万円', figure: `月+${yen(base.monthly.apr)}円`, note: '4月から。東京都・40歳未満・扶養なし' },
    jsonLd: [
      breadcrumbLd(crumbs),
      toolAppLd('ZEIKIN 2027年の手取りの変化', CHANGE_2027_PATH, '2027年の源泉徴収税額、食料品の消費税1%、厚生年金の上限の引き上げによる1か月の差を計算します。'),
      faqLd(faqs),
    ],
    priority: 0.9,
    tool: 'change-2027',
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[1].name }]} />
        <Intro title="2027年に手取りはどう変わるか">
          <p className="intro__lead">
            1月の給料から天引きの所得税が少し減り、4月からは食料品の消費税が8%から1%に下がります。月給30万円・食費5万円の人なら、4月からの差は1か月に約
            <strong className="num">{yen(base.monthly.apr)}円</strong>です。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="2027年に変わることの一覧">
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <caption>2026年12月24日の時点で決まっていること</caption>
              <thead>
                <tr>
                  <th scope="col">時期と変わること</th>
                  <th scope="col">内容</th>
                </tr>
              </thead>
              <tbody>
                {CHANGES_2027.map((c) => (
                  <tr key={c.what}>
                    <th scope="row">
                      {c.when}：{c.what}
                    </th>
                    <td>
                      {c.detail}（対象：{c.who}）
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Sources keys={['kaisei2026', 'food1', 'shienkin', 'juminzei2027', 'pensionCap', 'shienkinAn', 'tekiyoKakudai']} />
          <LinkList items={[{ href: SHIENKIN_PATH, label: '支援金がいくらもらえるかを年収で計算する' }]} />
        </Section>
        <Section title="月給別の、1月からの天引き額の早見表">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>毎月の給料から天引きされる所得税（{BASE_PREFECTURE}・40歳未満・扶養なし）</caption>
              <thead>
                <tr>
                  <th scope="col">月給</th>
                  <th scope="col">減る額</th>
                  <th scope="col">2026年</th>
                  <th scope="col">2027年</th>
                </tr>
              </thead>
              <tbody>
                {[18, 20, 25, 30, 35, 40, 50, 60, 70, 80, 100].map((m) => {
                  const c = at(m);
                  return (
                    <tr key={m}>
                      <th scope="row">
                        <a href={gekkyuPath(m)}>{m}万円</a>
                      </th>
                      <td className="num">{yen(c.withholdingCut)}円</td>
                      <td className="num">{yen(c.withheld2026)}円</td>
                      <td className="num">{yen(c.withheld2027)}円</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p>
            1年分の所得税の計算は、2026年と2027年で同じです。2026年は基礎控除の引き上げを12月の年末調整でまとめて精算しましたが、2027年は毎月の天引きに入ります。そのため、毎月の手取りが増える分、年末調整で戻る額は少なくなります。
          </p>
          <Sources keys={['gensen2027']} />
        </Section>
        <Section title="食費別の、消費税が下がる額の早見表">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>店の値段が税率どおりに下がった場合。食費は税込で、外食とお酒を除く</caption>
              <thead>
                <tr>
                  <th scope="col">1か月の食費</th>
                  <th scope="col">1か月で減る額</th>
                  <th scope="col">1年で減る額</th>
                </tr>
              </thead>
              <tbody>
                {[20_000, 30_000, 50_000, 70_000, 100_000].map((f) => {
                  const { foodSaving } = at(30, f);
                  return (
                    <tr key={f}>
                      <th scope="row">{f / MAN}万円</th>
                      <td className="num">{yen(foodSaving)}円</td>
                      <td className="num">{yen(foodSaving * 12)}円</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p>
            値段は店が決めるので、税率が下がった分だけ安くなるとは限りません。税込と税抜の計算は<a href={taxDetailPath('shohizei')}>消費税の計算機</a>でできます。
          </p>
        </Section>
        <Section title="手取りが減る可能性がある人">
          <ul>
            <li>月給66.5万円以上の人：9月分から、厚生年金の本人負担が月2,745円増える。払った分は将来の年金に反映される。</li>
            <li>従業員36〜50人の会社で働くパートの人：10月から社会保険に入ると、毎月の手取りは減る。年金と、休んだときの手当は増える。</li>
            <li>2026年に年収が上がった人：住民税は前の年の所得で決まるので、2027年6月から上がる。</li>
          </ul>
          <LinkList
            items={[
              { href: KABE_PATH, label: '年収の壁（週20時間・130万・178万円）の違い' },
              { href: '/', label: 'いまの手取りを計算する' },
              { href: KAKUTEI_KOJIN_PATH, label: '個人事業主が2027年1月から変えること' },
              { href: GENSEN_PATH, label: '源泉徴収票で2026年分の税金を確かめる' },
            ]}
          />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
      </article>
    ),
  };
};

/* ───────── 制作の相談 ───────── */

/** 相談を受け付ける Google フォーム。回答は運営者にメールで届く */
const SEISAKU_FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSdYtseXyy1o_Uuf85Iofs3Yw9EszEKnjhqwHVPEdw-9CRtmTg/viewform';

const PriceTable = ({ caption, rows }: { caption: string; rows: { name: string; price: string; body: string }[] }) => (
  <div className="doc__scroll">
    <table className="doc__table tax-nonstat">
      <caption>{caption}</caption>
      <thead>
        <tr>
          <th scope="col">内容</th>
          <th scope="col">料金</th>
          <th scope="col">含むもの</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.name}>
            <th scope="row">{r.name}</th>
            <td>{r.price}</td>
            <td>{r.body}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const seisakuPage = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '制作のご相談', path: SEISAKU_PATH },
  ];
  const faqs: Faq[] = [
    { q: '相談だけでもよいですか', a: 'はい。作らないほうがよい場合や、既製のサービスで足りる場合は、そうお伝えします。相談と概算の見積もりは無料です。' },
    { q: '仕様が決まっていなくても頼めますか', a: '頼めます。いま手作業や表計算で行っていることを教えてください。作る範囲を一緒に決めてから、見積もりを出します。' },
    { q: '支払いはいつですか', a: '着手のときに半分、確認が終わって納品するときに残りの半分です。' },
    { q: '税金の相談もできますか', a: 'できません。税務の相談と申告書の作成は、税理士だけが行えます。計算の根拠になる公的資料の確認と、道具づくりを担当します。' },
  ];
  return {
    path: SEISAKU_PATH,
    title: `計算ツール・業務用Webアプリの制作のご相談｜${SITE_NAME}`,
    description: '見積もりや料金の計算ツール、表計算で行っている業務のWebアプリ化を、設計から公開まで1人のエンジニアが担当します。制作例は、この手取り・税金計算サイトです。料金の目安と進め方を載せています。',
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.6,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[1].name }]} />
        <Intro title="計算ツールと業務用Webアプリの制作">
          <p className="intro__lead">
            料金の見積もり、シミュレーション、表計算で続けている作業を、ブラウザで使える道具にします。このサイトを作ったエンジニアが、設計から公開まで1人で担当します。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="作れるもの">
          <PriceTable
            caption="料金の目安（税別）。内容を聞いてから、正式な見積もりを出します"
            rows={[
              { name: '計算・見積もりツール', price: '15万円から', body: '自社サイトに置く計算機1つ。スマホ対応、計算の検査、公開まで' },
              { name: '業務用の小さなWebアプリ', price: '30万円から', body: '入力、一覧、書き出しなど。表計算からの置き換え' },
              { name: '小規模事業者のホームページ', price: '10万円から', body: '1ページ10万円、6ページ25万円。制作サービス「紬」で受けます' },
            ]}
          />
          <p>
            <a href="https://tsumugi-six.vercel.app/price.html" target="_blank" rel="noopener noreferrer">紬の料金と、作るものの一覧を見る</a>
          </p>
        </Section>
        <Section title="制作例：このサイト">
          <p>ZEIKIN は、企画、設計、計算、デザイン、公開後の更新まで、すべて自分で行っています。</p>
          <ul>
            <li>手取りと税金の計算機が約20種類。47都道府県の保険料率に対応</li>
            <li>税率や保険料は、国税庁や協会けんぽなどの資料で確かめ、出典を載せる</li>
            <li>計算の結果は、国税庁の計算例などと照らし合わせる検査を、更新のたびに自動で行う</li>
          </ul>
          <LinkList
            items={[
              { href: '/', label: '手取り計算を使ってみる' },
              { href: SHIENKIN_PATH, label: '新しい制度の計算機（法律の成立から10日で公開）' },
              { href: METHOD_PATH, label: '計算の方法と出典' },
            ]}
          />
        </Section>
        <Section title="進め方">
          <ol>
            <li>相談：困っていることと、いまのやり方を教えてください。</li>
            <li>見積もり：作る範囲、料金、納期を書面で出します。ここまで無料です。</li>
            <li>制作：途中の画面を実際に触って確かめてもらいながら作ります。</li>
            <li>公開：確認が終わったら公開します。作ったもののデータは、すべてお渡しします。</li>
          </ol>
        </Section>
        <Section title="相談する" id="contact">
          <p>フォームに、次の4つを書いて送ってください。3営業日以内に返信します。</p>
          <ul>
            <li>お名前と会社名</li>
            <li>返信先のメールアドレス</li>
            <li>作りたいもの、困っていること</li>
            <li>希望の時期と予算（決まっていれば）</li>
          </ul>
          <p>
            <a href={SEISAKU_FORM_URL} target="_blank" rel="noopener noreferrer" className="affiliate__cta">
              相談フォームを開く
            </a>
          </p>
          <p>Googleフォームが開きます。書いた内容は、返信と見積もりのためだけに使います。</p>
          <LinkList items={[{ href: EMBED_PATH, label: 'ZEIKINの計算機をそのまま自社サイトに置く' }]} />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
      </article>
    ),
  };
};

/* ───────── 計算機の設置（月額契約） ───────── */

const embedPage = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '計算機をあなたのサイトに', path: EMBED_PATH },
  ];
  const faqs: Faq[] = [
    { q: '税率が変わったらどうなりますか', a: 'こちらで直します。貼り付けたコードを変える必要はありません。' },
    { q: '計算結果に責任を持ってもらえますか', a: '結果は一般的な条件での目安で、個別の税額を保証するものではありません。計算機の下に、その旨を表示します。誤りが見つかったときは、直してお知らせします。' },
    { q: '入力された年収などは保存されますか', a: '保存しません。計算は見ている人の端末の中で行い、入力した金額をこちらに送りません。' },
    { q: '途中でやめられますか', a: '月末までに連絡をもらえれば、翌月から止まります。最低の契約期間はありません。' },
  ];
  return {
    path: EMBED_PATH,
    title: `手取り・税金の計算機を自社サイトに設置（月額5,000円から・税制改正の更新込み）｜${SITE_NAME}`,
    description: '住宅ローン控除、相続税、確定申告の要否、転職後の手取りなどの計算機を、税理士・社労士事務所、住宅会社、人材会社のサイトに設置できます。税率や保険料率の改正はこちらで更新します。',
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.6,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[1].name }]} />
        <Intro title="手取り・税金の計算機を、あなたのサイトに">
          <p className="intro__lead">
            1行のコードを貼るだけで、ZEIKINの計算機を自社サイトに置けます。毎年変わる税率や保険料率は、こちらで更新します。月額<strong className="num">5,000円</strong>からです。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="どんなサイトに向いているか">
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <caption>業種と、置くとよい計算機</caption>
              <thead>
                <tr>
                  <th scope="col">業種</th>
                  <th scope="col">計算機</th>
                  <th scope="col">使いどころ</th>
                </tr>
              </thead>
              <tbody>
                <tr><th scope="row">税理士・会計事務所</th><td>確定申告の要否、相続税、贈与税、消費税</td><td>相談の前に、目安を自分で確かめてもらう</td></tr>
                <tr><th scope="row">社労士・給与の代行</th><td>2027年の手取りの変化、源泉徴収票の読み取り、退職金の税金</td><td>昇給や制度の変更を説明する</td></tr>
                <tr><th scope="row">住宅会社・不動産会社</th><td>手取りから考える住宅ローン、住宅ローン控除、不動産取得税、登録免許税、固定資産税</td><td>無理のない借入額と、購入後に戻る税金を、商談の場で見せる</td></tr>
                <tr><th scope="row">人材会社・求人サイト</th><td>転職後の手取り、2027年の手取りの変化</td><td>求人の年収を、手取りに直して見せる</td></tr>
              </tbody>
            </table>
          </div>
          <LinkList
            items={[
              { href: HOME_BUDGET_PATH, label: '手取りから考える住宅ローンの計算機を試す' },
              { href: HOUSING_LOAN_PATH, label: '住宅ローン控除の計算機を試す' },
              { href: TENSHOKU_PATH, label: '転職後の手取りの計算機を試す' },
              { href: embedPath('demo', 'housing-loan'), label: '設置したときの見え方を見る' },
            ]}
          />
        </Section>
        <Section title="料金">
          <PriceTable
            caption="月額（税別）。初期費用はなし"
            rows={[
              { name: '基本', price: '月5,000円', body: '計算機1つ、1サイト。計算機の下に「提供：ZEIKIN」と表示' },
              { name: '自社の見た目', price: '月10,000円', body: '計算機3つまで、1サイト。色とロゴを合わせ、提供の表示なし。相談フォームへのボタン付き' },
              { name: '自社専用の計算機', price: '15万円から＋月額', body: '自社の料金や商品に合わせて新しく作る' },
            ]}
          />
          <p>どのプランでも、広告は表示しません。税率・保険料率の改正と、不具合の修正を含みます。</p>
        </Section>
        <Section title="始めるまで">
          <ol>
            <li>置きたい計算機とサイトの URL を、フォームで送ってください。</li>
            <li>試し用のコードを送ります。2週間は無料です。</li>
            <li>続けるときは連絡をください。月額の契約に切り替えます。連絡がなければ、試用は自動で終わり、計算機は表示されなくなります。</li>
          </ol>
          <p>
            <a href={SEISAKU_FORM_URL} target="_blank" rel="noopener noreferrer" className="affiliate__cta">設置を相談する</a>
          </p>
        </Section>
        <Section title="利用条件" id="joken">
          <h3>料金と支払い</h3>
          <ul>
            <li>毎月1日に、その月の請求書をメールで送ります。その月の末日までに、銀行振込で支払ってください。振込手数料は負担をお願いします。</li>
            <li>月の途中で始めるときは、翌月分から請求します。</li>
            <li>支払いが1か月遅れたら、連絡したうえで計算機の表示を止めます。支払いを確認したら、表示を戻します。</li>
            <li>料金を変えるときは、2か月前までにメールで知らせます。</li>
          </ul>
          <h3>使える範囲</h3>
          <ul>
            <li>申し込みのときに決めた1つのサイトで使えます。ほかのサイトには表示されません。</li>
            <li>計算機のプログラムを写して使うこと、ほかの人に貸したり売ったりすることはできません。</li>
            <li>計算機の下に出る「目安です」という注意書きは、消したり隠したりしないでください。</li>
          </ul>
          <h3>計算結果と責任</h3>
          <ul>
            <li>計算結果は一般的な条件での目安で、税額を保証しません。個別の税務の相談には答えられません。</li>
            <li>制度の改正への対応と不具合の修正は、月額料金に含みます。</li>
            <li>点検や、配信に使っている外部サービスの障害で、表示が止まることがあります。</li>
            <li>計算機の利用で損害が出たときの賠償は、直前の12か月に受け取った料金の合計を上限とします。故意または重い過失による場合は除きます。</li>
          </ul>
          <h3>やめるとき</h3>
          <ul>
            <li>月末までにメールで連絡をもらえれば、翌月から止まります。解約金はありません。</li>
            <li>ZEIKIN がこのサービスを終えるときは、2か月前までにメールで知らせます。</li>
          </ul>
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
      </article>
    ),
  };
};

/* ───────── 就業者負担軽減支援金 ───────── */

const SHIENKIN_ASOF = '2026年12月24日';
const shienkinAt = (man: number, children: number, phase: ShienkinPhase) => calculateShienkin({ revenue: man * MAN, children, insured: true }, phase);
const shienkinCell = (amount: number) => (amount > 0 ? `${yen(amount)}円` : '対象外');

const ShienkinTable = ({ phase, caption }: { phase: ShienkinPhase; caption: string }) => (
  <div className="doc__scroll">
    <table className="doc__table">
      <caption>{caption}</caption>
      <thead>
        <tr>
          <th scope="col">年収（額面）</th>
          <th scope="col">子どもなし</th>
          <th scope="col">子ども1人</th>
          <th scope="col">子ども2人</th>
        </tr>
      </thead>
      <tbody>
        {[100, 150, 200, 250, 280, 300, 350, 400, 450, 500, 550, 600].map((m) => (
          <tr key={m}>
            <th scope="row">{(NENSHU_LIST as readonly number[]).includes(m) ? <a href={nenshuPath(m)}>{m}万円</a> : `${m}万円`}</th>
            {[0, 1, 2].map((n) => (
              <td key={n} className="num">{shienkinCell(shienkinAt(m, n, phase))}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const INCOME_LIMITS = [
  { name: '就業者負担軽減支援金', limit: '年収480万円まで（政府案）', effect: '2027年秋から年に最大2.5万円、2029年度から最大10万円を受け取る', how: '年末調整か確定申告をし、公金受取口座を登録する' },
  { name: '基礎控除の上乗せ（42万円）', limit: '年収665万円まで', effect: '所得税の基礎控除が104万円になる。2026年分と2027年分', how: '年末調整で自動的に入る' },
  { name: '基礎控除の上乗せ（5万円）', limit: '年収850万円まで', effect: '所得税の基礎控除が67万円になる。2026年分と2027年分', how: '年末調整で自動的に入る' },
  { name: '所得税がかからない年収', limit: '年収178万円まで', effect: '所得税が0円になる', how: '天引きされていた分は年末調整で戻る' },
];

const shienkinPage = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '就業者負担軽減支援金', path: SHIENKIN_PATH },
  ];
  const faqs: Faq[] = [
    {
      q: '年収がいくらまでなら支援金をもらえますか',
      a: '政府案では、給与の年収が56万円を超え、480万円までの人です。子どもを扶養していると上限が上がり、2人なら2027・2028年度は560万円、2029年度からは640万円が目安です。正式な額は、これから政令で決まります。',
    },
    {
      q: '10万円もらえるのはいつからですか',
      a: '2029年度からの案です。2027年度と2028年度は1人最大2.5万円程度です。どちらも満額になるのは年収280万円までで、それを超えると少しずつ減ります。',
    },
    {
      q: '年収400万円だといくらですか',
      a: `子どもがいない場合、2027・2028年度は年${yen(shienkinAt(400, 0, 'first'))}円、2029年度からは年${yen(shienkinAt(400, 0, 'full'))}円が目安です。子ども2人を扶養している場合は、年${yen(shienkinAt(400, 2, 'first'))}円と年${yen(shienkinAt(400, 2, 'full'))}円です。`,
    },
    {
      q: '申請は必要ですか',
      a: '年末調整か確定申告（住民税の申告でも可）を済ませ、公金受取口座を登録していれば、申請なしで振り込まれます。口座を登録していない人は、住んでいる市区町村での申請が必要です。',
    },
    {
      q: '世帯の年収で決まりますか',
      a: '1人ずつの所得で決まります。共働きなら、2人とも条件に合えば2人とも受け取れます。2029年度からは、配偶者の合計所得が2,000万円を超える人を除く案になっています。',
    },
    {
      q: '個人事業主やフリーランスも対象ですか',
      a: '対象です。政府案では、事業の所得（売上から経費を引いた額）が20万円を超えることが条件の1つです。確定申告か住民税の申告をしていないと所得が伝わらず、判定されません。',
    },
    {
      q: '専業主婦（主夫）やパートの扶養内でももらえますか',
      a: '配偶者の会社の扶養に入り、保険料を自分で払っていない人（第3号被保険者）は対象になりません。パートでも、自分で社会保険に入っていて年収などの条件に合えば対象です。',
    },
    {
      q: '支援金に税金はかかりますか',
      a: 'かかりません。支援金に税金をかけないことが法律で決まっています。',
    },
    {
      q: '給付付き税額控除とは違うのですか',
      a: '給付付き税額控除を検討する中で、税金を差し引く形をやめ、まずは給付だけにした制度です。税金の控除ではなく、口座に現金が振り込まれます。',
    },
  ];
  return {
    path: SHIENKIN_PATH,
    title: `就業者負担軽減支援金はいくら？年収別の早見表と計算（年収480万円まで・最大10万円はいつから）｜${SITE_NAME}`,
    description: `年収480万円までの働く人が受け取れる新しい給付を、年収と子どもの人数から計算。2027年秋から最大2.5万円、2029年度から最大10万円の政府案を、早見表・条件・申請・口座登録の期限とあわせて整理しました。`,
    og: { kicker: '就業者負担軽減支援金', title: '年収別にいくらもらえるか', figureLabel: '2029年度からの案', figure: '最大10万円', note: '2027・2028年度は最大2.5万円。年収480万円まで（政府案）' },
    jsonLd: [
      breadcrumbLd(crumbs),
      toolAppLd('ZEIKIN 就業者負担軽減支援金の計算', SHIENKIN_PATH, '年収と子どもの人数から、就業者負担軽減支援金の目安を2027・2028年度と2029年度以降に分けて計算します。'),
      faqLd(faqs),
    ],
    priority: 0.9,
    tool: 'shienkin',
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[1].name }]} />
        <Intro title="就業者負担軽減支援金はいくらもらえるか">
          <p className="intro__lead">
            働いていて年収が480万円までの人に、2027年の秋から年1回、現金が振り込まれる制度です。政府案では、2027・2028年度は1人
            <strong className="num">最大2.5万円</strong>、2029年度からは<strong className="num">最大10万円</strong>です。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="決まっていることと、まだ案のこと">
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <caption>{SHIENKIN_ASOF}の時点</caption>
              <thead>
                <tr>
                  <th scope="col">項目</th>
                  <th scope="col">内容</th>
                </tr>
              </thead>
              <tbody>
                <tr><th scope="row">決定：制度の開始</th><td>2026年12月14日に法律が成立。2027年4月に始まり、支給は秋ごろ</td></tr>
                <tr><th scope="row">決定：判定のしかた</th><td>世帯ではなく1人ずつ。前年の所得と、税金・社会保険料の負担で決まる</td></tr>
                <tr><th scope="row">決定：支給する所</th><td>1月1日に住んでいた市区町村</td></tr>
                <tr><th scope="row">案：金額</th><td>2027・2028年度は最大2.5万円、2029年度からは最大10万円（1人・1年）</td></tr>
                <tr><th scope="row">案：年収の範囲</th><td>56万円を超え、480万円まで。満額は112万〜280万円（社会保険料を年13万円以上払っている場合）</td></tr>
                <tr><th scope="row">案：子どもの加算</th><td>1人につき0.5万円（16歳未満）。2029年度からは4万円（19歳未満）</td></tr>
              </tbody>
            </table>
          </div>
          <p>
            正式な額は、年明け以降に示される予定です。内閣府の特設サイトには、2027年1月中旬ごろに計算ツールが載ります。決まりしだい、このページの計算も直します。
          </p>
          <Sources keys={['shienkinAn', 'shienkinSite', 'shienkinHou']} />
        </Section>
        <Section title="2027・2028年度の、年収別の早見表">
          <ShienkinTable phase="first" caption="1人・1年あたり。会社員などで、自分で社会保険料を払っている人（子どもは16歳未満）" />
          <p>2027年度の分は2026年の年収で決まります。年収は、<a href={GENSEN_PATH}>源泉徴収票の「支払金額」</a>で確かめられます。</p>
        </Section>
        <Section title="2029年度からの、年収別の早見表">
          <ShienkinTable phase="full" caption="1人・1年あたり。2027・2028年度と同じ年収の線で計算した目安（子どもは19歳未満）" />
          <p>
            2029年度の額と条件は、2028年末ごろの予算づくりで決まります。2029年度だけは、4月と秋の2回に分けて振り込まれます。
          </p>
        </Section>
        <Section title="世帯でいくらになるか">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>子ども2人は、年収の多い方が扶養している場合</caption>
              <thead>
                <tr>
                  <th scope="col">世帯</th>
                  <th scope="col">2027・2028年度</th>
                  <th scope="col">2029年度から</th>
                </tr>
              </thead>
              <tbody>
                {([
                  ['1人暮らし・年収300万円', 300, 0, 0],
                  ['共働き・280万円と200万円・子ども2人', 280, 200, 2],
                  ['共働き・400万円と300万円・子ども2人', 400, 300, 2],
                  ['共働き・500万円と120万円・子ども2人', 500, 120, 2],
                  ['片働き・450万円・子ども2人', 450, 0, 2],
                ] as const).map(([label, a, b, n]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    {(['first', 'full'] as const).map((p) => (
                      <td key={p} className="num">{yen(shienkinAt(a, n, p) + shienkinAt(b, 0, p))}円</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>共働きの2人目は、扶養に入らず自分で社会保険料を払っている場合の額です。</p>
        </Section>
        <Section title="受け取るまでにすること">
          <ol>
            <li>2027年3月15日まで：給与以外の所得がある人は、確定申告か住民税の申告をする。年末調整だけで済む会社員は、何もしなくてよい。</li>
            <li>2027年5月31日まで：マイナポータルか金融機関で、公金受取口座を登録する。登録しなくても、市区町村に申請すれば受け取れる。</li>
            <li>2027年の秋ごろ：市区町村から決定の通知が届き、2か月以内に振り込まれる。</li>
          </ol>
          <p>
            支援金の案内を装った電話やメールで、口座番号や暗証番号を聞かれても答えないでください。心配なときは、内閣府の特設サイトにあるコールセンターで確かめられます。
          </p>
          <LinkList
            items={[
              { href: KAKUTEI_PATH, label: '確定申告が必要か30秒判定' },
              { href: KAKUTEI_KOJIN_PATH, label: '個人事業主のはじめての確定申告' },
              { href: KAKUTEI_HUB_PATH, label: '確定申告の期限とやり方' },
            ]}
          />
          <Sources keys={['shienkinTetsuzuki']} />
        </Section>
        <Section title="年収に上限がある控除と給付">
          <p>「年収がいくら以下なら控除を受けられる」という制度は、ほかにもあります。会社員の年収で並べました。</p>
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <caption>給与だけの人の目安（{YEAR}）</caption>
              <thead>
                <tr>
                  <th scope="col">制度</th>
                  <th scope="col">年収の上限</th>
                  <th scope="col">内容</th>
                  <th scope="col">手続き</th>
                </tr>
              </thead>
              <tbody>
                {INCOME_LIMITS.map((l) => (
                  <tr key={l.name}>
                    <th scope="row">{l.name}</th>
                    <td>{l.limit}</td>
                    <td>{l.effect}</td>
                    <td>{l.how}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>控除は税金の計算から引く額で、同じ額の現金が入るわけではありません。支援金は、口座に振り込まれる現金です。</p>
          <Sources keys={['kaisei2026Pamph']} />
          <LinkList
            items={[
              { href: CHANGE_2027_PATH, label: '2027年に手取りと食費がどう変わるか' },
              { href: KABE_PATH, label: '年収の壁（週20時間・130万・178万円）の違い' },
              { href: HUB_PATH, label: '年収別の手取り早見表' },
              { href: FURUSATO_PATH, label: 'ふるさと納税の上限額' },
            ]}
          />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
      </article>
    ),
  };
};

/* ───────── 源泉徴収票の見方 ───────── */

const SLIP_COLUMNS = [
  { name: '支払金額', mean: '1年間の額面の給与と賞与。「年収」を聞かれたらこの額', use: '転職・ローン・ふるさと納税の年収' },
  { name: '給与所得控除後の金額', mean: '年収から会社員の経費にあたる控除を引いた額。「所得」を聞かれたらこの額', use: '所得の額を書く申請書や手続き' },
  { name: '所得控除の額の合計額', mean: '社会保険料・基礎控除・扶養・生命保険料などの合計', use: '控除の入れ忘れの確認' },
  { name: '源泉徴収税額', mean: '1年分の所得税（復興特別所得税を含む）。年末調整の後の額', use: '確定申告で戻る額の上限' },
  { name: '社会保険料等の金額', mean: '健康保険・厚生年金・雇用保険などの本人の負担', use: '手取りの計算' },
  { name: '住宅借入金等特別控除の額', mean: '年末調整で受けた住宅ローン控除の額。2年目から載る', use: '控除しきれたかの確認' },
];

const SLIP_NENSHU = [300, 400, 500, 600, 700, 800, 1000] as const;

const gensenPage = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '源泉徴収票の見方', path: GENSEN_PATH },
  ];
  const faqs: Faq[] = [
    {
      q: '源泉徴収票の年収はどの欄ですか',
      a: '「支払金額」です。税金や社会保険料を引く前の、1年間の給与と賞与の合計です。手取りの額は源泉徴収票には載っていません。',
    },
    {
      q: `${YEAR}分の源泉徴収票はいつもらえますか`,
      a: '勤務先は2027年2月1日（月）までに渡します。12月の給与明細と一緒に渡す会社もあります。年の途中で退職した人には、退職の日から1か月以内に渡されます。',
    },
    {
      q: '源泉徴収票から手取りを計算できますか',
      a: '支払金額から、源泉徴収税額、社会保険料等の金額、住民税を引くと、おおよその手取りになります。住民税は源泉徴収票に載らないため、上の計算では翌年6月からの額の目安を使っています。',
    },
    {
      q: '源泉徴収税額が0円なのはなぜですか',
      a: '所得控除の合計が給与所得を上回ったか、住宅ローン控除で所得税がすべて引かれたためです。所得税が0円でも、住民税はかかることがあります。すでに0円なら、医療費控除などを申告しても所得税は戻りませんが、住民税が下がることはあります。',
    },
    {
      q: '確定申告に源泉徴収票の提出は必要ですか',
      a: '提出は不要です。申告書に金額を書き写すために使います。勤務先の審査や転職先への提出にも使うので、保管しておきます。',
    },
  ];
  return {
    path: GENSEN_PATH,
    title: `源泉徴収票の見方と検算（${YEAR}分）｜年収・手取り・戻る税金が分かる｜${SITE_NAME}`,
    description: `源泉徴収票の4つの金額を入れると、所得税が合っているか、手取り、翌年の住民税、ふるさと納税の上限が分かります。年収・所得はどの欄か、いつもらえるかも解説（${YEAR}分）。`,
    jsonLd: [
      breadcrumbLd(crumbs),
      toolAppLd('ZEIKIN 源泉徴収票の検算', GENSEN_PATH, '源泉徴収票の金額から所得税の検算、手取り、住民税、ふるさと納税の上限を計算します。'),
      faqLd(faqs),
    ],
    priority: 0.9,
    tool: 'gensen',
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[1].name }]} />
        <Intro title={`源泉徴収票の見方と検算（${YEAR}分）`}>
          <p className="intro__lead">
            源泉徴収票の4つの金額を書き写すと、所得税が合っているか、1年の手取り、翌年の住民税、ふるさと納税の上限が分かります。入れた金額は端末の外に送りません。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="どの欄が年収で、どの欄が所得か">
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <thead>
                <tr>
                  <th scope="col">欄の名前</th>
                  <th scope="col">意味</th>
                  <th scope="col">使いみち</th>
                </tr>
              </thead>
              <tbody>
                {SLIP_COLUMNS.map((r) => (
                  <tr key={r.name}>
                    <th scope="row">{r.name}</th>
                    <td>{r.mean}</td>
                    <td>{r.use}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Sources keys={['gensenTebiki']} />
        </Section>
        <Section title="年収別の源泉徴収税額の目安">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>東京都・40歳未満・扶養なし・賞与なし。控除は社会保険料と基礎控除だけ</caption>
              <thead>
                <tr>
                  <th scope="col">支払金額</th>
                  <th scope="col">源泉徴収税額</th>
                  <th scope="col">社会保険料等の金額</th>
                  <th scope="col">給与所得控除後の金額</th>
                </tr>
              </thead>
              <tbody>
                {SLIP_NENSHU.map((m) => {
                  const r = calcNenshu(m);
                  return (
                    <tr key={m}>
                      <th scope="row">
                        <a href={nenshuPath(m)}>{m.toLocaleString('ja-JP')}万円</a>
                      </th>
                      <td className="num">{yen(r.employee.incomeTax.annual)}円</td>
                      <td className="num">{yen(r.basis.socialInsuranceDeduction)}円</td>
                      <td className="num">{yen(r.basis.salaryIncome)}円</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="年末調整が終わっても、税金が戻ることがある人">
          <ul>
            <li>
              医療費が年10万円（所得が200万円未満なら所得の5%）を超えた：<a href={IRYOUHI_PATH}>医療費控除で戻る額を計算する</a>
            </li>
            <li>
              {YEAR}に家を買ってローンを組んだ：<a href={KAKUTEI_HOUSING_PATH}>住宅ローン控除1年目の確定申告</a>
            </li>
            <li>
              ふるさと納税でワンストップ特例を使わない、または間に合わない：<a href={ONESTOP_PATH}>ワンストップ特例の期限と、間に合わないとき</a>
            </li>
            <li>生命保険料や iDeCo の証明書を出し忘れた、扶養の書き忘れがあった</li>
            <li>年の途中で退職し、年末までに再就職していない</li>
          </ul>
          <p>
            還付のための申告は、2027年1月1日から5年間できます。戻る所得税は、源泉徴収税額が上限です。
          </p>
          <LinkList
            items={[
              { href: KAKUTEI_PATH, label: '確定申告が必要か30秒判定' },
              { href: KAKUTEI_HUB_PATH, label: `確定申告（${YEAR}分）の期限・必要な人・やり方` },
              { href: FURUSATO_PATH, label: 'ふるさと納税の上限額シミュレーター' },
              { href: '/', label: '手取りを給与明細の形で計算する' },
            ]}
          />
        </Section>
        <Section title="もらえないとき・なくしたとき">
          <ol className="doc__steps">
            <li>勤務先（退職した会社を含む）の人事・経理に、発行を頼む。なくした場合も再発行を頼める</li>
            <li>頼んでも渡されないときは、税務署に「源泉徴収票不交付の届出書」を出す</li>
            <li>待つ間は、給与明細を1年分そろえて金額を確かめる</li>
          </ol>
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
      </article>
    ),
  };
};

/* ───────── ワンストップ特例の期限と、間に合わないとき ───────── */

const ONESTOP_CASES = [
  { who: '寄附先が6自治体以上', do: '確定申告。5自治体分だけ特例を使うことはできない' },
  { who: '医療費控除・住宅ローン控除1年目・副業などで確定申告をする', do: '確定申告。申請済みの寄附もすべて申告書に書く' },
  { who: '申請書が期限に間に合わなかった', do: '確定申告。寄附先から届く受領証明書などを使う' },
  { who: '同じ自治体に2回以上寄附した', do: '1自治体と数える。申請は寄附のたびに必要' },
  { who: '申請した後、翌年1月1日までに住所や名字が変わった', do: '寄附先に変更届を1月10日までに出す' },
];

const onestopPage = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: 'ふるさと納税の上限額', path: FURUSATO_PATH },
    { name: 'ワンストップ特例', path: ONESTOP_PATH },
  ];
  const faqs: Faq[] = [
    {
      q: `${YEAR}分のワンストップ特例の期限はいつですか`,
      a: '2027年1月10日（日）です。紙の申請書は、この日までに寄附先に届いている必要があります。日曜日のため1月12日（火）まで受け付ける自治体もありますが、寄附先ごとに違うので、10日までに届くように出すのが確実です。',
    },
    {
      q: 'ワンストップ特例に間に合わなかったらどうなりますか',
      a: '確定申告をすれば、同じように控除を受けられます。還付のための申告は2027年1月1日から5年間できます。',
    },
    ONESTOP_FAQ,
    {
      q: 'ワンストップ特例を使うと、税金はいつ戻りますか',
      a: '所得税の還付はなく、全額が2027年6月から2028年5月までの住民税から引かれます。確定申告をした場合は、所得税の還付と住民税の減額に分かれます。',
    },
    {
      q: '申請できたかはどこで確かめますか',
      a: '2027年5〜6月ごろに届く住民税の決定通知書で確かめます。寄附した額から2,000円を引いた額が、税額控除に入っているかを見ます。',
    },
  ];
  return {
    path: ONESTOP_PATH,
    title: `ワンストップ特例の期限はいつまで（${YEAR}分）｜必要書類と間に合わないとき｜${SITE_NAME}`,
    description: `ふるさと納税ワンストップ特例（${YEAR}分）の期限は2027年1月10日（日）。紙とオンラインの違い、必要書類、使えない人、間に合わなかったときに確定申告で控除を受ける手順。`,
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.8,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`ワンストップ特例の期限と、間に合わないとき（${YEAR}分）`}>
          <p className="intro__lead">
            {YEAR}に寄附した分の期限は<strong className="num">2027年1月10日（日）</strong>
            です。紙の申請書は、この日までに寄附先に届いている必要があります。間に合わなくても、確定申告で控除を受けられます。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="紙とオンラインの期限の違い">
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <caption>期限の扱いは寄附先ごとに違う。寄附した自治体の数だけ確かめる</caption>
              <thead>
                <tr>
                  <th scope="col">出し方</th>
                  <th scope="col">期限</th>
                  <th scope="col">注意</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">紙（郵送）</th>
                  <td>2027年1月10日（日）必着</td>
                  <td>1月12日（火）まで受け付ける自治体もある（茨城県など）。年末年始は郵便に日数がかかる</td>
                </tr>
                <tr>
                  <th scope="row">オンライン</th>
                  <td>2027年1月10日（日）中に送信</td>
                  <td>マイナンバーカードと暗証番号が必要。対応していない自治体もある</td>
                </tr>
              </tbody>
            </table>
          </div>
          <Sources keys={['onestopIbaraki', 'choiceDue']} />
        </Section>
        <Section title="紙で出すときに必要なもの">
          <ol className="doc__steps">
            <li>申請書（寄附金税額控除に係る申告特例申請書）。寄附した回数と同じ枚数を書く</li>
            <li>マイナンバーが分かる書類のコピー。マイナンバーカードなら裏面</li>
            <li>本人確認書類のコピー。マイナンバーカードなら表面、ない人は運転免許証など</li>
            <li>寄附先ごとに分けて封筒に入れ、それぞれの自治体に送る</li>
          </ol>
          <p>申請書が手元になければ、寄附先の自治体のサイトから印刷できることがあります。</p>
        </Section>
        <Section title="特例が使えない人・手続きが変わる人">
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <thead>
                <tr>
                  <th scope="col">状況</th>
                  <th scope="col">やること</th>
                </tr>
              </thead>
              <tbody>
                {ONESTOP_CASES.map((r) => (
                  <tr key={r.who}>
                    <th scope="row">{r.who}</th>
                    <td>{r.do}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Sources keys={['onestop', 'onestopIbaraki']} />
        </Section>
        <Section title="間に合わなかったときの確定申告">
          <ol className="doc__steps">
            <li>寄附先から届いた受領証明書か、寄附サイトの「寄附金控除に関する証明書」をそろえる</li>
            <li>
              <a href={GENSEN_PATH}>源泉徴収票</a>を用意し、国税庁の確定申告書等作成コーナーで寄附金控除を入力する
            </li>
            <li>マイナンバーカードで e-Tax から送る。還付だけなら2027年1月1日から出せる</li>
          </ol>
          <p>
            申告すると特例の申請はすべて無効になります。特例に間に合った自治体の分も、忘れずに申告書に書きます。
          </p>
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <Section title="あわせて読む">
          <LinkList
            items={[
              { href: FURUSATO_PATH, label: 'ふるさと納税の上限額シミュレーター' },
              { href: GENSEN_PATH, label: '源泉徴収票から上限額と戻る税金を調べる' },
              { href: HIKAKU_FURUSATO_PATH, label: 'ふるさと納税サイト4社の比較（PR）' },
              { href: KAKUTEI_HUB_PATH, label: `確定申告（${YEAR}分）の期限・必要な人・やり方` },
            ]}
          />
        </Section>
      </article>
    ),
  };
};

/* ───────── iDeCo の職業別ページ ───────── */

interface IdecoJob {
  slug: IdecoJobSlug;
  /** 見出しに使う呼び方 */
  name: string;
  /** 被保険者の種別 */
  kind: string;
  /** 掛金の上限（月額・円） */
  limit: number;
  limitNote: string;
  /** 節税額の表の前提 */
  calc: 'employee' | 'freelance' | 'dependent';
}

/** 上限は 2026年12月分（2027年1月引き落とし分）から。厚生労働省「2025年の制度改正」 */
const IDECO_JOBS: IdecoJob[] = [
  {
    slug: 'kaishain',
    name: '会社員（企業年金なし）',
    kind: '国民年金の第2号被保険者',
    limit: 62_000,
    limitNote: '勤務先に企業型DC・確定給付企業年金（DB）がない会社員',
    calc: 'employee',
  },
  {
    slug: 'kigyo-nenkin',
    name: '会社員（企業型DC・DBあり）',
    kind: '国民年金の第2号被保険者',
    limit: 62_000,
    limitNote: '企業型DCの事業主掛金とDBなどの掛金相当額を、月6.2万円から引いた額まで',
    calc: 'employee',
  },
  {
    slug: 'koumuin',
    name: '公務員',
    kind: '国民年金の第2号被保険者',
    limit: 54_000,
    limitNote: '月6.2万円から、共済組合の掛金相当額8,000円を引いた額',
    calc: 'employee',
  },
  {
    slug: 'jieigyo',
    name: '自営業・フリーランス',
    kind: '国民年金の第1号被保険者',
    limit: 75_000,
    limitNote: '国民年金基金の掛金・国民年金の付加保険料と合わせて月7.5万円まで',
    calc: 'freelance',
  },
  {
    slug: 'shufu',
    name: '専業主婦・主夫（扶養内パート）',
    kind: '国民年金の第3号被保険者',
    limit: 23_000,
    limitNote: '会社員・公務員の配偶者の扶養に入っている人',
    calc: 'dependent',
  },
];

const IDECO_EMPLOYEE_ROWS = [300, 400, 500, 600, 700, 800, 1000, 1200] as const;
const IDECO_FREELANCE_ROWS = [300, 500, 700, 1000, 1500] as const;
const IDECO_DEPENDENT_ROWS = [0, 60, 100, 120] as const;
const IDECO_YEARS = 20;

const idecoInput = (job: IdecoJob, man: number): TaxCalculationInput => {
  if (job.calc === 'freelance') {
    return {
      ...baseInput(Math.floor((man * MAN) / 12)),
      workStyle: 'freelance',
      freelance: {
        annualExpenses: Math.round(man * 0.2) * MAN,
        blueReturnDeduction: 650_000,
        businessTaxRate: 0.05,
        hasNationalHealth: true,
        hasNationalPension: true,
        nhiMembers: 1,
      },
    };
  }
  if (job.calc === 'dependent') {
    return { ...baseInput(Math.floor((man * MAN) / 12)), hasSocialInsurance: false, hasEmploymentInsurance: man >= 100 };
  }
  return baseInput(Math.floor((man * MAN) / 12));
};

/** iDeCo の掛金で 1年に減る所得税＋住民税 */
const idecoSaving = (input: TaxCalculationInput, monthly: number) => {
  const tax = (i: TaxCalculationInput) => {
    const e = calculatePay(i).employee;
    return e.incomeTax.annual + e.residentTax.annual;
  };
  return tax(input) - tax({ ...input, deductions: { ...input.deductions, idecoMonthly: monthly } });
};

const idecoJobPage = (job: IdecoJob): PageSpec => {
  const rows = (job.calc === 'employee' ? IDECO_EMPLOYEE_ROWS : job.calc === 'freelance' ? IDECO_FREELANCE_ROWS : IDECO_DEPENDENT_ROWS).map(
    (man) => {
      const input = idecoInput(job, man);
      return { man, s5: idecoSaving(input, 5_000), s10: idecoSaving(input, 10_000), max: idecoSaving(input, job.limit) };
    },
  );
  const mid = job.calc === 'employee' ? 500 : job.calc === 'freelance' ? 500 : 100;
  const midRow = rows.find((r) => r.man === mid)!;
  const limitMan = job.limit / MAN;
  const incomeWord = job.calc === 'freelance' ? '年商' : '年収';
  const path = idecoJobPath(job.slug);
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: 'iDeCo節税シミュレーター', path: IDECO_PATH },
    { name: job.name, path },
  ];
  const faqs: Faq[] = [
    {
      q: `${job.name}のiDeCoの掛金の上限はいくらですか`,
      a: `月${yen(job.limit)}円（年${yen(job.limit * 12)}円）です（${job.limitNote}）。${job.slug === 'shufu' ? '2026年12月の改正でも変わりません。' : '2026年12月分（2027年1月の引き落とし分）からの額です。'}下限は月5,000円で、1,000円単位で決められます。`,
    },
    job.calc === 'dependent'
      ? {
          q: '専業主婦（主夫）がiDeCoに入る意味はありますか',
          a: '所得税・住民税がかからない人は、掛金の所得控除による節税はありません。運用益が非課税になること、受け取るときに退職所得控除・公的年金等控除が使えることが利点です。60歳まで引き出せないため、いつでも引き出せる新NISAと比べて選びます。',
        }
      : {
          q: `${job.name}で${incomeWord}${mid}万円なら、iDeCoでいくら節税できますか`,
          a: `上限の月${yen(job.limit)}円を積み立てると、所得税と住民税が年${yen(midRow.max)}円減ります。${IDECO_YEARS}年続けると${yen(midRow.max * IDECO_YEARS)}円です（東京都・40歳未満・扶養なし）。`,
        },
    {
      q: 'iDeCoの掛金はいつまで払えますか',
      a: '国民年金の被保険者は掛金を払えます。2026年12月からは、60歳以上70歳未満で国民年金の被保険者でない人も、老齢基礎年金やiDeCoの老齢給付金を受け取っていないなどの条件を満たせば払えます。受け取りは原則60歳から75歳までの間で選び、加入期間が10年に満たないと受け取りを始められる年齢が遅くなります。',
    },
  ];
  return {
    path,
    title: `${job.name}のiDeCo上限は月${limitMan}万円｜${incomeWord}別の節税額早見表（${YEAR}）｜${SITE_NAME}`,
    description:
      job.calc === 'dependent'
        ? `${job.name}のiDeCo掛金の上限は月${yen(job.limit)}円（${YEAR}）。所得税・住民税がかからない人は節税効果がないため、運用益非課税・受取時の控除の利点と新NISAとの違いを整理。`
        : `${job.name}のiDeCo掛金の上限は月${yen(job.limit)}円（${YEAR}）。${incomeWord}${mid}万円なら上限まで積み立てて年${yen(midRow.max)}円の節税。${incomeWord}別・掛金別の所得税と住民税の減り方を早見表で。`,
    og: { kicker: `iDeCo（${YEAR}）`, title: `${job.name}のiDeCo`, figureLabel: '掛金の上限', figure: `月${yen(job.limit)}円`, note: job.calc === 'dependent' ? '所得税・住民税がかからない人は節税効果なし' : `${incomeWord}${mid}万円なら年${yen(midRow.max)}円の節税` },
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.8,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`${job.name}のiDeCo 上限と節税額（${YEAR}）`}>
          <p className="intro__lead">
            {job.name}（{job.kind}）のiDeCoの掛金の上限は
            <strong className="num">月{yen(job.limit)}円</strong>
            です{job.slug === 'kigyo-nenkin' && '（ここから企業年金の掛金を引いた額まで）'}。
            {job.calc === 'dependent'
              ? '所得税・住民税がかからない場合は掛金の所得控除による節税はなく、運用益の非課税と受け取るときの控除が利点です。'
              : `${incomeWord}${mid}万円なら、上限まで積み立てると所得税と住民税が年${yen(midRow.max)}円減ります。`}
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title={`${incomeWord}別 iDeCoで1年に減る税金`}>
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>
                {job.calc === 'freelance'
                  ? '経費20%・青色申告65万円控除・東京都・40歳未満・独身。国民健康保険料は所得控除の前の所得で決まるため変わらない'
                  : job.calc === 'dependent'
                    ? 'パート収入（給与）のみ・社会保険は配偶者の扶養・東京都'
                    : '東京都・40歳未満・扶養なし・賞与なし'}
              </caption>
              <thead>
                <tr>
                  <th scope="col">{job.calc === 'dependent' ? 'パートの年収' : incomeWord}</th>
                  <th scope="col">月5,000円</th>
                  <th scope="col">月1万円</th>
                  <th scope="col">上限 月{yen(job.limit)}円</th>
                  <th scope="col">上限で{IDECO_YEARS}年</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.man}>
                    <th scope="row">
                      {job.calc === 'employee' ? <a href={nenshuPath(r.man)}>{r.man}万円</a> : r.man === 0 ? '収入なし' : `${r.man}万円`}
                    </th>
                    <td className="num">{yen(r.s5)}円</td>
                    <td className="num">{yen(r.s10)}円</td>
                    <td className="num">{yen(r.max)}円</td>
                    <td className="num">{yen(r.max * IDECO_YEARS)}円</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="doc__note">
            節税額は掛金の全額が所得控除（小規模企業共済等掛金控除）になることで減る所得税（復興特別所得税を含む）と住民税です。年末調整（会社員・公務員）か確定申告で控除を受けます。
          </p>
        </Section>
        <Section title="職業別のiDeCo掛金の上限">
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <thead>
                <tr>
                  <th scope="col">職業</th>
                  <th scope="col">上限（月額）</th>
                  <th scope="col">条件</th>
                </tr>
              </thead>
              <tbody>
                {IDECO_JOBS.map((j) => (
                  <tr key={j.slug}>
                    <th scope="row">{j.slug === job.slug ? j.name : <a href={idecoJobPath(j.slug)}>{j.name}</a>}</th>
                    <td className="num">{yen(j.limit)}円</td>
                    <td>{j.limitNote}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="doc__note">
            2026年12月分（2027年1月の引き落とし分）からの上限です。それまでの上限は、自営業が月6.8万円、企業年金のない会社員が月2.3万円、企業年金のある会社員と公務員が月2万円でした。すでに加入している人の掛金は自動では増えず、変更の手続きが要ります。
          </p>
          <Sources keys={['ideco']} />
        </Section>
        <Section title="iDeCoと新NISAの違い">
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <thead>
                <tr>
                  <th scope="col">項目</th>
                  <th scope="col">iDeCo</th>
                  <th scope="col">新NISA</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">積み立てた額の控除</th>
                  <td>全額が所得控除（所得税・住民税が減る）</td>
                  <td>なし</td>
                </tr>
                <tr>
                  <th scope="row">運用益</th>
                  <td>非課税</td>
                  <td>非課税</td>
                </tr>
                <tr>
                  <th scope="row">引き出し</th>
                  <td>原則60歳まで不可</td>
                  <td>いつでも可</td>
                </tr>
                <tr>
                  <th scope="row">受け取るとき</th>
                  <td>退職所得控除・公的年金等控除の対象（超えると課税）</td>
                  <td>非課税</td>
                </tr>
              </tbody>
            </table>
          </div>
          <LinkList
            items={[
              { href: HIKAKU_SHOKEN_PATH, label: 'iDeCo・新NISAのネット証券の比較' },
              { href: IDECO_PATH, label: '年齢と課税所得からiDeCoの累計節税額を計算' },
              { href: HIKAKU_FP_PATH, label: '無料のFP相談サービスの比較' },
              ...(job.calc === 'freelance' ? [{ href: HOUJINKA_PATH, label: '法人化したときの手取りの比較' }] : []),
            ]}
          />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <AffiliateSection context="fp" heading="iDeCo・新NISAの口座と老後資金の相談" />
      </article>
    ),
  };
};

/* ───────── 賞与 1回の額ごとのページ ───────── */

const BONUS_BASE_SALARY = 30;
const BONUS_SALARY_ROWS = [20, 25, 30, 35, 40, 50, 60] as const;

const bonusAmountPage = (man: number): PageSpec => {
  const gross = man * MAN;
  const young = bonusPayment(baseInput(BONUS_BASE_SALARY * MAN), gross);
  const older = bonusPayment({ ...baseInput(BONUS_BASE_SALARY * MAN), isCareInsured: true }, gross);
  const rate = takeHomeRate(young.takeHome, gross);
  const path = bonusAmountPath(man);
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: 'ボーナスの手取り', path: BONUS_PATH },
    { name: `ボーナス${man}万円`, path },
  ];
  const faqs: Faq[] = [
    {
      q: `ボーナス${man}万円の手取りはいくらですか`,
      a: `月給${BONUS_BASE_SALARY}万円・東京都・40歳未満・扶養なしの会社員なら、社会保険料${yen(young.socialTotal)}円と所得税${yen(young.incomeTax)}円が引かれ、手取りは約${yen(young.takeHome)}円（額面の${rate}%）です。40〜64歳は介護保険料が加わり約${yen(older.takeHome)}円です。`,
    },
    {
      q: 'ボーナスから住民税は引かれますか',
      a: `住民税は毎月の給与から引かれ、ボーナスからは引かれません。ただしボーナスも翌年度の住民税の計算に入るため、${man}万円のボーナスで翌年度の住民税が約${yen(young.residentTaxNextYear)}円増えます。`,
    },
    {
      q: '明細の所得税がこのページの額と違うのはなぜですか',
      a: 'ボーナスの所得税は、前月の給与（社会保険料を引いた額）と扶養の人数で決まる率を掛けて源泉徴収されます。このページは年末調整で精算したあとの実際の負担で計算しているため、支給時の天引き額とは差があり、その差は年末調整で精算されます。',
    },
  ];
  const nearby = neighbors([...BONUS_AMOUNT_LIST], man);
  const rows = [
    { label: '健康保険（支援金を含む）', a: young.health, b: older.health },
    { label: '厚生年金', a: young.pension, b: older.pension },
    { label: '雇用保険', a: young.employment, b: older.employment },
    { label: '所得税（年末調整後）', a: young.incomeTax, b: older.incomeTax },
  ];
  return {
    path,
    title: `ボーナス${man}万円の手取りはいくら？社会保険料・所得税の内訳（${YEAR}）｜${SITE_NAME}`,
    description: `ボーナス（賞与）${man}万円の手取りは約${yen(young.takeHome)}円（${YEAR}・月給${BONUS_BASE_SALARY}万円・40歳未満）。健康保険・厚生年金・雇用保険・所得税の内訳、40歳以上の場合、月給別の早見表。`,
    og: { kicker: `ボーナスの手取り（${YEAR}）`, title: `ボーナス${man}万円の手取り`, figureLabel: '手取り', figure: `約${manLabel(young.takeHome)}`, note: `月給${BONUS_BASE_SALARY}万円・40歳未満・東京都`, bar: { takeHome: young.takeHome, tax: young.incomeTax, insurance: young.socialTotal } },
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: man >= 20 && man <= 100 ? 0.8 : 0.7,
    app: defaultInputs(BONUS_BASE_SALARY, man * 2),
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`ボーナス${man}万円の手取りは約${manLabel(young.takeHome)}（${YEAR}）`}>
          <p className="intro__lead">
            月給{BONUS_BASE_SALARY}万円・40歳未満の会社員がボーナスを{man}万円もらうと、社会保険料{yen(young.socialTotal)}円と所得税{yen(young.incomeTax)}円が引かれ、手取りは
            <strong className="num">{yen(young.takeHome)}円</strong>
            （額面の{rate}%）です。住民税はボーナスからは引かれません。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title={`ボーナス${man}万円から引かれるもの`}>
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>月給{BONUS_BASE_SALARY}万円・東京都（協会けんぽ）・扶養なし。夏と冬に同じ額をもらう場合の1回分</caption>
              <thead>
                <tr>
                  <th scope="col">項目</th>
                  <th scope="col">40歳未満</th>
                  <th scope="col">40〜64歳</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">ボーナスの額面</th>
                  <td className="num">{yen(gross)}円</td>
                  <td className="num">{yen(gross)}円</td>
                </tr>
                {rows.map((r) => (
                  <tr key={r.label}>
                    <th scope="row">{r.label}</th>
                    <td className="num">−{yen(r.a)}円</td>
                    <td className="num">−{yen(r.b)}円</td>
                  </tr>
                ))}
                <tr>
                  <th scope="row">手取り</th>
                  <td className="num">
                    <strong>{yen(young.takeHome)}円</strong>
                  </td>
                  <td className="num">
                    <strong>{yen(older.takeHome)}円</strong>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="doc__note">
            社会保険料は標準賞与額（千円未満切り捨て）に料率を掛けた額で、厚生年金は1回150万円が上限です。所得税は年末調整で精算したあとの負担で、支給時の天引き額（前月の給与で決まる率）とは異なります。
          </p>
        </Section>
        <Section title={`月給別 ボーナス${man}万円の手取り`}>
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>東京都・40歳未満・扶養なし。月給が高いほど所得税の率が上がり、手取りは少なくなる</caption>
              <thead>
                <tr>
                  <th scope="col">月給</th>
                  <th scope="col">社会保険料</th>
                  <th scope="col">所得税</th>
                  <th scope="col">手取り</th>
                  <th scope="col">手取り率</th>
                </tr>
              </thead>
              <tbody>
                {BONUS_SALARY_ROWS.map((m) => {
                  const b = bonusPayment(baseInput(m * MAN), gross);
                  return (
                    <tr key={m}>
                      <th scope="row">
                        <a href={gekkyuPath(m)}>{m}万円</a>
                      </th>
                      <td className="num">{yen(b.socialTotal)}円</td>
                      <td className="num">{yen(b.incomeTax)}円</td>
                      <td className="num">{yen(b.takeHome)}円</td>
                      <td className="num">{takeHomeRate(b.takeHome, gross)}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="ボーナスの手取りを増やす使い道">
          <p>
            ボーナスを新NISAで運用すると、値上がり益と配当に税金がかかりません。iDeCoの掛金は全額が所得控除になり、所得税と住民税が下がります。ふるさと納税は上限までなら自己負担2,000円で返礼品を受け取れます。
          </p>
          <LinkList
            items={[
              { href: HIKAKU_SHOKEN_PATH, label: '新NISA・iDeCoのネット証券の比較' },
              { href: IDECO_PATH, label: 'iDeCoで減る税金のシミュレーター' },
              { href: furusatoNenshuPath(500), label: '年収別のふるさと納税の上限' },
            ]}
          />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <Section title="ほかの金額のボーナス">
          <LinkList
            items={[
              ...nearby.map((m) => ({ href: bonusAmountPath(m), label: `ボーナス${m}万円の手取り` })),
              { href: BONUS_PATH, label: 'ボーナスの手取り計算と早見表' },
            ]}
          />
        </Section>
        <AffiliateSection context="salary" heading="ボーナスの使い道に役立つサービス" />
      </article>
    ),
  };
};

/* ───────── 時給ごとのページ ───────── */

const JIKYU_PATTERNS = [
  { label: 'フルタイム（1日8時間×月20日）', hours: 160, social: true, employment: true },
  { label: '1日6時間×月20日（週30時間）', hours: 120, social: true, employment: true },
  { label: '1日5時間×月18日・社会保険あり', hours: 90, social: true, employment: true },
  { label: '1日5時間×月18日・社会保険なし', hours: 90, social: false, employment: true },
  { label: '1日4時間×月12日（週11時間）', hours: 48, social: false, employment: false },
] as const;

/** 週20時間を月に直した時間（20 × 52 ÷ 12 ＝ 86.7）。これ以上だと勤務先の社会保険に入る */
const WEEKLY20_MONTHLY = 86;

/** 年収・月収の上限に収まる月の時間 */
const hoursUnder = (limitYen: number, wage: number) => Math.floor((limitYen - 1) / wage);

const jikyuPage = (wage: number): PageSpec => {
  const rows = JIKYU_PATTERNS.map((p) => {
    const monthly = wage * p.hours;
    const e = calculatePay({ ...baseInput(monthly), hasSocialInsurance: p.social, hasEmploymentInsurance: p.employment }).employee;
    return { ...p, monthly, annual: monthly * 12, e };
  })
    // 社会保険なしは家族の扶養に入れる年130万円未満だけ（超えると国保・国民年金がかかり、この計算では表せない）
    .filter((r) => r.social || r.annual < 1_300_000);
  const full = rows[0];
  const fusoku130 = hoursUnder(Math.ceil(1_300_000 / 12), wage);
  const label = wage.toLocaleString('ja-JP');
  const path = jikyuPath(wage);
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '手取り早見表', path: HUB_PATH },
    { name: `時給${label}円`, path },
  ];
  const faqs: Faq[] = [
    {
      q: `時給${label}円でフルタイムだと月収と手取りはいくらですか`,
      a: `1日8時間・月20日（160時間）働くと月収は${yen(full.monthly)}円、年収は${yen(full.annual)}円です。社会保険に入る場合、税金と社会保険料を引いた月の手取りは約${yen(full.e.takeHome.monthly)}円です（東京都・40歳未満・扶養なし）。`,
    },
    {
      q: `時給${label}円で扶養内（年130万円未満）に収めるには月何時間までですか`,
      a: `月${fusoku130}時間までなら年収130万円未満に収まります。ただし、従業員51人以上の会社などでは、年収に関係なく週20時間以上（月に約87時間以上）で勤務先の社会保険に入ります。`,
    },
    {
      q: '所得税がかかるのは年収いくらからですか',
      a: '令和8年分の所得税は、給与所得控除（最低74万円）と基礎控除（104万円）を合わせた年収178万円以下ならかかりません。住民税は、扶養する家族がいない人なら年収119万円（東京23区など）を超えるとかかります。',
    },
  ];
  const nearby = neighbors([...JIKYU_LIST], wage);
  const fullMan = Math.round(full.annual / MAN);
  return {
    path,
    title: `時給${label}円の月収・年収と手取りはいくら？働き方別の早見表（${YEAR}）｜${SITE_NAME}`,
    description: `時給${label}円でフルタイム（月160時間）なら月収${yen(full.monthly)}円・年収${yen(full.annual)}円、手取りは月約${yen(full.e.takeHome.monthly)}円（${YEAR}）。週30時間・扶養内などの働き方別の手取りと、年収の壁に収まる時間。`,
    og: { kicker: `時給の手取り（${YEAR}）`, title: `時給${label}円の月収と手取り`, figureLabel: 'フルタイムの月の手取り', figure: `${yen(full.e.takeHome.monthly)}円`, note: `月収 ${yen(full.monthly)}円（1日8時間×月20日）`, bar: { takeHome: full.e.takeHome.monthly, ...splitDeductions(full.e, 'monthly') } },
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.7,
    app: {
      ...defaultInputs(fullMan),
      extra: { ...DEFAULT_EXTRA, inputMode: 'annual' },
    },
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`時給${label}円の月収・年収と手取り（${YEAR}）`}>
          <p className="intro__lead">
            時給{label}円で1日8時間・月20日働くと、月収は{yen(full.monthly)}円、年収は{yen(full.annual)}円です。税金と社会保険料を引いた手取りは月
            <strong className="num">{yen(full.e.takeHome.monthly)}円</strong>
            です。扶養内（年130万円未満）に収めるには月{fusoku130}時間までです。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title={`時給${label}円の働き方別 月収と手取り`}>
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>東京都・40歳未満・扶養なし。住民税は前年も同じ収入だった場合</caption>
              <thead>
                <tr>
                  <th scope="col">働き方</th>
                  <th scope="col">月収</th>
                  <th scope="col">年収</th>
                  <th scope="col">月の手取り</th>
                  <th scope="col">年の手取り</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.label}>
                    <th scope="row">{r.label}</th>
                    <td className="num">{yen(r.monthly)}円</td>
                    <td className="num">{yen(r.annual)}円</td>
                    <td className="num">{yen(r.e.takeHome.monthly)}円</td>
                    <td className="num">{yen(r.e.takeHome.annual)}円</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="doc__note">
            社会保険あり：健康保険・厚生年金・雇用保険を給与から引く。社会保険なし：年130万円未満で家族の扶養に入っている場合（年130万円以上は国民健康保険・国民年金がかかるため表に出していません）。雇用保険は週20時間以上で加入します。
          </p>
          <Premise />
        </Section>
        <Section title={`時給${label}円で年収の壁に収まる月の時間`}>
          <div className="doc__scroll">
            <table className="doc__table">
              <thead>
                <tr>
                  <th scope="col">壁</th>
                  <th scope="col">内容</th>
                  <th scope="col">月の時間の目安</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">週20時間の壁</th>
                  <td>従業員51人以上の会社などで、社会保険に入る（2026年10月から年収の条件なし）</td>
                  <td className="num">{WEEKLY20_MONTHLY}時間まで</td>
                </tr>
                <tr>
                  <th scope="row">年119万円の壁（2026年の収入）</th>
                  <td>住民税がかかりはじめる（東京23区などの場合）</td>
                  <td className="num">{hoursUnder(Math.floor(1_190_000 / 12) + 1, wage)}時間まで</td>
                </tr>
                <tr>
                  <th scope="row">年130万円の壁</th>
                  <td>家族の社会保険の扶養から外れる</td>
                  <td className="num">{fusoku130}時間まで</td>
                </tr>
                <tr>
                  <th scope="row">年178万円の壁（令和8年分）</th>
                  <td>所得税がかかりはじめる</td>
                  <td className="num">{hoursUnder(Math.floor(1_780_000 / 12) + 1, wage)}時間まで</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="doc__note">
            「106万円の壁」と呼ばれた月8.8万円の条件は、2026年10月1日に撤廃されました。年収は交通費を含む場合があり、判定のしかたは制度ごとに異なります。詳しくは<a href={KABE_PATH}>年収の壁の比較</a>で確かめられます。
          </p>
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <Section title="関連ページ">
          <LinkList
            items={[
              ...nearby.map((w) => ({ href: jikyuPath(w), label: `時給${w.toLocaleString('ja-JP')}円の手取り` })),
              { href: KABE_PATH, label: '年収の壁の一覧と手取りの比較' },
              { href: TENSHOKU_PATH, label: '転職で年収が上がったときの手取りの増え方' },
              { href: HIKAKU_TENSHOKU_PATH, label: '転職エージェント・スカウトの比較' },
            ]}
          />
        </Section>
        <AffiliateSection context="salary" />
      </article>
    ),
  };
};

/* ───────── 確定申告（まとめ・副業の所得別・青色申告の差） ───────── */

/** 確定申告とワンストップ特例の関係。東京国税局が誤りの多い例として挙げている */
const ONESTOP_FAQ: Faq = {
  q: 'ワンストップ特例を申請した後に確定申告をするとどうなりますか',
  a: '確定申告をするとワンストップ特例の申請は無効になります。申請済みの寄附も含めて、申告書の寄附金控除にすべての寄附額を書きます。書き忘れると、その分の控除を受けられません。',
};

const NTA_SOURCES = {
  bojPolicy: { href: 'https://www.boj.or.jp/mopo/mpmdeci/mpr_2026/k261218b.pdf', label: '日本銀行「金融市場調節方針の変更について」（2026年12月18日）' },
  bojDeposit: { href: 'https://www.boj.or.jp/statistics/dl/depo/tento/index.htm', label: '日本銀行「預金種類別店頭表示金利の平均年利率等」' },
  bojPrime: { href: 'https://www.boj.or.jp/statistics/dl/loan/prime/prime.htm', label: '日本銀行「長・短期プライムレート（主要行）の推移」' },
  bojCall: { href: 'https://www.stat-search.boj.or.jp/ssi/mtshtml/fm02_m_1.html', label: '日本銀行「主要時系列統計データ表（コールレート）」' },
  jgbRetail: { href: 'https://www.mof.go.jp/jgbs/individual/kojinmuke/recruitment/index.html', label: '財務省「現在募集中の個人向け国債」' },
  flat35Netbk: { href: 'https://www.netbk.co.jp/contents/lineup/home-loan/flat35/kinri/', label: 'ドコモSMTBネット銀行「フラット35 金利一覧」（2026年12月）' },
  entaizei: { href: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/osirase/9205.htm', label: '国税庁 No.9205 延滞税について' },
  entaizeiMof: { href: 'https://www.mof.go.jp/tax_policy/summary/tins/n04_5.pdf', label: '財務省「延滞税・利子税・還付加算金について」' },
  fsaBanks: { href: 'https://www.fsa.go.jp/menkyo/menkyoj/ginkou.pdf', label: '金融庁「銀行免許一覧」' },
  dic: { href: 'https://www.fsa.go.jp/policy/payoff/index.html', label: '金融庁「預金保険制度」' },
  risoku: { href: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1310.htm', label: '国税庁 No.1310 利息を受け取ったとき（利子所得）' },
  maruyu: { href: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1313.htm', label: '国税庁 No.1313 障害者等のマル優' },
  mufgPrime: { href: 'https://www.bk.mufg.jp/news/news2026/pdf/news1218.pdf', label: '三菱UFJ銀行「短期プライムレートの改定について」（2026年12月18日）' },
  mizuhoLoan: { href: 'https://www.mizuhobank.co.jp/loan_housing/index.html', label: 'みずほ銀行「住宅ローン」' },
  netbkLoan: { href: 'https://www.netbk.co.jp/contents/company/info/2026/1207_003047.html', label: 'ドコモSMTBネット銀行「住宅ローン金利優遇幅変更のお知らせ」' },
  gensen2027: { href: 'https://www.nta.go.jp/publication/pamph/gensen/zeigakuhyo2027/data/denshi_01.pdf', label: '国税庁「月額表の甲欄を適用する給与等に対する税額の電算機計算の特例」（令和9年分以降）' },
  shienkinAn: { href: 'https://www.cas.go.jp/jp/seisaku/kokuminkaigi/contents/20261209/01_siryou1.pdf', label: '内閣官房「就業者負担軽減支援金に関する国会審議の状況等」（2026年12月9日）' },
  shienkinSite: { href: 'https://futankeigen-shienkin.go.jp/faq.html', label: '内閣府「就業者負担軽減支援金」特設サイトのFAQ' },
  shienkinTetsuzuki: { href: 'https://futankeigen-shienkin.go.jp/procedure.html', label: '内閣府「受給手続のご案内」' },
  shienkinHou: { href: 'https://www.sangiin.go.jp/japanese/joho1/kousei/gian/222/pdf/t0802220012220.pdf', label: '参議院「就業者負担軽減支援金の支給に関する法律」の本文' },
  kaisei2026Pamph: { href: 'https://www.mof.go.jp/tax_policy/publication/brochure/zeisei2026_pdf/zeisei26_01.pdf', label: '財務省「令和8年度税制改正」パンフレット' },
  kaisei2026: { href: 'https://www.mof.go.jp/tax_policy/tax_reform/outline/fy2026/08taikou_gaiyou.htm', label: '財務省「令和8年度税制改正の大綱の概要」' },
  food1: { href: 'https://www.nta.go.jp/taxes/shiraberu/zeimokubetsu/shohi/keigenzeiritsu/zeiritsuhikisage.htm', label: '国税庁「消費税率引下げ特設サイト」' },
  pensionCap: { href: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000147284_00024.html', label: '厚生労働省「厚生年金等の標準報酬月額の上限の段階的引上げについて」' },
  tekiyoKakudai: { href: 'https://www.mhlw.go.jp/content/12500000/001487053.pdf', label: '厚生労働省「社会保険の加入対象の拡大」' },
  shienkin: { href: 'https://www.mhlw.go.jp/content/12401000/001670257.pdf', label: 'こども家庭庁「子ども・子育て支援金制度について」' },
  juminzei2027: { href: 'https://www.city.kobe.lg.jp/a83576/kurashi/tax/shikenminze/r9kaisei.html', label: '神戸市「令和9年度 個人住民税の主な改正」' },
  kokuzeiCard: { href: 'https://www.nta.go.jp/taxes/tetsuzuki/shinsei/nofu-shomei/nofu/credit_nofu/index.htm', label: '国税庁「クレジットカード納付の手続」' },
  rakutenCardTax: { href: 'https://www.rakuten-card.co.jp/info/news/20210601/', label: '楽天カード「公共料金等のご利用獲得ポイントに関するご案内」' },
  aoiroSystem: { href: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2070.htm', label: '国税庁 No.2070 青色申告制度' },
  aoiroKoujo: { href: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2072.htm', label: '国税庁 No.2072 青色申告特別控除' },
  kaigyo: { href: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2090.htm', label: '国税庁 No.2090 新たに事業を始めたときの届出' },
  shogaku: { href: 'https://www.chusho.meti.go.jp/zaimu/zeisei/tokurei/syougaku_shisan.html', label: '中小企業庁「少額減価償却資産の特例」' },
  rakutenYearend: { href: 'https://event.rakuten.co.jp/furusato/special/yearend/', label: '楽天ふるさと納税「年末のふるさと納税の注意点」' },
  choiceDue: { href: 'https://www.furusato-tax.jp/about/due_date', label: 'ふるさとチョイス「ふるさと納税の期限」' },
  gensenTebiki: { href: 'https://www.nta.go.jp/publication/pamph/hotei/tebiki2026/PDF/02.pdf', label: '国税庁「給与所得の源泉徴収票等の法定調書の作成と提出の手引」（令和8年分）' },
  onestopIbaraki: { href: 'https://www.pref.ibaraki.jp/somu/zeimu/kikaku/kifukin/onestop.html', label: '茨城県「ふるさと納税ワンストップ特例制度」' },
  onestop: { href: 'https://www.nta.go.jp/about/organization/tokyo/topics/furusato_nozei_onestop/index.htm', label: '東京国税局「ふるさと納税ワンストップ特例の申請書を提出された方」' },
  kigen: { href: 'https://www.nta.go.jp/publication/pamph/koho/campaign/r9/Feb/01.htm', label: '国税庁「確定申告の納期限・振替日」' },
  aoiro: { href: 'https://www.nta.go.jp/taxes/shiraberu/shinkoku/kojin_jigyo/0026011-122.pdf', label: '国税庁「青色申告特別控除の適用判定に関する留意事項」（2026年11月）' },
  invoice: { href: 'https://www.nta.go.jp/taxes/shiraberu/zeimokubetsu/shohi/keigenzeiritsu/invoice-review/index.htm', label: '国税庁「インボイス制度 令和8年度税制改正特集」' },
  ideco: { href: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/nenkin/nenkin/kyoshutsu/2025kaisei.html', label: '厚生労働省「2025年の制度改正」' },
  idecoFee: { href: 'https://info.monex.co.jp/news/2026/20260605_04.html', label: 'マネックス証券「国民年金基金連合会の手数料改定について」（2026年6月）' },
  selfMedication: { href: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1129.htm', label: '国税庁 No.1129 セルフメディケーション税制' },
  flat35: { href: 'https://www.flat35.com/loan/lineup/flat35/conditions/index.html', label: '住宅金融支援機構「フラット35 ご利用条件」' },
  hendou: { href: 'https://www.bk.mufg.jp/kariru/jutaku/column/008/', label: '三菱UFJ銀行「住宅ローンの5年ルール・125%ルールとは」' },
  shinseiLoan: { href: 'https://www.sbishinseibank.co.jp/retail/housing/', label: 'SBI新生銀行「住宅ローン」' },
  shinseiRule: { href: 'https://www.sbishinseibank.co.jp/retail/housing/column/vol72.html', label: 'SBI新生銀行「変動金利の5年ルール・125%ルール」' },
  auLoan: { href: 'https://www.jibunbank.co.jp/products/homeloan/', label: 'auじぶん銀行「住宅ローン」' },
  mogecheck: { href: 'https://mogecheck.jp/', label: 'モゲチェック' },
  cryptoFaq: { href: 'https://www.nta.go.jp/publication/pamph/01.htm', label: '国税庁「暗号資産等に関する税務上の取扱いについて（FAQ）」（2025年12月）' },
  cryptoLaw: { href: 'https://www.ht-tax.or.jp/topics/kasotsuka_reiwa8kaisei/', label: '辻・本郷 税理士法人「分離課税の開始時期と適用要件」' },
  cryptact: { href: 'https://www.cryptact.com/', label: 'クリプタクト' },
  gtaxMerged: { href: 'https://www.cryptact.com/gtax', label: 'クリプタクト「Gtaxはクリプタクトに統合しました」' },
  gmoCoin: { href: 'https://coin.z.com/jp/', label: 'GMOコイン' },
  shotokuzei: { href: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2260.htm', label: '国税庁 No.2260 所得税の税率' },
  boeiShotoku: { href: 'https://www.nta.go.jp/publication/pamph/pdf/0026005-024_02.pdf', label: '国税庁「防衛特別所得税及び復興特別所得税の源泉徴収のあらまし」' },
  juminzei: { href: 'https://www.soumu.go.jp/main_sosiki/jichi_zeisei/czaisei/czaisei_seido/150790_06.html', label: '総務省「個人住民税」' },
  hojinzei: { href: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/hojin/5759.htm', label: '国税庁 No.5759 法人税の税率' },
  boeiHojin: { href: 'https://www.mof.go.jp/tax_policy/publication/brochure/zeisei2025/05.html', label: '財務省「防衛力強化に係る財源確保のための税制措置」' },
  shuzei: { href: 'https://www.nta.go.jp/taxes/sake/qa/01/03.pdf', label: '国税庁「酒税率一覧表（令和8年10月1日〜）」' },
  shuzeiKaisei: { href: 'https://www.mof.go.jp/tax_policy/summary/consumption/d08.htm', label: '財務省「酒税に関する資料」' },
  tabako: { href: 'https://www.nta.go.jp/publication/pamph/kansetsu/tabako_r09/01.htm', label: '国税庁「たばこ税の手持品課税の概要」（2027年4月）' },
  tabakoMof: { href: 'https://www.mof.go.jp/tax_policy/summary/consumption/d09.htm', label: '財務省「たばこ税等に関する資料」' },
  chinginTeppai: { href: 'https://www.nenkin.go.jp/oshirase/taisetu/jigyosho/2026/202610/100104.html', label: '日本年金機構「短時間労働者に係る賃金要件が撤廃されました」（2026年10月1日）' },
  housingNew: { href: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1211-1.htm', label: '国税庁 No.1211-1（新築）' },
  housingUsed: { href: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1211-3.htm', label: '国税庁 No.1211-3（中古）' },
  housingChosho: { href: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1230.htm', label: '国税庁 No.1230 調書方式' },
  housingDocs: { href: 'https://www.nta.go.jp/taxes/shiraberu/shinkoku/tebiki/2026/pdf/030.pdf', label: '国税庁「確定申告の手引き」（2026年分）' },
  housingReform: { href: 'https://www.mof.go.jp/tax_policy/tax_reform/outline/fy2026/08taikou_01.html', label: '財務省「令和8年度税制改正の大綱」' },
} as const;

const Sources = ({ keys }: { keys: (keyof typeof NTA_SOURCES)[] }) => (
  <p className="doc__note">
    出典：
    {keys.map((k, i) => (
      <span key={k}>
        {i > 0 && '、'}
        <a href={NTA_SOURCES[k].href} target="_blank" rel="noopener noreferrer">
          {NTA_SOURCES[k].label}
        </a>
      </span>
    ))}
  </p>
);

/** 令和8年度税制改正で、2027年分（2028年に申告）から変わる事業者向けの制度 */
const KAKUTEI_CHANGES = [
  { item: '青色申告（複式簿記＋e-Tax）', now: '65万円控除', next: '65万円控除。優良な電子帳簿の保存か請求書データ等の自動連携もすると75万円' },
  { item: '青色申告（複式簿記・書面で提出）', now: '55万円控除', next: '10万円控除' },
  { item: '青色申告（簡易簿記）', now: '10万円控除', next: '10万円控除。前々年の収入が1,000万円を超えると対象外' },
  { item: '免税からインボイス登録した個人の消費税', now: '2割特例（売上の消費税の2割を納付）', next: '3割特例（2027年分・2028年分）' },
];

/** 2026年分（令和8年分）の申告期限。曜日は2027年の暦 */
const KAKUTEI_SCHEDULE = [
  { item: 'ふるさと納税ワンストップ特例の申請書', period: '2027年1月10日（日）必着' },
  { item: '所得税の確定申告・納付', period: '2027年2月16日（火）〜3月15日（月）' },
  { item: '還付申告（医療費控除・住宅ローン控除1年目など）', period: '2027年1月1日から5年間' },
  { item: '個人事業者の消費税・地方消費税', period: '2027年3月31日（水）まで' },
  { item: '贈与税の申告・納付', period: '2027年2月1日（月）〜3月15日（月）' },
  { item: '振替納税の引き落とし（所得税）', period: '2027年4月23日（金）' },
];

const KAKUTEI_WHO = [
  { who: '会社員で副業の所得（売上−経費）が年20万円超', need: '必要' },
  { who: 'フリーランス・個人事業主', need: '必要（所得が基礎控除以下なら不要な場合あり）' },
  { who: '給与の年収が2,000万円超', need: '必要' },
  { who: '2か所以上から給与を受け、従たる給与が年20万円超', need: '必要' },
  { who: '暗号資産・FX・源泉徴収なし口座の株で利益が年20万円超（会社員）', need: '必要' },
  { who: '医療費控除・住宅ローン控除1年目・寄附先6自治体以上のふるさと納税', need: '還付のために申告' },
  { who: '年の途中で退職し、年末調整を受けていない', need: '還付のために申告' },
];

/** 本業（会社員・扶養なし・東京都・40歳未満・賞与なし）の年収で比べる */
const SIDE_MAIN_LIST = [300, 400, 500, 600, 700, 800, 1000] as const;
const SIDE_MAIN_BASE = 500;
const sideMain = (man: number) => baseInput(Math.floor((man * MAN) / 12));

const kakuteiHubPage = (): PageSpec => {
  const faqs: Faq[] = [
    {
      q: `${YEAR}分の確定申告はいつからいつまでですか`,
      a: `所得税の確定申告と納付は2027年2月16日（火）から3月15日（月）までです。還付申告は2027年1月1日から提出でき、5年間さかのぼれます。個人事業者の消費税は3月31日（水）までです。`,
    },
    {
      q: '会社員でも確定申告が必要なのはどんな人ですか',
      a: '副業の所得が年20万円を超える人、給与の年収が2,000万円を超える人、2か所以上から給与を受けている人などです。医療費控除やふるさと納税（寄附先6自治体以上）、住宅ローン控除1年目は、申告すると税金が戻ります。',
    },
    ONESTOP_FAQ,
    {
      q: '確定申告はスマホやパソコンだけでできますか',
      a: 'マイナンバーカードがあれば、国税庁の確定申告書等作成コーナーや会計ソフトから e-Tax で提出でき、税務署に行く必要はありません。青色申告の65万円控除は e-Tax での提出（または優良な電子帳簿の保存）が条件です。',
    },
  ];
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '確定申告', path: KAKUTEI_HUB_PATH },
  ];
  const base = sideMain(SIDE_MAIN_BASE);
  return {
    path: KAKUTEI_HUB_PATH,
    title: `確定申告（${YEAR}分）の期限・必要な人・やり方まとめ｜副業・フリーランス｜${SITE_NAME}`,
    description: `${YEAR}分（令和8年分）の確定申告は2027年2月16日〜3月15日。必要な人の一覧、副業の所得別の税金、青色申告と白色申告の差、e-Taxでの進め方を表で整理。`,
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.9,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[1].name }]} />
        <Intro title={`確定申告（${YEAR}分）の期限と必要な人・やり方`}>
          <p className="intro__lead">
            {YEAR}分の所得税の確定申告は<strong className="num">2027年2月16日（火）〜3月15日（月）</strong>
            です。副業の所得が年20万円を超える会社員やフリーランスは申告が必要で、医療費控除やふるさと納税は申告すると税金が戻ります。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title={`${YEAR}分の申告と納付の期限`}>
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <thead>
                <tr>
                  <th scope="col">手続き</th>
                  <th scope="col">期間・期限</th>
                </tr>
              </thead>
              <tbody>
                {KAKUTEI_SCHEDULE.map((r) => (
                  <tr key={r.item}>
                    <th scope="row">{r.item}</th>
                    <td>{r.period}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="2027年分から変わること（フリーランス・個人事業主）">
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <caption>今回（2026年分）の申告は「2026年分」の列のとおり。帳簿の準備は2027年1月から変わる</caption>
              <thead>
                <tr>
                  <th scope="col">項目</th>
                  <th scope="col">2026年分</th>
                  <th scope="col">2027年分から</th>
                </tr>
              </thead>
              <tbody>
                {KAKUTEI_CHANGES.map((r) => (
                  <tr key={r.item}>
                    <th scope="row">{r.item}</th>
                    <td>{r.now}</td>
                    <td>{r.next}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Sources keys={['kigen', 'aoiro', 'invoice']} />
        </Section>
        <Section title="確定申告が必要な人・したほうがよい人">
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <thead>
                <tr>
                  <th scope="col">当てはまる人</th>
                  <th scope="col">申告</th>
                </tr>
              </thead>
              <tbody>
                {KAKUTEI_WHO.map((r) => (
                  <tr key={r.who}>
                    <th scope="row">{r.who}</th>
                    <td>{r.need}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="doc__note">
            自分が当てはまるかは<a href={KAKUTEI_PATH}>確定申告が必要か30秒判定</a>で確かめられます。
          </p>
        </Section>
        <Section title={`副業の所得ごとに増える税金（本業 年収${SIDE_MAIN_BASE}万円）`}>
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>会社員・東京都・40歳未満・扶養なし。白色申告（青色申告特別控除なし）</caption>
              <thead>
                <tr>
                  <th scope="col">副業の所得</th>
                  <th scope="col">所得税の確定申告</th>
                  <th scope="col">増える税金（所得税＋住民税）</th>
                  <th scope="col">手元に残る額</th>
                </tr>
              </thead>
              <tbody>
                {FUKUGYO_SHOTOKU_LIST.map((m) => {
                  const r = sideJobTax(base, m * MAN);
                  return (
                    <tr key={m}>
                      <th scope="row">
                        <a href={kakuteiFukugyoPath(m)}>{m}万円</a>
                      </th>
                      <td>{r.filingRequired ? '必要' : '不要（住民税の申告は必要）'}</td>
                      <td className="num">{yen(r.total)}円</td>
                      <td className="num">{yen(r.sideIncome - r.total)}円</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="青色申告と白色申告の差（フリーランス・年商別）">
          <p>
            青色申告で65万円の特別控除を受けると、所得税・住民税・国民健康保険料・個人事業税が下がります。年商ごとの差は次のページで確かめられます。
          </p>
          <LinkList
            items={FREELANCE_NENSHO_LIST.map((m) => ({ href: aoiroPath(m), label: `年商${m.toLocaleString('ja-JP')}万円の青色申告と白色申告の差` }))}
          />
        </Section>
        <Section title="e-Taxで申告する流れ">
          <ol className="doc__steps">
            <li>1年分の売上・経費を帳簿にまとめる（会計ソフトなら銀行・カードの明細を取り込める）</li>
            <li>源泉徴収票、医療費・ふるさと納税・iDeCo・生命保険料などの控除の証明書をそろえる</li>
            <li>会計ソフトか国税庁の確定申告書等作成コーナーで申告書を作る</li>
            <li>マイナンバーカードで e-Tax から提出する（青色申告の65万円控除の条件）</li>
            <li>3月15日までに納付する（振替納税・クレジットカード・スマホ決済も使える）</li>
          </ol>
          <LinkList
            items={[
              { href: KAKUTEI_KOJIN_PATH, label: '個人事業主・フリーランスのはじめての確定申告' },
              { href: GENSEN_PATH, label: '源泉徴収票の見方と検算' },
              { href: HIKAKU_KAIKEI_PATH, label: '確定申告ソフト4社の比較' },
              { href: KAKUTEI_HOUSING_PATH, label: '住宅ローン控除1年目の確定申告（必要書類と流れ）' },
              { href: IRYOUHI_PATH, label: '医療費控除で戻る税金の計算' },
              { href: FURUSATO_PATH, label: 'ふるさと納税の上限の計算' },
              { href: CRYPTO_TAX_PATH, label: '暗号資産（仮想通貨）の税金の計算' },
              { href: TAX_CARD_PAY_PATH, label: '税金をクレジットカードで納付したときの損得' },
            ]}
          />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <AffiliateSection context="freelance" heading="確定申告を e-Tax で済ませられるサービス" />
      </article>
    ),
  };
};

/* ───────── 住宅ローン控除1年目の確定申告 ───────── */

const HOUSING_LIMITS: { label: string; type: HousingType }[] = [
  { label: '新築：長期優良住宅・低炭素住宅', type: 'long-term' },
  { label: '新築：ZEH水準省エネ住宅', type: 'zeh' },
  { label: '新築：省エネ基準適合住宅', type: 'energy' },
  { label: '中古：長期優良・低炭素・ZEH水準', type: 'existing-certified' },
  { label: '中古：省エネ基準適合住宅', type: 'existing-energy' },
  { label: '中古：そのほか', type: 'existing' },
];

const HOUSING_CHECKS = [
  { item: 'ローンの名義と住まい', rule: 'ローンを組んだ本人が、その家を自分の住まいとして使っている（同居しているだけの人は対象外）' },
  { item: '入居の時期', rule: '引き渡し・取得から6か月以内に入居し、その年の12月31日まで住み続けている' },
  { item: '床面積（登記の面積）', rule: '50㎡以上で、半分以上が自分の住まい。40㎡以上50㎡未満でも対象になる場合がある（所得1,000万円以下など）' },
  { item: '合計所得金額', rule: '2,000万円以下（給与だけなら年収およそ2,195万円以下）' },
  { item: 'ローンの返済期間', rule: '10年以上' },
  { item: '省エネ基準（新築）', rule: '2026年入居は、省エネ基準を満たさない新築は原則対象外。2023年末までに建築確認を受けた住宅などは、限度額2,000万円・10年間で対象' },
  { item: '耐震（中古）', rule: '1982年（昭和57年）1月1日以後に建てられた住宅。それより前の住宅は、耐震基準を満たす証明などが必要' },
];

const HOUSING_DOCS = [
  { doc: '住宅借入金等特別控除額の計算明細書', where: '確定申告書等作成コーナーで作れる', shomei: '必要', chosho: '必要' },
  { doc: 'ローンの年末残高等証明書', where: '金融機関', shomei: '必要', chosho: '不要' },
  { doc: '売買契約書・工事請負契約書の写し', where: '手元の契約書', shomei: '必要', chosho: '不要' },
  { doc: '建物の登記事項証明書', where: '法務局（不動産番号を書けば省略できる）', shomei: '必要', chosho: '必要' },
  { doc: '土地の登記事項証明書（土地のローンもある場合）', where: '法務局（不動産番号を書けば省略できる）', shomei: '必要', chosho: '必要' },
  { doc: '土地の売買契約書の写し（土地のローンもある場合）', where: '手元の契約書', shomei: '必要', chosho: '家を新築したときだけ必要' },
  { doc: '省エネ性能・認定住宅の証明書', where: '売主・建築会社', shomei: '区分に応じて必要', chosho: '区分に応じて必要' },
];

const HOUSING_FILING_NENSHU = [300, 400, 500, 600, 700, 800, 1000] as const;
/** 年収別の表で使う例：省エネ基準適合住宅の上限（14万円）と、ZEH水準の上限（24.5万円） */
const HOUSING_FILING_CREDITS = [140_000, 245_000] as const;

const kakuteiHousingPage = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '確定申告', path: KAKUTEI_HUB_PATH },
    { name: '住宅ローン控除1年目', path: KAKUTEI_HOUSING_PATH },
  ];
  const usable = (man: number, credit: number): number => {
    const { basis } = calculatePay({ ...baseInput(Math.floor((man * MAN) / 12)), deductions: { housingLoanCredit: credit } });
    return (basis.housingLoanIncomeCredit ?? 0) + (basis.housingLoanResidentCredit ?? 0);
  };
  const faqs: Faq[] = [
    {
      q: '会社員でも住宅ローン控除の確定申告は必要ですか',
      a: '1年目は会社員も確定申告が必要です。年末調整では受けられません。2年目からは、税務署から届く控除証明書などを勤務先に出せば年末調整で受けられます。',
    },
    {
      q: `${YEAR}に入居した人の確定申告はいつからできますか`,
      a: '会社員が控除を受けるための還付申告は、2027年1月1日から5年間提出できます。副業の所得が20万円を超える人やフリーランスなど、確定申告の義務がある人は2027年3月15日（月）までです。',
    },
    {
      q: 'ふるさと納税のワンストップ特例を申請済みです。どうなりますか',
      a: '確定申告をするとワンストップ特例は無効になります。申請済みの分も含めて、その年のふるさと納税をすべて確定申告書に書いてください。書き忘れると控除されません。',
    },
    {
      q: 'ペアローンや連帯債務の場合は1人が申告すればよいですか',
      a: 'いいえ。ペアローンも連帯債務も、控除を受ける人がそれぞれ自分の分を確定申告します。連帯債務は、負担の割合を書く付表も必要です。',
    },
    {
      q: '1年目の申告を忘れたらどうなりますか',
      a: '確定申告の義務がない会社員は、入居した年の翌年1月1日から5年以内なら還付申告ができます。すでに別の内容で確定申告をしている場合は扱いが変わるため、税務署に確認してください。',
    },
  ];
  return {
    path: KAKUTEI_HOUSING_PATH,
    title: `住宅ローン控除1年目の確定申告（${YEAR}入居）｜必要書類・期限・やり方｜${SITE_NAME}`,
    description: `${YEAR}に入居した人の住宅ローン控除1年目の確定申告を解説。対象になる条件、住宅の種類別の上限額、必要書類、年収別に戻る税金の目安、ふるさと納税の注意点。`,
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.9,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`住宅ローン控除1年目の確定申告（${YEAR}入居）`}>
          <p className="intro__lead">
            住宅ローン控除は、会社員でも<strong>1年目は確定申告が必要</strong>です。{YEAR}に入居した人は
            <strong className="num">2027年1月1日</strong>から申告できます。ふるさと納税をした人は、ワンストップ特例が無効になる点に注意してください。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="年内に確かめておくこと">
          <ul>
            <li>
              借入先の金融機関が「調書方式」か「証明書方式」かを確かめる。調書方式なら、「住宅ローン控除の適用申請書」を金融機関に出し、マイナポータルで年末残高の情報を受け取る設定をする。国税庁は、入居した年のうちに準備するよう案内しています。
            </li>
            <li>住宅の省エネ区分がわかる証明書を、売主か建築会社からもらっているか確かめる。</li>
            <li>12月31日の時点でその家に住んでいる。</li>
          </ul>
        </Section>
        <Section title="対象になる条件">
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <caption>主な条件。親族からの購入や、前の家を売ったときの特例を使った場合などは対象外になることがある</caption>
              <thead>
                <tr>
                  <th scope="col">項目</th>
                  <th scope="col">条件</th>
                </tr>
              </thead>
              <tbody>
                {HOUSING_CHECKS.map((r) => (
                  <tr key={r.item}>
                    <th scope="row">{r.item}</th>
                    <td>{r.rule}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
        <Section title={`住宅の種類別の上限額（${YEAR}入居）`}>
          <p>控除額は「年末のローン残高 × 0.7%」です。残高は、住宅の種類ごとの限度額まで数えます。</p>
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>1年の控除の上限。カッコの中は子育て世帯・若者夫婦世帯</caption>
              <thead>
                <tr>
                  <th scope="col">住宅の種類</th>
                  <th scope="col">借入限度額</th>
                  <th scope="col">1年の上限</th>
                  <th scope="col">期間</th>
                </tr>
              </thead>
              <tbody>
                {HOUSING_LIMITS.map((r) => {
                  const std = calculateHousingLoanCredit(100_000_000, r.type);
                  const fam = calculateHousingLoanCredit(100_000_000, r.type, true);
                  const more = fam.capAmount > std.capAmount;
                  return (
                    <tr key={r.type}>
                      <th scope="row">{r.label}</th>
                      <td className="num">
                        {yen(std.capAmount / MAN)}万円{more && `（${yen(fam.capAmount / MAN)}万円）`}
                      </td>
                      <td className="num">
                        {std.firstYearMaxCredit / MAN}万円{more && `（${fam.firstYearMaxCredit / MAN}万円）`}
                      </td>
                      <td className="num">{std.years}年</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="doc__note">
            子育て世帯・若者夫婦世帯は、19歳未満の扶養親族がいる人、または本人か配偶者が40歳未満の夫婦です。床面積50㎡未満の住宅には上乗せがありません。
          </p>
          <Sources keys={['housingNew', 'housingUsed', 'housingReform']} />
        </Section>
        <Section title="年収別に、実際に戻る・減る額の目安">
          <p>控除は、納めている所得税と住民税から引くしくみです。上限額まで戻るとは限りません。所得税で引ききれない分は、翌年度の住民税から最大97,500円まで引かれます。</p>
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>会社員・東京都・40歳未満・扶養なし・賞与なし。ほかの控除なし。所得税と住民税の合計</caption>
              <thead>
                <tr>
                  <th scope="col">年収</th>
                  {HOUSING_FILING_CREDITS.map((c) => (
                    <th scope="col" key={c}>控除額{c / MAN}万円の場合</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {HOUSING_FILING_NENSHU.map((man) => (
                  <tr key={man}>
                    <th scope="row" className="num">{man.toLocaleString('ja-JP')}万円</th>
                    {HOUSING_FILING_CREDITS.map((c) => (
                      <td className="num" key={c}>{yen(usable(man, c))}円</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="doc__note">
            残高2,000万円で14万円、3,500万円で24.5万円です。自分の借入額での上限は<a href={HOUSING_LOAN_PATH}>住宅ローン控除シミュレーター</a>で計算できます。
          </p>
        </Section>
        <Section title="1年目の必要書類">
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <caption>金融機関が「証明書方式」か「調書方式」かで変わる</caption>
              <thead>
                <tr>
                  <th scope="col">書類</th>
                  <th scope="col">入手先</th>
                  <th scope="col">証明書方式</th>
                  <th scope="col">調書方式</th>
                </tr>
              </thead>
              <tbody>
                {HOUSING_DOCS.map((r) => (
                  <tr key={r.doc}>
                    <th scope="row">{r.doc}</th>
                    <td>{r.where}</td>
                    <td>{r.shomei}</td>
                    <td>{r.chosho}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="doc__note">
            このほか、源泉徴収票とマイナンバーカードを手元に用意します。源泉徴収票は提出しませんが、入力に使います。補助金や、住宅資金の贈与の非課税を受けた人は、その書類も必要です。
          </p>
          <Sources keys={['housingDocs', 'housingChosho']} />
        </Section>
        <Section title="申告の流れ">
          <ol className="doc__steps">
            <li>源泉徴収票、契約書、登記事項証明書、年末残高の情報、ふるさと納税などの控除の証明書をそろえる</li>
            <li>国税庁の確定申告書等作成コーナーで、給与の内容を入力する</li>
            <li>「住宅借入金等特別控除」で、入居日・取得した金額・床面積・年末残高を入力する</li>
            <li>ふるさと納税、医療費控除など、ほかの控除も入力する</li>
            <li>マイナンバーカードで e-Tax から送信する。還付金は指定した口座に振り込まれる</li>
          </ol>
        </Section>
        <Section title="ふるさと納税をした人の注意">
          <ul>
            <li>確定申告をすると、ワンストップ特例は無効になります。申請済みの分も、すべて申告書に書きます。</li>
            <li>住宅ローン控除で所得税が0円になる人は、ふるさと納税の自己負担が2,000円を超えることがあります。上限いっぱいまで寄附せず、余裕を持たせるのが無難です。</li>
          </ul>
          <Sources keys={['onestop']} />
          <LinkList
            items={[
              { href: FURUSATO_PATH, label: 'ふるさと納税の上限の計算' },
              { href: HOUSING_LOAN_PATH, label: '住宅ローン控除の13年間シミュレーター' },
              { href: HOME_BUDGET_PATH, label: '手取りから考える住宅ローンの借入額' },
              { href: KAKUTEI_HUB_PATH, label: `確定申告（${YEAR}分）の期限とやり方` },
              { href: KAKUTEI_PATH, label: '確定申告が必要か30秒判定' },
            ]}
          />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <AffiliateSection context="housing" />
      </article>
    ),
  };
};

const kakuteiFukugyoPage = (man: number): PageSpec => {
  const income = man * MAN;
  const base = sideMain(SIDE_MAIN_BASE);
  const white = sideJobTax(base, income);
  const blue = sideJobTax(base, income, BLUE_RETURN_MAX);
  const keep = income - white.total;
  const path = kakuteiFukugyoPath(man);
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '確定申告', path: KAKUTEI_HUB_PATH },
    { name: `副業 年${man}万円`, path },
  ];
  const faqs: Faq[] = [
    {
      q: `副業で年${man}万円稼ぐと確定申告は必要ですか`,
      a: white.filingRequired
        ? `副業の所得（売上−経費）が年${man}万円なら20万円を超えるので、所得税の確定申告が必要です。期限は2027年3月15日（月）です（${YEAR}分）。`
        : `副業の所得が年20万円以下なので、ほかに申告する理由がなければ所得税の確定申告は要りません。ただし住民税の申告は市区町村に必要です。医療費控除やふるさと納税で確定申告をするときは、副業の所得も含めて申告します。`,
    },
    {
      q: `副業${man}万円で税金はいくら増えますか`,
      a: `本業の年収${SIDE_MAIN_BASE}万円・扶養なしの会社員なら、所得税が${yen(white.incomeTax)}円、住民税が${yen(white.residentTax)}円、合わせて${yen(white.total)}円増え、手元に残るのは${yen(keep)}円です。`,
    },
    {
      q: '副業が会社に知られないようにできますか',
      a: '事業所得・雑所得の副業なら、確定申告書で住民税を「自分で納付（普通徴収）」にすると、副業分の住民税が給与からの天引きに含まれません。給与所得の副業（アルバイト）は原則として天引きに含まれます。',
    },
    ONESTOP_FAQ,
  ];
  const nearby = neighbors([...FUKUGYO_SHOTOKU_LIST], man);
  return {
    path,
    title: `副業で年${man}万円稼ぐと税金はいくら？確定申告の要否と手元に残る額（${YEAR}）｜${SITE_NAME}`,
    description: `会社員が副業で年${man}万円の所得を得ると、税金は所得税${yen(white.incomeTax)}円・住民税${yen(white.residentTax)}円の合計${yen(white.total)}円増（本業年収${SIDE_MAIN_BASE}万円）。確定申告は${white.filingRequired ? '必要' : '不要（住民税の申告は必要）'}。本業の年収別の表つき。`,
    og: { kicker: `確定申告（${YEAR}分）`, title: `副業で年${man}万円稼いだときの税金`, figureLabel: '増える税金', figure: `${yen(white.total)}円`, note: `確定申告は${white.filingRequired ? '必要' : '不要（住民税の申告は必要）'}・本業 年収${SIDE_MAIN_BASE}万円` },
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.7,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`副業で年${man}万円稼いだときの税金と確定申告（${YEAR}）`}>
          <p className="intro__lead">
            本業の年収{SIDE_MAIN_BASE}万円の会社員が副業で年{man}万円の所得を得ると、税金は
            <strong className="num">{yen(white.total)}円</strong>
            増え、手元に残るのは{yen(keep)}円です。所得税の確定申告は
            {white.filingRequired ? '必要です（期限は2027年3月15日）。' : '不要ですが、住民税の申告は必要です。'}
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title={`本業の年収別 副業${man}万円で増える税金`}>
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>会社員・東京都・40歳未満・扶養なし・賞与なし。副業は事業所得または雑所得</caption>
              <thead>
                <tr>
                  <th scope="col">本業の年収</th>
                  <th scope="col">所得税</th>
                  <th scope="col">住民税</th>
                  <th scope="col">合計</th>
                  <th scope="col">青色申告65万円控除なら</th>
                </tr>
              </thead>
              <tbody>
                {SIDE_MAIN_LIST.map((m) => {
                  const w = sideJobTax(sideMain(m), income);
                  const b = sideJobTax(sideMain(m), income, BLUE_RETURN_MAX);
                  return (
                    <tr key={m}>
                      <th scope="row">
                        <a href={nenshuPath(m)}>{m}万円</a>
                      </th>
                      <td className="num">+{yen(w.incomeTax)}円</td>
                      <td className="num">+{yen(w.residentTax)}円</td>
                      <td className="num">+{yen(w.total)}円</td>
                      <td className="num">+{yen(b.total)}円</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="doc__note">
            所得は売上から経費を引いた額です。青色申告の65万円控除は、副業が事業所得にあたり、青色申告の承認を受け、複式簿記で記帳して e-Tax で申告した場合に使えます。本業{SIDE_MAIN_BASE}万円なら、税金は{yen(white.total)}円から{yen(blue.total)}円に減ります。
          </p>
        </Section>
        <Section title="副業の税金で押さえること">
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <tbody>
                <tr>
                  <th scope="row">所得税の確定申告</th>
                  <td>副業の所得が年20万円を超えると必要。{YEAR}分は2027年2月16日〜3月15日。</td>
                </tr>
                <tr>
                  <th scope="row">住民税の申告</th>
                  <td>20万円以下でも必要。確定申告をした人は不要（申告書の情報が市区町村に送られる）。</td>
                </tr>
                <tr>
                  <th scope="row">住民税の納め方</th>
                  <td>事業所得・雑所得なら確定申告書で「自分で納付（普通徴収）」を選べる。</td>
                </tr>
                <tr>
                  <th scope="row">経費</th>
                  <td>副業のために使ったパソコン・通信費・書籍・交通費などは、按分して経費にできる。領収書と帳簿を保存する。</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <Section title="関連ページ">
          <LinkList
            items={[
              ...nearby.map((m) => ({ href: kakuteiFukugyoPath(m), label: `副業 年${m}万円の税金` })),
              { href: KAKUTEI_HUB_PATH, label: `確定申告（${YEAR}分）の期限とやり方` },
              { href: FUKUGYO_PATH, label: '副業の税金と20万円ルール' },
              { href: FUTSUCHOSHU_PATH, label: '住民税を普通徴収（自分で納付）にした場合' },
              { href: HIKAKU_KAIKEI_PATH, label: '確定申告ソフトの比較' },
            ]}
          />
        </Section>
        <AffiliateSection context="freelance" heading="副業の帳簿と確定申告を済ませられるサービス" />
      </article>
    ),
  };
};

const freelanceBlueCalc = (nenshoMan: number, blue: BlueReturnDeduction) =>
  calculatePay({
    ...baseInput(Math.floor((nenshoMan * MAN) / 12)),
    workStyle: 'freelance',
    freelance: {
      annualExpenses: Math.round(nenshoMan * 0.2) * MAN,
      blueReturnDeduction: blue,
      businessTaxRate: 0.05,
      hasNationalHealth: true,
      hasNationalPension: true,
      nhiMembers: 1,
    },
  }).employee;

const BLUE_OPTIONS: { blue: BlueReturnDeduction; label: string; need: string }[] = [
  { blue: 0, label: '白色申告', need: '簡易な記帳。事前の届け出は不要' },
  { blue: 100_000, label: '青色申告 10万円控除', need: '簡易簿記で記帳' },
  { blue: 550_000, label: '青色申告 55万円控除', need: '複式簿記で記帳し、貸借対照表を添付。期限内に申告' },
  { blue: 650_000, label: '青色申告 65万円控除', need: '55万円の条件＋ e-Tax で提出（または優良な電子帳簿の保存）' },
];

const aoiroPage = (man: number): PageSpec => {
  const rows = BLUE_OPTIONS.map((o) => ({ ...o, e: freelanceBlueCalc(man, o.blue) }));
  const white = rows[0].e.takeHome.annual;
  const gain = rows[3].e.takeHome.annual - white;
  const exp = Math.round(man * 0.2);
  const path = aoiroPath(man);
  const label = man.toLocaleString('ja-JP');
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '確定申告', path: KAKUTEI_HUB_PATH },
    { name: `年商${label}万円の青色申告`, path },
  ];
  const faqs: Faq[] = [
    {
      q: `年商${label}万円で青色申告にするといくら得ですか`,
      a: `経費20%（${exp}万円）・東京都・40歳未満・独身の場合、65万円控除の青色申告は白色申告より年間の手取りが${yen(gain)}円多くなります。所得税・住民税に加え、国民健康保険料も所得に応じて下がるためです。`,
    },
    {
      q: '青色申告にするにはいつまでに何を出せばよいですか',
      a: '青色申告にしたい年の3月15日までに、税務署へ「所得税の青色申告承認申請書」を出します。1月16日以降に開業した場合は開業日から2か月以内です。2027年分から青色申告にするなら2027年3月15日が期限です。',
    },
    {
      q: '65万円控除を受ける条件は何ですか',
      a: '複式簿記で記帳し、貸借対照表と損益計算書を確定申告書に添付して期限内に申告したうえで、e-Tax で提出するか優良な電子帳簿の保存をしていることが条件です。会計ソフトを使うと複式簿記の帳簿と e-Tax の提出までまとめて済みます。2027年分からは e-Tax での提出が必須になり、書面で提出すると10万円控除になります。',
    },
  ];
  const nearby = neighbors([...FREELANCE_NENSHO_LIST], man);
  return {
    path,
    title: `年商${label}万円で青色申告65万円控除はいくら得？白色申告との差（${YEAR}）｜${SITE_NAME}`,
    description: `フリーランス年商${label}万円（経費20%）で、青色申告65万円控除は白色申告より年${yen(gain)}円手取りが多い（${YEAR}）。10万・55万・65万円控除の条件と、所得税・住民税・国保の差を比較。`,
    og: { kicker: `確定申告（${YEAR}分）`, title: `年商${label}万円 青色申告65万円控除の効果`, figureLabel: '白色申告より手取りが', figure: `+${yen(gain)}円`, note: `経費${exp}万円・東京都・独身` },
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.7,
    app: freelanceInputs(man, exp),
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`年商${label}万円の青色申告と白色申告の差（${YEAR}）`}>
          <p className="intro__lead">
            年商{label}万円・経費{exp}万円のフリーランスが青色申告で65万円の控除を受けると、白色申告より年間の手取りが
            <strong className="num">{yen(gain)}円</strong>
            多くなります。差の内訳は所得税・住民税・国民健康保険料です。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title={`年商${label}万円の申告方法ごとの手取り`}>
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>経費20%・東京都・40歳未満・独身・国民健康保険（東京23区）・国民年金・個人事業税5%</caption>
              <thead>
                <tr>
                  <th scope="col">申告方法</th>
                  <th scope="col">条件</th>
                  <th scope="col">年間の手取り</th>
                  <th scope="col">白色申告との差</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.label}>
                    <th scope="row">{r.label}</th>
                    <td>{r.need}</td>
                    <td className="num">{yen(r.e.takeHome.annual)}円</td>
                    <td className="num">{r.blue === 0 ? '—' : `+${yen(r.e.takeHome.annual - white)}円`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="doc__note">
            個人事業税は青色申告特別控除の前の所得にかかるため、控除による差はありません。経費や家族構成を変えた手取りは上の計算機で確かめられます。2027年分からは控除額の区分が75万円・65万円・10万円に変わります（<a href={KAKUTEI_HUB_PATH}>2026年分との比較</a>）。
          </p>
          <Premise />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <Section title="関連ページ">
          <LinkList
            items={[
              ...nearby.map((m) => ({ href: aoiroPath(m), label: `年商${m.toLocaleString('ja-JP')}万円の青色申告の差` })),
              { href: freelanceNenshoPath(man), label: `フリーランス年商${label}万円の手取り` },
              { href: KAKUTEI_KOJIN_PATH, label: '個人事業主のはじめての確定申告（青色申告のやり方）' },
              { href: KAKUTEI_HUB_PATH, label: `確定申告（${YEAR}分）の期限とやり方` },
              { href: HOUJINKA_PATH, label: '法人化（法人成り）したときの手取りの比較' },
              { href: HIKAKU_KAIKEI_PATH, label: '確定申告ソフトの比較' },
            ]}
          />
        </Section>
        <AffiliateSection context="freelance" heading="複式簿記と e-Tax 提出を済ませられる会計ソフト" />
      </article>
    ),
  };
};

/* ───────── 個人事業主・フリーランスのはじめての確定申告 ───────── */

/** 開業の時期と届け出で、2026年分を青色・白色のどちらで申告するかが決まる */
const FIRST_FILING_CASES = [
  { who: '青色申告承認申請書を期限までに出した', now: '青色申告', todo: '複式簿記の帳簿を仕上げ、3月15日までに e-Tax で提出すると65万円控除' },
  { who: '申請書を出していない（開業から2か月を過ぎた）', now: '白色申告', todo: '2027年3月15日（月）までに申請書を出すと、2027年分から青色申告' },
  { who: '申請書を出していない（開業から2か月以内）', now: '青色申告に間に合う', todo: '2026年1月16日以後の開業なら、開業日から2か月以内に申請書を出す' },
];

const FIRST_FILING_DOCS = [
  { doc: '確定申告書（第一表・第二表）', use: '全員', where: '会計ソフトか確定申告書等作成コーナーで作る' },
  { doc: '青色申告決算書（白色は収支内訳書）', use: '全員', where: '帳簿から作る。65万円控除は貸借対照表まで書く' },
  { doc: '売上の記録（請求書の控え・入金の明細）', use: '全員', where: '提出はせず保存する' },
  { doc: '経費の領収書・カードや口座の明細', use: '全員', where: '提出はせず保存する' },
  { doc: '源泉徴収された額がわかる書類（支払調書など）', use: '報酬から源泉徴収されている人', where: '取引先。届かないときは請求書と入金額で確かめる' },
  { doc: '国民年金・小規模企業共済・iDeCo の控除証明書', use: '払っている人', where: '日本年金機構など。10〜11月ごろから届く' },
  { doc: '国民健康保険料の納付額', use: '払っている人', where: '納付書や口座の記録。証明書の添付は不要' },
  { doc: '給与の源泉徴収票', use: '年の途中まで会社員だった人・兼業の人', where: '勤務先' },
];

const FIRST_FILING_MISTAKES = [
  { item: '12月の仕事の売上', note: '入金が1月でも、12月に納品・完了した仕事は2026年の売上に入れる' },
  { item: '源泉徴収された報酬', note: '手取りの入金額ではなく、引かれる前の額を売上にする。引かれた所得税は申告書で差し引く' },
  { item: '自宅の家賃・通信費', note: '仕事で使う割合だけを経費にする。面積や時間など、割合の根拠を残す' },
  { item: '国民健康保険料・国民年金', note: '経費ではなく社会保険料控除に入れる' },
  { item: 'パソコンなどの高い買い物', note: '10万円以上は原則として数年に分けて経費にする。青色申告なら、40万円未満（2026年3月31日までの取得は30万円未満）は合計で年300万円まで一度に経費にできる' },
  { item: 'ふるさと納税', note: '確定申告をするとワンストップ特例は無効になる。すべての寄附を申告書に書く' },
];

const FIRST_FILING_NENSHO = [300, 500, 800, 1000] as const;

const kakuteiKojinPage = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '確定申告', path: KAKUTEI_HUB_PATH },
    { name: '個人事業主のはじめての確定申告', path: KAKUTEI_KOJIN_PATH },
  ];
  const faqs: Faq[] = [
    {
      q: '開業届を出していなくても確定申告は必要ですか',
      a: '必要です。申告の要否は届け出ではなく所得で決まります。開業届の提出期限は、事業を始めた年分の確定申告期限までです。2026年に始めた人は2027年3月15日（月）までに出します。',
    },
    {
      q: '今から青色申告にできますか',
      a: '2026年1月16日以後に開業し、開業日から2か月以内に青色申告承認申請書を出せば、2026年分から青色申告にできます。過ぎている場合、2026年分は白色申告です。2027年分から青色申告にするには2027年3月15日（月）までに出します。',
    },
    {
      q: '赤字でも確定申告をしたほうがよいですか',
      a: '青色申告なら、赤字を翌年以後3年間の黒字から差し引けます。源泉徴収された報酬がある人は、申告すると税金が戻ることがあります。国民健康保険料は所得をもとに決まるため、所得の申告をしておくことも大切です。',
    },
    {
      q: '期限に遅れると青色申告の65万円控除はどうなりますか',
      a: '65万円・55万円控除は、3月15日までに提出することが条件です。遅れると最大10万円の控除になります。還付になる人も同じです。',
    },
    {
      q: '帳簿と領収書は何年保存しますか',
      a: '青色申告の帳簿、決算の書類、領収書などは原則7年です。請求書、見積書、納品書などは5年でよいとされています。メールやサイトで受け取った請求書・領収書は、データのまま保存します。',
    },
  ];
  return {
    path: KAKUTEI_KOJIN_PATH,
    title: `個人事業主・フリーランスのはじめての確定申告（${YEAR}分）｜青色申告のやり方と必要書類｜${SITE_NAME}`,
    description: `個人事業主・フリーランスのはじめての確定申告（${YEAR}分）を順番に解説。青色か白色かの判定、必要書類、12月までと3月15日までにやること、間違えやすい経費と売上。`,
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.9,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`個人事業主・フリーランスのはじめての確定申告（${YEAR}分）`}>
          <p className="intro__lead">
            {YEAR}分の申告と納付は<strong className="num">2027年2月16日（火）〜3月15日（月）</strong>
            です。青色申告で申告できるかは、「青色申告承認申請書」を期限までに出したかどうかで決まります。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title={`${YEAR}分は青色申告か白色申告か`}>
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <caption>青色申告承認申請書の期限は、その年の3月15日。1月16日以後に開業した人は開業から2か月以内</caption>
              <thead>
                <tr>
                  <th scope="col">届け出の状況</th>
                  <th scope="col">{YEAR}分の申告</th>
                  <th scope="col">やること</th>
                </tr>
              </thead>
              <tbody>
                {FIRST_FILING_CASES.map((r) => (
                  <tr key={r.who}>
                    <th scope="row">{r.who}</th>
                    <td>{r.now}</td>
                    <td>{r.todo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Sources keys={['kaigyo', 'aoiroSystem']} />
        </Section>
        <Section title="青色申告と白色申告で変わる手取り">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>経費20%・東京都・40歳未満・独身・国民健康保険（東京23区）・国民年金・個人事業税5%</caption>
              <thead>
                <tr>
                  <th scope="col">年商</th>
                  <th scope="col">白色申告の手取り</th>
                  <th scope="col">青色65万円控除の手取り</th>
                  <th scope="col">差</th>
                </tr>
              </thead>
              <tbody>
                {FIRST_FILING_NENSHO.map((m) => {
                  const white = freelanceBlueCalc(m, 0).takeHome.annual;
                  const blue = freelanceBlueCalc(m, 650_000).takeHome.annual;
                  return (
                    <tr key={m}>
                      <th scope="row">
                        <a href={aoiroPath(m)}>{m.toLocaleString('ja-JP')}万円</a>
                      </th>
                      <td className="num">{yen(white)}円</td>
                      <td className="num">{yen(blue)}円</td>
                      <td className="num">+{yen(blue - white)}円</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p>
            65万円控除には、複式簿記の帳簿、貸借対照表と損益計算書、3月15日までの提出、e-Tax での送信（または優良な電子帳簿の保存）がそろっている必要があります。
          </p>
          <Sources keys={['aoiroKoujo']} />
        </Section>
        <Section title="申告までの流れ">
          <ol className="doc__steps">
            <li>12月31日まで：仕事用の口座・カードの明細と領収書を集める。商品や材料が残る仕事は、年末の在庫を数える</li>
            <li>1月：{YEAR}の売上と経費を帳簿に入れる。マイナンバーカードと暗証番号を確かめる</li>
            <li>2月上旬まで：家賃や通信費を仕事の割合で分け、減価償却を計算し、決算書（白色は収支内訳書）を作る</li>
            <li>2月16日〜3月15日：控除を入力して申告書を作り、e-Tax で送信する</li>
            <li>3月15日まで：所得税を納める。振替納税なら4月23日（金）に引き落とし</li>
            <li>3月31日まで：インボイス登録をしている人などは、消費税も申告して納める</li>
          </ol>
          <p>
            複式簿記を手で付けるのは手間がかかります。会計ソフトは口座やカードの明細を取り込み、決算書と申告書まで作れます。違いは
            <a href={HIKAKU_KAIKEI_PATH}>クラウド会計ソフトの比較（PR）</a>にまとめています。
          </p>
          <Sources keys={['kigen']} />
        </Section>
        <Section title="必要な書類">
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <thead>
                <tr>
                  <th scope="col">書類</th>
                  <th scope="col">必要な人</th>
                  <th scope="col">入手先・扱い</th>
                </tr>
              </thead>
              <tbody>
                {FIRST_FILING_DOCS.map((r) => (
                  <tr key={r.doc}>
                    <th scope="row">{r.doc}</th>
                    <td>{r.use}</td>
                    <td>{r.where}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="1年目に間違えやすいところ">
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <thead>
                <tr>
                  <th scope="col">項目</th>
                  <th scope="col">扱い</th>
                </tr>
              </thead>
              <tbody>
                {FIRST_FILING_MISTAKES.map((r) => (
                  <tr key={r.item}>
                    <th scope="row">{r.item}</th>
                    <td>{r.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Sources keys={['shogaku', 'onestop']} />
        </Section>
        <Section title="2027年分に向けて、1月から変えること">
          <p>
            2027年分からは、複式簿記でも書面で提出すると控除が55万円から10万円に下がります。e-Tax なら65万円、さらに優良な電子帳簿の保存か請求書データなどの自動連携をすると75万円です。帳簿は1月1日の分から付けるため、年明けに方法を決めておくと後で直さずに済みます。
          </p>
          <Sources keys={['aoiro']} />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <Section title="関連ページ">
          <LinkList
            items={[
              { href: KAKUTEI_HUB_PATH, label: `確定申告（${YEAR}分）の期限と必要な人` },
              { href: FREELANCE_PATH, label: 'フリーランス・個人事業主の手取り計算' },
              { href: taxDetailPath('shohizei'), label: '消費税とインボイスの納税額の計算' },
              { href: FURUSATO_PATH, label: 'ふるさと納税の上限の計算' },
              { href: HOUJINKA_PATH, label: '法人化したときの手取りの比較' },
            ]}
          />
        </Section>
        <AffiliateSection context="freelance" heading="帳簿から e-Tax 提出まで済ませられるサービス" />
      </article>
    ),
  };
};

/* ───────── 年収別のふるさと納税上限 ───────── */

const FURUSATO_PATTERNS: { label: string; overrides: Partial<TaxCalculationInput> }[] = [
  { label: '独身・共働き（扶養なし）', overrides: {} },
  { label: '独身＋iDeCo 月2.3万円', overrides: { deductions: { idecoMonthly: 23_000 } } },
  { label: '夫婦（配偶者控除あり）', overrides: { spouse: { income: 0, elderly: false } } },
  { label: '夫婦＋子2人（中学生以下）', overrides: { spouse: { income: 0, elderly: false }, dependents: { under16: 2 } } },
  { label: '夫婦＋子1人（高校生）', overrides: { spouse: { income: 0, elderly: false }, dependents: { general: 1 } } },
  {
    label: '夫婦＋子2人（高校生＋大学生）',
    overrides: { spouse: { income: 0, elderly: false }, dependents: { general: 1, specific: 1 } },
  },
];

const furusatoNenshuPage = (man: number): PageSpec => {
  const base = baseInput(Math.floor((man * MAN) / 12));
  const rows = FURUSATO_PATTERNS.map((p) => ({ label: p.label, limit: furusatoLimitFor({ ...base, ...p.overrides }) }));
  const single = rows[0].limit;
  const couple = rows[2].limit;
  /** 返礼品は寄附額の3割以下（総務省の基準）。上限いっぱいに寄附したときの返礼品の価値の目安 */
  const gift = Math.floor((single * 0.3) / 100) * 100;
  const path = furusatoNenshuPath(man);
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: 'ふるさと納税の上限目安', path: FURUSATO_PATH },
    { name: `年収${man}万円`, path },
  ];
  const faqs: Faq[] = [
    {
      q: `年収${man}万円のふるさと納税の上限額はいくらですか`,
      a: `東京都・40歳未満・賞与なしの会社員で、独身・共働きは${yen(single)}円、配偶者控除のある夫婦は${yen(couple)}円が目安です。上限までの寄附なら自己負担は2,000円で、残りは所得税と住民税から引かれます。`,
    },
    {
      q: `${YEAR}分のふるさと納税はいつまでに寄附すればよいですか`,
      a: `${YEAR}分の控除の対象は、${YEAR}1月1日から12月31日までに決済した寄附です。ワンストップ特例は寄附先が5自治体以内で確定申告をしない給与所得者が使え、申請書は2027年1月10日必着です。`,
    },
    ONESTOP_FAQ,
    {
      q: '上限額を超えて寄附するとどうなりますか',
      a: '上限を超えた分は控除されず、そのまま自己負担になります。年収が見込みより下がる、iDeCoや医療費控除・住宅ローン控除が増えると上限も下がるため、上限の8〜9割程度にとどめると安全です。',
    },
  ];
  const nearby = neighbors(NENSHU_LIST, man);
  return {
    path,
    title: `年収${man}万円のふるさと納税上限額はいくら？家族構成別の早見表（${YEAR}）｜${SITE_NAME}`,
    description: `年収${man}万円のふるさと納税の控除上限額は、独身・共働きで${yen(single)}円、配偶者控除ありの夫婦で${yen(couple)}円が目安（${YEAR}）。子ども・iDeCoありの場合と、主要4サイトの比較つき。`,
    focus: 'furusato',
    og: { kicker: `ふるさと納税（${YEAR}）`, title: `年収${man}万円のふるさと納税 上限額`, figureLabel: '独身・共働き', figure: `${yen(single)}円`, note: `配偶者控除のある夫婦は ${yen(couple)}円` },
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.8,
    app: {
      ...defaultInputs(man),
      extra: { ...DEFAULT_EXTRA, inputMode: 'annual' },
    },
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`年収${man}万円のふるさと納税 上限額（${YEAR}）`}>
          <p className="intro__lead">
            年収{man}万円の会社員（独身・共働き）が自己負担2,000円で寄附できる上限の目安は
            <strong className="num">{yen(single)}円</strong>
            です。配偶者控除のある夫婦では{yen(couple)}円になります。
            {gift > 2_000 && <>上限いっぱいに寄附すると、返礼品は最大でおよそ{yen(gift)}円相当（寄附額の3割）です。</>}
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title={`年収${man}万円の家族構成別 ふるさと納税上限目安`}>
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>東京都・40歳未満・賞与なしの会社員。住宅ローン控除・医療費控除なし</caption>
              <thead>
                <tr>
                  <th scope="col">家族構成</th>
                  <th scope="col">上限目安</th>
                  <th scope="col">返礼品の目安（3割）</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.label}>
                    <th scope="row">{r.label}</th>
                    <td className="num">{yen(r.limit)}円</td>
                    <td className="num">{yen(Math.floor((r.limit * 0.3) / 100) * 100)}円</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="doc__note">
            16歳未満の子どもは扶養控除の対象ではないため、中学生以下の子がいても上限はほぼ変わりません。iDeCo・医療費控除・住宅ローン控除があると上限は下がります。賞与や控除を入れた正確な額は上の計算機で確かめられます。
          </p>
          <Premise />
        </Section>
        <Section title="寄附するサイトの比較（PR）">
          <CompareCards rows={FURUSATO_PORTALS} specs={[{ label: 'ワンストップ特例', key: 'onestop' }]} placement="furusato-table" />
          <PrOrderNote />
          <p className="doc__note">
            <a href={HIKAKU_FURUSATO_PATH}>ふるさと納税サイト4社の詳しい比較</a>
          </p>
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <Section title="関連ページ">
          <LinkList
            items={[
              ...nearby.map((m) => ({ href: furusatoNenshuPath(m), label: `年収${m}万円のふるさと納税上限` })),
              { href: nenshuPath(man), label: `年収${man}万円の手取り` },
              ...((FAMILY_NENSHU_LIST as readonly number[]).includes(man)
                ? [{ href: familyNenshuPath(man), label: `年収${man}万円の手取りを家族構成別に比較` }]
                : []),
              { href: IDECO_PATH, label: 'iDeCoの節税額シミュレーター' },
              { href: FURUSATO_PATH, label: 'ふるさと納税の上限シミュレーター' },
            ]}
          />
        </Section>
        <AffiliateSection context="furusato" heading="上限額の範囲で寄附できるサイト" />
      </article>
    ),
  };
};

/* ───────── トップ ───────── */

const homeFaqs: Faq[] = [
  {
    q: '手取りとは何ですか',
    a: '額面（総支給額）から、所得税・住民税と、健康保険・厚生年金・雇用保険などの社会保険料を引いた後に受け取る金額です。給与明細の「差引支給額」にあたります。',
  },
  {
    q: '何年の税率で計算していますか',
    a: `${TAX_YEAR_LABEL}の所得税（令和8年分）、その所得にかかる住民税、協会けんぽの令和8年度の都道府県別の健康保険料率、介護保険、2026年4月から始まった子ども・子育て支援金で計算しています。`,
  },
  {
    q: '入れた金額はどこかに送られますか',
    a: '計算はすべてブラウザの中で行い、入れた金額をサーバーに送ることはありません。広告の表示とアクセス解析のための読み込みはありますが、入れた金額や条件は渡しません。条件をリンクで共有するときは、URLの「#」より後ろに入ります。',
  },
  {
    q: '計算の結果は実際の給与明細と一致しますか',
    a: '標準報酬月額の等級や保険料の端数処理は、協会けんぽの保険料額表と同じ扱いにしています。明細の所得税は年末調整の後の年税額を月に割った金額で、毎月の源泉徴収額（月額表）は「計算の前提と途中の数字」に別に出しています。配偶者・扶養・iDeCo・生命保険料・通勤手当・健康保険組合の料率も入れられます。',
  },
];

const HOME_TILES = [
  { href: FURUSATO_PATH, label: 'ふるさと納税', image: 'furusato' },
  { href: KAKUTEI_HUB_PATH, label: '確定申告', image: 'filing' },
  { href: HOUSING_LOAN_PATH, label: '住宅ローン', image: 'house' },
  { href: IDECO_PATH, label: 'iDeCo', image: 'invest' },
  { href: HIKAKU_HUB_PATH, label: '比較', image: 'scale' },
] as const;

/** トップの最初の画面。写真の上に見出し、その下によく使う入り口を写真で並べる */
const HomeHero = ({ children }: { children: ReactNode }) => (
  <div className="hero">
    <picture>
      <source media="(max-width: 640px)" srcSet="/img/desk-s.webp" width={780} height={234} />
      <img src="/img/desk.webp" width={1392} height={560} alt="" className="hero__photo" fetchPriority="high" />
    </picture>
    <div className="hero__body">
      <h1 className="intro__title">給与計算・手取り計算</h1>
      {children}
    </div>
    <nav className="hero__tiles" aria-label="よく使われる計算">
      {HOME_TILES.map((t) => (
        <a key={t.href} href={t.href}>
          <TopicPhoto name={t.image} eager />
          <span>{t.label}</span>
        </a>
      ))}
    </nav>
  </div>
);

const homePage = (): PageSpec => {
  const taxStats = getTaxCatalogStats();
  const taxCategories = getCategorySummaries();
  const localTotal = taxStats.byAuthority.prefectural + taxStats.byAuthority.municipal;
  const catIcon = {
    income: Wallet,
    asset: Home,
    consumption: ShoppingBag,
    other: FileCheck2,
  } as const;

  return {
    path: '/',
    alternates: { ja: '/', en: EN_HOME_PATH, 'zh-Hans': ZH_HOME_PATH, ko: KO_HOME_PATH, vi: VI_HOME_PATH, pt: PT_HOME_PATH },
    title: `給与計算・手取り計算（${YEAR}）｜日本の税金一覧と手取りシミュレーター｜${SITE_NAME}`,
    description: `月給・年収・賞与やフリーランスの売上から、所得税・住民税・社会保険料と手取りを明細の形で計算。${TAX_YEAR_LABEL}の税率・47都道府県に対応。日本に存在する全${taxStats.total}種の税金一覧も確認できます。`,
    jsonLd: [websiteLd(), appLd(), faqLd(homeFaqs)],
    priority: 1,
    app: defaultInputs(30),
    top: (
      <HomeHero>
        <p className="intro__note">
          {TAX_YEAR_LABEL}・47都道府県・フリーランス・普通徴収・各種控除対応。
          <a href={TAXES_PATH} className="inline-link">
            <span>全{taxStats.total}種の税金一覧</span>
            <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </p>
      </HomeHero>
    ),
    bottom: (
      <article className="doc">
        <Section title="目的から選ぶ" id="purpose">
          <TopicCards
            items={[
              { href: SHIENKIN_PATH, title: '年収480万円までの支援金', text: '2027年秋からの新しい給付の額' },
              { href: CHANGE_2027_PATH, title: '2027年に変わること', text: '1月の給料と、食料品の消費税1%' },
              { href: GENSEN_PATH, title: '源泉徴収票の見方', text: '4つの数字で税額と戻る額を確かめる' },
              { href: KAKUTEI_HUB_PATH, title: '確定申告', text: '必要な人と期限、やり方', image: 'filing' },
              { href: IRYOUHI_PATH, title: '医療費控除', text: '戻ってくる税金を計算する' },
              { href: HOUSING_LOAN_PATH, title: '住宅ローン控除', text: '13年間で減る税金を計算する' },
              { href: HOME_BUDGET_PATH, title: '住宅ローンの目安', text: '手取りから、返せる借入額を計算する' },
              { href: KINRI_PATH, title: '金利の一覧', text: '政策金利・預金・住宅ローン・延滞税' },
              { href: KINRI_BANK_PATH, title: '全国の銀行の金利', text: '普通預金と定期1年を地域別に比べる' },
              { href: IDECO_PATH, title: 'iDeCo', text: '60歳までに減る税金を計算する' },
              { href: TENSHOKU_PATH, title: '転職後の手取り', text: '年収が上がると増える額' },
              { href: KABE_PATH, title: '年収の壁', text: '106万円の撤廃後と130万・178万円' },
              { href: QA_PATH, title: 'よくある質問', text: '手取り・税率・期限・金利の一問一答' },
              { href: TAX_CARD_PAY_PATH, title: '税金のカード払い', text: '手数料と還元の損得' },
            ]}
          />
        </Section>
        <Section title="税金の種類から計算する" id="tax-tools">
          <LinkList
            items={[
              { href: taxDetailPath('shotokuzei'), label: '所得税の税率と計算', Icon: Wallet },
              { href: JUMINZEI_PATH, label: '住民税の計算', Icon: Landmark },
              { href: taxDetailPath('shohizei'), label: '消費税の計算', Icon: ShoppingBag },
              { href: taxDetailPath('zoyozei'), label: '贈与税の計算', Icon: Gift },
              { href: taxDetailPath('sozokuzei'), label: '相続税の計算', Icon: Scale },
              { href: taxDetailPath('inshizei'), label: '印紙税の計算', Icon: FileSignature },
              { href: taxDetailPath('jidoshazei-shubetsuwari'), label: '自動車税の計算', Icon: Car },
              { href: taxDetailPath('koteishisanzei'), label: '固定資産税の計算', Icon: Home },
              { href: TAISHOKUKIN_PATH, label: '退職金の税金と手取り', Icon: Briefcase },
              { href: TOUSHI_PATH, label: '株・新NISAの税金', Icon: TrendingUp },
              { href: CRYPTO_TAX_PATH, label: '仮想通貨の税金', Icon: Coins },
              { href: KAKUTEI_PATH, label: '確定申告が必要か30秒判定', Icon: FileCheck2 },
              { href: BONUS_PATH, label: 'ボーナスの手取り', Icon: Wallet },
              { href: FUKUGYO_PATH, label: '副業の税金（20万円ルール）', Icon: Laptop },
              { href: FREELANCE_PATH, label: 'フリーランスの手取り', Icon: Laptop },
              { href: HOUJINKA_PATH, label: '個人事業主の法人化', Icon: Building2 },
              { href: FUTSUCHOSHU_PATH, label: '住民税を別払いにする場合', Icon: Landmark },
              { href: SHINSOTSU_PATH, label: '新卒1年目の手取り', Icon: Briefcase },
            ]}
          />
        </Section>
        <Section title="金額から手取りを探す" id="amounts">
          <Fold title="年収から探す" icon={Wallet}>
            <LinkList items={[300, 400, 500, 600, 700, 800, 1000, 1200, 1500, 2000].map((m) => ({ href: nenshuPath(m), label: `年収${m.toLocaleString('ja-JP')}万円` }))} />
          </Fold>
          <Fold title="月給から探す" icon={Calculator}>
            <LinkList items={[18, 20, 22, 25, 28, 30, 35, 40, 45, 50, 60, 70, 80, 100].map((m) => ({ href: gekkyuPath(m), label: `月給${m}万円` }))} />
          </Fold>
          <Fold title="ほしい手取りから、必要な額面を探す" icon={Coins}>
            <LinkList items={[15, 18, 20, 22, 25, 28, 30, 35, 40].map((m) => ({ href: tedoriPath(m), label: `手取り${m}万円` }))} />
          </Fold>
          <Fold title="独身・夫婦・子ありで比べる" icon={Users}>
            <LinkList items={FAMILY_NENSHU_LIST.map((m) => ({ href: familyNenshuPath(m), label: `年収${m}万円` }))} />
          </Fold>
          <Fold title="都道府県の違いを見る" icon={MapPin}>
            <LinkList
              items={(['東京都', '神奈川県', '大阪府', '愛知県', '埼玉県', '千葉県', '兵庫県', '北海道', '福岡県', '新潟県', '佐賀県'] as const).map((pref) => ({
                href: prefecturePath(pref),
                label: pref,
              }))}
            />
          </Fold>
          <LinkList items={[{ href: HUB_PATH, label: 'すべての月給・年収の手取り早見表' }]} />
        </Section>
        <Section title="日本にあるすべての税金" id="all-taxes">
          <p className="doc__lead">
            国税 <strong className="num">{taxStats.byAuthority.national}</strong>種・地方税{' '}
            <strong className="num">{localTotal}</strong>種（計 <strong className="num">{taxStats.total}</strong>種）を区分別に整理。
          </p>
          <ul className="taxkinds">
            {taxCategories.map((row) => {
              const Icon = catIcon[row.category];
              return (
                <li key={row.category}>
                  <a href={`${TAXES_PATH}?category=${row.category}`}>
                    <Icon size={28} strokeWidth={1.5} aria-hidden="true" />
                    <strong>
                      {row.label}
                      <span className="num">{row.count}種</span>
                    </strong>
                    <span>{row.featured.slice(0, 3).map((tax) => tax.name).join('、')}など</span>
                  </a>
                </li>
              );
            })}
          </ul>
          <p className="doc__note">宿泊税・産業廃棄物税などの法定外税も一覧ページに掲載しています。</p>
          <ul className="links links--authority">
            <li>
              <a href={TAXES_PATH} className="links__primary">
                <BookOpen size={15} strokeWidth={1.75} aria-hidden="true" />
                <span>全{taxStats.total}種の税金一覧</span>
                <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href={`${TAXES_PATH}?authority=national`}>
                <Landmark size={14} strokeWidth={1.75} aria-hidden="true" />
                <span>国税（{taxStats.byAuthority.national}）</span>
              </a>
            </li>
            <li>
              <a href={`${TAXES_PATH}?authority=prefectural`}>
                <Building2 size={14} strokeWidth={1.75} aria-hidden="true" />
                <span>道府県税（{taxStats.byAuthority.prefectural}）</span>
              </a>
            </li>
            <li>
              <a href={`${TAXES_PATH}?authority=municipal`}>
                <MapPin size={14} strokeWidth={1.75} aria-hidden="true" />
                <span>市町村税（{taxStats.byAuthority.municipal}）</span>
              </a>
            </li>
          </ul>
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={homeFaqs} />
        </Section>
        <AffiliateSection context="salary" />
      </article>
    ),
  };
};

/* ───────── 日本のすべての税金一覧 ───────── */

const taxesCatalogPage = (): PageSpec => {
  const stats = getTaxCatalogStats();
  const localTotal = stats.byAuthority.prefectural + stats.byAuthority.municipal;
  const faqs: Faq[] = [
    {
      q: '日本には全部で何種類の税金がありますか',
      a: `法律に定められた法定税目は、国税${stats.byAuthority.national}種・道府県税${stats.byAuthority.prefectural}種・市町村税${stats.byAuthority.municipal}種の合計${stats.total}種です（課税停止中の地価税・特別土地保有税と、2026年3月末に廃止された自動車税・軽自動車税の環境性能割を含みます。除くと${stats.active}種です）。このほか自治体が条例で独自に設ける法定外税（宿泊税など）があります。`,
    },
    {
      q: '国税と地方税の違いは何ですか',
      a: '国税は国に納める税金（所得税・消費税・法人税など）、地方税は都道府県や市区町村に納める税金（住民税・固定資産税・自動車税など）です。なお、森林環境税は国税ですが、市町村が個人住民税と併せて徴収します。',
    },
    {
      q: '普通税と目的税の違いは何ですか',
      a: '普通税は使い道が特定されない一般財源となる税金です。目的税は復興財源や都市計画、温泉地の観光振興、国民健康保険など、あらかじめ特定の使い道が決められている税金です。',
    },
    {
      q: '税金と社会保険料（健康保険・厚生年金など）はどう違いますか',
      a: '税金は国や自治体の財源として法律に基づき徴収されるお金で、社会保険料は医療・年金・介護・雇用などの給付を受けるための保険料です。なお国民健康保険は、自治体によって「国民健康保険税」（目的税）または「国民健康保険料」のどちらかの方式を採っています。',
    },
  ];
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '日本の税金一覧', path: TAXES_PATH },
  ];

  return {
    path: TAXES_PATH,
    alternates: { ja: TAXES_PATH, en: EN_TAXES_PATH },
    title: `日本に存在するすべての税金一覧（全${stats.total}種・${YEAR}）｜国税・地方税の分類と税率目安｜${SITE_NAME}`,
    description: `日本にある国税${stats.byAuthority.national}種・地方税${localTotal}種（計${stats.total}種）の法定税目と、宿泊税などの法定外税を一覧で整理。国税/地方税・所得/資産/消費・個人/法人・キーワードで絞り込めます。`,
    jsonLd: [
      breadcrumbLd(crumbs),
      taxCatalogLd(),
      datasetLd(`日本の税金の一覧（${YEAR}）`, `日本の法定税目${stats.total}種の区分、税率の目安、概要、公式の出典。`, TAXES_PATH, DATA_FILES.taxes, ['税目', '国税・地方税', '状態', '税率の目安']),
      faqLd(faqs),
    ],
    priority: 0.9,
    catalog: true,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[1].name }]} />
        <Intro title={`日本に存在するすべての税金一覧（${YEAR}）`}>
          <p className="intro__lead">
            日本の法律で定められている国税<strong className="num">{stats.byAuthority.national}種</strong>・地方税
            <strong className="num">{localTotal}種</strong>の計<strong className="num">{stats.total}種</strong>
            を一覧にまとめています（課税停止中{stats.suspended}種と、2026年3月末に廃止された{stats.abolished}種を含む）。国税・地方税、課税の区分、納税者、身近な場面で絞り込めます。
          </p>
          <p className="intro__note">
            「計算する」が付いている税目は、そのまま<a href="/">手取り計算</a>や<a href={FREELANCE_PATH}>フリーランス計算</a>で金額を試算できます。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <DataLink files={[{ href: DATA_FILES.taxes, label: '日本の税金の一覧と税率' }]} />
        <Section title="自治体が独自に設ける法定外税">
          <p>
            上の表にある法定税目のほか、都道府県や市区町村は総務大臣の同意を得て条例で独自の「法定外税（法定外普通税・法定外目的税）」を設けることができます。代表的なものは次のとおりです。
          </p>
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <caption>主な法定外税の例</caption>
              <thead>
                <tr>
                  <th scope="col">税目名</th>
                  <th scope="col">課税主体</th>
                  <th scope="col">概要</th>
                  <th scope="col">導入自治体の例</th>
                </tr>
              </thead>
              <tbody>
                {NON_STATUTORY_TAX_EXAMPLES.map((ex) => (
                  <tr key={ex.name}>
                    <th scope="row">{ex.name}</th>
                    <td>{ex.level}</td>
                    <td>{ex.summary}</td>
                    <td>{ex.examples}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="日本の税金の分類">
          <p>
            日本の税金は「どこに納めるか（国税・道府県税・市町村税）」「何にかかるか（所得・資産・消費・流通など）」「使い道が決まっているか（普通税・目的税）」の3つの軸で整理されます。給与明細に載るのは所得税・復興特別所得税・住民税（道府県民税と市町村民税）・森林環境税ですが、日々の買い物や住まい、車、相続、事業などを通じて多くの税金が関わります。
          </p>
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <Section title="出典と関連ページ">
          <p className="doc__note">
            出典：財務省「わが国の税制の概要」「国税・地方税の体系」、総務省「地方税制度」、国税庁「タックスアンサー」。税率・特例措置は改正により変わることがあります。
          </p>
          <LinkList
            items={[
              { href: '/', label: '給与・手取り計算に戻る' },
              { href: FREELANCE_PATH, label: 'フリーランス・個人事業主の手取り計算' },
              { href: HUB_PATH, label: '月給・年収別の手取り早見表' },
              { href: METHOD_PATH, label: '計算の方法と出典' },
            ]}
          />
        </Section>
      </article>
    ),
  };
};

/* ───────── 個別税目ページ（/zeikin/{slug}/） ───────── */

const TOOL_BY_SLUG: Partial<Record<string, TaxToolId>> = {
  shohizei: 'shohizei',
  'chiho-shohizei': 'shohizei',
  zoyozei: 'zoyozei',
  sozokuzei: 'sozokuzei',
  inshizei: 'inshizei',
  'jidoshazei-shubetsuwari': 'jidoshazei-shubetsuwari',
  koteishisanzei: 'koteishisanzei',
  toshikeikakuzei: 'koteishisanzei',
  'fudosan-shutokuzei': 'fudosan-shutokuzei',
  'toroku-menkyozei': 'toroku-menkyozei',
};

const TaxToolQuickTable = ({ tool }: { tool: TaxToolId }) => {
  if (tool === 'shohizei') {
    const amounts = [1000, 3000, 5000, 10000, 30000, 50000, 100000, 500000, 1000000];
    return (
      <Section title="消費税の金額別早見表（10%・8%・1%）">
        <div className="doc__scroll">
          <table className="doc__table">
            <caption>税抜金額ごとの消費税額と税込金額</caption>
            <thead>
              <tr>
                <th scope="col">税抜金額</th>
                <th scope="col">10%の消費税</th>
                <th scope="col">10%税込</th>
                <th scope="col">8%の消費税</th>
                <th scope="col">8%税込</th>
                <th scope="col">1%税込</th>
              </tr>
            </thead>
            <tbody>
              {amounts.map((a) => {
                const r10 = calculateConsumptionTax(a, 0.1, 'exclusive');
                const r8 = calculateConsumptionTax(a, 0.08, 'exclusive');
                return (
                  <tr key={a}>
                    <th scope="row" className="num">{yen(a)}円</th>
                    <td className="num">{yen(r10.taxAmount)}円</td>
                    <td className="num">{yen(r10.taxIncluded)}円</td>
                    <td className="num">{yen(r8.taxAmount)}円</td>
                    <td className="num">{yen(r8.taxIncluded)}円</td>
                    <td className="num">{yen(calculateConsumptionTax(a, 0.01, 'exclusive').taxIncluded)}円</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p>
          食料品と飲み物は、2027年4月1日から2029年3月31日まで8%から1%に下がります。外食とお酒は10%のままです。家計の差は<a href={CHANGE_2027_PATH}>2027年に変わること</a>で計算できます。
        </p>
        <Sources keys={['food1']} />
      </Section>
    );
  }
  if (tool === 'zoyozei') {
    const amounts = [110, 200, 300, 500, 700, 1000, 1500, 2000, 3000];
    return (
      <Section title="贈与税の金額別早見表（暦年課税）">
        <div className="doc__scroll">
          <table className="doc__table">
            <caption>年間贈与額ごとの特例贈与・一般贈与の税額</caption>
            <thead>
              <tr>
                <th scope="col">年間贈与額</th>
                <th scope="col">特例贈与（親→18歳以上）</th>
                <th scope="col">一般贈与</th>
              </tr>
            </thead>
            <tbody>
              {amounts.map((m) => {
                const sp = calculateGiftTax(m * MAN, 'special');
                const gen = calculateGiftTax(m * MAN, 'general');
                return (
                  <tr key={m}>
                    <th scope="row" className="num">{m.toLocaleString('ja-JP')}万円</th>
                    <td className="num">{yen(sp.taxAmount)}円</td>
                    <td className="num">{yen(gen.taxAmount)}円</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Section>
    );
  }
  if (tool === 'sozokuzei') {
    const estates = [5000, 6000, 8000, 10000, 15000, 20000, 30000];
    return (
      <Section title="相続税の遺産額別早見表（配偶者＋子2人）">
        <div className="doc__scroll">
          <table className="doc__table">
            <caption>法定相続人3人（基礎控除4,800万円）の場合の相続税目安</caption>
            <thead>
              <tr>
                <th scope="col">遺産総額</th>
                <th scope="col">軽減前の総額</th>
                <th scope="col">配偶者軽減後の納付目安</th>
              </tr>
            </thead>
            <tbody>
              {estates.map((m) => {
                const r = calculateInheritanceTax(m * MAN, true, 2);
                return (
                  <tr key={m}>
                    <th scope="row" className="num">{m.toLocaleString('ja-JP')}万円</th>
                    <td className="num">{yen(r.totalTaxBeforeSpouseRelief)}円</td>
                    <td className="num">{yen(r.estimatedTotalTax)}円</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Section>
    );
  }
  if (tool === 'inshizei') {
    const amounts = [30000, 100000, 1000000, 2000000, 5000000, 10000000, 50000000, 100000000];
    return (
      <Section title="印紙税の記載金額別早見表">
        <div className="doc__scroll">
          <table className="doc__table">
            <caption>領収書（第17号）と不動産売買・請負契約書（軽減税率）の収入印紙額</caption>
            <thead>
              <tr>
                <th scope="col">記載金額</th>
                <th scope="col">領収書</th>
                <th scope="col">不動産売買・請負（軽減）</th>
                <th scope="col">金銭消費貸借</th>
              </tr>
            </thead>
            <tbody>
              {amounts.map((a) => (
                <tr key={a}>
                  <th scope="row" className="num">{yen(a)}円</th>
                  <td className="num">{yen(calculateStampDuty(a, 'receipt').stampTax)}円</td>
                  <td className="num">{yen(calculateStampDuty(a, 'real-estate').stampTax)}円</td>
                  <td className="num">{yen(calculateStampDuty(a, 'loan').stampTax)}円</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    );
  }
  if (tool === 'jidoshazei-shubetsuwari') {
    const bands = Object.keys(ENGINE_BAND_LABELS) as EngineBand[];
    return (
      <Section title="排気量別の自動車税の早見表">
        <div className="doc__scroll">
          <table className="doc__table">
            <caption>自家用乗用車の排気量・登録時期ごとの年額</caption>
            <thead>
              <tr>
                <th scope="col">総排気量</th>
                <th scope="col">2019年10月以降</th>
                <th scope="col">2019年9月以前</th>
                <th scope="col">13年超（重課）</th>
              </tr>
            </thead>
            <tbody>
              {bands.map((b) => (
                <tr key={b}>
                  <th scope="row">{ENGINE_BAND_LABELS[b]}</th>
                  <td className="num">{yen(calculateCarTax(b, 'new-era').annualTax)}円</td>
                  <td className="num">{yen(calculateCarTax(b, 'old-era').annualTax)}円</td>
                  <td className="num">{yen(calculateCarTax(b, 'over-13y').annualTax)}円</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    );
  }
  if (tool !== 'koteishisanzei') return null;
  const vals = [
    [1000, 1000],
    [1500, 1200],
    [2000, 1500],
    [3000, 2000],
    [5000, 2500],
  ] as const;
  return (
    <Section title="評価額別の固定資産税・都市計画税早見表">
      <div className="doc__scroll">
        <table className="doc__table">
          <caption>小規模住宅用地（200㎡以下）・市街化区域の年間合計目安</caption>
          <thead>
            <tr>
              <th scope="col">土地 / 家屋評価額</th>
              <th scope="col">固定資産税</th>
              <th scope="col">都市計画税</th>
              <th scope="col">年間合計</th>
            </tr>
          </thead>
          <tbody>
            {vals.map(([l, b]) => {
              const r = calculatePropertyTax({
                landValue: l * MAN,
                buildingValue: b * MAN,
                isResidentialLand: true,
                isNewBuilding: false,
                inUrbanizationArea: true,
              });
              return (
                <tr key={`${l}-${b}`}>
                  <th scope="row" className="num">土地{l}万 / 家屋{b}万</th>
                  <td className="num">{yen(r.fixedAssetTax)}円</td>
                  <td className="num">{yen(r.cityPlanningTax)}円</td>
                  <td className="num">{yen(r.totalAnnualTax)}円</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Section>
  );
};

/* ───────── ボーナス・年収の壁・副業の専用ページ ───────── */

const bonusPage = (): PageSpec => {
  const bonuses = [20, 30, 40, 50, 60, 80, 100, 150, 200];
  const baseNoBonus = calcGekkyu(30).employee;
  const faqs: Faq[] = [
    {
      q: 'ボーナス（賞与）の手取りは額面の何割くらいですか',
      a: '月給30万円・40歳未満の会社員の場合、賞与から健康保険・厚生年金・雇用保険と所得税が引かれ、手取りは額面のおおむね75%〜80%前後になります。',
    },
    {
      q: 'ボーナスから住民税は引かれますか',
      a: '住民税は毎月の給与から12回に分けて天引きされるため、ボーナスからは引かれません。ただし翌年度の住民税の計算対象にはボーナスも含まれます。',
    },
    {
      q: 'ボーナスの社会保険料に上限はありますか',
      a: '厚生年金は1回の賞与につき150万円、健康保険・介護保険は年度の累計573万円が上限です。上限を超える部分には社会保険料がかかりません。',
    },
  ];
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '手取り早見表', path: HUB_PATH },
    { name: 'ボーナスの手取り計算', path: BONUS_PATH },
  ];

  return {
    path: BONUS_PATH,
    title: `ボーナス（賞与）の手取り計算と早見表（${YEAR}）｜いくら引かれるか試算｜${SITE_NAME}`,
    description: `ボーナス（賞与）20万〜200万円の手取り早見表とシミュレーター（${YEAR}）。健康保険・厚生年金・雇用保険・所得税の内訳と手取り率を給与明細の形で計算します。`,
    jsonLd: [
      breadcrumbLd(crumbs),
      toolAppLd('ZEIKIN ボーナス手取り計算', BONUS_PATH, 'ボーナス（賞与）から社会保険料・所得税と手取りを計算します。'),
      faqLd(faqs),
    ],
    priority: 0.9,
    app: defaultInputs(30, 60),
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`ボーナス（賞与）の手取り計算と早見表（${YEAR}）`}>
          <p className="intro__lead">
            賞与からは健康保険・厚生年金・雇用保険と所得税が引かれ、住民税は天引きされません。下の計算機で月給と年間賞与を入れると、賞与込みの年間手取りと内訳が出ます。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="年間賞与額ごとの手取り増減早見表（月給30万円ベース）">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>月給30万円・東京都・40歳未満・扶養なしで年間賞与を変えた場合の増加手取り</caption>
              <thead>
                <tr>
                  <th scope="col">年間賞与</th>
                  <th scope="col">賞与による手取り増</th>
                  <th scope="col">賞与の手取り率</th>
                  <th scope="col">年間の手取り合計</th>
                </tr>
              </thead>
              <tbody>
                {bonuses.map((b) => {
                  const r = calcGekkyu(30, { annualBonus: b * MAN }).employee;
                  const diff = r.takeHome.annual - baseNoBonus.takeHome.annual;
                  return (
                    <tr key={b}>
                      <th scope="row" className="num">{b}万円</th>
                      <td className="num">{yen(diff)}円</td>
                      <td className="num">{takeHomeRate(diff, b * MAN)}%</td>
                      <td className="num">{yen(r.takeHome.annual)}円</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Premise />
        </Section>
        <Section title="ボーナス1回の額ごとの手取り">
          <LinkList items={BONUS_AMOUNT_LIST.map((m) => ({ href: bonusAmountPath(m), label: `ボーナス${m}万円の手取り` }))} />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
      </article>
    ),
  };
};

const kabePage = (): PageSpec => {
  const walls = [
    { wall: '週20時間の壁（旧106万円の壁）', target: '社会保険（従業員51人以上の会社など）', detail: '週20時間以上働くと、年収に関係なく勤務先の健康保険・厚生年金に入る（学生などを除く）。月8.8万円以上という条件は2026年10月1日に撤廃。' },
    { wall: '119万円の壁（2026年の収入）', target: '住民税', detail: '東京23区などで扶養する家族がいない人は、年収119万円を超えると住民税がかかる。地域によって約112万円から。' },
    { wall: '130万円の壁', target: '社会保険（扶養）', detail: '配偶者などの社会保険の扶養から外れ、自身で国民健康保険・国民年金または勤務先の社会保険に加入。' },
    { wall: '136万円の壁（2026年の収入）', target: '家族の税金（扶養控除・配偶者控除）', detail: '扶養されている人の年収が136万円を超えると、家族が受ける控除が変わる。配偶者は、超えても配偶者特別控除で段階的に減る。' },
    { wall: '178万円の壁（令和8年分）', target: '所得税', detail: '給与所得控除（最低74万円）＋基礎控除（104万円）＝178万円以下は所得税が非課税。' },
  ];
  const faqs: Faq[] = [
    {
      q: '2026年（令和8年）の所得税の壁はいくらですか',
      a: '令和8年分の所得税では、給与所得控除の最低額が74万円、基礎控除（合計所得489万円以下）が104万円となり、合計178万円以下であれば所得税がかかりません。',
    },
    {
      q: '106万円の壁はなくなったのですか',
      a: '月8.8万円（年収約106万円）以上という条件は、2026年10月1日に撤廃されました。いまは、従業員51人以上の会社などで週20時間以上働くと、年収に関係なく社会保険に入ります。会社の規模の条件も、2027年10月に36人以上へ広がり、2035年10月までに段階的になくなります。',
    },
    {
      q: '社会保険に入ると手取りは減りますか',
      a: '保険料を払う分、毎月の手取りは減ります。その代わり、将来の厚生年金が増え、病気で休んだときの傷病手当金なども受けられます。上の計算機で社会保険のあり・なしを切り替えて、減る額を確かめられます。',
    },
  ];
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '手取り早見表', path: HUB_PATH },
    { name: '年収の壁（2026年）', path: KABE_PATH },
  ];

  return {
    path: KABE_PATH,
    title: `年収の壁の一覧（${YEAR}）｜106万円の壁の撤廃後と、119万・130万・178万円の違い｜${SITE_NAME}`,
    description: `106万円の壁（月8.8万円の条件）は2026年10月1日に撤廃。いまの基準は週20時間です。住民税119万円、扶養130万円・136万円、所得税178万円の違いと、社会保険に入ると手取りがいくら減るかを計算できます。`,
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.9,
    app: { ...defaultInputs(15), hasSocialInsurance: true },
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`年収の壁の一覧と手取りの比較（${YEAR}）`}>
          <p className="intro__lead">
            「106万円の壁」と呼ばれた月8.8万円の条件は、2026年10月1日に撤廃されました。いまの社会保険の基準は週20時間です。所得税がかかり始める年収は178万円です。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="2026年（令和8年）の主な年収の壁一覧">
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <caption>税金と社会保険の主な年収の壁</caption>
              <thead>
                <tr>
                  <th scope="col">壁の目安</th>
                  <th scope="col">関わる制度</th>
                  <th scope="col">内容</th>
                </tr>
              </thead>
              <tbody>
                {walls.map((w) => (
                  <tr key={w.wall}>
                    <th scope="row">{w.wall}</th>
                    <td>{w.target}</td>
                    <td>{w.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="106万円の壁の撤廃で変わったこと">
          <ul>
            <li>変わったこと：週20時間以上働く人は、月収が8.8万円に届かなくても、勤務先の社会保険に入る。</li>
            <li>変わらないこと：週20時間以上、従業員51人以上の会社、学生でない、2か月を超えて働く見込み、という条件。</li>
            <li>これから変わること：会社の規模の条件が、2027年10月に36人以上、2029年10月に21人以上、2032年10月に11人以上へ広がり、2035年10月になくなる。</li>
            <li>130万円の壁との違い：小さな会社で働く人や週20時間未満の人も、年収130万円以上になると家族の扶養から外れ、自分で国民健康保険と国民年金を払う。</li>
          </ul>
          <Sources keys={['chinginTeppai', 'tekiyoKakudai', 'juminzei2027']} />
        </Section>
        <Section title="年収の壁をやわらげる支援金（2027年秋から）">
          <p>
            自分で社会保険に入って手取りが減る年収112万〜169万円の人にも、就業者負担軽減支援金が満額（2027・2028年度は年2.5万円程度）になる加算が付く案です。配偶者の扶養に入ったままの人は対象になりません。
          </p>
          <LinkList items={[{ href: SHIENKIN_PATH, label: '支援金がいくらもらえるかを年収で計算する' }]} />
        </Section>
        <Section title="時給ごとの月収と手取り">
          <LinkList items={JIKYU_LIST.map((w) => ({ href: jikyuPath(w), label: `時給${w.toLocaleString('ja-JP')}円` }))} />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
      </article>
    ),
  };
};

const fukugyoPage = (): PageSpec => {
  const faqs: Faq[] = [
    {
      q: '副業の所得が20万円以下なら税金はかかりませんか',
      a: '給与所得以外の所得（売上−経費）が年20万円以下であれば所得税の確定申告は不要ですが、住民税の申告は必要です。また医療費控除やふるさと納税で確定申告をする場合は、20万円以下の副業所得も併せて申告します。',
    },
    {
      q: '副業分の住民税だけ自分で納付（普通徴収）できますか',
      a: '事業所得・雑所得の副業であれば、確定申告書の「住民税・事業税に関する事項」で「自分で納付（普通徴収）」を選ぶことで、副業分の住民税を自宅に届く納付書で別払いできます。',
    },
  ];
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: 'フリーランス計算', path: FREELANCE_PATH },
    { name: '副業の税金計算', path: FUKUGYO_PATH },
  ];

  return {
    path: FUKUGYO_PATH,
    title: `副業の税金計算（20万円ルール・住民税普通徴収）（${YEAR}）｜${SITE_NAME}`,
    description: `会社員の副業（事業所得・雑所得）にかかる所得税・住民税のしくみと20万円ルール、住民税を自分で納付（普通徴収）する方法を解説。計算機で税額を試算できます。`,
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.8,
    app: {
      ...defaultInputs(30),
      extra: { ...DEFAULT_EXTRA, residentTaxPayment: 'ordinary' },
    },
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`副業の税金計算と20万円ルール（${YEAR}）`}>
          <p className="intro__lead">
            副業の税金は「売上 − 経費 ＝ 所得」に対してかかります。下の計算機では本業と合わせた年収や、フリーランス切替での事業所得・経費・住民税普通徴収を試算できます。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="副業で押さえるべき3つのポイント">
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <caption>副業と税金の基本ルール</caption>
              <thead>
                <tr>
                  <th scope="col">項目</th>
                  <th scope="col">ルール</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">所得税の確定申告</th>
                  <td>給与以外の副業所得（売上−経費）が年20万円超で確定申告が必要。</td>
                </tr>
                <tr>
                  <th scope="row">住民税の申告</th>
                  <td>20万円以下でも住民税は課税対象。市区町村へ住民税申告を行う。</td>
                </tr>
                <tr>
                  <th scope="row">住民税の納付方法</th>
                  <td>雑所得・事業所得なら「自分で納付（普通徴収）」を選択可能（給与所得の副業は原則特別徴収）。</td>
                </tr>
              </tbody>
            </table>
          </div>
          <LinkList
            items={[
              { href: KAKUTEI_HUB_PATH, label: `確定申告（${YEAR}分）の期限とやり方` },
              { href: kakuteiFukugyoPath(50), label: '副業で年50万円稼いだときの税金' },
              { href: FUTSUCHOSHU_PATH, label: '住民税を普通徴収（別払い）にする場合' },
              { href: FREELANCE_PATH, label: 'フリーランス・個人事業主の税金計算' },
              { href: taxDetailPath('shohizei'), label: '消費税・インボイス2割特例の計算' },
            ]}
          />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <AffiliateSection context="freelance" heading="副業・確定申告に役立つサービス" />
      </article>
    ),
  };
};

/* ───────── Global English Pages (/en/, /en/taxes/, /en/salary-{N}m/) ───────── */

const EN_AUTHORITY: Record<TaxItem['authority'], string> = {
  national: 'National Tax',
  prefectural: 'Prefectural Tax',
  municipal: 'Municipal Tax',
};

const EN_CATEGORY: Record<TaxItem['category'], string> = {
  income: 'Income',
  asset: 'Asset / Property',
  consumption: 'Consumption',
  other: 'Transaction / Other',
};

const enHomePage = (): PageSpec => {
  const taxStats = getTaxCatalogStats();
  const faqs: Faq[] = [
    {
      q: 'How much take-home pay do you get on a 5 million JPY salary in Japan (2026)?',
      a: `For a single employee under age 40 in Tokyo with no bonus, an annual salary of 5,000,000 JPY yields approximately ${yen(calcNenshu(500).employee.takeHome.annual)} JPY per year (about ${yen(calcNenshu(500).employee.takeHome.monthly)} JPY/month), or ${takeHomeRate(calcNenshu(500).employee.takeHome.annual, calcNenshu(500).employee.grossIncome.annual)}% of gross pay.`,
    },
    {
      q: 'Do newcomers to Japan pay resident tax in their first year?',
      a: 'No. Japanese resident tax (住民税, roughly 10% of taxable income) is assessed based on the previous calendar year income. New residents arriving in Japan do not pay resident tax in their first year; billing starts in June of the second year.',
    },
    {
      q: 'What is included in Japanese social insurance (Shakai Hoken)?',
      a: 'Full-time employees in Japan pay Health Insurance (prefecture-specific Kyokai Kenpo rate, 9.85% split 50/50 in Tokyo for 2026), Employees Pension (18.3% split 50/50), Employment Insurance (0.5% employee), Nursing Care Insurance (ages 40-64), and the Child & Childcare Support contribution starting April 2026.',
    },
    {
      q: 'How many taxes exist in Japan?',
      a: `Japan has ${taxStats.total} statutory taxes (${taxStats.byAuthority.national} national taxes, ${taxStats.byAuthority.prefectural} prefectural taxes, and ${taxStats.byAuthority.municipal} municipal taxes), plus local non-statutory taxes such as accommodation taxes.`,
    },
  ];

  const desc = `Free 2026 Japan salary, take-home pay & income tax calculator for expats and employees. Exact 47-prefecture social insurance, resident tax, and all ${taxStats.total} Japanese taxes.`;

  return {
    path: EN_HOME_PATH,
    lang: 'en',
    alternates: { ja: '/', en: EN_HOME_PATH, 'zh-Hans': ZH_HOME_PATH, ko: KO_HOME_PATH, vi: VI_HOME_PATH, pt: PT_HOME_PATH },
    title: `Japan Salary & Take-Home Pay Calculator (${YEAR_NUM})｜Income Tax & All Taxes｜${SITE_NAME}`,
    description: desc,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: `${SITE_NAME} Japan Salary & Tax Calculator`,
        url: absoluteUrl(EN_HOME_PATH),
        applicationCategory: 'FinanceApplication',
        operatingSystem: 'Web',
        inLanguage: 'en',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'JPY' },
        description: desc,
      },
      faqLd(faqs),
    ],
    priority: 1,
    app: defaultInputs(42),
    top: (
      <Intro title={`Japan Salary & Take-Home Pay Calculator (${YEAR_NUM})`}>
        <p className="intro__lead">
          Calculate your 2026 Japanese take-home pay, income tax, resident tax, and social insurance (Tokyo & all 47
          prefectures). The numbers you enter are calculated in your browser and never sent to our servers.
        </p>
        <p className="intro__note">
          Explore the <a href={EN_TAXES_PATH}>complete list of all {taxStats.total} taxes in Japan</a> or jump to common
          annual salary tables below.
        </p>
      </Intro>
    ),
    bottom: (
      <article className="doc">
        <Section title="Japan Annual Salary Take-Home Pay Table (2026, Tokyo)">
          <p>
            Single employee under age 40, Kyokai Kenpo (Tokyo), no dependents, paid equally over 12 months. Click any
            salary for the full tax and social insurance breakdown.
          </p>
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>2026 Japan net salary reference (JPY)</caption>
              <thead>
                <tr>
                  <th scope="col">Annual Gross</th>
                  <th scope="col">Annual Take-Home</th>
                  <th scope="col">Monthly Take-Home</th>
                  <th scope="col">Net Rate</th>
                </tr>
              </thead>
              <tbody>
                {EN_SALARY_LIST.map((m) => {
                  const e = calcNenshu(m * 100).employee;
                  return (
                    <tr key={m}>
                      <th scope="row">
                        <a href={enSalaryPath(m)}>{m}M JPY</a>
                      </th>
                      <td className="num">{yen(e.takeHome.annual)} JPY</td>
                      <td className="num">{yen(e.takeHome.monthly)} JPY</td>
                      <td className="num">{takeHomeRate(e.takeHome.annual, e.grossIncome.annual)}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="Explore All Taxes in Japan">
          <LinkList
            items={[
              { href: EN_TAXES_PATH, label: `All ${taxStats.total} Taxes in Japan (English Directory)` },
              { href: taxDetailPath('shohizei'), label: 'Consumption Tax Calculator (10% / 8%)' },
              { href: taxDetailPath('zoyozei'), label: 'Gift Tax Calculator' },
              { href: taxDetailPath('sozokuzei'), label: 'Inheritance Tax Calculator' },
              { href: taxDetailPath('koteishisanzei'), label: 'Fixed Asset / Property Tax Calculator' },
            ]}
          />
        </Section>
        <Section title="Frequently Asked Questions">
          <FaqList faqs={faqs} />
        </Section>
        <AffiliateSection context="global-en" />
      </article>
    ),
  };
};

const enTaxesPage = (): PageSpec => {
  const stats = getTaxCatalogStats();
  const crumbs = [
    { name: `${SITE_NAME} (EN)`, path: EN_HOME_PATH },
    { name: 'All Taxes in Japan', path: EN_TAXES_PATH },
  ];

  return {
    path: EN_TAXES_PATH,
    lang: 'en',
    alternates: { ja: TAXES_PATH, en: EN_TAXES_PATH },
    title: `Complete List of All ${stats.total} Taxes in Japan (${YEAR_NUM})｜National & Local｜${SITE_NAME}`,
    description: `All ${stats.total} statutory taxes in Japan (${stats.byAuthority.national} national, ${stats.byAuthority.prefectural} prefectural, ${stats.byAuthority.municipal} municipal) plus local hotel taxes explained.`,
    jsonLd: [
      breadcrumbLd(crumbs),
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: `Complete List of All ${stats.total} Taxes in Japan (${YEAR_NUM})`,
        url: absoluteUrl(EN_TAXES_PATH),
        inLanguage: 'en',
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: JAPAN_TAXES.length,
          itemListElement: JAPAN_TAXES.map((tax, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: `${tax.name} (${tax.slug})`,
            url: absoluteUrl(taxDetailPath(tax.slug)),
          })),
        },
      },
    ],
    priority: 0.9,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[1].name }]} />
        <Intro title={`Complete List of All ${stats.total} Taxes in Japan (${YEAR_NUM})`}>
          <p className="intro__lead">
            Japan levies {stats.byAuthority.national} national taxes, {stats.byAuthority.prefectural} prefectural taxes,
            and {stats.byAuthority.municipal} municipal taxes ({stats.total} statutory taxes total), plus local
            non-statutory taxes such as Tokyo/Kyoto accommodation taxes.
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="All Statutory Taxes in Japan">
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <caption>National, Prefectural, and Municipal Taxes in Japan (2026)</caption>
              <thead>
                <tr>
                  <th scope="col">Tax Name (JP / Slug)</th>
                  <th scope="col">Level</th>
                  <th scope="col">Category</th>
                  <th scope="col">Rate / Summary</th>
                </tr>
              </thead>
              <tbody>
                {JAPAN_TAXES.map((tax) => (
                  <tr key={tax.slug}>
                    <th scope="row">
                      <a href={taxDetailPath(tax.slug)}>{tax.name}</a>
                      <span className="catalog__kana">{tax.slug}</span>
                    </th>
                    <td>{EN_AUTHORITY[tax.authority]}</td>
                    <td>{EN_CATEGORY[tax.category]}</td>
                    <td>
                      {tax.rateSummary}
                      {tax.status === 'suspended' ? ' (Suspended)' : tax.status === 'abolished' ? ' (Abolished on March 31, 2026)' : ''}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="doc__note">
            Source: Ministry of Finance Japan (MOF), Ministry of Internal Affairs and Communications (MIC), National Tax Agency (NTA).
          </p>
        </Section>
        <AffiliateSection context="global-en" />
      </article>
    ),
  };
};

const enSalaryPage = (million: number): PageSpec => {
  const man = million * 100;
  const r = calcNenshu(man);
  const e = r.employee;
  const { tax, insurance } = splitDeductions(e, 'annual');
  const rate = takeHomeRate(e.takeHome.annual, e.grossIncome.annual);
  const path = enSalaryPath(million);
  const crumbs = [
    { name: `${SITE_NAME} (EN)`, path: EN_HOME_PATH },
    { name: `${million}M JPY Salary`, path },
  ];
  const faqs: Faq[] = [
    {
      q: `What is the take-home pay for a ${million} million yen salary in Japan in 2026?`,
      a: `For a single employee under 40 in Tokyo with no bonus, a ${million},000,000 JPY annual salary yields ${yen(e.takeHome.annual)} JPY net per year (${yen(e.takeHome.monthly)} JPY per month), which is ${rate}% of gross pay.`,
    },
    {
      q: `How much tax and social insurance is deducted on ${million}M JPY?`,
      a: `Total annual deductions are ${yen(e.totalTax.annual)} JPY: ${yen(tax)} JPY in income and resident taxes, and ${yen(insurance)} JPY in social insurance (health, pension, employment, childcare support).`,
    },
  ];

  return {
    path,
    lang: 'en',
    alternates: { ja: nenshuPath(man), en: path, 'zh-Hans': zhSalaryPath(million), ko: koSalaryPath(million) },
    title: `${million} Million Yen Salary in Japan: Take-Home Pay & Tax (${YEAR_NUM})｜${SITE_NAME}`,
    description: `${million}M JPY salary in Japan (${YEAR_NUM}, Tokyo): ${yen(e.takeHome.annual)} JPY/year net (${yen(e.takeHome.monthly)} JPY/month, ${rate}%). Full income tax, resident tax & social insurance breakdown.`,
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.8,
    app: annualInputs(man),
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[1].name }]} />
        <Intro title={`${million} Million Yen Salary in Japan — Take-Home Pay (${YEAR_NUM})`}>
          <p className="intro__lead">
            On a gross salary of <strong>{million},000,000 JPY</strong> in Tokyo (under 40, single, no bonus), your net
            take-home pay is <strong className="num">{yen(e.takeHome.annual)} JPY/year</strong> ({yen(e.takeHome.monthly)}{' '}
            JPY/month, {rate}%).
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title={`Annual & Monthly Breakdown (${million}M JPY)`}>
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>Tokyo, under 40, Kyokai Kenpo, 2026 tax rates (JPY)</caption>
              <thead>
                <tr>
                  <th scope="col">Item</th>
                  <th scope="col">Monthly</th>
                  <th scope="col">Annual</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Gross Salary</th>
                  <td className="num">{yen(e.grossIncome.monthly)}</td>
                  <td className="num">{yen(e.grossIncome.annual)}</td>
                </tr>
                <tr>
                  <th scope="row">Income Tax (National)</th>
                  <td className="num">{yen(e.incomeTax.monthly)}</td>
                  <td className="num">{yen(e.incomeTax.annual)}</td>
                </tr>
                <tr>
                  <th scope="row">Resident Tax (Local)</th>
                  <td className="num">{yen(e.residentTax.monthly)}</td>
                  <td className="num">{yen(e.residentTax.annual)}</td>
                </tr>
                <tr>
                  <th scope="row">Health Insurance</th>
                  <td className="num">{yen(e.healthInsurance.monthly)}</td>
                  <td className="num">{yen(e.healthInsurance.annual)}</td>
                </tr>
                {e.pensionInsurance && (
                  <tr>
                    <th scope="row">Employees Pension</th>
                    <td className="num">{yen(e.pensionInsurance.monthly)}</td>
                    <td className="num">{yen(e.pensionInsurance.annual)}</td>
                  </tr>
                )}
                <tr>
                  <th scope="row">Employment Insurance</th>
                  <td className="num">{yen(e.employmentInsurance.monthly)}</td>
                  <td className="num">{yen(e.employmentInsurance.annual)}</td>
                </tr>
                <tr className="doc__total">
                  <th scope="row">Net Take-Home Pay</th>
                  <td className="num">{yen(e.takeHome.monthly)}</td>
                  <td className="num">{yen(e.takeHome.annual)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="doc__note">
            Employer also pays {yen(r.employer.total.annual)} JPY/year in employer-side social insurance (total cost to company:{' '}
            {yen(e.grossIncome.annual + r.employer.total.annual)} JPY).
          </p>
        </Section>
        <Section title="Other Japan Salary Levels">
          <LinkList
            items={EN_SALARY_LIST.filter((m) => m !== million).map((m) => ({
              href: enSalaryPath(m),
              label: `${m}M JPY Salary in Japan`,
            }))}
          />
        </Section>
        <Section title="FAQ">
          <FaqList faqs={faqs} />
        </Section>
        <AffiliateSection context="global-en" />
      </article>
    ),
  };
};

/* ───────── 47都道府県別・退職金・株/新NISA・法人化・中文/韓国語ページ ───────── */

const PREF_RANKING = PREFECTURES.map((prefecture) => {
  const r = calculatePay({ ...baseInput(30 * MAN), prefecture });
  return { prefecture, rate: r.basis.healthRate, takeHomeAnnual: r.employee.takeHome.annual };
}).sort((a, b) => a.rate - b.rate);

const prefecturePage = (prefecture: Prefecture): PageSpec => {
  const rank = PREF_RANKING.findIndex((p) => p.prefecture === prefecture) + 1;
  const r30 = calcGekkyu(30, { prefecture });
  const tokyo30 = calcGekkyu(30, { prefecture: '東京都' });
  const healthPct = (r30.basis.healthRate * 100).toFixed(2);
  const diffTokyo = r30.employee.takeHome.annual - tokyo30.employee.takeHome.annual;
  const path = prefecturePath(prefecture);
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '手取り早見表', path: HUB_PATH },
    { name: `${prefecture}の手取り`, path },
  ];
  const faqs: Faq[] = [
    {
      q: `${prefecture}で月給30万円の手取りはいくらですか`,
      a: `${prefecture}（協会けんぽ ${healthPct}%・40歳未満・扶養なし）で月給30万円・賞与なしの場合、毎月の手取りは${yen(r30.employee.takeHome.monthly)}円、年間手取りは${yen(r30.employee.takeHome.annual)}円です。`,
    },
    {
      q: `${prefecture}の健康保険料率は全国で何位ですか`,
      a: `${TAX_YEAR_LABEL}の協会けんぽ健康保険料率は${healthPct}%で、47都道府県の中で低い方から${rank}番目です（東京都との年間手取り差は月給30万円で${diffTokyo >= 0 ? `+${yen(diffTokyo)}` : yen(diffTokyo)}円）。`,
    },
  ];
  const prefIdx = PREFECTURES.indexOf(prefecture);
  const nearbyPrefs = [
    ...PREFECTURES.slice(Math.max(0, prefIdx - 3), prefIdx),
    ...PREFECTURES.slice(prefIdx + 1, prefIdx + 4),
  ];

  return {
    path,
    title: `${prefecture}の手取り計算・健康保険料率（${healthPct}%・${YEAR}）｜月給別早見表｜${SITE_NAME}`,
    description: `${prefecture}の協会けんぽ健康保険料率（${healthPct}%・全国${rank}位）で月給20万〜80万円の手取りを計算（${YEAR}）。月給30万円の手取りは月${yen(r30.employee.takeHome.monthly)}円。`,
    og: { kicker: `都道府県別の手取り（${YEAR}）`, title: `${prefecture}の手取り`, figureLabel: '月給30万円の手取り', figure: `${yen(r30.employee.takeHome.monthly)}円`, note: `協会けんぽの健康保険料率 ${healthPct}%`, bar: { takeHome: r30.employee.takeHome.monthly, ...splitDeductions(r30.employee, 'monthly') } },
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.7,
    app: { ...defaultInputs(30), prefecture },
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`${prefecture}の手取り計算・協会けんぽ料率（${YEAR}）`}>
          <p className="intro__lead">
            {prefecture}の協会けんぽ健康保険料率は<strong className="num">{healthPct}%</strong>（全国47都道府県で安い方から
            <strong className="num">{rank}位</strong>）。月給30万円の手取りは毎月
            <strong className="num">{yen(r30.employee.takeHome.monthly)}円</strong>です。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title={`${prefecture}の月給別手取り早見表（20万〜80万円）`}>
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>{prefecture}・40歳未満・扶養なし・賞与なしの月額手取りと健康保険料</caption>
              <thead>
                <tr>
                  <th scope="col">月給</th>
                  <th scope="col">毎月の手取り</th>
                  <th scope="col">健康保険（本人）</th>
                  <th scope="col">年間の手取り</th>
                </tr>
              </thead>
              <tbody>
                {[20, 25, 30, 35, 40, 50, 60, 80].map((m) => {
                  const e = calcGekkyu(m, { prefecture }).employee;
                  return (
                    <tr key={m}>
                      <th scope="row" className="num">{m}万円</th>
                      <td className="num">{yen(e.takeHome.monthly)}円</td>
                      <td className="num">{yen(e.healthInsurance.monthly)}円</td>
                      <td className="num">{yen(e.takeHome.annual)}円</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <Section title="近隣・ほかの都道府県">
          <LinkList
            items={nearbyPrefs.map((p) => ({
              href: prefecturePath(p),
              label: `${p}の手取り計算`,
            }))}
          />
        </Section>
        <AffiliateSection context="salary" />
      </article>
    ),
  };
};

const taishokukinPage = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '手取り計算', path: '/' },
    { name: '退職金の手取り計算', path: TAISHOKUKIN_PATH },
  ];
  const faqs: Faq[] = [
    {
      q: '退職金はいくらまで非課税ですか',
      a: '勤続年数に応じた退職所得控除（20年以下は年40万円・最低80万円、20年超は800万円＋超過年数×70万円）の範囲内であれば所得税・住民税ともに非課税です。例として勤続25年なら1,150万円まで非課税です。',
    },
    {
      q: '退職所得受給に関する申告書を出さないとどうなりますか',
      a: '申告書を提出しない場合、退職金の支給額に対して一律20.42%の所得税が源泉徴収されます（後日確定申告で精算可能）。',
    },
  ];
  return {
    path: TAISHOKUKIN_PATH,
    title: `退職金の手取り・税金計算シミュレーター（${YEAR}）｜退職所得控除の早見表｜${SITE_NAME}`,
    description: `退職金の額面と勤続年数から、退職所得控除・所得税・住民税・差引手取りを即計算（${YEAR}）。勤続5年〜38年の非課税枠早見表つき。`,
    jsonLd: [
      breadcrumbLd(crumbs),
      toolAppLd('ZEIKIN 退職金手取り計算', TAISHOKUKIN_PATH, '退職金の額面と勤続年数から手取りと税金を計算します。'),
      faqLd(faqs),
    ],
    priority: 0.9,
    tool: 'taishokukin',
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[2].name }]} />
        <Intro title={`退職金の手取り・税金計算（${YEAR}）`}>
          <p className="intro__lead">
            退職金は「退職所得控除」と「1/2課税」により給与より税負担が大きく軽減されます。額面と勤続年数を入れて手取りを試算できます。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="勤続年数別の退職所得控除（非課税枠）早見表">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>一般退職の退職所得控除額</caption>
              <thead>
                <tr>
                  <th scope="col">勤続年数</th>
                  <th scope="col">退職所得控除（非課税枠）</th>
                  <th scope="col">計算式</th>
                </tr>
              </thead>
              <tbody>
                {[5, 10, 15, 20, 25, 30, 35, 38].map((y) => {
                  const ded = y <= 20 ? 40 * y : 800 + 70 * (y - 20);
                  return (
                    <tr key={y}>
                      <th scope="row" className="num">{y}年</th>
                      <td className="num">{ded.toLocaleString('ja-JP')}万円</td>
                      <td>{y <= 20 ? `40万円 × ${y}年` : `800万円 ＋ 70万円 × (${y} − 20)年`}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <AffiliateSection context="salary" heading="退職金の運用・キャリア相談に役立つサービス" />
      </article>
    ),
  };
};

const toushiPage = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '手取り計算', path: '/' },
    { name: '株・新NISA 税金計算', path: TOUSHI_PATH },
  ];
  const faqs: Faq[] = [
    {
      q: '株や投資信託の利益にかかる税率はいくらですか',
      a: '特定口座・一般口座（課税口座）では、売却益・配当金に対して一律20.315%（所得税・復興特別所得税15.315%＋住民税5%）の申告分離課税がかかります。',
    },
    {
      q: '新NISA口座なら本当に税金は0円ですか',
      a: '新NISA（つみたて投資枠・成長投資枠、生涯非課税保有限度額1,800万円）で得た売却益・配当金は非課税（0円）となり、20.315%分がそのまま手元に残ります。',
    },
  ];
  return {
    path: TOUSHI_PATH,
    title: `株・投資信託の税金計算と新NISA節税シミュレーター（20.315%・${YEAR}）｜${SITE_NAME}`,
    description: `株式・投資信託の売却益・配当にかかる税金（20.315%）と、新NISA口座で浮く節税額を即計算（${YEAR}）。利益30万〜1,000万円の早見表つき。`,
    jsonLd: [
      breadcrumbLd(crumbs),
      toolAppLd('ZEIKIN 株・新NISA節税計算', TOUSHI_PATH, '株式・投資信託の税金（20.315%）と新NISA非課税メリットを計算します。'),
      faqLd(faqs),
    ],
    priority: 0.9,
    tool: 'toushi',
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[2].name }]} />
        <Intro title={`株・投資信託の税金と新NISA節税計算（${YEAR}）`}>
          <p className="intro__lead">
            課税口座の20.315%と新NISAの非課税（0%）で、手元に残る利益がいくら変わるかを即試算できます。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="運用利益別の課税額と新NISA節税額早見表">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>利益額ごとの20.315%税額（新NISAで浮く金額）</caption>
              <thead>
                <tr>
                  <th scope="col">売却益・配当</th>
                  <th scope="col">課税口座の税金（20.315%）</th>
                  <th scope="col">課税口座の手取り</th>
                  <th scope="col">新NISAの手取り</th>
                </tr>
              </thead>
              <tbody>
                {[30, 50, 100, 300, 500, 1000].map((m) => {
                  const tax = Math.floor(m * MAN * 0.20315);
                  return (
                    <tr key={m}>
                      <th scope="row" className="num">{m.toLocaleString('ja-JP')}万円</th>
                      <td className="num">{yen(tax)}円</td>
                      <td className="num">{yen(m * MAN - tax)}円</td>
                      <td className="num">{yen(m * MAN)}円</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p>
            <a href={HIKAKU_SHOKEN_PATH}>iDeCo・新NISAおすすめネット証券4社を比較する</a>
          </p>
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <AffiliateSection context="salary" />
      </article>
    ),
  };
};

const houjinkaPage = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: 'フリーランス計算', path: FREELANCE_PATH },
    { name: '法人化シミュレーション', path: HOUJINKA_PATH },
  ];
  const faqs: Faq[] = [
    {
      q: '個人事業主が法人化（法人成り）を検討する利益の目安はいくらですか',
      a: '一般的に課税所得が800万〜900万円を超えると所得税・住民税の合算税率が法人税の実効税率を上回りやすくなり、役員報酬の給与所得控除や経費範囲の拡大も含めて法人化のメリットが大きくなります。',
    },
    {
      q: '法人化すると社会保険料はどう変わりますか',
      a: '法人の役員は1人社長でも健康保険・厚生年金への加入義務が生じます。役員報酬の設定額によって社会保険料が大きく変わるため、税理士と事前試算するのが一般的です。',
    },
  ];
  return {
    path: HOUJINKA_PATH,
    title: `個人事業主の法人化（法人成り）シミュレーション｜いくらから得か（${YEAR}）｜${SITE_NAME}`,
    description: `フリーランス・個人事業主が法人化すべき年商・所得ライン（800万〜1,000万円）と、個人事業税・所得税・法人税の違いを整理（${YEAR}）。`,
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.9,
    app: {
      ...defaultInputs(84),
      extra: { ...DEFAULT_EXTRA, workStyle: 'freelance', inputMode: 'annual', annualExpenses: '200' },
    },
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`個人事業主の法人化（法人成り）ラインと税金比較（${YEAR}）`}>
          <p className="intro__lead">
            個人の所得税は最大45%（住民税と合わせ55%）の累進課税ですが、中小法人の法人税は年800万円以下15%・超23.2%です。下の計算機で現在の個人事業主の税負担を確認できます。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="個人事業主 vs 法人（株式会社・合同会社）の税制比較">
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <caption>法人化の判断ポイント</caption>
              <thead>
                <tr>
                  <th scope="col">項目</th>
                  <th scope="col">個人事業主</th>
                  <th scope="col">法人（中小法人）</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">所得にかかる税率</th>
                  <td>所得税5%〜45%＋住民税10%＋個人事業税最大5%</td>
                  <td>法人実効税率 約23%〜34%（役員報酬に給与所得控除あり）</td>
                </tr>
                <tr>
                  <th scope="row">赤字の繰越期間</th>
                  <td>最大3年間（青色申告）</td>
                  <td>最大10年間</td>
                </tr>
                <tr>
                  <th scope="row">法人住民税均等割</th>
                  <td>なし</td>
                  <td>赤字でも年約7万円〜</td>
                </tr>
                <tr>
                  <th scope="row">検討の目安</th>
                  <td>所得500万円未満は個人が手軽なケースが多い</td>
                  <td>所得800万〜900万円超で節税メリットが出やすい</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <AffiliateSection context="freelance" heading="法人化・税理士相談・会計ソフト（PR）" />
      </article>
    ),
  };
};

const zhHomePage = (): PageSpec => {
  const taxStats = getTaxCatalogStats();
  const faqs: Faq[] = [
    {
      q: '2026年在日本年薪500万日元，税后到手大约多少钱？',
      a: `以东京都40岁以下单身会社员（无奖金）为例，年薪500万日元的年税后到手约${yen(calcNenshu(500).employee.takeHome.annual)}日元（每月约${yen(calcNenshu(500).employee.takeHome.monthly)}日元），到手率約${takeHomeRate(calcNenshu(500).employee.takeHome.annual, calcNenshu(500).employee.grossIncome.annual)}%。`,
    },
    {
      q: '刚来日本工作第一年需要交住民税吗？',
      a: '不需要。日本住民税按上一年度所得计算，来日工作第一年免缴住民税，从第二年6月开始从工资中扣除。',
    },
  ];
  const desc = `2026年最新日本工资税后计算器（个税・住民税・社保・47都道府县）。支持年薪300万〜2000万日元到手速查与日本全${taxStats.total}种税金一览。`;
  return {
    path: ZH_HOME_PATH,
    lang: 'zh-Hans',
    alternates: { ja: '/', en: EN_HOME_PATH, 'zh-Hans': ZH_HOME_PATH, ko: KO_HOME_PATH, vi: VI_HOME_PATH, pt: PT_HOME_PATH },
    title: `日本工资税后计算器（${YEAR}）｜年薪到手・所得税・社保与日本全税金｜${SITE_NAME}`,
    description: desc,
    jsonLd: [toolAppLd(`${SITE_NAME} 日本工资税后计算器`, ZH_HOME_PATH, desc), faqLd(faqs)],
    priority: 0.9,
    app: defaultInputs(42),
    top: (
      <Intro title={`日本工资税后计算器（${YEAR}・令和8年最新税率）`}>
        <p className="intro__lead">
          即时计算日本2026年所得税、住民税、健康保险（47都道府县）、厚生年金与雇用保险，精准测算每月与年度实际到手金额。
        </p>
      </Intro>
    ),
    bottom: (
      <article className="doc">
        <Section title="日本年薪税后到手速查表（2026年・东京都）">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>东京都・40岁以下单身会社员（年薪均分12个月）</caption>
              <thead>
                <tr>
                  <th scope="col">税前年薪</th>
                  <th scope="col">年度税后到手</th>
                  <th scope="col">每月税后到手</th>
                  <th scope="col">到手率</th>
                </tr>
              </thead>
              <tbody>
                {EN_SALARY_LIST.map((m) => {
                  const e = calcNenshu(m * 100).employee;
                  return (
                    <tr key={m}>
                      <th scope="row" className="num">
                        <a href={zhSalaryPath(m)}>{m * 100}万日元</a>
                      </th>
                      <td className="num">{yen(e.takeHome.annual)}日元</td>
                      <td className="num">{yen(e.takeHome.monthly)}日元</td>
                      <td className="num">{takeHomeRate(e.takeHome.annual, e.grossIncome.annual)}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="常见问题">
          <FaqList faqs={faqs} />
        </Section>
        <AffiliateSection context="global-en" heading="在日工作・跨境汇款与报税推荐服务" />
      </article>
    ),
  };
};

const koHomePage = (): PageSpec => {
  const taxStats = getTaxCatalogStats();
  const faqs: Faq[] = [
    {
      q: '2026년 일본 연봉 500만엔의 실수령액은 얼마인가요?',
      a: `도쿄 40세 미만 미혼 직장인(상여금 없음) 기준 연봉 500만엔의 연간 실수령액은 약 ${yen(calcNenshu(500).employee.takeHome.annual)}엔(월 약 ${yen(calcNenshu(500).employee.takeHome.monthly)}엔, 실수령률 ${takeHomeRate(calcNenshu(500).employee.takeHome.annual, calcNenshu(500).employee.grossIncome.annual)}%)입니다.`,
    },
    {
      q: '일본 취업 1년차에도 주민세를 내나요?',
      a: '아니요. 일본 주민세는 전년도 소득 기준으로 부과되므로 1년차에는 공제되지 않고 2년차 6월부터 급여에서 공제됩니다.',
    },
  ];
  const desc = `2026년 최신 일본 연봉 실수령액 계산기(소득세・주민세・건강보험・후생연금・47개 도도부현). 연봉 300만~2000만엔 실수령액표 및 일본 전체 ${taxStats.total}종 세금 안내.`;
  return {
    path: KO_HOME_PATH,
    lang: 'ko',
    alternates: { ja: '/', en: EN_HOME_PATH, 'zh-Hans': ZH_HOME_PATH, ko: KO_HOME_PATH, vi: VI_HOME_PATH, pt: PT_HOME_PATH },
    title: `일본 연봉 실수령액 계산기 (${YEAR_NUM}년)｜일본 세금・사회보험료 계산｜${SITE_NAME}`,
    description: desc,
    jsonLd: [toolAppLd(`${SITE_NAME} 일본 연봉 실수령액 계산기`, KO_HOME_PATH, desc), faqLd(faqs)],
    priority: 0.9,
    app: defaultInputs(42),
    top: (
      <Intro title={`일본 연봉 실수령액 계산기 (${YEAR_NUM}년 최신 세율)`}>
        <p className="intro__lead">
          2026년 일본 소득세, 주민세, 건강보험(47개 도도부현), 후생연금, 고용보험을 반영하여 월별・연간 실수령액을 즉시 계산합니다.
        </p>
      </Intro>
    ),
    bottom: (
      <article className="doc">
        <Section title="일본 연봉별 실수령액 조견표 (2026년・도쿄 기준)">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>도쿄・40세 미만 미혼 직장인 (12개월 균등 지급)</caption>
              <thead>
                <tr>
                  <th scope="col">세전 연봉</th>
                  <th scope="col">연간 실수령액</th>
                  <th scope="col">월 실수령액</th>
                  <th scope="col">실수령률</th>
                </tr>
              </thead>
              <tbody>
                {EN_SALARY_LIST.map((m) => {
                  const e = calcNenshu(m * 100).employee;
                  return (
                    <tr key={m}>
                      <th scope="row" className="num">
                        <a href={koSalaryPath(m)}>{m * 100}만엔</a>
                      </th>
                      <td className="num">{yen(e.takeHome.annual)}엔</td>
                      <td className="num">{yen(e.takeHome.monthly)}엔</td>
                      <td className="num">{takeHomeRate(e.takeHome.annual, e.grossIncome.annual)}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="자주 묻는 질문">
          <FaqList faqs={faqs} />
        </Section>
        <AffiliateSection context="global-en" heading="일본 거주자・해외송금・세무 추천 서비스" />
      </article>
    ),
  };
};

const housingLoanPage = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '手取り計算', path: '/' },
    { name: '住宅ローン控除シミュレーター', path: HOUSING_LOAN_PATH },
  ];
  const faqs: Faq[] = [
    {
      q: '住宅ローン控除は最大何年間・いくら戻ってきますか',
      a: '2026年入居の新築は、省エネ基準を満たす住宅なら13年間、年末残高の0.7%が所得税・住民税から控除されます。1年の上限は、長期優良住宅・低炭素住宅が31.5万円、ZEH水準が24.5万円、省エネ基準適合が14万円です（子育て世帯・若者夫婦世帯は35万円・31.5万円・21万円）。納めている税金より多くは戻りません。',
    },
    {
      q: '所得税から引ききれない住宅ローン控除はどうなりますか',
      a: '所得税から控除しきれなかった分は、翌年度の個人住民税から上限97,500円（課税総所得の5%以内）まで差し引かれます。',
    },
  ];
  return {
    path: HOUSING_LOAN_PATH,
    title: `住宅ローン控除（減税）13年間シミュレーター（${YEAR}）｜借入額別早見表｜${SITE_NAME}`,
    description: `住宅ローン借入額・省エネ区分（長期優良・ZEH・省エネ）・子育て世帯上乗せから、初年度と13年間の最大控除額を即計算（${YEAR}）。`,
    jsonLd: [
      breadcrumbLd(crumbs),
      toolAppLd('ZEIKIN 住宅ローン控除シミュレーター', HOUSING_LOAN_PATH, '住宅ローン控除（0.7%・最大13年間）の減税総額を計算します。'),
      faqLd(faqs),
    ],
    priority: 0.9,
    tool: 'housing-loan',
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[2].name }]} />
        <Intro title={`住宅ローン控除（減税）シミュレーター（${YEAR}）`}>
          <p className="intro__lead">
            借入額と住宅区分を入れるだけで、2026年に入居した場合の初年度の控除上限と、13年間（省エネ基準に当てはまらない中古は10年間）の累計の目安を試算します。実際に戻る額は、納めている所得税と住民税の範囲までです。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="借入額別の住宅ローン控除早見表（長期優良住宅・13年間）">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>子育て世帯（上限5,000万円）・35年返済想定の累計控除目安</caption>
              <thead>
                <tr>
                  <th scope="col">借入額</th>
                  <th scope="col">初年度上限（0.7%）</th>
                  <th scope="col">13年間 累計目安</th>
                </tr>
              </thead>
              <tbody>
                {[2500, 3000, 3500, 4000, 4500, 5000].map((m) => {
                  const r = calculateHousingLoanCredit(m * MAN, 'long-term', true);
                  return (
                    <tr key={m}>
                      <th scope="row" className="num">{m.toLocaleString('ja-JP')}万円</th>
                      <td className="num">{yen(r.firstYearMaxCredit)}円</td>
                      <td className="num">{yen(r.estimatedTotalCredit)}円</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <LinkList
            items={[
              { href: HOME_BUDGET_PATH, label: '手取りから、返せる借入額を計算する' },
              { href: KAKUTEI_HOUSING_PATH, label: '住宅ローン控除1年目の確定申告（必要書類と流れ）' },
              { href: taxDetailPath('fudosan-shutokuzei'), label: '不動産取得税を計算する' },
              { href: taxDetailPath('toroku-menkyozei'), label: '登録免許税を計算する' },
              { href: taxDetailPath('koteishisanzei'), label: '固定資産税・都市計画税を計算する' },
            ]}
          />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <AffiliateSection context="housing" />
      </article>
    ),
  };
};

const homeBudgetPage = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '手取り計算', path: '/' },
    { name: '手取りから考える住宅ローン', path: HOME_BUDGET_PATH },
  ];
  const at500 = homeBudgetAt(500);
  const pay4000 = monthlyRepayment(4000 * MAN, HOME_BUDGET_RATE, 35);
  const pay4000Up = monthlyRepayment(4000 * MAN, HOME_BUDGET_RATE + 1, 35);
  const faqs: Faq[] = [
    {
      q: '年収500万円だと住宅ローンはいくらまで借りられますか',
      a: `35年・金利${HOME_BUDGET_RATE}%で計算すると、フラット35の基準（年収の35%）では約${yen(at500.ceiling.principal / MAN)}万円です。ただし返済は手取りの${Math.round(at500.ceiling.shareOfTakeHome * 100)}%を占めます。手取りの25%に収めるなら約${yen(at500.principal / MAN)}万円です。実際に借りられる額は、金融機関の審査で決まります。`,
    },
    {
      q: '返済は手取りの何%までなら無理がないですか',
      a: '決まった基準はありません。教育費、車、固定資産税、マンションなら管理費と修繕積立金が、返済とは別にかかります。いまの家賃と毎月の貯金を足した額を上限の目安にして、25%の前後で割合を変えて比べてください。',
    },
    {
      q: '変動金利が上がると返済はいくら増えますか',
      a: `4,000万円を35年で借りた場合、金利${HOME_BUDGET_RATE}%なら毎月${yen(pay4000)}円、${HOME_BUDGET_RATE + 1}%なら${yen(pay4000Up)}円で、差は毎月${yen(pay4000Up - pay4000)}円です（最初からその金利だった場合の比較です）。`,
    },
    {
      q: '共働きの場合はどう計算しますか',
      a: '手取りは1人ずつ計算してから足します。2人分の年収を1人分として入れると、税率が高く計算され、手取りが少なく出ます。育休や時短で収入が減る時期の手取りでも返せるかを確かめておくと安心です。',
    },
  ];
  return {
    path: HOME_BUDGET_PATH,
    title: `手取りから考える住宅ローンの借入額｜年収別の早見表と返済額の計算（${YEAR}）｜${SITE_NAME}`,
    description: `年収から手取りを出し、無理なく返せる住宅ローンの借入額と毎月の返済額を計算。年収300万〜1,000万円の早見表、フラット35の基準まで借りた場合との差、金利が1%上がったときの返済額も比べられます。`,
    og: { kicker: '手取りから考える住宅ローン', title: '年収500万円で返せる借入額', figureLabel: '手取りの25%で返す場合', figure: `約${yen(at500.principal / MAN)}万円`, note: `毎月 ${yen(at500.monthly)}円・35年・金利${HOME_BUDGET_RATE}%で計算` },
    jsonLd: [breadcrumbLd(crumbs), toolAppLd('ZEIKIN 手取りから考える住宅ローン', HOME_BUDGET_PATH, '年収から手取りを計算し、返せる住宅ローンの借入額と毎月の返済額を出します。'), faqLd(faqs)],
    priority: 0.9,
    tool: 'home-budget',
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[2].name }]} />
        <Intro title={`手取りから考える住宅ローンの借入額（${YEAR}）`}>
          <p className="intro__lead">
            審査の基準は額面の年収で決まりますが、返済は手取りから払います。年収を入れると、手取りに合わせた借入額と、基準いっぱいまで借りた場合を並べて計算します。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="年収別の早見表">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>借入額の目安（35年・金利{HOME_BUDGET_RATE}%）</caption>
              <thead>
                <tr>
                  <th scope="col">年収</th>
                  <th scope="col">手取りの25%</th>
                  <th scope="col">基準いっぱい</th>
                </tr>
              </thead>
              <tbody>
                {[300, 400, 500, 600, 700, 800, 900, 1000].map((m) => {
                  const r = homeBudgetAt(m);
                  return (
                    <tr key={m}>
                      <th scope="row"><a href={nenshuPath(m)}>{m.toLocaleString('ja-JP')}万円</a></th>
                      <td className="num">{yen(r.principal / MAN)}万円</td>
                      <td className="num">{yen(r.ceiling.principal / MAN)}万円</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p>
            「基準いっぱい」は、フラット35の総返済負担率（年収400万円未満は30%、400万円以上は35%）まで借りた場合です。返済は、年収500万円なら手取りの{Math.round(at500.ceiling.shareOfTakeHome * 100)}%になります。車やカードのローンの返済も、この割合に含まれます。民間の銀行の基準は、銀行ごとに違います。
          </p>
          <p className="doc__note">東京都・40歳未満・扶養なし・賞与なしの会社員で、ほかの借入れがない場合。金利{HOME_BUDGET_RATE}%は計算用の仮の値です。</p>
          <Sources keys={['flat35']} />
        </Section>
        <Section title="借入額と金利ごとの毎月の返済額">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>35年・元利均等返済・賞与返済なし</caption>
              <thead>
                <tr>
                  <th scope="col">借入額</th>
                  {[1, 1.5, 2, 3, 4].map((r) => <th scope="col" key={r}>金利{r}%</th>)}
                </tr>
              </thead>
              <tbody>
                {[2000, 3000, 4000, 5000, 6000, 7000].map((m) => (
                  <tr key={m}>
                    <th scope="row">{m.toLocaleString('ja-JP')}万円</th>
                    {[1, 1.5, 2, 3, 4].map((r) => <td className="num" key={r}>{yen(monthlyRepayment(m * MAN, r, 35))}円</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="返済期間を延ばすと、利息はいくら増えるか">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>4,000万円を金利{HOME_BUDGET_RATE}%で借りた場合</caption>
              <thead>
                <tr>
                  <th scope="col">返済期間</th>
                  <th scope="col">毎月の返済</th>
                  <th scope="col">利息の合計</th>
                </tr>
              </thead>
              <tbody>
                {[25, 30, 35, 40, 50].map((y) => {
                  const m = monthlyRepayment(4000 * MAN, HOME_BUDGET_RATE, y);
                  return (
                    <tr key={y}>
                      <th scope="row">{y}年</th>
                      <td className="num">{yen(m)}円</td>
                      <td className="num">約{yen(Math.round((m * y * 12 - 4000 * MAN) / MAN))}万円</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p>期間を延ばすと毎月の返済は減りますが、利息は増えます。35年を超える期間では、金利が上乗せされる銀行もあります。</p>
        </Section>
        <Section title="返済のほかに、毎年・毎月かかるお金">
          <ul>
            <li>固定資産税・都市計画税：毎年。土地と建物の評価額で決まる。</li>
            <li>管理費・修繕積立金・駐車場代：マンションの場合、毎月。</li>
            <li>火災保険・地震保険：契約の更新ごと。</li>
            <li>修理の費用：一戸建ては、外壁や給湯器などの交換を自分で積み立てる。</li>
          </ul>
          <p>買うときには、不動産取得税と登録免許税、仲介手数料、ローンの事務手数料もかかります。</p>
          <LinkList
            items={[
              { href: taxDetailPath('koteishisanzei'), label: '固定資産税・都市計画税を計算する' },
              { href: taxDetailPath('fudosan-shutokuzei'), label: '不動産取得税を計算する' },
              { href: HOUSING_LOAN_PATH, label: '住宅ローン控除で減る税金を計算する' },
              { href: HIKAKU_HOUSING_PATH, label: '住宅ローンの金利と手数料の見方（PR）' },
            ]}
          />
        </Section>
        <Section title="変動金利を選ぶ前に確かめること">
          <p>
            変動金利では、返済額の見直しを5年ごとにし（5年ルール）、増えても前の返済額の125%までに抑える（125%ルール）銀行が多くあります。返済額が抑えられても、上がった分の利息がなくなるわけではありません。
          </p>
          <p>この2つのルールがない銀行もあります。金利が上がったときに返済額がいつ変わるかを、申し込む前に確かめてください。</p>
          <Sources keys={['hendou', 'shinseiRule']} />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <AffiliateSection context="housing" />
      </article>
    ),
  };
};

const cryptoTaxPage = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '手取り計算', path: '/' },
    { name: '仮想通貨（暗号資産）の税金計算', path: CRYPTO_TAX_PATH },
  ];
  const faqs: Faq[] = [
    {
      q: '暗号資産（仮想通貨）の利益は最大何%の税金がかかりますか',
      a: '暗号資産の売却・交換・決済益は原則「雑所得（総合課税）」となり、給与所得などと合算して所得税5%〜45%（復興特別所得税2.1%含む）＋住民税10%（最大約55%）が課されます。',
    },
    {
      q: '会社員が暗号資産で確定申告が必要になるラインはいくらですか',
      a: '給与以外の雑所得（暗号資産の利益など）の合計が年間20万円を超えると所得税の確定申告が必要です（20万円以下でも住民税の申告が必要）。',
    },
    {
      q: '暗号資産の税率が約20%になるのはいつからですか',
      a: '金融商品取引法の改正法が施行された年の、翌年1月1日以後の売却からです。2027年中に施行されれば、2028年1月からになります（2026年12月時点の見込み）。国内の登録業者での、特定暗号資産の売却などが対象です。',
    },
  ];
  return {
    path: CRYPTO_TAX_PATH,
    title: `仮想通貨（暗号資産）の税金計算シミュレーター（${YEAR}）｜総合課税・手残り早見表｜${SITE_NAME}`,
    description: `ビットコイン等暗号資産の売却益と本業所得から、総合課税で増える所得税・住民税・実効税率を即計算（${YEAR}）。利益50万〜3,000万円の早見表つき。`,
    jsonLd: [
      breadcrumbLd(crumbs),
      toolAppLd('ZEIKIN 仮想通貨の税金計算', CRYPTO_TAX_PATH, '暗号資産（仮想通貨）の利益にかかる所得税・住民税を計算します。'),
      faqLd(faqs),
    ],
    priority: 0.9,
    tool: 'crypto',
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[2].name }]} />
        <Intro title={`仮想通貨（暗号資産）の税金計算シミュレーター（${YEAR}）`}>
          <p className="intro__lead">
            暗号資産の利益は給与などと合算する総合課税です。本業の課税所得と暗号資産の利益を入れて、追加で納める税額と手残りを確認できます。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="暗号資産の利益別 税額早見表（本業課税所得300万円の場合）">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>利益額ごとの追加所得税・住民税と手残り目安</caption>
              <thead>
                <tr>
                  <th scope="col">暗号資産の利益</th>
                  <th scope="col">追加税額合計</th>
                  <th scope="col">実効税率</th>
                  <th scope="col">税引後の手残り</th>
                </tr>
              </thead>
              <tbody>
                {[50, 100, 200, 500, 1000, 3000].map((m) => {
                  const r = calculateCryptoTax(3_000_000, m * MAN);
                  return (
                    <tr key={m}>
                      <th scope="row" className="num">{m.toLocaleString('ja-JP')}万円</th>
                      <td className="num">{yen(r.totalAdditionalTax)}円</td>
                      <td className="num">{r.effectiveRate.toFixed(1)}%</td>
                      <td className="num">{yen(r.netCryptoProfit)}円</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="分離課税に変わると、税額はいくら違うか">
          <p>
            2026年に成立した税制改正で、国内の登録業者での特定暗号資産の売却などは、ほかの所得と分けて20.315%で課税されるようになります。始まるのは、金融商品取引法の改正法が施行された年の翌年1月1日です。2027年中に施行されれば、2028年1月からです。
          </p>
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>本業の課税所得が300万円の場合の、暗号資産の利益にかかる税金</caption>
              <thead>
                <tr>
                  <th scope="col">利益</th>
                  <th scope="col">いまの総合課税</th>
                  <th scope="col">20.315%の分離課税</th>
                </tr>
              </thead>
              <tbody>
                {[50, 100, 200, 500, 1000, 3000].map((m) => (
                  <tr key={m}>
                    <th scope="row" className="num">{m.toLocaleString('ja-JP')}万円</th>
                    <td className="num">{yen(calculateCryptoTax(3_000_000, m * MAN).totalAdditionalTax)}円</td>
                    <td className="num">{yen(Math.floor((m * MAN * 20_315) / 100_000))}円</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul>
            <li>損失は、一定の条件で翌年から3年間繰り越せるようになります。</li>
            <li>海外の取引所や個人間の取引など、対象にならない売却は、総合課税のままです。</li>
            <li>始まる前の売却は、いまの総合課税で申告します。</li>
          </ul>
          <Sources keys={['housingReform', 'cryptoLaw']} />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <LinkList items={[{ href: HIKAKU_CRYPTO_PATH, label: '損益の計算方法と、計算ツールの選び方（PR）' }]} />
        <AffiliateSection context="crypto" />
      </article>
    ),
  };
};

const zhSalaryPage = (million: number): PageSpec => {
  const man = million * 100;
  const r = calcNenshu(man);
  const e = r.employee;
  const rate = takeHomeRate(e.takeHome.annual, e.grossIncome.annual);
  const path = zhSalaryPath(million);
  const crumbs = [
    { name: `${SITE_NAME} (中文)`, path: ZH_HOME_PATH },
    { name: `年薪${man}万日元`, path },
  ];
  return {
    path,
    lang: 'zh-Hans',
    alternates: { ja: nenshuPath(man), en: enSalaryPath(million), 'zh-Hans': path, ko: koSalaryPath(million) },
    title: `日本年薪${man}万日元税后到手多少？（${YEAR}・东京都）｜${SITE_NAME}`,
    description: `2026年日本年薪${man}万日元（东京都・单身・40岁以下）：年度税后到手${yen(e.takeHome.annual)}日元（每月${yen(e.takeHome.monthly)}日元・到手率${rate}%）。含所得税・住民税・社保明细。`,
    jsonLd: [breadcrumbLd(crumbs)],
    priority: 0.7,
    app: annualInputs(man),
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[1].name }]} />
        <Intro title={`日本年薪${man}万日元税后到手（${YEAR}）`}>
          <p className="intro__lead">
            东京都40岁以下单身会社员（无奖金）年薪<strong>{man}万日元</strong>时，年度税后到手约
            <strong className="num">{yen(e.takeHome.annual)}日元</strong>（每月约{yen(e.takeHome.monthly)}日元，到手率{rate}%）。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="其他年薪到手速查">
          <LinkList
            items={EN_SALARY_LIST.filter((m) => m !== million).map((m) => ({
              href: zhSalaryPath(m),
              label: `年薪${m * 100}万日元到手`,
            }))}
          />
        </Section>
        <AffiliateSection context="global-en" heading="在日工作・跨境汇款与报税推荐服务" />
      </article>
    ),
  };
};

const koSalaryPage = (million: number): PageSpec => {
  const man = million * 100;
  const r = calcNenshu(man);
  const e = r.employee;
  const rate = takeHomeRate(e.takeHome.annual, e.grossIncome.annual);
  const path = koSalaryPath(million);
  const crumbs = [
    { name: `${SITE_NAME} (한국어)`, path: KO_HOME_PATH },
    { name: `연봉 ${man}만엔`, path },
  ];
  return {
    path,
    lang: 'ko',
    alternates: { ja: nenshuPath(man), en: enSalaryPath(million), 'zh-Hans': zhSalaryPath(million), ko: path },
    title: `일본 연봉 ${man}만엔 실수령액은 얼마? (${YEAR_NUM}년・도쿄 기준)｜${SITE_NAME}`,
    description: `2026년 일본 연봉 ${man}만엔(도쿄・40세 미만 미혼): 연간 실수령액 ${yen(e.takeHome.annual)}엔(월 ${yen(e.takeHome.monthly)}엔・실수령률 ${rate}%). 소득세・주민세・사회보험 상세 내역.`,
    jsonLd: [breadcrumbLd(crumbs)],
    priority: 0.7,
    app: annualInputs(man),
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[1].name }]} />
        <Intro title={`일본 연봉 ${man}만엔 실수령액 (${YEAR_NUM}년)`}>
          <p className="intro__lead">
            도쿄 40세 미만 미혼 직장인 기준 연봉 <strong>{man}만엔</strong>의 연간 실수령액은 약
            <strong className="num">{yen(e.takeHome.annual)}엔</strong>(월 약 {yen(e.takeHome.monthly)}엔, 실수령률 {rate}%)입니다.
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="다른 일본 연봉 구간 보기">
          <LinkList
            items={EN_SALARY_LIST.filter((m) => m !== million).map((m) => ({
              href: koSalaryPath(m),
              label: `연봉 ${m * 100}만엔 실수령액`,
            }))}
          />
        </Section>
        <AffiliateSection context="global-en" heading="일본 거주자・해외송금・세무 추천 서비스" />
      </article>
    ),
  };
};

/* ───────── 世帯構成×年収別・医療費控除・確定申告判定・比較ハブ・VI/PT ───────── */

const familyNenshuPage = (man: number): PageSpec => {
  const monthly = Math.floor((man * MAN) / 12);
  const patterns = [
    { label: '独身（扶養なし）', overrides: {} },
    { label: '夫婦（配偶者控除あり）', overrides: { spouse: { income: 0, elderly: false } } },
    {
      label: '夫婦＋子1人（高校生）',
      overrides: { spouse: { income: 0, elderly: false }, dependents: { general: 1 } },
    },
    {
      label: '夫婦＋子2人（高校生＋大学生）',
      overrides: { spouse: { income: 0, elderly: false }, dependents: { general: 1, specific: 1 } },
    },
  ] as const;

  const computed = patterns.map((p) => {
    const input = { ...baseInput(monthly), ...p.overrides };
    const r = calculatePay(input).employee;
    const furusato = furusatoLimitFor(input);
    return { label: p.label, r, furusato };
  });

  const single = computed[0];
  const couple2 = computed[3];
  const diff = couple2.r.takeHome.annual - single.r.takeHome.annual;
  const path = familyNenshuPath(man);
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: `年収${man}万円`, path: nenshuPath(man) },
    { name: '家族構成別手取り', path },
  ];
  const faqs: Faq[] = [
    {
      q: `年収${man}万円で扶養家族がいると手取りはいくら増えますか`,
      a: `独身（年${yen(single.r.takeHome.annual)}円）と比べ、夫婦＋子2人（高校生・大学生）では配偶者控除・扶養控除により年間手取りが${yen(diff)}円増えて${yen(couple2.r.takeHome.annual)}円になります。`,
    },
    {
      q: `年収${man}万円のふるさと納税上限は家族構成でどれくらい変わりますか`,
      a: `独身は${yen(single.furusato)}円目安、夫婦＋子2人（高校生・大学生）は${yen(couple2.furusato)}円目安となります。`,
    },
  ];

  return {
    path,
    title: `年収${man}万円の手取りを家族構成別に比較（独身・夫婦・子あり・${YEAR}）｜${SITE_NAME}`,
    description: `年収${man}万円の手取りとふるさと納税上限を、独身・配偶者あり・子1人・子2人で比較（${YEAR}）。扶養控除による年間手取り差は最大${yen(diff)}円。`,
    og: { kicker: `家族構成別の手取り（${YEAR}）`, title: `年収${man}万円 独身と子2人世帯の手取り差`, figureLabel: '年間の手取り差', figure: `+${yen(diff)}円`, note: '配偶者控除・扶養控除（高校生・大学生）あり' },
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.8,
    app: {
      ...annualInputs(man),
      extra: { ...DEFAULT_EXTRA, spouse: true, depGeneral: '1' },
    },
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`年収${man}万円・家族構成別の手取り比較（${YEAR}）`}>
          <p className="intro__lead">
            同じ年収{man}万円でも、配偶者控除や扶養控除があると所得税・住民税が軽減され、手取りは最大で年
            <strong className="num">+{yen(diff)}円</strong>変わります。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title={`年収${man}万円の家族構成別 手取り・ふるさと納税上限比較表`}>
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>東京都・40歳未満・賞与なしでの比較</caption>
              <thead>
                <tr>
                  <th scope="col">家族構成</th>
                  <th scope="col">年間手取り</th>
                  <th scope="col">月額手取り</th>
                  <th scope="col">ふるさと納税上限目安</th>
                </tr>
              </thead>
              <tbody>
                {computed.map((c) => (
                  <tr key={c.label}>
                    <th scope="row">{c.label}</th>
                    <td className="num">{yen(c.r.takeHome.annual)}円</td>
                    <td className="num">{yen(c.r.takeHome.monthly)}円</td>
                    <td className="num">{yen(c.furusato)}円</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Premise />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <Section title="ほかの年収の家族別比較">
          <LinkList
            items={FAMILY_NENSHU_LIST.filter((m) => m !== man).map((m) => ({
              href: familyNenshuPath(m),
              label: `年収${m}万円・家族別`,
            }))}
          />
        </Section>
        <AffiliateSection context="salary" />
      </article>
    ),
  };
};

const iryouhiPage = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '手取り計算', path: '/' },
    { name: '医療費控除シミュレーター', path: IRYOUHI_PATH },
  ];
  const faqs: Faq[] = [
    {
      q: '医療費控除はいくらから戻ってきますか',
      a: '1年間（1月1日〜12月31日）に支払った自己負担医療費（生計を一にする家族分を合算可）が、保険金等の補填を引いた後に10万円（総所得200万円未満は所得の5%）を超えた分が控除対象になります。',
    },
    {
      q: '医療費控除は年末調整で手続きできますか',
      a: `年末調整では手続きできないため、確定申告をします。還付だけの申告なら、${YEAR}分は2027年1月1日から5年間提出できます。`,
    },
    {
      q: '医療費の領収書は提出しますか',
      a: '提出は不要です。「医療費控除の明細書」を申告書に付け、領収書は5年間自宅で保管します。健康保険組合などの医療費通知を使うと、明細書の記入を省けます。',
    },
    ONESTOP_FAQ,
  ];
  return {
    path: IRYOUHI_PATH,
    title: `医療費控除いくら戻る？還付金シミュレーターと早見表（${YEAR}）｜${SITE_NAME}`,
    description: `1年間の医療費と課税所得から、医療費控除で戻る所得税還付額と翌年住民税の減額合計を即計算（${YEAR}）。医療費15万〜100万円の早見表つき。`,
    jsonLd: [
      breadcrumbLd(crumbs),
      toolAppLd('ZEIKIN 医療費控除シミュレーター', IRYOUHI_PATH, '医療費控除による所得税還付額と住民税減額を計算します。'),
      faqLd(faqs),
    ],
    priority: 0.9,
    tool: 'medical',
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[2].name }]} />
        <Intro title={`医療費控除の還付金シミュレーター（${YEAR}）`}>
          <p className="intro__lead">
            家族全員の医療費・通院交通費・出産費用などが年10万円を超えたら、確定申告で所得税が還付され翌年の住民税も下がります。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="医療費別の還付・減額早見表（課税所得300万円の場合）">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>年間医療費ごとの控除額と節税合計目安（補填0円）</caption>
              <thead>
                <tr>
                  <th scope="col">年間医療費</th>
                  <th scope="col">医療費控除額</th>
                  <th scope="col">所得税還付</th>
                  <th scope="col">住民税減額</th>
                  <th scope="col">節税合計</th>
                </tr>
              </thead>
              <tbody>
                {[150000, 200000, 300000, 500000, 1000000].map((c) => {
                  const r = calculateMedicalDeduction(3_000_000, c, 0);
                  return (
                    <tr key={c}>
                      <th scope="row" className="num">{yen(c)}円</th>
                      <td className="num">{yen(r.deductionAmount)}円</td>
                      <td className="num">{yen(r.incomeTaxRefund)}円</td>
                      <td className="num">{yen(r.residentTaxReduction)}円</td>
                      <td className="num">{yen(r.totalBenefit)}円</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="対象になる費用・ならない費用">
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <thead>
                <tr>
                  <th scope="col">対象になる</th>
                  <th scope="col">対象にならない</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>病院・歯科の治療費、処方薬</td>
                  <td>美容目的の施術、疲労回復のサプリメント</td>
                </tr>
                <tr>
                  <td>治療のために買った市販薬</td>
                  <td>予防接種、病気予防のための薬</td>
                </tr>
                <tr>
                  <td>通院の電車・バス代</td>
                  <td>自家用車のガソリン代・駐車場代</td>
                </tr>
                <tr>
                  <td>妊娠中の定期検診・出産の費用（出産育児一時金を引いた額）</td>
                  <td>異常が見つからなかった健康診断・人間ドック</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="doc__note">{YEAR}中に支払った分が対象です。治療が済んでいても、支払いが翌年なら翌年分になります。</p>
        </Section>
        <Section title="10万円に届かないときのセルフメディケーション税制">
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <caption>どちらか一方だけを選んで申告する</caption>
              <thead>
                <tr>
                  <th scope="col">項目</th>
                  <th scope="col">医療費控除</th>
                  <th scope="col">セルフメディケーション税制</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">対象</th>
                  <td>治療費・薬代・通院費など</td>
                  <td>対象の市販薬（レシートに印がある）</td>
                </tr>
                <tr>
                  <th scope="row">控除額</th>
                  <td>10万円（総所得200万円未満は5%）を超えた額。最大200万円</td>
                  <td>12,000円を超えた額。最大88,000円</td>
                </tr>
                <tr>
                  <th scope="row">条件</th>
                  <td>なし</td>
                  <td>申告する人が、その年に健康診断や予防接種などを受けている</td>
                </tr>
              </tbody>
            </table>
          </div>
          <Sources keys={['selfMedication']} />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <Section title="あわせて読む">
          <LinkList
            items={[
              { href: KAKUTEI_HUB_PATH, label: `確定申告（${YEAR}分）の期限・必要な人・やり方` },
              { href: KAKUTEI_PATH, label: '確定申告が必要か30秒判定' },
              { href: FURUSATO_PATH, label: 'ふるさと納税の上限の計算（医療費控除を入れると上限は下がる）' },
            ]}
          />
        </Section>
        <AffiliateSection context="freelance" heading="確定申告を簡単に済ませるサービス（PR）" />
      </article>
    ),
  };
};

const kakuteiPage = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '手取り計算', path: '/' },
    { name: '確定申告が必要か30秒判定', path: KAKUTEI_PATH },
  ];
  const faqs: Faq[] = [
    {
      q: '会社員でも確定申告が必要なのはどんな人ですか',
      a: '給与以外の副業・暗号資産等の所得が年20万円超の人、年収2,000万円超の人、2か所以上から給与を受けている人などは確定申告が必要です。',
    },
    {
      q: '還付申告はいつまでに提出すればよいですか',
      a: '医療費控除や住宅ローン控除1年目、ふるさと納税などの還付申告は、対象年の翌年1月1日から5年間提出できます。',
    },
    ONESTOP_FAQ,
  ];
  return {
    path: KAKUTEI_PATH,
    title: `確定申告は必要？30秒セルフ判定チェックツール（${YEAR}）｜${SITE_NAME}`,
    description: `会社員・フリーランス・副業・医療費控除・ふるさと納税・住宅ローン控除1年目など、確定申告が必要か還付されるかを10項目で即判定（${YEAR}）。`,
    jsonLd: [
      breadcrumbLd(crumbs),
      toolAppLd('ZEIKIN 確定申告30秒判定ツール', KAKUTEI_PATH, '確定申告の義務や還付の可能性をチェックリストで判定します。'),
      faqLd(faqs),
    ],
    priority: 0.9,
    tool: 'filing-check',
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[2].name }]} />
        <Intro title={`確定申告は必要？30秒セルフ判定（${YEAR}）`}>
          <p className="intro__lead">
            当てはまる項目をオンにするだけで、確定申告の義務があるか、あるいは申告すると税金が戻るかを即判定します。ワンストップ特例や20万円以下の副業など、申告するときに見落としやすい点も表示します。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <Section title="あわせて読む">
          <LinkList
            items={[
              { href: KAKUTEI_HUB_PATH, label: `確定申告（${YEAR}分）の期限・必要な人・やり方` },
              ...FUKUGYO_SHOTOKU_LIST.filter((m) => m >= 20 && m <= 100).map((m) => ({ href: kakuteiFukugyoPath(m), label: `副業 年${m}万円の税金と確定申告` })),
            ]}
          />
        </Section>
        <AffiliateSection context="freelance" heading="確定申告・e-Tax対応サービス（PR）" />
      </article>
    ),
  };
};

const hikakuHubPage = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '節税・確定申告サービス比較', path: HIKAKU_HUB_PATH },
  ];
  return {
    path: HIKAKU_HUB_PATH,
    title: `節税・確定申告・資産運用サービス比較まとめ（${YEAR}）｜${SITE_NAME}`,
    description: `クラウド会計ソフト・ふるさと納税・iDeCo/新NISAネット証券・住宅ローン・暗号資産損益計算ツールの比較ガイドまとめ（${YEAR}・PR）。`,
    jsonLd: [breadcrumbLd(crumbs)],
    priority: 0.8,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[1].name }]} />
        <Intro title={`節税・確定申告・資産運用サービス比較（${YEAR}・PR）`}>
          <p className="intro__lead">
            計算結果に合わせて手取りを増やすためのサービスをジャンル別に比較しています。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="分野から選ぶ">
          <TopicCards
            items={[
              { href: HIKAKU_FURUSATO_PATH, title: 'ふるさと納税サイト', text: '4サイトの違いと年内の締め切り' },
              { href: HIKAKU_KAIKEI_PATH, title: 'クラウド会計ソフト', text: '青色申告65万円控除に対応する4社' },
              { href: HIKAKU_SHOKEN_PATH, title: 'iDeCo・新NISAの証券会社', text: '手数料と商品で比べる4社' },
              { href: HIKAKU_TENSHOKU_PATH, title: '転職・年収査定', text: 'スカウト型とエージェント型の4社' },
              { href: HIKAKU_HOUSING_PATH, title: '住宅ローン', text: '金利と手数料の見方、比較サービスと銀行' },
              { href: HIKAKU_FP_PATH, title: '家計・保険の相談', text: '無料の理由と、相談前の確認' },
              { href: HIKAKU_CARD_PATH, title: '税金・経費の支払いカード', text: '納付の手数料と還元を比べる' },
              { href: HIKAKU_CRYPTO_PATH, title: '暗号資産の損益計算', text: '計算の方法と、ツール・取引所' },
            ]}
          />
          <LinkList items={[{ href: SHINDAN_PATH, label: 'どれが自分に合うか、3つの質問で調べる' }]} />
        </Section>
        <AffiliateSection context="salary" />
        <AffiliateSection context="freelance" heading="フリーランス・法人化向け（PR）" />
      </article>
    ),
  };
};

const idecoPage = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '手取り計算', path: '/' },
    { name: 'iDeCo累計節税シミュレーター', path: IDECO_PATH },
  ];
  return {
    path: IDECO_PATH,
    title: `iDeCo（イデコ）節税シミュレーター｜60歳までの累計節税額を計算（${YEAR}）｜${SITE_NAME}`,
    description: `現在の年齢・課税所得・毎月の掛金から、iDeCo（個人型確定拠出年金）で毎年戻る所得税・住民税と60歳までの累計節税額を即計算（${YEAR}）。`,
    jsonLd: [breadcrumbLd(crumbs), toolAppLd('ZEIKIN iDeCo節税シミュレーター', IDECO_PATH, 'iDeCoの年間・60歳までの累計節税額を計算します。')],
    priority: 0.9,
    tool: 'ideco',
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[2].name }]} />
        <Intro title={`iDeCo（イデコ）60歳までの累計節税シミュレーター（${YEAR}）`}>
          <p className="intro__lead">
            iDeCoの掛金は全額所得控除となり、所得税と住民税が毎年軽減されます。年齢・所得・掛金から累計節税額を即試算します。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
<Section title="職業別のiDeCo上限と節税額">
          <LinkList items={IDECO_JOBS.map((j) => ({ href: idecoJobPath(j.slug), label: `${j.name}：上限 月${yen(j.limit)}円` }))} />
        </Section>
                <AffiliateSection context="fp" heading="iDeCo・老後資金づくりに役立つサービス（PR）" />
      </article>
    ),
  };
};

const tenshokuPage = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '手取り計算', path: '/' },
    { name: '転職で年収が上がると手取りはいくら増えるか', path: TENSHOKU_PATH },
  ];
  return {
    path: TENSHOKU_PATH,
    title: `転職で年収アップしたら手取りはいくら増える？10年累計差額シミュレーター（${YEAR}）｜${SITE_NAME}`,
    description: `現在の年収と転職後の希望年収を入れるだけで、毎月の手取り増額・年間の手取り増額・10年間で貯まる差額を即計算（${YEAR}）。`,
    jsonLd: [breadcrumbLd(crumbs), toolAppLd('ZEIKIN 転職手取りアップ計算機', TENSHOKU_PATH, '転職前後の年収から手取り増加額と10年累計差額を計算します。')],
    priority: 0.9,
    tool: 'tenshoku',
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[2].name }]} />
        <Intro title={`転職で年収が上がると手取りはいくら増える？（${YEAR}）`}>
          <p className="intro__lead">
            年収が50万・100万円上がると税金と社会保険料を引かれたあとの「本当の手取り増」と10年累計差額がいくらになるかを即計算します。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="いまの年収別に増える手取り">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>会社員・東京都・40歳未満・扶養なし・賞与なし。年間の手取りの増え方</caption>
              <thead>
                <tr>
                  <th scope="col">いまの年収</th>
                  <th scope="col">+50万円</th>
                  <th scope="col">+100万円</th>
                  <th scope="col">+200万円</th>
                </tr>
              </thead>
              <tbody>
                {[300, 400, 500, 600, 700, 800, 1000].map((m) => {
                  const now = calcNenshu(m).employee.takeHome.annual;
                  return (
                    <tr key={m}>
                      <th scope="row">
                        <a href={nenshuPath(m)}>{m.toLocaleString('ja-JP')}万円</a>
                      </th>
                      {[50, 100, 200].map((d) => (
                        <td className="num" key={d}>+{yen(calcNenshu(m + d).employee.takeHome.annual - now)}円</td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="doc__note">年収が上がるほど所得税の税率が上がるため、増えた額面のうち手元に残る割合は小さくなります。</p>
        </Section>
        <Section title="内定の年収を比べるときに見るところ">
          <ul>
            <li>賞与の割合：賞与が業績で変わる会社では、賞与を除いた月給でも生活できるかを確かめます。</li>
            <li>固定残業代：年収に何時間分の残業代が入っているかで、同じ年収でも1時間あたりの額が変わります。</li>
            <li>住民税：転職した年も、前の年の所得をもとにした住民税を納めます。退職の時期によっては、残りをまとめて払います。</li>
            <li>退職金・企業年金・家賃補助：年収に出ないため、いまの会社の分も書き出して比べます。</li>
          </ul>
          <LinkList
            items={[
              { href: HIKAKU_TENSHOKU_PATH, label: '転職サービス4社の比較（PR）' },
              { href: TAISHOKUKIN_PATH, label: '退職金の手取りの計算' },
              { href: FUTSUCHOSHU_PATH, label: '住民税を自分で納める場合の手取り' },
            ]}
          />
        </Section>
        <AffiliateSection context="salary" heading="年収アップ・市場価値診断に役立つサービス（PR）" />
      </article>
    ),
  };
};

const taxCardPayPage = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '手取り計算', path: '/' },
    { name: '税金クレカ納付 損益計算', path: TAX_CARD_PAY_PATH },
  ];
  return {
    path: TAX_CARD_PAY_PATH,
    title: `税金のクレジットカード納付はお得？手数料とポイント損益分岐点シミュレーター（${YEAR}）｜${SITE_NAME}`,
    description: `所得税・消費税・法人税をクレジットカード納付したときの決済手数料（1万円ごと99円）と獲得ポイントの差引損益を即計算（${YEAR}）。`,
    jsonLd: [breadcrumbLd(crumbs), toolAppLd('ZEIKIN 税金クレカ納付シミュレーター', TAX_CARD_PAY_PATH, '税金クレジットカード納付の手数料とポイント還元差額を計算します。')],
    priority: 0.9,
    tool: 'card-pay',
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[2].name }]} />
        <Intro title={`税金クレジットカード納付 損益分岐点シミュレーター（${YEAR}）`}>
          <p className="intro__lead">
            国税のクレジットカード納付は決済手数料（約0.99%）がかかります。還元率が手数料を上回るかを金額別に即判定します。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <AffiliateSection context="card" heading="税金納付・経費決済に強いカード（PR）" />
      </article>
    ),
  };
};

const CARD_TAX_FAQS: Faq[] = [
  {
    q: '税金をクレジットカードで払うとポイントはつきますか',
    a: 'カード会社によって違います。ふだんの買い物と同じ率のカード、税金の支払いだけ率を下げているカード、対象外のカードがあります。楽天カードは2021年6月の利用分から、税金の支払いは500円につき1ポイントです。',
  },
  {
    q: '手数料をかけずに税金を払う方法はありますか',
    a: '国税は、口座から引き落とす振替納税やダイレクト納付なら、決済手数料なしで払えます。',
  },
];

const hikakuCardPage = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: 'サービス比較まとめ', path: HIKAKU_HUB_PATH },
    { name: '税金のカード払いとカードの選び方', path: HIKAKU_CARD_PATH },
  ];
  return {
    path: HIKAKU_CARD_PATH,
    title: `税金をクレジットカードで払うと得か損か（${YEAR}）｜手数料と還元率・カードの選び方｜${SITE_NAME}`,
    description: `国税のカード払いは1万円ごとに99円の手数料がかかる。税金の支払いだけ還元率が下がるカードの例、納税額別の損得、事業用とふだん用のカードの選び方を解説（${YEAR}・PR）。`,
    jsonLd: [breadcrumbLd(crumbs), faqLd(CARD_TAX_FAQS)],
    priority: 0.8,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`税金をカードで払うと得か損か（${YEAR}・PR）`}>
          <p className="intro__lead">
            国税のカード払いには、約0.99%の手数料がかかります。税金の支払いでの還元率がこれを下回るカードでは、払うほど損になります。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="納税額と還元率ごとの損得">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>ポイントから手数料を引いた額（1ポイント1円）</caption>
              <thead>
                <tr>
                  <th scope="col">納税額</th>
                  <th scope="col">手数料</th>
                  <th scope="col">還元0.2%</th>
                  <th scope="col">還元1.0%</th>
                </tr>
              </thead>
              <tbody>
                {[5, 10, 30, 50, 100].map((m) => (
                  <tr key={m}>
                    <th scope="row">{m}万円</th>
                    <td className="num">{yen(calculateTaxCardPay(m * MAN, 0.2).fee)}円</td>
                    {[0.2, 1].map((r) => {
                      const { netGain } = calculateTaxCardPay(m * MAN, r);
                      return (
                        <td key={r} className="num">
                          {netGain > 0 ? '+' : ''}
                          {yen(netGain)}円
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            還元率1.0%でも、手元に残るのは10万円の納税で10円ほどです。手数料は1万円ごとに上がるため、10万1円のような半端な額では損になることもあります。
          </p>
          <LinkList items={[{ href: TAX_CARD_PAY_PATH, label: '自分の納税額と還元率で計算する' }]} />
        </Section>
        <Section title="払う前に確かめること">
          <ul>
            <li>税金の支払いでの還元率：ふだんの買い物より低いカードがある。たとえば楽天カードは、ふだんは100円につき1ポイント、税金の支払いは500円につき1ポイント。</li>
            <li>利用できる枠：手数料を含めた額が、カードの利用可能枠に収まるか。</li>
            <li>分割やリボの手数料：分けて払うと、決済手数料とは別に、カード会社の手数料がかかる。</li>
            <li>手数料のかからない方法：口座振替（振替納税）やダイレクト納付なら、手数料は0円。</li>
          </ul>
          <Sources keys={['kokuzeiCard', 'rakutenCardTax']} />
        </Section>
        <Section title="カード払いが向く人・向かない人">
          <ul>
            <li>向く人：税金の支払いでも1.0%以上の還元があるカードを持っている人、支払いを引き落とし日まで延ばしたい人。</li>
            <li>向かない人：ポイント目当てで新しくカードを作る人。税金の支払いで還元率が下がるカードでは、手数料のほうが大きくなる。</li>
          </ul>
        </Section>
        <AffiliateSection context="card" heading="事業用・ふだん用のカード（PR）" />
        <Section title="よくある質問">
          <FaqList faqs={CARD_TAX_FAQS} />
        </Section>
      </article>
    ),
  };
};

const hikakuFpPage = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: 'サービス比較まとめ', path: HIKAKU_HUB_PATH },
    { name: '無料FP相談比較', path: HIKAKU_FP_PATH },
  ];
  return {
    path: HIKAKU_FP_PATH,
    title: `節税・老後資金・住宅ローン・保険の無料FP相談比較（${YEAR}）｜${SITE_NAME}`,
    description: `iDeCo・新NISA・ふるさと納税・住宅ローン・生命保険の見直しをファイナンシャルプランナー（FP）に無料相談できるサービスを比較（${YEAR}・PR）。`,
    jsonLd: [breadcrumbLd(crumbs)],
    priority: 0.8,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`節税・資産形成の無料FP相談比較（${YEAR}・PR）`}>
          <p className="intro__lead">
            家計・保険・老後資金・住宅ローンを、ファイナンシャルプランナー（FP）に無料で相談できるサービスです。無料の理由と、相談する前に確かめておくことをまとめました。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="相談が無料の理由">
          <p>
            無料のFP相談の多くは、保険の契約などがあったときに保険会社から支払われる手数料で運営されています。そのため、相談の中で保険や金融商品を案内されることがあります。案内された商品を契約する必要はありません。
          </p>
        </Section>
        <Section title="FPに相談できること・できないこと">
          <ul>
            <li>相談できること：家計の見直し、必要な保障の考え方、教育資金や老後資金の準備、住宅ローンの返済計画</li>
            <li>税理士に相談すること：自分の税額の計算、申告書の作成、個別の税務相談（税理士の資格が必要です）</li>
            <li>自分で確かめられること：手取り、ふるさと納税の上限、iDeCo で減る税金の目安（このサイトの計算機で試算できます）</li>
          </ul>
        </Section>
        <Section title="相談の前に確かめておくこと">
          <ul>
            <li>手元に用意するもの：源泉徴収票、加入中の保険証券、ローンの返済予定表、毎月の支出のメモ</li>
            <li>担当者に聞くこと：扱っている保険会社の数、手数料の受け取り方、相談後の連絡の方法</li>
            <li>その場で契約せず、提案書を持ち帰って比べる</li>
            <li>見直しで保険料が下がるとは限らない。いまの保険を解約する前に、新しい契約の保障が始まる日を確かめる</li>
          </ul>
          <p className="doc__note">
            先に数字を出しておくと、相談で話すことがはっきりします。<a href="/">手取り計算機</a>と<a href={FURUSATO_PATH}>ふるさと納税の上限</a>をご利用ください。
          </p>
        </Section>
        <AffiliateSection context="fp" heading="無料FP相談・資産形成サービス（PR）" />
      </article>
    ),
  };
};

const viHomePage = (): PageSpec => {
  const taxStats = getTaxCatalogStats();
  const faqs: Faq[] = [
    {
      q: 'Lương 5 triệu yên/năm tại Nhật Bản năm 2026 thực nhận bao nhiêu?',
      a: `Với nhân viên độc thân dưới 40 tuổi tại Tokyo (không thưởng), lương 5.000.000 JPY/năm thực nhận khoảng ${yen(calcNenshu(500).employee.takeHome.annual)} JPY/năm (khoảng ${yen(calcNenshu(500).employee.takeHome.monthly)} JPY/tháng).`,
    },
    {
      q: 'Năm đầu tiên sang Nhật có phải đóng thuế thị dân (Juminzei) không?',
      a: 'Không. Thuế thị dân Nhật Bản tính theo thu nhập năm trước đó, nên năm đầu tiên đến Nhật được miễn và bắt đầu khấu trừ từ tháng 6 năm thứ hai.',
    },
  ];
  const desc = `Công cụ tính lương thực nhận (Tedori), thuế thu nhập, thuế thị dân và bảo hiểm xã hội tại Nhật Bản 2026 (47 tỉnh thành, ${taxStats.total} loại thuế).`;
  return {
    path: VI_HOME_PATH,
    lang: 'vi',
    alternates: { ja: '/', en: EN_HOME_PATH, 'zh-Hans': ZH_HOME_PATH, ko: KO_HOME_PATH, vi: VI_HOME_PATH, pt: PT_HOME_PATH },
    title: `Tính Lương Thực Nhận & Thuế Tại Nhật Bản (${YEAR_NUM})｜Tedori Calculator｜${SITE_NAME}`,
    description: desc,
    jsonLd: [toolAppLd(`${SITE_NAME} Tính lương thực nhận Nhật Bản`, VI_HOME_PATH, desc), faqLd(faqs)],
    priority: 0.9,
    app: defaultInputs(25),
    top: (
      <Intro title={`Tính Lương Thực Nhận & Thuế Tại Nhật Bản (${YEAR_NUM})`}>
        <p className="intro__lead">
          Tính nhanh lương thực nhận (手取り), thuế thu nhập, thuế thị dân và bảo hiểm xã hội (47 tỉnh thành) theo mức thuế mới nhất năm 2026.
        </p>
      </Intro>
    ),
    bottom: (
      <article className="doc">
        <Section title="Bảng tra cứu lương thực nhận tại Nhật (2026, Tokyo)">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>Nhân viên độc thân dưới 40 tuổi tại Tokyo (chia đều 12 tháng)</caption>
              <thead>
                <tr>
                  <th scope="col">Lương gộp/năm</th>
                  <th scope="col">Thực nhận/năm</th>
                  <th scope="col">Thực nhận/tháng</th>
                  <th scope="col">Tỷ lệ</th>
                </tr>
              </thead>
              <tbody>
                {EN_SALARY_LIST.map((m) => {
                  const e = calcNenshu(m * 100).employee;
                  return (
                    <tr key={m}>
                      <th scope="row" className="num">{m}M JPY</th>
                      <td className="num">{yen(e.takeHome.annual)} JPY</td>
                      <td className="num">{yen(e.takeHome.monthly)} JPY</td>
                      <td className="num">{takeHomeRate(e.takeHome.annual, e.grossIncome.annual)}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="Câu hỏi thường gặp">
          <FaqList faqs={faqs} />
        </Section>
        <AffiliateSection context="global-en" heading="Dịch vụ chuyển tiền & thuế hữu ích tại Nhật" />
      </article>
    ),
  };
};

const ptHomePage = (): PageSpec => {
  const taxStats = getTaxCatalogStats();
  const faqs: Faq[] = [
    {
      q: 'Quanto é o salário líquido no Japão para 5 milhões de ienes em 2026?',
      a: `Para um funcionário solteiro com menos de 40 anos em Tóquio (sem bônus), 5.000.000 JPY/ano resulta em cerca de ${yen(calcNenshu(500).employee.takeHome.annual)} JPY líquidos por ano (aprox. ${yen(calcNenshu(500).employee.takeHome.monthly)} JPY/mês).`,
    },
    {
      q: 'Recém-chegados ao Japão pagam imposto residencial (Juminzei) no primeiro ano?',
      a: 'Não. O imposto residencial japonês é calculado sobre a renda do ano anterior, começando a ser cobrado em junho do segundo ano.',
    },
  ];
  const desc = `Calculadora de salário líquido, imposto de renda, imposto residencial e seguro social no Japão 2026 (47 províncias e lista dos ${taxStats.total} impostos).`;
  return {
    path: PT_HOME_PATH,
    lang: 'pt',
    alternates: { ja: '/', en: EN_HOME_PATH, 'zh-Hans': ZH_HOME_PATH, ko: KO_HOME_PATH, vi: VI_HOME_PATH, pt: PT_HOME_PATH },
    title: `Calculadora de Salário Líquido e Impostos no Japão (${YEAR_NUM})｜${SITE_NAME}`,
    description: desc,
    jsonLd: [toolAppLd(`${SITE_NAME} Calculadora Salário Japão`, PT_HOME_PATH, desc), faqLd(faqs)],
    priority: 0.9,
    app: defaultInputs(30),
    top: (
      <Intro title={`Calculadora de Salário Líquido e Impostos no Japão (${YEAR_NUM})`}>
        <p className="intro__lead">
          Calcule instantaneamente seu salário líquido, imposto de renda, imposto residencial e Shakai Hoken em Tóquio e todas as 47 províncias do Japão.
        </p>
      </Intro>
    ),
    bottom: (
      <article className="doc">
        <Section title="Tabela de Salário Líquido no Japão (2026, Tóquio)">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>Funcionário solteiro, menor de 40 anos, Tóquio (12 meses)</caption>
              <thead>
                <tr>
                  <th scope="col">Bruto anual</th>
                  <th scope="col">Líquido anual</th>
                  <th scope="col">Líquido mensal</th>
                  <th scope="col">Taxa líquida</th>
                </tr>
              </thead>
              <tbody>
                {EN_SALARY_LIST.map((m) => {
                  const e = calcNenshu(m * 100).employee;
                  return (
                    <tr key={m}>
                      <th scope="row" className="num">{m}M JPY</th>
                      <td className="num">{yen(e.takeHome.annual)} JPY</td>
                      <td className="num">{yen(e.takeHome.monthly)} JPY</td>
                      <td className="num">{takeHomeRate(e.takeHome.annual, e.grossIncome.annual)}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="Perguntas Frequentes">
          <FaqList faqs={faqs} />
        </Section>
        <AffiliateSection context="global-en" heading="Serviços úteis para residentes no Japão (Remessa & Impostos)" />
      </article>
    ),
  };
};

/* ───────── 税目ごとの詳しい解説（税率表と計算例） ───────── */

interface TaxGuide {
  title: string;
  description: string;
  lead: string;
  faqs: Faq[];
  body: ReactNode;
}

const pct = (rate: number) => `${Math.round(rate * 1000) / 10}%`;
const taxYen = (amount: number) => `${amount.toLocaleString('ja-JP', { maximumFractionDigits: 2 })}円`;

const shotokuzeiGuide = (): TaxGuide => {
  const ex = calcNenshu(500);
  const b = ex.basis;
  const rate = marginalIncomeTaxRate(b.taxableIncome);
  const bracket = INCOME_TAX_BRACKETS.find((r) => b.taxableIncome <= r.upTo) ?? INCOME_TAX_BRACKETS[0];
  return {
    title: `所得税の税率と計算のしかた（${YEAR}）｜速算表と年収別の早見表｜${SITE_NAME}`,
    description: `所得税の速算表（5%〜45%）と、年収300万〜1,500万円の所得税の早見表。年収500万円の計算を順番に解説。2027年からの防衛特別所得税、178万円までかからない理由も整理（${YEAR}）。`,
    lead: `年収500万円の会社員の所得税は、年${yen(ex.employee.incomeTax.annual)}円ほどです。税率は年収ではなく、控除を引いた後の「課税所得」で決まります。`,
    faqs: [
      { q: '所得税はいくらからかかりますか', a: '給与だけの人は、2026年の年収が178万円を超えるとかかります。給与所得控除（最低74万円）と基礎控除（104万円）を足した額です。社会保険料を払っている人は、その分も引けるため、年収200万円ほどまでかからないことがあります。' },
      { q: '税率が上がると、手取りが減ることはありますか', a: '所得税の税率が上がるだけで手取りが減ることはありません。高い税率がかかるのは、境目を超えた部分だけです。速算表の控除額は、その計算を1回で済ませるための数字です。' },
      { q: '2027年から所得税は上がりますか', a: '2027年分から、所得税額の1%の防衛特別所得税が加わります。同時に復興特別所得税が2.1%から1.1%に下がるため、合計は2.1%のままです。復興特別所得税の期間は、2037年までの予定から2047年までに延びました。' },
      { q: '毎月引かれている所得税と年間の額が合わないのはなぜですか', a: '毎月の天引きは、その月の給与から見積もった仮の額です。1年分の正しい額との差は、12月の年末調整か、翌年の確定申告で精算します。' },
    ],
    body: (
      <>
        <Section title="所得税の税率（速算表）">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>所得税 ＝ 課税所得 × 税率 − 控除額</caption>
              <thead>
                <tr>
                  <th scope="col">課税所得</th>
                  <th scope="col">税率</th>
                  <th scope="col">控除額</th>
                </tr>
              </thead>
              <tbody>
                {INCOME_TAX_BRACKETS.map((r, i) => (
                  <tr key={r.rate}>
                    <th scope="row">
                      {Number.isFinite(r.upTo) ? `${yen((r.upTo + 1000) / MAN)}万円未満` : `${yen((INCOME_TAX_BRACKETS[i - 1].upTo + 1000) / MAN)}万円以上`}
                    </th>
                    <td className="num">{pct(r.rate)}</td>
                    <td className="num">{yen(r.deduction)}円</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>この額に、復興特別所得税として2.1%を足した額を納めます。</p>
          <Sources keys={['shotokuzei']} />
        </Section>
        <Section title="年収500万円の所得税を順番に計算する">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>会社員・東京都・40歳未満・扶養なし・賞与なし</caption>
              <tbody>
                <tr><th scope="row">年収（額面）</th><td className="num">{yen(ex.employee.grossIncome.annual)}円</td></tr>
                <tr><th scope="row">給与所得控除を引いた額</th><td className="num">{yen(b.salaryIncome)}円</td></tr>
                <tr><th scope="row">社会保険料控除</th><td className="num">−{yen(b.socialInsuranceDeduction)}円</td></tr>
                <tr><th scope="row">基礎控除</th><td className="num">−{yen(b.basicDeduction)}円</td></tr>
                <tr><th scope="row">課税所得（千円未満切り捨て）</th><td className="num">{yen(b.taxableIncome)}円</td></tr>
                <tr><th scope="row">税率{pct(rate)}をかけ、{yen(bracket.deduction)}円を引く</th><td className="num">{yen(Math.floor(b.taxableIncome * bracket.rate - bracket.deduction))}円</td></tr>
                <tr className="doc__total"><th scope="row">2.1%を足した所得税</th><td className="num">{yen(incomeTaxFor(b.taxableIncome))}円</td></tr>
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="年収別の所得税の早見表">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>1年分。条件は上の計算と同じ</caption>
              <thead>
                <tr>
                  <th scope="col">年収</th>
                  <th scope="col">所得税</th>
                  <th scope="col">税率</th>
                </tr>
              </thead>
              <tbody>
                {[200, 300, 400, 500, 600, 700, 800, 1000, 1200, 1500].map((m) => {
                  const r = calcNenshu(m);
                  return (
                    <tr key={m}>
                      <th scope="row"><a href={nenshuPath(m)}>{m.toLocaleString('ja-JP')}万円</a></th>
                      <td className="num">{yen(r.employee.incomeTax.annual)}円</td>
                      <td className="num">{pct(marginalIncomeTaxRate(r.basis.taxableIncome))}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p>右の税率は、課税所得のいちばん高い部分にかかる率です。年収全体にかかるわけではありません。</p>
          <LinkList
            items={[
              { href: '/', label: '自分の条件で所得税と手取りを計算する' },
              { href: JUMINZEI_PATH, label: '住民税の計算のしかた' },
              { href: GENSEN_PATH, label: '源泉徴収票で所得税を確かめる' },
              { href: KAKUTEI_HUB_PATH, label: '確定申告が必要な人と期限' },
            ]}
          />
          <Sources keys={['boeiShotoku']} />
        </Section>
      </>
    ),
  };
};

const hojinzeiGuide = (): TaxGuide => {
  const at1000 = calculateCorporateTax(10_000_000);
  return {
    title: `法人税の税率と計算のしかた（${YEAR}）｜中小企業の15%と23.2%、利益別の早見表｜${SITE_NAME}`,
    description: `中小法人は所得800万円まで15%、超えた分は23.2%。利益300万〜1億円の法人税・地方法人税・防衛特別法人税の早見表と、2027年度の税制改正大綱で決まった軽減税率の延長を整理（${YEAR}）。`,
    lead: `資本金1億円以下の会社で所得が1,000万円なら、法人税は${yen(at1000.corporate)}円です。800万円までは15%、超えた分は23.2%で計算します。`,
    faqs: [
      { q: '赤字の会社にも法人税はかかりますか', a: '所得がなければ、法人税と地方法人税はかかりません。ただし、法人住民税の均等割は赤字でもかかります。資本金1,000万円以下・従業員50人以下の会社なら、標準で年7万円です。' },
      { q: '中小企業の15%の税率はいつまでですか', a: 'いまの法律では、2027年3月31日までに始まる事業年度が対象です。2026年12月18日に決まった与党の税制改正大綱では、所得が年1億円を超える事業年度を除いたうえで、2年延長するとしています。法律はまだ成立していません。' },
      { q: '防衛特別法人税は小さな会社にもかかりますか', a: '法人税額が年500万円以下ならかかりません。中小法人では、所得が約2,438万円を超えるとかかり始めます。2026年4月1日以後に始まる事業年度が対象で、税額が0円でも申告は必要です。' },
      { q: '個人事業主と会社では、どちらが税金が少ないですか', a: '所得の額、役員報酬の決め方、社会保険料で変わります。税率だけでは決まりません。会社にすると、社会保険料の会社負担と、赤字でもかかる均等割が増えます。' },
    ],
    body: (
      <>
        <Section title="法人税の税率">
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <caption>株式会社などの普通法人</caption>
              <thead>
                <tr>
                  <th scope="col">会社と所得</th>
                  <th scope="col">税率</th>
                </tr>
              </thead>
              <tbody>
                <tr><th scope="row">中小法人の、年800万円以下の部分</th><td>15%（所得が年10億円を超える年度は17%）</td></tr>
                <tr><th scope="row">中小法人の、年800万円を超える部分</th><td>23.2%</td></tr>
                <tr><th scope="row">それ以外の法人</th><td>全体に23.2%</td></tr>
              </tbody>
            </table>
          </div>
          <p>
            中小法人は、資本金1億円以下の会社などです。大きな会社の完全子会社は含まれません。直前3年間の所得の平均が15億円を超える会社は、800万円以下の部分が19%になります。
          </p>
          <Sources keys={['hojinzei']} />
        </Section>
        <Section title="利益（所得）別の早見表">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>中小法人・12か月決算・税額控除なし</caption>
              <thead>
                <tr>
                  <th scope="col">所得</th>
                  <th scope="col">法人税</th>
                  <th scope="col">国税の合計</th>
                </tr>
              </thead>
              <tbody>
                {[300, 500, 800, 1000, 1500, 2000, 3000, 5000, 10000].map((m) => {
                  const r = calculateCorporateTax(m * MAN);
                  return (
                    <tr key={m}>
                      <th scope="row" className="num">{m === 10000 ? '1億円' : `${m.toLocaleString('ja-JP')}万円`}</th>
                      <td className="num">{(r.corporate / MAN).toLocaleString('ja-JP')}万円</td>
                      <td className="num">約{yen(Math.round(r.total / MAN))}万円</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p>「国税の合計」は、次の3つを足した額です。</p>
          <ul>
            <li>法人税</li>
            <li>地方法人税：法人税額の10.3%</li>
            <li>防衛特別法人税：法人税額から500万円を引いた額の4%</li>
          </ul>
          <p>このほかに、法人住民税と法人事業税が都道府県と市町村でかかります。率は地域と会社の規模で変わるため、表には入れていません。</p>
          <Sources keys={['boeiHojin']} />
        </Section>
        <Section title="申告と納付の期限">
          <p>
            原則として、事業年度が終わった日の翌日から2か月以内に、申告と納付をします。3月決算の会社なら5月31日までです。前の年度の法人税額が20万円を超えた会社は、年度の途中にも中間申告をします。
          </p>
          <LinkList
            items={[
              { href: HOUJINKA_PATH, label: '個人事業主が会社にすると得になる目安' },
              { href: FREELANCE_PATH, label: 'フリーランスの手取りを計算する' },
              { href: taxDetailPath('chiho-hojinzei'), label: '地方法人税' },
              { href: taxDetailPath('boei-tokubetsu-hojinzei'), label: '防衛特別法人税' },
            ]}
          />
        </Section>
      </>
    ),
  };
};

const LIQUORS = [
  { name: 'ビール・発泡酒・新ジャンル', size: '350ml缶', tax: liquorTax('beer', 350) },
  { name: '缶チューハイ・ハイボール（11度未満）', size: '350ml缶', tax: liquorTax('sparkling', 350) },
  { name: '日本酒', size: '720ml', tax: liquorTax('brewed', 720) },
  { name: 'ワイン', size: '750ml', tax: liquorTax('brewed', 750) },
  { name: '焼酎（25度）', size: '1.8L', tax: liquorTax('shochu', 1800, 25) },
  { name: 'ウイスキー（40度）', size: '700ml', tax: liquorTax('whisky', 700, 40) },
  { name: '梅酒などのリキュール（14度）', size: '720ml', tax: liquorTax('liqueur', 720, 14) },
  { name: 'みりん', size: '1L', tax: liquorTax('mirin', 1000) },
] as const;

const shuzeiGuide = (): TaxGuide => ({
  title: `酒税はいくら？ビール・日本酒・ワイン・焼酎の1本あたりの税額（2026年10月から）｜${SITE_NAME}`,
  description: `2026年10月1日から、ビール・発泡酒・新ジャンルの酒税は350mlあたり54.25円に統一。缶チューハイ35円、日本酒720ml 72円など、お酒の種類別に1本あたりの税額と、改正の前後の差を整理。`,
  lead: 'ビールの酒税は、350ml缶1本で54.25円です。2026年10月1日から、発泡酒と新ジャンルも同じ額になりました。酒税は値段ではなく、量とアルコール度数で決まります。',
  faqs: [
    { q: 'ビールは2026年10月から安くなりましたか', a: '酒税は350mlあたり63.35円から54.25円へ、9.1円下がりました。店の値段は、メーカーと店が決めるため、税の差と同じだけ動くとは限りません。' },
    { q: '酒税にも消費税がかかりますか', a: 'かかります。お酒の値段には酒税が含まれていて、その値段に10%の消費税がかかります。2027年4月から食料品の消費税が1%になる予定ですが、お酒は10%のままです。' },
    { q: '酒税は誰が納めていますか', a: 'お酒をつくる会社と、輸入する会社が国に納めます。税の分は値段に含まれるので、負担するのは買う人です。' },
    { q: '高いお酒ほど酒税も高くなりますか', a: '値段では変わりません。同じ量・同じ種類なら、1,000円のワインも1万円のワインも酒税は同じです。焼酎やウイスキーは、度数が高いほど上がります。' },
  ],
  body: (
    <>
      <Section title="お酒1本あたりの酒税の早見表">
        <div className="doc__scroll">
          <table className="doc__table">
            <caption>2026年10月1日から。消費税は含まない</caption>
            <thead>
              <tr>
                <th scope="col">種類</th>
                <th scope="col">量</th>
                <th scope="col">酒税</th>
              </tr>
            </thead>
            <tbody>
              {LIQUORS.map((r) => (
                <tr key={r.name}>
                  <th scope="row">{r.name}</th>
                  <td>{r.size}</td>
                  <td className="num">{taxYen(r.tax)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>350mlのビールを24本買うと、酒税は{yen(liquorTax('beer', 350) * 24)}円です。</p>
        <Sources keys={['shuzei']} />
      </Section>
      <Section title="2026年10月の改正の前後の違い">
        <div className="doc__scroll">
          <table className="doc__table">
            <caption>350mlあたりの酒税</caption>
            <thead>
              <tr>
                <th scope="col">種類</th>
                <th scope="col">9月まで</th>
                <th scope="col">10月から</th>
              </tr>
            </thead>
            <tbody>
              <tr><th scope="row">ビール</th><td className="num">63.35円</td><td className="num">54.25円</td></tr>
              <tr><th scope="row">発泡酒・新ジャンル</th><td className="num">46.99円</td><td className="num">54.25円</td></tr>
              <tr><th scope="row">缶チューハイなど</th><td className="num">28円</td><td className="num">35円</td></tr>
            </tbody>
          </table>
        </div>
        <p>発泡酒は、麦芽の割合が25%未満のものです。日本酒とワインの税率は、2023年10月に同じ額になり、今回は変わっていません。</p>
        <Sources keys={['shuzeiKaisei']} />
      </Section>
      <Section title="税率の決まり方">
        <div className="doc__scroll">
          <table className="doc__table tax-nonstat">
            <caption>1キロリットル（1,000L）あたり</caption>
            <thead>
              <tr>
                <th scope="col">種類</th>
                <th scope="col">税率</th>
              </tr>
            </thead>
            <tbody>
              <tr><th scope="row">ビール・発泡酒</th><td>155,000円</td></tr>
              <tr><th scope="row">そのほかの発泡性のある酒（11度未満）</th><td>100,000円</td></tr>
              <tr><th scope="row">日本酒・ワイン</th><td>100,000円</td></tr>
              <tr><th scope="row">焼酎</th><td>200,000円。21度からは、20度を超える1度ごとに10,000円を足す</td></tr>
              <tr><th scope="row">ウイスキー・ブランデー・スピリッツ</th><td>370,000円。37度を超える1度ごとに10,000円を足す</td></tr>
              <tr><th scope="row">リキュール</th><td>120,000円。13度からは、12度を超える1度ごとに10,000円を足す</td></tr>
              <tr><th scope="row">みりん</th><td>20,000円</td></tr>
            </tbody>
          </table>
        </div>
        <p className="doc__note">焼酎・ウイスキー・リキュールなどのうち、発泡性がなく度数の低いもの（13度未満。リキュールは12度未満）には、これより低い税率があります。</p>
        <LinkList items={[{ href: CHANGE_2027_PATH, label: '2027年4月から食料品の消費税が1%になると、家計はいくら変わるか' }, { href: taxDetailPath('shohizei'), label: '消費税を計算する' }]} />
      </Section>
    </>
  ),
});

const TOBACCO_PRICE = 580;

const tabakozeiGuide = (): TaxGuide => {
  const now = tobaccoPackTax(TOBACCO_STAGES[0].national);
  const last = tobaccoPackTax(TOBACCO_STAGES[3].national);
  const vat = Math.round((TOBACCO_PRICE * 1000) / 11) / 100;
  const share = Math.round(((now + vat) / TOBACCO_PRICE) * 1000) / 10;
  return {
    title: `たばこ税は1箱いくら？2027年4月からの引き上げと内訳（紙巻き・加熱式）｜${SITE_NAME}`,
    description: `紙巻きたばこ1箱（20本）のたばこ税は304.88円。2027年4月・2028年4月・2029年4月に10円ずつ上がり、334.88円になります。税金の内訳、1日1箱の年間の税額、加熱式の課税の変更を整理。`,
    lead: `20本入り1箱にかかるたばこ税は、国と地方を合わせて${taxYen(now)}です。2027年4月から3年続けて、1箱あたり10円ずつ上がります。`,
    faqs: [
      { q: 'たばこは2027年4月にいくら値上がりしますか', a: '税は1箱20本あたり10円上がります。店の値段は、たばこ会社が申請して国が認可した額で決まるため、税の分と同じとは限りません。' },
      { q: '1箱の値段のうち、税金はどのくらいですか', a: `1箱${TOBACCO_PRICE}円の紙巻きたばこなら、たばこ税${taxYen(now)}と消費税${taxYen(vat)}で、合わせて${taxYen(Math.round((now + vat) * 100) / 100)}です。値段の約${share}%にあたります。` },
      { q: '加熱式たばこの税金は紙巻きと同じですか', a: '2026年10月から、紙で巻いたスティックは葉たばこなどの重さ0.35gを紙巻き1本として数え、0.35gに満たなくても1本と数えます。そのため、スティック1本の税は紙巻き1本とほぼ同じになりました。' },
      { q: 'たばこ税は何に使われますか', a: '国のたばこ税と地方のたばこ税は、使い道の決まっていない税です。たばこ特別税は、旧国鉄などの債務の返済に使われます。2027年からの引き上げ分は、防衛費の財源とされています。' },
    ],
    body: (
      <>
        <Section title="1箱（20本）の税金の内訳">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>紙巻きたばこ。2027年3月まで</caption>
              <thead>
                <tr>
                  <th scope="col">税金</th>
                  <th scope="col">1,000本</th>
                  <th scope="col">1箱</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['国のたばこ税', TOBACCO_STAGES[0].national],
                  ['たばこ特別税（国）', TOBACCO_LOCAL.special],
                  ['道府県たばこ税', TOBACCO_LOCAL.prefectural],
                  ['市町村たばこ税', TOBACCO_LOCAL.municipal],
                ].map(([name, v]) => (
                  <tr key={name}>
                    <th scope="row">{name}</th>
                    <td className="num">{yen(Number(v))}円</td>
                    <td className="num">{taxYen((Number(v) * 20) / 1000)}</td>
                  </tr>
                ))}
                <tr className="doc__total">
                  <th scope="row">合計</th>
                  <td className="num">{yen(now * 50)}円</td>
                  <td className="num">{taxYen(now)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>このほかに、値段に対して消費税がかかります。</p>
        </Section>
        <Section title="2027年4月からの引き上げ">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>上がるのは国のたばこ税だけ。1日1箱は365箱で計算</caption>
              <thead>
                <tr>
                  <th scope="col">時期</th>
                  <th scope="col">1箱の税</th>
                  <th scope="col">1日1箱の1年分</th>
                </tr>
              </thead>
              <tbody>
                {TOBACCO_STAGES.map((st) => (
                  <tr key={st.from}>
                    <th scope="row">{st.from}</th>
                    <td className="num">{taxYen(tobaccoPackTax(st.national))}</td>
                    <td className="num">{yen(Math.round(tobaccoPackTax(st.national) * 365))}円</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>1日1箱の人は、2029年4月からの1年間で、いまより{yen(Math.round((last - now) * 365))}円多く税金を払うことになります（消費税を除く）。</p>
          <Sources keys={['tabako']} />
        </Section>
        <Section title="加熱式たばこの数え方">
          <p>加熱式たばこは、重さを紙巻きの本数に直して税をかけます。2026年4月と10月の2段階で変わりました。</p>
          <ul>
            <li>紙などで巻いたスティック：フィルターなどを除いた重さ0.35gを、紙巻き1本と数える。0.35gに満たないスティックも1本と数える。</li>
            <li>カプセルなど、それ以外のもの：重さ0.2gを、紙巻き1本と数える。1個が4g未満の品目は、1個を紙巻き20本と数える。</li>
          </ul>
          <Sources keys={['tabakoMof']} />
          <LinkList
            items={[
              { href: taxDetailPath('tabako-tokubetsuzei'), label: 'たばこ特別税' },
              { href: taxDetailPath('dofuken-tabakozei'), label: '道府県たばこ税' },
              { href: taxDetailPath('shichoson-tabakozei'), label: '市町村たばこ税' },
              { href: CHANGE_2027_PATH, label: '2027年に手取りと家計はどう変わるか' },
            ]}
          />
        </Section>
      </>
    ),
  };
};

const TAX_GUIDES: Partial<Record<string, () => TaxGuide>> = {
  shotokuzei: shotokuzeiGuide,
  hojinzei: hojinzeiGuide,
  shuzei: shuzeiGuide,
  tabakozei: tabakozeiGuide,
};

/* ───────── 金利 ───────── */

const ratePct = (r: number, digits = 3) => `${r.toFixed(digits).replace(/(\.\d\d)0$/, '$1')}%`;
const jpDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${y}年${m}月${d}日`;
};
const shortDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return y === 2026 ? `${m}/${d}` : `${y}/${m}/${d}`;
};
const KINRI_CHECKED = jpDate(BANKS_CHECKED);
const KINRI_MONTH = '2026年12月';

const Out = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
);

const BankRate = ({ bank, value }: { bank: Bank; value: number | null }) =>
  value === null ? <td className="bank-none"><Out href={bank.url}>公式で確認</Out></td> : <td className="num">{ratePct(value)}</td>;

const BankTable = ({ caption, banks }: { caption: string; banks: Bank[] }) => (
  <div className="doc__scroll">
    <table className="doc__table bank-table">
      <caption>{caption}</caption>
      <thead>
        <tr>
          <th scope="col">銀行</th>
          <th scope="col">普通</th>
          <th scope="col">定期1年</th>
        </tr>
      </thead>
      <tbody>
        {banks.map((b) => (
          <tr key={b.name}>
            <th scope="row">
              <Out href={b.url}>{b.name}</Out>
              <span className="bank-table__meta">
                {b.pref}
                {(b.ordinary !== null || b.fixed1y !== null) && `・${b.asOf ? `${shortDate(b.asOf)}時点` : '公式に日付なし'}`}
              </span>
              {b.note && <span className="bank-table__meta">{b.note}</span>}
              {b.next && (
                <span className="bank-table__meta">
                  <Out href={b.next.url}>{jpDate(b.next.from)}から普通{ratePct(b.next.ordinary)}</Out>
                </span>
              )}
            </th>
            <BankRate bank={b} value={b.ordinary} />
            <BankRate bank={b} value={b.fixed1y} />
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const kinriLinks = (self: string) =>
  [
    { href: KINRI_PATH, label: '金利の一覧' },
    { href: KINRI_BANK_PATH, label: '全国の銀行の預金金利' },
    { href: KINRI_RISOKU_PATH, label: '預金の利息を計算する' },
    { href: KINRI_LOAN_PATH, label: '住宅ローンの金利' },
  ].filter((l) => l.href !== self);

const kinriPage = (): PageSpec => {
  const crumbs = [{ name: SITE_NAME, path: '/' }, { name: '金利の一覧', path: KINRI_PATH }];
  const faqs: Faq[] = [
    { q: 'いまの政策金利は何%ですか', a: '1.5%程度です。日本銀行が2026年12月18日に、1.25%程度から引き上げました。12月21日から適用されています。' },
    { q: '政策金利が上がると、預金の金利はいつ上がりますか', a: '銀行ごとに違います。2026年12月の利上げでは、大手の銀行の多くが2027年2月1日から普通預金を0.60%に上げると発表しました。1月に上げるネット銀行もあります。' },
    { q: '住宅ローンの変動金利も上がりますか', a: '変動金利の多くは、短期プライムレートをもとに決まります。短期プライムレートは政策金利が上がると見直されることが多く、返済中の人の金利にも数か月遅れて反映されます。時期は銀行と契約によって違います。' },
    { q: '税金を納めるのが遅れたときの延滞税は何%ですか', a: `2026年中の期間は、納期限の翌日から2か月までが年${TAX_INTEREST[0].y2026}%、その後が年${TAX_INTEREST[1].y2026}%です。2027年中の期間は、${TAX_INTEREST[0].y2027}%と${TAX_INTEREST[1].y2027}%に上がります。` },
  ];
  const main: { name: string; rate: string; when: string; href?: string }[] = [
    { name: '政策金利（日本銀行）', rate: '1.50%', when: '12月21日から' },
    { name: '普通預金の平均', rate: ratePct(DEPOSIT_AVERAGE.ordinary), when: DEPOSIT_AVERAGE.month, href: KINRI_BANK_PATH },
    { name: '定期預金1年の平均', rate: ratePct(DEPOSIT_AVERAGE.fixed1y), when: DEPOSIT_AVERAGE.month, href: KINRI_BANK_PATH },
    { name: '個人向け国債（変動10年）', rate: ratePct(JGB_RETAIL.floating10), when: '12月の募集分' },
    { name: '個人向け国債（固定5年）', rate: ratePct(JGB_RETAIL.fixed5), when: '12月の募集分' },
    { name: '個人向け国債（固定3年）', rate: ratePct(JGB_RETAIL.fixed3), when: '12月の募集分' },
    { name: 'フラット35（21〜35年）', rate: ratePct(FLAT35.to35), when: FLAT35.month, href: KINRI_LOAN_PATH },
    { name: '短期プライムレート', rate: ratePct(PRIME_RATES.short), when: '11月9日から' },
    { name: '長期プライムレート', rate: ratePct(PRIME_RATES.long), when: '12月10日から' },
  ];
  const nexts = BANKS.filter((b) => b.next).sort((a, b) => a.next!.from.localeCompare(b.next!.from));
  return {
    path: KINRI_PATH,
    title: `金利の一覧（${KINRI_MONTH}）｜政策金利・預金・住宅ローン・国債・延滞税｜${SITE_NAME}`,
    description: '政策金利1.5%、普通預金と定期預金の平均、個人向け国債、フラット35、プライムレート、延滞税の割合を1ページに整理。2027年1月・2月に上がる普通預金の金利も、発表した銀行ごとに載せています。',
    og: { kicker: `金利の一覧（${KINRI_MONTH}）`, title: 'いまの政策金利', figureLabel: '日本銀行', figure: '1.5%', note: '預金・住宅ローン・国債・延滞税の割合も' },
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.9,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[1].name }]} />
        <Intro title={`金利の一覧（${KINRI_MONTH}）`}>
          <p className="intro__lead">
            日本銀行は2026年12月18日に、政策金利を1.5%程度へ引き上げました。預金、住宅ローン、国債から、税金の延滞税まで、くらしにかかわる金利をまとめています。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="いまの主な金利の一覧">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>年利。預金と国債は税引前（{KINRI_CHECKED}に確認）</caption>
              <thead><tr><th scope="col">種類</th><th scope="col">金利</th><th scope="col">時点</th></tr></thead>
              <tbody>
                {main.map((r) => (
                  <tr key={r.name}>
                    <th scope="row">{r.href ? <a href={r.href}>{r.name}</a> : r.name}</th>
                    <td className="num">{r.rate}</td>
                    <td className="num">{r.when}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>国債の変動10年は、半年ごとに利率が変わります。固定5年と固定3年は、満期まで変わりません。12月の募集は{JGB_RETAIL.period}で、発行は{JGB_RETAIL.issue}です。</p>
          <p className="doc__note">短期プライムレートは、大手の銀行でいちばん多い値。フラット35は、融資率9割以下・団信つきでいちばん多い金利。</p>
          <Sources keys={['bojPolicy', 'bojDeposit', 'bojPrime', 'jgbRetail', 'flat35Netbk']} />
          <LinkList items={kinriLinks(KINRI_PATH)} />
        </Section>
        <Section title="いつ、どの銀行の普通預金が上がるか">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>発表を確かめられた銀行だけ（{KINRI_CHECKED}まで）</caption>
              <thead><tr><th scope="col">銀行</th><th scope="col">いつから</th><th scope="col">金利</th></tr></thead>
              <tbody>
                {nexts.map((b) => (
                  <tr key={b.name}>
                    <th scope="row"><Out href={b.next!.url}>{b.name}</Out></th>
                    <td className="num">{shortDate(b.next!.from)}</td>
                    <td className="num">{b.ordinary !== null && `${ratePct(b.ordinary)}→`}{ratePct(b.next!.ordinary)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>あおぞら銀行はBANK口座の100万円までの金利です。すでに預けているお金にも、その日から新しい金利が付きます。定期預金は、預けたときの金利が満期まで続きます。</p>
        </Section>
        <Section title="政策金利の推移">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>日本銀行が決めた月と、誘導する水準</caption>
              <thead><tr><th scope="col">決めた月</th><th scope="col">政策金利</th></tr></thead>
              <tbody>
                {POLICY_RATES.map((r) => <tr key={r.month}><th scope="row">{r.month}</th><td className="num">{r.rate}</td></tr>)}
              </tbody>
            </table>
          </div>
          <p>次に金融政策を決める会合は、2027年1月21日と22日です。</p>
          <Sources keys={['bojPolicy', 'bojCall']} />
        </Section>
        <Section title="税金にかかわる金利の一覧">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>国税の割合（年）。期間がかかる年で変わる</caption>
              <thead><tr><th scope="col">種類</th><th scope="col">2026年</th><th scope="col">2027年</th></tr></thead>
              <tbody>
                {TAX_INTEREST.map((r) => (
                  <tr key={r.name}><th scope="row">{r.name}</th><td className="num">{r.y2026}%</td><td className="num">{r.y2027}%</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>延滞税は、納める日が遅れた日数に応じてかかります。金利の上昇を受けて、2027年はどれも0.4ポイント上がります。</p>
          <Sources keys={['entaizei', 'entaizeiMof']} />
          <LinkList items={[{ href: KAKUTEI_HUB_PATH, label: '確定申告の期限と納め方' }, { href: TAX_CARD_PAY_PATH, label: '税金をカードで払うときの手数料と還元' }]} />
        </Section>
        <Section title="よくある質問"><FaqList faqs={faqs} /></Section>
      </article>
    ),
  };
};

const kinriBankPage = (): PageSpec => {
  const crumbs = [{ name: SITE_NAME, path: '/' }, { name: '金利の一覧', path: KINRI_PATH }, { name: '全国の銀行の預金金利', path: KINRI_BANK_PATH }];
  const s = bankStats();
  const top = BANKS.filter((b) => b.fixed1y !== null).sort((a, b) => b.fixed1y! - a.fixed1y!).slice(0, 10);
  const faqs: Faq[] = [
    { q: '普通預金の金利は、いまどのくらいですか', a: `公式ページで確かめられた${s.withOrdinary}行のうち、${s.atHalf}行が0.50%です。2027年1月から2月にかけて、0.60%に上げる銀行が増えます。` },
    { q: '100万円を1年預けると、利息はいくらですか', a: `金利0.50%なら${yen(depositInterest(100 * MAN, 0.5, 1).gross)}円で、税金を引くと${yen(depositInterest(100 * MAN, 0.5, 1).net)}円です。0.60%なら税引後${yen(depositInterest(100 * MAN, 0.6, 1).net)}円、1.90%なら${yen(depositInterest(100 * MAN, 1.9, 1).net)}円です。` },
    { q: '銀行が破綻したら、預金はどうなりますか', a: '利息の付く普通預金や定期預金は、預金保険により、1つの銀行につき1人あたり元本1,000万円までとその利息が守られます。同じ銀行の口座は、支店が違っても合計で数えます。' },
    { q: '信用金庫や信用組合、外国の銀行は載っていますか', a: 'このページは、銀行の免許を持つ日本の銀行の一覧です。信用金庫、信用組合、労働金庫、農協、外国銀行の支店は載せていません。' },
  ];
  return {
    path: KINRI_BANK_PATH,
    title: `全国の銀行一覧と預金金利（${KINRI_MONTH}）｜普通預金・定期1年を${s.listed}行で比較｜${SITE_NAME}`,
    description: `メガバンク、ネット銀行、信託銀行、地方銀行、第二地方銀行の普通預金と定期預金1年の金利を、地域別の一覧に。各行の公式ページで確かめ、いつの金利か、2027年に上がる予定の金利、公式ページへのリンクを付けています。`,
    og: { kicker: `全国の銀行の預金金利（${KINRI_MONTH}）`, title: '普通預金でいちばん多い金利', figureLabel: `${s.withOrdinary}行のうち${s.atHalf}行`, figure: '0.50%', note: '地域別の一覧と、2027年に上がる予定の金利' },
    jsonLd: [
      breadcrumbLd(crumbs),
      datasetLd(`全国の銀行の預金金利（${KINRI_MONTH}）`, `日本の銀行${s.listed}行の普通預金と定期預金1年の金利（税引前の年利）。各行の公式ページで確認し、確かめられなかった金利は空欄。`, KINRI_BANK_PATH, DATA_FILES.banks, ['普通預金の金利', '定期預金1年の金利', '次の普通預金の金利']),
      faqLd(faqs),
    ],
    priority: 0.9,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`全国の銀行一覧と預金金利（${KINRI_MONTH}）`}>
          <p className="intro__lead">
            免許を持つ{s.total}の銀行を、業態と地域で分けて並べました。普通預金は、確かめられた{s.withOrdinary}行のうち{s.atHalf}行が0.50%です。差が出るのは、1年の定期預金です。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="業態と地域から探す">
          <LinkList items={BANK_GROUPS.map((g) => ({ href: `#${g.id}`, label: g.label, Icon: Landmark }))} />
          <p>金利は税引前の年利で、店頭に表示される基本のものです。定期預金は300万円未満を1年預ける場合です。</p>
          <p className="doc__note">
            {KINRI_CHECKED}に各行の公式ページで確認。「公式で確認」は、公式ページの数字を読み取れなかったところです。金利は変わるため、預ける前に公式ページを見てください。
          </p>
          <DataLink files={[{ href: DATA_FILES.banks, label: '全国の銀行の預金金利' }]} />
        </Section>
        <Section title="1年定期の金利が高い順の早見表">
          <div className="doc__scroll">
            <table className="doc__table bank-table">
              <caption>確かめられた{s.withFixed}行のうち上位10行。100万円を1年預けた利息</caption>
              <thead><tr><th scope="col">銀行</th><th scope="col">定期1年</th><th scope="col">税引後の利息</th></tr></thead>
              <tbody>
                {top.map((b) => (
                  <tr key={b.name}>
                    <th scope="row"><Out href={b.url}>{b.name}</Out>{b.note && <span className="bank-table__meta">{b.note}</span>}</th>
                    <td className="num">{ratePct(b.fixed1y!)}</td>
                    <td className="num">{yen(depositInterest(100 * MAN, b.fixed1y!, 1).net)}円</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>期間限定の金利や、金額に条件のある金利を含みます。満期の後は、その時点の通常の金利に変わるのが一般的です。満期の前に解約すると、利息は大きく減ります。</p>
          <LinkList items={[{ href: KINRI_RISOKU_PATH, label: '金額と期間を変えて利息を計算する' }]} />
        </Section>
        {BANK_GROUPS.map((g) => (
          <Section key={g.id} id={g.id} title={`${g.label}の金利一覧`}>
            <BankTable caption="普通預金と、定期預金1年（年利・税引前）" banks={BANKS.filter((b) => b.group === g.id)} />
          </Section>
        ))}
        <Section title="金利を載せていない銀行">
          <p>次の{BANKS_NAME_ONLY.length}行は、資産の管理や法人との取引が中心などの理由で、個人向けの円預金の金利を確かめられなかったため、名前だけを載せています。</p>
          <p>{BANKS_NAME_ONLY.join('、')}</p>
          <Sources keys={['fsaBanks']} />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
          <Sources keys={['dic']} />
        </Section>
        <Section title="あわせて見る金利">
          <LinkList items={kinriLinks(KINRI_BANK_PATH)} />
        </Section>
      </article>
    ),
  };
};

const kinriRisokuPage = (): PageSpec => {
  const crumbs = [{ name: SITE_NAME, path: '/' }, { name: '金利の一覧', path: KINRI_PATH }, { name: '預金の利息の計算', path: KINRI_RISOKU_PATH }];
  const ex = depositInterest(100 * MAN, 0.5, 1);
  const faqs: Faq[] = [
    { q: '預金の利息にかかる税金は何%ですか', a: '20.315%です。内訳は国税が15.315%、地方税が5%です。利息が口座に入るときに引かれているため、原則として確定申告はいりません。' },
    { q: '2027年から利息の税金は変わりますか', a: '合計の20.315%は変わりません。2027年1月から、国税のうち復興特別所得税が下がり、同じ分だけ防衛特別所得税が加わります。' },
    { q: '利息の税金を取り戻せることはありますか', a: '預金の利息は、ほかの所得と分けて税金が引かれて終わる「源泉分離課税」です。確定申告をしても戻りません。障害者手帳を持つ人などは、350万円までの預金の利息が非課税になるマル優を使えることがあります。' },
    { q: '会社の預金の利息も同じ税率ですか', a: '法人は地方税の5%がかからず、15.315%が引かれます。引かれた分は、法人税の計算で差し引けます。このページの計算機は個人向けです。' },
  ];
  return {
    path: KINRI_RISOKU_PATH,
    title: `預金の利息の計算｜税引後の手取りと、100万円・1000万円の早見表｜${SITE_NAME}`,
    description: `預ける金額・金利・期間から、税金20.315%を引いた利息を計算。100万円を年0.5%で1年預けると税引後${yen(ex.net)}円。金利0.4%〜2%で、100万円と1,000万円の早見表と、単利・複利の差も載せています。`,
    og: { kicker: '預金の利息の計算', title: '100万円を年0.5%で1年', figureLabel: '税引後の利息', figure: `${yen(ex.net)}円`, note: `税引前${yen(ex.gross)}円から、税金20.315%を引いた額` },
    jsonLd: [breadcrumbLd(crumbs), toolAppLd('ZEIKIN 預金の利息の計算', KINRI_RISOKU_PATH, '預ける金額・金利・期間から、税引後の利息を計算します。'), faqLd(faqs)],
    priority: 0.9,
    tool: 'deposit-interest',
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title="預金の利息の計算（税引後）">
          <p className="intro__lead">預金の利息からは、税金が20.315%引かれます。金額・金利・期間を入れると、口座に入る利息を計算します。</p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="1年の利息の早見表（税引後）">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>1年預けたときに受け取る額</caption>
              <thead>
                <tr><th scope="col">金利</th>{[100, 1000].map((m) => <th scope="col" key={m}>{yen(m)}万円</th>)}</tr>
              </thead>
              <tbody>
                {[0.4, 0.5, 0.6, 0.7, 1, 1.2, 1.5, 1.9, 2].map((r) => (
                  <tr key={r}>
                    <th scope="row">{r}%</th>
                    {[100, 1000].map((m) => <td className="num" key={m}>{yen(depositInterest(m * MAN, r, 1).net)}円</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="利息の計算のしかた">
          <ol>
            <li>利息：預けた額 × 金利 × 年数。100万円を年0.5%で1年なら{yen(ex.gross)}円。</li>
            <li>国税：利息の15.315%。1円未満は切り捨てて{yen(ex.nationalTax)}円。</li>
            <li>地方税：利息の5%で{yen(ex.localTax)}円。</li>
            <li>受け取る額：{yen(ex.gross)}円 − {yen(ex.nationalTax)}円 − {yen(ex.localTax)}円 ＝ {yen(ex.net)}円。</li>
          </ol>
          <p>普通預金は1日ごとの残高で計算し、利息は半年ごとに入る銀行が多いため、実際の額とは数円の差が出ることがあります。</p>
          <Sources keys={['risoku', 'maruyu', 'boeiShotoku']} />
        </Section>
        <Section title="単利と半年複利の違い">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>100万円を年1%で預けた場合（税引後）</caption>
              <thead><tr><th scope="col">期間</th><th scope="col">単利</th><th scope="col">半年複利</th></tr></thead>
              <tbody>
                {[3, 5, 10].map((y) => (
                  <tr key={y}>
                    <th scope="row">{y}年</th>
                    <td className="num">{yen(depositInterest(100 * MAN, 1, y).net)}円</td>
                    <td className="num">{yen(depositInterest(100 * MAN, 1, y, true).net)}円</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>複利は、付いた利息にも次の利息が付く方法です。定期預金では、3年以上の期間で選べる銀行が多くあります。</p>
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <Section title="あわせて見る金利">
          <LinkList items={[...kinriLinks(KINRI_RISOKU_PATH), { href: TOUSHI_PATH, label: '株や投資信託の税金と新NISA' }]} />
        </Section>
      </article>
    ),
  };
};

const kinriLoanPage = (): PageSpec => {
  const crumbs = [{ name: SITE_NAME, path: '/' }, { name: '金利の一覧', path: KINRI_PATH }, { name: '住宅ローンの金利', path: KINRI_LOAN_PATH }];
  const pay = (r: number) => monthlyRepayment(4000 * MAN, r, 35);
  const faqs: Faq[] = [
    { q: '変動金利と固定金利の差は、いまどのくらいですか', a: `2026年12月は、変動が1%台の前半から後半、フラット35（21〜35年）が${ratePct(FLAT35.to35)}です。4,000万円を35年で借りると、年1.5%なら毎月${yen(pay(1.5))}円、${ratePct(FLAT35.to35)}なら${yen(pay(FLAT35.to35))}円です。変動は、借りた後に金利が上がると返済も増えます。` },
    { q: '返済中の変動金利は、いつ上がりますか', a: '4月1日と10月1日の年2回見直し、数か月後の返済から変える銀行が多くあります。毎月見直す銀行や契約もあるため、返済予定表で確かめてください。' },
    { q: 'この表の金利で必ず借りられますか', a: '審査の結果や、自己資金の割合、団信の種類で変わります。申し込んだ日ではなく、借りる日の金利が使われます。' },
  ];
  return {
    path: KINRI_LOAN_PATH,
    title: `住宅ローンの金利（${KINRI_MONTH}）｜変動金利・フラット35と毎月の返済額｜${SITE_NAME}`,
    description: `2026年12月の住宅ローンの変動金利を、メガバンクとネット銀行の公式ページで確認して一覧に。フラット35は21〜35年で${ratePct(FLAT35.to35)}。4,000万円を借りたときの返済額と、金利が上がったときの差も計算しています。`,
    og: { kicker: `住宅ローンの金利（${KINRI_MONTH}）`, title: 'フラット35（21〜35年）', figureLabel: 'いちばん多い金利', figure: ratePct(FLAT35.to35), note: 'メガバンクとネット銀行の変動金利も' },
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.9,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`住宅ローンの金利（${KINRI_MONTH}）`}>
          <p className="intro__lead">新しく借りる人の変動金利は、主な銀行で1%台です。全期間固定のフラット35は、21〜35年の借入れで{ratePct(FLAT35.to35)}になりました。</p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="変動金利の一覧（新しく借りる場合）">
          <div className="doc__scroll">
            <table className="doc__table bank-table">
              <caption>{KINRI_MONTH}の適用金利（年）。{KINRI_CHECKED}に公式ページで確認</caption>
              <thead><tr><th scope="col">銀行</th><th scope="col">変動金利</th></tr></thead>
              <tbody>
                {MORTGAGE_VARIABLE.map((r) => (
                  <tr key={r.name}>
                    <th scope="row"><Out href={r.url}>{r.name}</Out><span className="bank-table__meta">{r.note}</span></th>
                    <td className="num">{r.rate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>「から」と付くものは、いちばん低い条件の金利です。事務手数料や保証料、団信の内容が違うため、金利だけでは比べられません。</p>
          <LinkList items={[{ href: HIKAKU_HOUSING_PATH, label: '金利と手数料を合わせた総額の比べ方（PR）' }]} />
        </Section>
        <Section title="フラット35の金利の一覧">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>{FLAT35.month}に資金を受け取る場合の、いちばん多い金利</caption>
              <thead><tr><th scope="col">返済期間</th><th scope="col">金利</th></tr></thead>
              <tbody>
                <tr><th scope="row">15〜20年</th><td className="num">{ratePct(FLAT35.to20)}</td></tr>
                <tr><th scope="row">21〜35年</th><td className="num">{ratePct(FLAT35.to35)}</td></tr>
                <tr><th scope="row">36〜50年</th><td className="num">{ratePct(FLAT35.to50)}</td></tr>
              </tbody>
            </table>
          </div>
          <p>融資率9割以下・団信つきの場合です。住宅の性能や子どもの人数などの条件に合うと、はじめの5年間は最大で年1%下がります。</p>
          <Sources keys={['flat35Netbk', 'flat35']} />
        </Section>
        <Section title="金利ごとの毎月の返済額の早見表">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>4,000万円を35年で借りた場合（元利均等・賞与返済なし）</caption>
              <thead><tr><th scope="col">金利</th><th scope="col">毎月の返済</th><th scope="col">利息の合計</th></tr></thead>
              <tbody>
                {[1, 1.5, 2, 2.5, 3, 3.85].map((r) => (
                  <tr key={r}>
                    <th scope="row">{r}%</th>
                    <td className="num">{yen(pay(r))}円</td>
                    <td className="num">約{yen(Math.round((pay(r) * 420 - 4000 * MAN) / MAN))}万円</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>1.5%から2.5%に上がると、毎月の返済は{yen(pay(2.5) - pay(1.5))}円増えます（最初からその金利だった場合の比較）。</p>
          <LinkList
            items={[
              { href: HOME_BUDGET_PATH, label: '手取りから、返せる借入額を計算する' },
              { href: HOUSING_LOAN_PATH, label: '住宅ローン控除で減る税金を計算する' },
            ]}
          />
        </Section>
        <Section title="2027年に金利が変わる時期">
          <p>
            三菱UFJ銀行は、変動金利のもとになる短期プライムレートを、2027年2月1日から2.625%から2.875%に上げます。日本銀行の12月の利上げを受けたもので、ほかの銀行も同じように見直すところが増えています。
          </p>
          <p>みずほ銀行では、2027年3月までに借りた人の金利が、7月の返済分から0.25%以上上がります。ドコモSMTBネット銀行は、2027年1月から、自己資金の割合で引き下げ幅を変えます。</p>
          <Sources keys={['mufgPrime', 'mizuhoLoan', 'netbkLoan']} />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <Section title="あわせて見る金利">
          <LinkList items={kinriLinks(KINRI_LOAN_PATH)} />
        </Section>
      </article>
    ),
  };
};

const juminzeiPage = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '日本の税金一覧', path: TAXES_PATH },
    { name: '住民税', path: JUMINZEI_PATH },
  ];
  const ex = calcNenshu(500);
  const faqs: Faq[] = [
    { q: '住民税はいくらからかかりますか', a: '扶養する家族がいない会社員やパートの人は、2026年の年収が119万円を超えると、2027年度の住民税がかかります（東京23区など）。地域によっては約112万円からかかります。2025年の年収で決まる2026年度の住民税は、110万円が基準でした。' },
    { q: '新卒の1年目に住民税がないのはなぜですか', a: '住民税は前の年の所得で決まるためです。学生のときの収入が少なければ、1年目は引かれません。2年目の6月から引かれるので、その分の手取りが減ります。' },
    { q: '退職すると住民税はどうなりますか', a: '1月から4月に退職すると、5月までの残りを最後の給与や退職金からまとめて引かれるのが原則です。6月から12月に退職した場合は、残りを自分で納めるか、最後の給与からまとめて引いてもらいます。' },
    { q: '引っ越したら、どこに納めますか', a: 'その年の1月1日に住んでいた市区町村に、1年分を納めます。年の途中で引っ越しても、納め先は変わりません。' },
  ];
  return {
    path: JUMINZEI_PATH,
    title: `住民税の計算のしかた（${YEAR}）｜年収別の早見表・いつから・非課税の年収｜${SITE_NAME}`,
    description: `住民税は所得の10%＋年5,000円。年収200万〜1,500万円の年額と月の天引き額の早見表、計算の順番、2026年の年収119万円までかからない理由、6月から引かれるしくみ、退職したときの納め方を整理。`,
    og: { kicker: `住民税（${YEAR}の年収で計算）`, title: '年収500万円の住民税', figureLabel: '1年分', figure: `${yen(ex.employee.residentTax.annual)}円`, note: '会社員・東京都・40歳未満・扶養なし・賞与なし' },
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.8,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`住民税の計算のしかた（${YEAR}）`}>
          <p className="intro__lead">
            住民税は、前の年の所得の10%に、年5,000円を足した額です。年収500万円の会社員なら、1年で{yen(ex.employee.residentTax.annual)}円ほどになります。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="年収別の住民税の早見表">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>2026年の年収で、2027年6月から納める額</caption>
              <thead>
                <tr>
                  <th scope="col">年収</th>
                  <th scope="col">1年分</th>
                  <th scope="col">毎月の天引き</th>
                </tr>
              </thead>
              <tbody>
                {[200, 300, 400, 500, 600, 700, 800, 1000, 1200, 1500].map((m) => {
                  const e = calcNenshu(m).employee;
                  return (
                    <tr key={m}>
                      <th scope="row"><a href={nenshuPath(m)}>{m.toLocaleString('ja-JP')}万円</a></th>
                      <td className="num">{yen(e.residentTax.annual)}円</td>
                      <td className="num">{yen(e.residentTax.monthly)}円</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="doc__note">会社員・東京都・40歳未満・扶養なし・賞与なしの場合。毎月の額は百円未満を切り捨て、端数は6月分に入ります。</p>
          <LinkList items={[{ href: '/', label: '家族や控除を入れて、自分の住民税を計算する' }]} />
        </Section>
        <Section title="住民税の計算の順番">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>年収500万円の場合</caption>
              <tbody>
                <tr><th scope="row">給与所得控除を引いた額</th><td className="num">{yen(ex.basis.salaryIncome)}円</td></tr>
                <tr><th scope="row">社会保険料控除</th><td className="num">−{yen(ex.basis.socialInsuranceDeduction)}円</td></tr>
                <tr><th scope="row">住民税の基礎控除</th><td className="num">−{yen(ex.basis.residentBasicDeduction)}円</td></tr>
                <tr><th scope="row">課税所得（千円未満切り捨て）</th><td className="num">{yen(ex.basis.residentTaxableIncome)}円</td></tr>
                <tr><th scope="row">10%をかけ、調整控除2,500円を引く</th><td className="num">{yen(ex.employee.residentTax.annual - 5000)}円</td></tr>
                <tr className="doc__total"><th scope="row">年5,000円を足した住民税</th><td className="num">{yen(ex.employee.residentTax.annual)}円</td></tr>
              </tbody>
            </table>
          </div>
          <p>
            所得税の基礎控除は最大104万円ですが、住民税は43万円です。そのため、所得税がかからない年収でも、住民税はかかることがあります。
          </p>
        </Section>
        <Section title="10%と5,000円の内訳">
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <caption>標準の税率。自治体によっては上乗せがある</caption>
              <thead>
                <tr>
                  <th scope="col">納める先</th>
                  <th scope="col">所得に応じた分</th>
                  <th scope="col">全員同じ額の分</th>
                </tr>
              </thead>
              <tbody>
                <tr><th scope="row"><a href={taxDetailPath('shichosonminzei')}>市町村・特別区</a></th><td>6%（政令指定都市は8%）</td><td>3,000円</td></tr>
                <tr><th scope="row"><a href={taxDetailPath('dofukenminzei')}>都道府県</a></th><td>4%（政令指定都市は2%）</td><td>1,000円</td></tr>
                <tr><th scope="row"><a href={taxDetailPath('shinrin-kankyozei')}>国（森林環境税）</a></th><td>なし</td><td>1,000円</td></tr>
              </tbody>
            </table>
          </div>
          <Sources keys={['juminzei']} />
        </Section>
        <Section title="いつから、どうやって納めるか">
          <ul>
            <li>会社員：6月から翌年5月までの12回に分けて、給与から引かれる。</li>
            <li>フリーランスや退職した人：6月に届く納付書で、一括か年4回（6月・8月・10月・翌年1月が多い）に分けて納める。</li>
            <li>副業がある人：確定申告のときに、副業の分だけ自分で納める方法を選べることがある。</li>
          </ul>
          <LinkList
            items={[
              { href: FUTSUCHOSHU_PATH, label: '住民税を自分で納める場合の手取り' },
              { href: SHINSOTSU_PATH, label: '新卒2年目の6月から減る額' },
              { href: FURUSATO_PATH, label: 'ふるさと納税で住民税を減らせる上限額' },
              { href: KABE_PATH, label: '年収の壁の一覧' },
            ]}
          />
        </Section>
        <Section title="住民税がかからない人">
          <ul>
            <li>扶養する家族がいない人：2026年の年収が119万円以下（東京23区など）。所得にすると45万円以下。</li>
            <li>扶養する家族が1人いる人：年収175万円以下が目安。</li>
            <li>障害者、未成年、寡婦、ひとり親で、前の年の所得が135万円以下の人。</li>
            <li>1月1日の時点で、生活保護の生活扶助を受けている人。</li>
          </ul>
          <Sources keys={['juminzei2027']} />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
      </article>
    ),
  };
};

const taxDetailPage = (tax: TaxItem): PageSpec => {
  const guide = TAX_GUIDES[tax.slug]?.();
  const detail = TAX_DETAILS[tax.slug];
  const authorityLabel = AUTHORITY_LABELS[tax.authority];
  const categoryLabel = CATEGORY_LABELS[tax.category];
  const purposeLabel = PURPOSE_LABELS[tax.purpose];
  const taxpayerLabel = TAXPAYER_LABELS[tax.taxpayer];
  const path = taxDetailPath(tax.slug);
  const tool = TOOL_BY_SLUG[tax.slug];
  const related = JAPAN_TAXES.filter((t) => t.category === tax.category && t.slug !== tax.slug);

  const faqs: Faq[] = guide?.faqs ?? [
    {
      q: `${tax.name}は国税ですか、地方税ですか`,
      a: `${tax.name}は${authorityLabel}（${purposeLabel}）に分類されます。${tax.note ? tax.note : ''}`,
    },
    {
      q: `${tax.name}は誰が納める税金ですか`,
      a: `${tax.status === 'active' ? '主な納税者は' : '課税されていたのは、主に'}${taxpayerLabel}です。${tax.summary}`,
    },
    {
      q: tax.status === 'active' ? `${tax.name}はいくらかかりますか` : `${tax.name}は、いまもかかりますか`,
      a: detail.lead,
    },
  ];

  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '日本の税金一覧', path: TAXES_PATH },
    { name: tax.name, path },
  ];

  const rawDesc = `${tax.name}（${tax.kana}・${authorityLabel}）。${detail.lead}${tax.summary}`;
  const description = rawDesc.length > 165 ? `${rawDesc.slice(0, 164)}…` : rawDesc;

  return {
    path,
    title: guide ? guide.title : tool
      ? `${tax.name}計算シミュレーター（${YEAR}）｜${authorityLabel}の仕組みと税率目安｜${SITE_NAME}`
      : tax.status === 'abolished'
        ? `${tax.name}は2026年3月31日で廃止｜車を買うときにかかっていた税金｜${SITE_NAME}`
        : `${tax.name}とは？${authorityLabel}の仕組みと税率目安（${YEAR}）｜${SITE_NAME}`,
    description: guide?.description ?? description,
    jsonLd: [
      breadcrumbLd(crumbs),
      ...(tool ? [toolAppLd(`${SITE_NAME} ${tax.name}計算シミュレーター`, path, description)] : []),
      faqLd(faqs),
    ],
    priority: tool || guide ? 0.8 : 0.6,
    tool,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: tax.name }]} />
        <Intro title={`${tax.name}（${tax.kana}）`}>
          <p className="intro__lead">{guide?.lead ?? detail.lead}</p>
          <p className="intro__note">
            区分：{authorityLabel}（{purposeLabel}）／ {categoryLabel}課税 ／ 主な納税者：{taxpayerLabel}
            {tax.status === 'suspended' ? ' ／ 現在課税停止中' : tax.status === 'abolished' ? ' ／ 2026年3月31日で廃止' : ''}
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        {guide?.body}
        {detail.points.length > 0 && (
          <Section title={tax.status === 'active' ? `${tax.name}の決まりと金額` : `${tax.name}のいまの扱い`}>
            <ul className="doc__list">
              {detail.points.map((point) => <li key={point}>{point}</li>)}
            </ul>
            <p className="doc__note">
              出典：
              {detail.source.map((src, i) => (
                <span key={src.href}>
                  {i > 0 && '、'}
                  <a href={src.href} target="_blank" rel="noopener noreferrer">{src.label}</a>
                </span>
              ))}
            </p>
          </Section>
        )}
        {tool && <TaxToolQuickTable tool={tool} />}
        {(tax.slug === 'dofukenminzei' || tax.slug === 'shichosonminzei') && (
          <Section title="住民税としてまとめて計算する">
            <p>
              {tax.name}は、{tax.slug === 'dofukenminzei' ? '市町村民税' : '道府県民税'}と合わせて「住民税」として納めます。年収別の額、計算の順番、かからない年収は、まとめのページで確かめられます。
            </p>
            <LinkList items={[{ href: JUMINZEI_PATH, label: '住民税の計算と、年収別の早見表' }]} />
          </Section>
        )}
        <Section title={`${tax.name}の基本情報`}>
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <caption>{tax.name}の分類と税率目安</caption>
              <tbody>
                <tr>
                  <th scope="row">税目名</th>
                  <td>
                    {tax.name}（{tax.kana}）
                  </td>
                </tr>
                <tr>
                  <th scope="row">国税・地方税</th>
                  <td>
                    <a href={`${TAXES_PATH}?authority=${tax.authority}`}>{authorityLabel}</a>
                  </td>
                </tr>
                <tr>
                  <th scope="row">普通税・目的税</th>
                  <td>{purposeLabel}</td>
                </tr>
                <tr>
                  <th scope="row">課税の区分</th>
                  <td>
                    <a href={`${TAXES_PATH}?category=${tax.category}`}>{categoryLabel}</a>
                  </td>
                </tr>
                <tr>
                  <th scope="row">主な納税者</th>
                  <td>{taxpayerLabel}</td>
                </tr>
                <tr>
                  <th scope="row">税率の目安</th>
                  <td>{tax.rateSummary}</td>
                </tr>
                <tr>
                  <th scope="row">関わる場面</th>
                  <td>{tax.scenes.join('・')}</td>
                </tr>
                {tax.note && (
                  <tr>
                    <th scope="row">補足</th>
                    <td>{tax.note}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {tax.calculatorPath && (
            <p>
              <a href={tax.calculatorPath}>
                {tax.calculatorPath === FREELANCE_PATH
                  ? 'フリーランス手取り計算機で試算する'
                  : '給与・手取り計算機で試算する'}
              </a>
            </p>
          )}
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <Section title={`同じ区分（${categoryLabel}）の税金`}>
          <LinkList
            items={related.map((t) => ({
              href: taxDetailPath(t.slug),
              label: t.name,
            }))}
          />
          <p>
            <a href={TAXES_PATH}>日本のすべての税金一覧に戻る</a>
          </p>
        </Section>
        {(tax.slug === 'fudosan-shutokuzei' || tax.slug === 'toroku-menkyozei') && (
          <AffiliateSection context="housing" />
        )}
        {(tax.slug === 'sozokuzei' || tax.slug === 'zoyozei' || tax.slug === 'koteishisanzei' || tax.slug === 'toshikeikakuzei') && (
          <AffiliateSection context="asset" />
        )}
        {(tax.slug === 'shohizei' || tax.slug === 'jigyozei' || tax.slug === 'inshizei' || tax.slug === 'hojinzei') && (
          <AffiliateSection context="freelance" />
        )}
      </article>
    ),
  };
};

/* ───────── 高CVR 比較ページ（/hikaku/kaikei・furusato・shoken） ───────── */

const hikakuKaikeiPage = (): PageSpec => {
  const rows = [
    {
      name: 'freee会計',
      blue65: '対応（スマホe-Tax可）',
      invoice: '対応',
      strength: '簿記知識がなくても質問形式で確定申告書を作成しやすい。',
      offer: 'freee' as AffKey,
    },
    {
      name: 'マネーフォワード クラウド確定申告',
      blue65: '対応（e-Tax連携）',
      invoice: '対応',
      strength: '銀行・カード・決済サービスとの自動連携数が豊富。',
      offer: 'moneyForward' as AffKey,
    },
    {
      name: 'やよいの青色申告 オンライン',
      blue65: '対応（e-Tax連携）',
      invoice: '対応',
      strength: '初年度無料のキャンペーンがある（2027年3月15日の申し込みまで。決済情報の登録が必要で、2年目からは有料）。',
      offer: 'yayoi' as AffKey,
    },
    {
      name: 'タックスナップ',
      blue65: '対応（有料プラン・アプリから e-Tax）',
      invoice: '消費税の申告に対応（有料プラン）',
      strength:
        'スマホで明細を振り分けて記帳するアプリ。副業を雑所得で申告する人は無料。事業の申告は年払い12,936円から（税込、2026年12月時点の公式サイトの料金）。14日間の無料期間のあとは、解約しないと有料になる。アプリを消すだけでは解約にならない。法人は対象外。',
      offer: 'taxnap' as AffKey,
    },
  ];
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: 'フリーランス計算', path: FREELANCE_PATH },
    { name: 'クラウド会計ソフト比較', path: HIKAKU_KAIKEI_PATH },
  ];
  return {
    path: HIKAKU_KAIKEI_PATH,
    title: `フリーランス・個人事業主向けクラウド会計ソフト比較（${YEAR}）｜青色申告65万円控除対応｜${SITE_NAME}`,
    description: `freee・マネーフォワード・弥生・タックスナップを比較（${YEAR}）。青色申告特別控除65万円・インボイス・電子帳簿保存法への対応と選び方を整理。`,
    jsonLd: [breadcrumbLd(crumbs)],
    priority: 0.8,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`クラウド会計ソフト比較（${YEAR}・PR）`}>
          <p className="intro__lead">
            青色申告特別控除65万円を受けるには、複式簿記と e-Tax（電子申告）または電子帳簿保存が必要です。4社を機能と向き・不向きで比較します。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="会計ソフト4社の比較（PR）">
          <CompareCards rows={rows} specs={[{ label: '青色65万円控除', key: 'blue65' }, { label: 'インボイス', key: 'invoice' }]} />
          <PrOrderNote />
          <p className="doc__note">
            先に節税額を確かめたい場合は<a href={FREELANCE_PATH}>フリーランス手取り計算機</a>で青色65万円控除と白色申告の差を試算できます。
          </p>
        </Section>
        <Section title="申し込む前に確かめること">
          <ul>
            <li>使っている銀行・カード・決済サービスの明細を取り込めるか。手入力の量がいちばん変わるところです。</li>
            <li>無料で使える範囲と期間、期間が終わったあとの料金。申告書の作成や e-Tax の送信に有料プランが必要な場合があります。</li>
            <li>無料期間が終わると自動で有料になるか、解約はどこでするか。アプリの削除や退会とは別に、解約の手続きがいるものがあります。</li>
            <li>電話やチャットで質問できるプランか。はじめての申告では、2〜3月に問い合わせが混み合うことも考えておきます。</li>
            <li>スマホだけで進めるか、パソコンも使うか。提出にはマイナンバーカードも必要です。</li>
          </ul>
          <p>
            取り込みを試すなら、申告が始まる前の1月が向いています。申告の順番と必要書類は
            <a href={KAKUTEI_KOJIN_PATH}>個人事業主のはじめての確定申告</a>にまとめています。
          </p>
        </Section>
        <Section title="会計ソフトがなくてもよい人">
          <p>
            取引が少ない白色申告の人や、副業の所得を雑所得として申告する会社員は、表計算ソフトの記録と国税庁の確定申告書等作成コーナー（無料）で足りることがあります。青色申告の65万円控除を受ける人は複式簿記の帳簿が必要なので、会計ソフトを使う利点が大きくなります。
          </p>
          <Sources keys={['aoiroKoujo']} />
        </Section>
        <Section title="あわせて読む">
          <TopicCards
            items={[
              { href: KAKUTEI_KOJIN_PATH, title: 'はじめての確定申告', text: '書類と流れを順番に確かめる', image: 'papers' },
              { href: FREELANCE_PATH, title: 'フリーランスの手取り', text: '青色と白色の差を計算する', image: 'salary' },
              { href: IDECO_PATH, title: 'iDeCo', text: '掛金で減る税金を計算する' },
              { href: FURUSATO_PATH, title: 'ふるさと納税', text: '上限額を計算する' },
            ]}
          />
        </Section>
      </article>
    ),
  };
};

const FURUSATO_SITE_FAQS: Faq[] = [
  {
    q: 'どのサイトから寄附しても控除額は同じですか',
    a: '同じです。控除額は年収や家族構成と寄附額で決まり、サイトによる差はありません。複数のサイトを使った場合は、寄附額を合計して上限額と比べます。',
  },
  {
    q: '返礼品が届くのが来年でも、2026年分になりますか',
    a: 'なります。返礼品が届く日ではなく、支払いが終わった日で決まります。2026年12月31日までに支払いが終わっていれば2026年分です。',
  },
  {
    q: '家族のカードで支払ってもよいですか',
    a: '控除を受ける本人の名義で申し込み、本人の名義のカードで支払います。名義が違うと、控除を受けられないことがあります。',
  },
  ONESTOP_FAQ,
];

const hikakuFurusatoPage = (): PageSpec => {
  const rows = FURUSATO_PORTALS;
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: 'ふるさと納税上限計算', path: FURUSATO_PATH },
    { name: 'ふるさと納税サイト比較', path: HIKAKU_FURUSATO_PATH },
  ];
  return {
    path: HIKAKU_FURUSATO_PATH,
    title: `ふるさと納税サイト4社の比較と年末の締め切り（${YEAR}）｜支払い方法・手順｜${SITE_NAME}`,
    description: `楽天ふるさと納税・さとふる・ふるなび・ふるさとチョイスを比較。${YEAR}分に間に合う支払い方法と締め切り、年収別の上限額、ワンストップ特例と確定申告の選び方。`,
    jsonLd: [breadcrumbLd(crumbs), faqLd(FURUSATO_SITE_FAQS)],
    priority: 0.8,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`ふるさと納税サイト比較（${YEAR}・PR）`}>
          <p className="intro__lead">
            どのサイトから寄附しても税金の控除額（自己負担2,000円）は同じです。返礼品の探しやすさやワンストップ特例の手軽さで選べます。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="主要4サイトの比較（PR）">
          <CompareCards rows={rows} specs={[{ label: 'ワンストップ特例', key: 'onestop' }]} />
          <PrOrderNote />
          <p className="doc__note">
            2025年10月から、寄附に対するポータルサイト独自のポイント付与は原則禁止されています。サイトはポイントではなく、返礼品と支払い方法で選びます。
          </p>
          <RakutenShelf />
        </Section>
        <Section title={`${YEAR}分に間に合わせる支払い方法`}>
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <caption>申し込んだ日ではなく、支払いが終わった日で決まる。早く締め切る自治体もある</caption>
              <thead>
                <tr>
                  <th scope="col">支払い方法</th>
                  <th scope="col">{YEAR}分になる条件</th>
                  <th scope="col">年末の注意</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">クレジットカード・スマホ決済</th>
                  <td>12月31日（木）中に決済が終わる</td>
                  <td>31日の夜は混み合う。カードの承認が下りないと、申し込みが無効になることがある</td>
                </tr>
                <tr>
                  <th scope="row">コンビニ・ATM</th>
                  <td>12月31日中に入金が終わる</td>
                  <td>申し込みだけでは間に合わない</td>
                </tr>
                <tr>
                  <th scope="row">銀行振込・郵便振替</th>
                  <td>12月31日までに自治体の口座へ入金される</td>
                  <td>金融機関の年末の休みに注意。楽天ふるさと納税は12月15日〜2027年1月8日は銀行振込を使えない</td>
                </tr>
              </tbody>
            </table>
          </div>
          <Sources keys={['rakutenYearend', 'choiceDue']} />
        </Section>
        <Section title="年収別の上限額の目安">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>会社員・東京都・40歳未満・賞与なし。ほかの控除なし</caption>
              <thead>
                <tr>
                  <th scope="col">年収</th>
                  <th scope="col">独身・共働き</th>
                  <th scope="col">配偶者を扶養</th>
                </tr>
              </thead>
              <tbody>
                {[300, 400, 500, 600, 700, 800, 1000].map((m) => {
                  const base = baseInput(Math.floor((m * MAN) / 12));
                  return (
                    <tr key={m}>
                      <th scope="row">
                        <a href={furusatoNenshuPath(m)}>{m.toLocaleString('ja-JP')}万円</a>
                      </th>
                      <td className="num">{yen(furusatoLimitFor(base))}円</td>
                      <td className="num">{yen(furusatoLimitFor({ ...base, spouse: { income: 0, elderly: false } }))}円</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <LinkList items={[{ href: FURUSATO_PATH, label: '自分の年収と家族で上限額を計算する' }]} />
        </Section>
        <Section title="はじめて寄附する人の手順">
          <ol className="doc__steps">
            <li>源泉徴収票か給与明細で今年の年収を見積もり、上限額を計算する</li>
            <li>返礼品を選び、自分の名義で寄附する。支払いのカードも本人の名義にする</li>
            <li>確定申告をしない会社員は、申し込みのときにワンストップ特例の申請を希望する</li>
            <li>
              <a href={ONESTOP_PATH}>ワンストップ特例の申請</a>を2027年1月10日（日）までに届くように出す
            </li>
            <li>翌年の6月ごろに届く住民税の通知書で、引かれているか確かめる</li>
          </ol>
        </Section>
        <Section title="ワンストップ特例と確定申告のどちらを使うか">
          <ul>
            <li>ワンストップ特例：寄附先が5自治体以内で、もともと確定申告をしない会社員。</li>
            <li>
              確定申告：6自治体以上に寄附した人、医療費控除や<a href={KAKUTEI_HOUSING_PATH}>住宅ローン控除1年目</a>で申告する人、
              <a href={KAKUTEI_KOJIN_PATH}>個人事業主</a>。申告すると特例の申請は無効になるため、すべての寄附を申告書に書きます。
            </li>
          </ul>
          <Sources keys={['onestop']} />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={FURUSATO_SITE_FAQS} />
        </Section>
      </article>
    ),
  };
};

const hikakuShokenPage = (): PageSpec => {
  const rows = [
    {
      name: 'SBI証券',
      ideco: '運営管理手数料 0円',
      nisa: '売買手数料 0円（対象条件）',
      strength: '投資信託・米国株・iDeCoの商品をまとめて扱い、選べる数が多い。',
      offer: 'sbiSec' as AffKey,
    },
    {
      name: '楽天証券',
      ideco: '運営管理手数料 0円',
      nisa: '売買手数料 0円（対象条件）',
      strength: '楽天カード・楽天キャッシュ積立や見やすい管理画面が人気。',
      offer: 'rakutenSec' as AffKey,
    },
    {
      name: 'マネックス証券',
      ideco: '運営管理手数料 0円',
      nisa: '売買手数料 0円（対象条件）',
      strength: 'dカード積立や銘柄分析ツール・米国株の取扱いに強み。',
      offer: 'monexSec' as AffKey,
    },
    {
      name: '松井証券',
      ideco: '運営管理手数料 0円',
      nisa: '売買手数料 0円（日本株・米国株・投資信託）',
      strength: 'iDeCo は低コストの投資信託が中心で、eMAXIS Slim シリーズを13本扱う。元本確保型も選べる。平日8時30分〜17時に電話で相談できる（2026年12月時点、同社サイトより）。',
      offer: 'matsuiIdeco' as AffKey,
    },
  ];
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '手取り計算', path: '/' },
    { name: 'iDeCo・新NISA 証券会社比較', path: HIKAKU_SHOKEN_PATH },
  ];
  return {
    path: HIKAKU_SHOKEN_PATH,
    title: `iDeCo・新NISAおすすめネット証券比較（${YEAR}）｜節税メリットと手数料｜${SITE_NAME}`,
    description: `SBI証券・楽天証券・マネックス証券・松井証券の4社を比較（${YEAR}）。iDeCoの全額所得控除と新NISAの非課税運用を始めるための選び方を整理。`,
    jsonLd: [breadcrumbLd(crumbs)],
    priority: 0.8,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[2].name }]} />
        <Intro title={`iDeCo・新NISA ネット証券比較（${YEAR}・PR）`}>
          <p className="intro__lead">
            iDeCoは掛金全額が所得控除となり所得税・住民税が直接減ります。ネット証券4社の手数料と特徴を比べます。どちらの制度も、選ぶ商品によっては元本割れの可能性があります。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="ネット証券4社の比較（PR）">
          <CompareCards rows={rows} specs={[{ label: 'iDeCo手数料', key: 'ideco' }, { label: '新NISA', key: 'nisa' }]} />
          <PrOrderNote />
          <p className="doc__note">
            <a href="/">手取り計算機</a>の「控除」欄に iDeCo 掛金を入れると、減る税金の目安を確認できます。
          </p>
        </Section>
        <Section title="口座を開く前に知っておくこと">
          <ul>
            <li>投資信託や株式は値動きがあり、受け取る額が払い込んだ額を下回ることがあります。</li>
            <li>iDeCo は原則60歳まで引き出せません。生活費や数年以内に使うお金は入れないのが基本です。</li>
            <li>
              iDeCo の運営管理手数料が0円でも、加入時に2,829円、掛金を払う間は毎月の手数料がかかります。国民年金基金連合会に払う分は、2027年1月26日の引き落としから月105円が120円に上がり、信託銀行の66円と合わせて月186円が目安です。
            </li>
            <li>投資信託には、売買手数料が0円でも、持っている間ずっとかかる信託報酬があります。</li>
            <li>新NISAの損失は、ほかの口座の利益と相殺（損益通算）できません。</li>
            <li>iDeCo は受け取るときに課税の対象になります。退職金と受け取る時期が近いと、税金が増えることがあります。</li>
          </ul>
          <p className="doc__note">手数料とサービスの内容は変わることがあります。申し込む前に各社の公式サイトで確認してください。</p>
          <Sources keys={['idecoFee']} />
        </Section>
      </article>
    ),
  };
};

/* ───────── 条件別の節税診断 & 追加比較ページ ───────── */

const shindanPage = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '節税・手取りの条件診断', path: SHINDAN_PATH },
  ];
  const faqs: Faq[] = [
    {
      q: 'この診断で個人情報の入力や登録は必要ですか',
      a: '不要です。働き方・年収帯・気になる項目の3点を選ぶだけで、ブラウザ上で優先度の高い手続きと節税の目安を表示します。',
    },
    {
      q: '診断後に具体的な金額をシミュレーションできますか',
      a: 'はい。各項目に紐づく詳細シミュレーター（手取り計算・ふるさと納税上限・iDeCo・法人化・住宅ローン控除など）や比較表へそのまま移動できます。',
    },
  ];
  return {
    path: SHINDAN_PATH,
    title: `節税・手取りの条件診断（${YEAR}）｜働き方・年収別の優先手続き｜${SITE_NAME}`,
    description: `働き方（会社員・副業・フリーランス・法人役員）・年収帯・目的の3点を選ぶだけで、優先度の高い節税手続きと関連シミュレーターを整理（${YEAR}）。`,
    jsonLd: [
      breadcrumbLd(crumbs),
      toolAppLd('ZEIKIN 節税・手取りの条件診断', SHINDAN_PATH, '働き方・年収帯・目的に合わせて優先すべき節税手続きと計算ツールを案内します。'),
      faqLd(faqs),
    ],
    priority: 0.9,
    diagnosis: true,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[1].name }]} />
        <Intro title={`節税・手取りの条件診断（${YEAR}）`}>
          <p className="intro__lead">
            働き方・年収帯・気になる項目の3つを選ぶと、税金と手取りへの影響が大きい手続きを優先順に整理します。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <Section title="関連シミュレーター・比較ガイド">
          <LinkList
            items={[
              { href: '/', label: '給与・手取り計算機（トップ）' },
              { href: HIKAKU_HUB_PATH, label: '節税・確定申告サービス比較まとめ' },
              { href: KAKUTEI_PATH, label: '確定申告が必要か30秒判定' },
              { href: IDECO_PATH, label: 'iDeCo 60歳までの累計節税シミュレーター' },
              { href: TENSHOKU_PATH, label: '転職で年収が上がると手取りはいくら増えるか' },
            ]}
          />
        </Section>
      </article>
    ),
  };
};

const hikakuTenshokuPage = (): PageSpec => {
  const rows = [
    {
      name: 'ビズリーチ',
      type: 'ハイクラススカウト型',
      target: '年収500万円以上・管理職・専門職',
      strength: '企業やヘッドハンターから直接スカウトが届き、自分の市場価値・適正年収を把握しやすい。',
      offer: 'bizreach' as AffKey,
    },
    {
      name: 'リクルートダイレクトスカウト',
      type: 'ハイクラススカウト型',
      target: '年収600万〜2,000万円クラス',
      strength: 'リクルート運営の大型データベース。非公開の高年収求人やAIレコメンドが充実。',
      offer: 'recruitDirect' as AffKey,
    },
    {
      name: 'doda（デューダ）',
      type: '総合転職エージェント',
      target: '20代〜40代の幅広い職種・年収帯',
      strength: '求人数が豊富で、エージェント相談とスカウトの両方を無料で併用できる。',
      offer: 'doda' as AffKey,
    },
    {
      name: 'アデコ転職エージェント',
      type: '総合転職エージェント',
      target: '第二新卒から管理職まで。はじめての転職や、未経験の職種を考える人',
      strength: '1人の担当者が、企業と転職する人の両方を受け持つ。平日の夜も相談でき、応募書類と面接の準備も手伝う。登録に履歴書はいらない。',
      offer: 'adecco' as AffKey,
    },
  ];
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: 'サービス比較まとめ', path: HIKAKU_HUB_PATH },
    { name: '転職・年収査定サービス比較', path: HIKAKU_TENSHOKU_PATH },
  ];
  return {
    path: HIKAKU_TENSHOKU_PATH,
    title: `年収アップ・手取り増におすすめの転職サービス4社比較（${YEAR}）｜${SITE_NAME}`,
    description: `ビズリーチ・リクルートダイレクトスカウト・doda・アデコの4社を比較（${YEAR}・PR）。税金が増える累進課税下でも手取りを伸ばす年収査定・転職サービスの選び方を整理。`,
    jsonLd: [breadcrumbLd(crumbs)],
    priority: 0.8,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`転職・年収査定サービス4社比較（${YEAR}・PR）`}>
          <p className="intro__lead">
            手取りを増やすうえで最もインパクトが大きいのは額面年収の引き上げです。スカウト型・エージェント型の4社を比較します。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="転職サービス4社の比較（PR）">
          <CompareCards rows={rows} specs={[{ label: '形式', key: 'type' }, { label: '主な対象', key: 'target' }]} />
          <PrOrderNote />
          <p className="doc__note">
            年収が50万・100万円上がったときの手取り増額と10年累計差額は<a href={TENSHOKU_PATH}>転職手取りアップシミュレーター</a>で確認できます。
          </p>
        </Section>
        <Section title="スカウト型とエージェント型の選び方">
          <ul>
            <li>すぐに転職する気はなく、自分に付く年収を知りたい：経歴を登録して連絡を待つスカウト型</li>
            <li>書類の書き方や面接から相談したい：担当者が付くエージェント型</li>
            <li>決めきれない：両方に1つずつ登録し、提示される年収の幅を見る</li>
          </ul>
          <p className="doc__note">
            どの会社も登録は無料です。スカウト型には、使える機能が増える有料プランを用意している会社もあります。経歴や希望の条件によっては、紹介できる求人がないと言われることもあります。
          </p>
        </Section>
      </article>
    ),
  };
};

const hikakuHousingPage = (): PageSpec => {
  const rows = [
    {
      name: 'モゲチェック',
      type: '比較サービス',
      fee: '利用は無料。融資の手数料は銀行ごと',
      rule: '銀行ごとに違う',
      strength: '新規の借入れと借り換えのどちらでも、銀行ごとの金利を比べられる。株式会社MFSが運営。',
      offer: 'housingLoan' as AffKey,
    },
    {
      name: 'SBI新生銀行 住宅ローン',
      type: '銀行',
      fee: '借入額の2.2%（税込）',
      rule: '5年ルール・125%ルールなし',
      strength: '一部繰上返済の手数料は無料。変動金利の新規購入なら、返済期間を50年まで選べる。',
      offer: 'sbiShinsei' as AffKey,
    },
    {
      name: 'auじぶん銀行 住宅ローン',
      type: 'ネット銀行',
      fee: '借入額の2.2%（税込）',
      rule: '5年ルール・125%ルールあり（元利均等返済）',
      strength: 'auの携帯や電気などと組み合わせると、条件に応じて最大で年0.15%金利が下がる。団信の種類でも金利が変わる。',
      offer: 'auJibun' as AffKey,
    },
  ];
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: 'サービス比較まとめ', path: HIKAKU_HUB_PATH },
    { name: '住宅ローンの選び方', path: HIKAKU_HOUSING_PATH },
  ];
  const total = (rate: number) => monthlyRepayment(4000 * MAN, rate, 35) * 420;
  const step = Math.round((total(HOME_BUDGET_RATE + 0.1) - total(HOME_BUDGET_RATE)) / MAN);
  const faqs: Faq[] = [
    {
      q: '金利が低い銀行を選べばよいですか',
      a: `金利だけでは決まりません。4,000万円を35年で借りる場合、金利0.1%の差は総返済額で約${step}万円、2.2%の事務手数料は88万円です。手数料の型が違う銀行を比べるときは、両方を足した額で比べます。`,
    },
    {
      q: '表示されている金利で必ず借りられますか',
      a: '借りられるとは限りません。最も低い金利には、物件価格に対する借入額の割合、年齢、団信の種類、ほかのサービスの利用などの条件が付いていることがあります。また、多くの銀行では申し込んだ月ではなく、借りた月の金利が使われます。',
    },
    {
      q: '借り換えはどんなときに検討しますか',
      a: '借り換え先の事務手数料、登記の費用、いまのローンの全額繰上返済の手数料を足した額より、減る利息のほうが大きいときです。残りの期間と残高が少ないほど、減る利息も小さくなります。',
    },
  ];
  return {
    path: HIKAKU_HOUSING_PATH,
    title: `住宅ローンの選び方（${YEAR}）｜金利と事務手数料を合わせた総額の比べ方・3社の違い｜${SITE_NAME}`,
    description: `金利0.1%の差と2.2%の事務手数料は、どちらが大きいか。借入額別の総額、5年ルール・125%ルールの有無、団信の見方と、モゲチェック・SBI新生銀行・auじぶん銀行の違いを整理（${YEAR}・PR）。`,
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.8,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`住宅ローンの選び方と3社の違い（${YEAR}・PR）`}>
          <p className="intro__lead">
            住宅ローンは、金利・事務手数料・団信を合わせた総額で比べます。先に自分の手取りで返せる額を決めておくと、借りすぎを防げます。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="金利の差と手数料、どちらが大きいか">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>35年で増える総返済額と、手数料</caption>
              <thead>
                <tr>
                  <th scope="col">借入額</th>
                  <th scope="col">金利+0.1%</th>
                  <th scope="col">金利+0.3%</th>
                  <th scope="col">手数料2.2%</th>
                </tr>
              </thead>
              <tbody>
                {[3000, 4000, 5000, 6000].map((m) => {
                  const sum = (rate: number) => monthlyRepayment(m * MAN, rate, 35) * 420;
                  const diff = (d: number) => Math.round((sum(HOME_BUDGET_RATE + d) - sum(HOME_BUDGET_RATE)) / MAN);
                  return (
                    <tr key={m}>
                      <th scope="row">{m.toLocaleString('ja-JP')}万円</th>
                      <td className="num">約{yen(diff(0.1))}万円</td>
                      <td className="num">約{yen(diff(0.3))}万円</td>
                      <td className="num">{yen(m * 0.022)}万円</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p>
            金利{HOME_BUDGET_RATE}%と比べた場合の差です。2.2%の手数料は、金利にすると約0.1%分です。手数料の少ない銀行と比べるときは、この分を金利に足して考えます。手数料は借りるときに払い、早く返し終えても戻りません。
          </p>
        </Section>
        <Section title="申し込む前に比べるところ">
          <ul>
            <li>事務手数料と保証料：借入額に対する割合か、決まった額か。</li>
            <li>金利の条件：頭金の割合、年齢、団信の種類、携帯や電気の契約で変わらないか。</li>
            <li>変動金利の見直し：返済額が5年ごとに変わるのか、金利が変わるたびに変わるのか。</li>
            <li>団信：がんや病気の保障を付けると、金利がいくら上がるか。</li>
            <li>繰上返済：一部と全額で、手数料がかかるか。</li>
          </ul>
          <LinkList
            items={[
              { href: HOME_BUDGET_PATH, label: '手取りから、返せる借入額を計算する' },
              { href: HOUSING_LOAN_PATH, label: '住宅ローン控除で減る税金を計算する' },
              { href: KAKUTEI_HOUSING_PATH, label: '住宅ローン控除1年目の確定申告' },
            ]}
          />
        </Section>
        <Section title="比較サービスと銀行の違い（PR）">
          <CompareCards rows={rows} specs={[{ label: '区分', key: 'type' }, { label: '事務手数料', key: 'fee' }, { label: '変動金利の返済額の見直し', key: 'rule' }]} />
          <PrOrderNote />
          <p className="doc__note">各社の公式サイトの内容です（2026年12月24日に確認）。金利は毎月変わるため、ここには載せていません。</p>
          <Sources keys={['mogecheck', 'shinseiLoan', 'shinseiRule', 'auLoan']} />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
      </article>
    ),
  };
};

/** 総平均法と移動平均法の計算例。1月に1枚を100万円で買い、3月に0.5枚を90万円で売り、6月に0.5枚を100万円で買う */
const CRYPTO_EXAMPLE = {
  moving: 900_000 - 1_000_000 * 0.5,
  average: Math.round(900_000 - (2_000_000 / 1.5) * 0.5),
};

const hikakuCryptoPage = (): PageSpec => {
  const rows = [
    {
      name: 'クリプタクト',
      type: '損益計算ツール',
      support: '196の取引所・ブロックチェーン（DeFi・NFTを含む）',
      cost: '無料プランあり（結果の表示は年50取引まで）。有料は年6,600円から',
      strength: '取引履歴を取り込み、総平均法と移動平均法のどちらでも損益を計算する。Gtaxは2026年10月に統合された。',
      offer: 'cryptoTax' as AffKey,
    },
    {
      name: 'GMOコイン',
      type: '暗号資産取引所',
      support: '現物、積立、ステーキング、暗号資産FX',
      cost: '取引の方法で変わる。公式サイトの手数料のページで確認',
      strength: '関東財務局に登録された国内の交換業者。積立は500円から。',
      offer: 'cryptoExchange' as AffKey,
    },
  ];
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: 'サービス比較まとめ', path: HIKAKU_HUB_PATH },
    { name: '暗号資産の損益計算とツール', path: HIKAKU_CRYPTO_PATH },
  ];
  const faqs: Faq[] = [
    {
      q: '損益計算ツールを使わなくても申告できますか',
      a: '国内の取引所だけで売買していて取引が少なければ、取引所から届く年間取引報告書と、国税庁の「暗号資産の計算書」で計算できます。複数の取引所や海外の取引所、DeFi を使っている場合は、すべての取引を合わせて計算するため、手作業では難しくなります。',
    },
    {
      q: 'Gtaxはまだ使えますか',
      a: 'Gtaxは2026年10月にクリプタクトへ統合されました。取引データと契約中のプランは引き継がれ、Gtaxのメールアドレスとパスワードでクリプタクトにログインできます。',
    },
    {
      q: '暗号資産どうしの交換でも税金がかかりますか',
      a: 'かかります。日本円に換えていなくても、別の暗号資産に交換したときや、買い物の支払いに使ったときに、その時点の時価で利益を計算します。',
    },
  ];
  return {
    path: HIKAKU_CRYPTO_PATH,
    title: `暗号資産（仮想通貨）の損益計算のやり方とツールの選び方（${YEAR}）｜総平均法・移動平均法｜${SITE_NAME}`,
    description: `総平均法と移動平均法で利益がどう変わるかを例で計算。ツールが必要な人・要らない人、クリプタクトの料金と対応範囲、約20%の分離課税が始まる時期も整理（${YEAR}・PR）。`,
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.8,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`暗号資産の損益計算のやり方とツールの選び方（${YEAR}・PR）`}>
          <p className="intro__lead">
            暗号資産の利益は、1年分の取引をすべて集め、同じ計算方法で出します。取引の数と使っている取引所の数で、ツールが必要かどうかが決まります。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="総平均法と移動平均法の違い">
          <p>例：1月に1枚を100万円で買い、3月に0.5枚を90万円で売り、6月に0.5枚を100万円で買い足した場合</p>
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <caption>同じ取引でも、計算の方法でその年の利益が変わる</caption>
              <thead>
                <tr>
                  <th scope="col">方法</th>
                  <th scope="col">買った値段の出し方</th>
                  <th scope="col">この例の利益</th>
                </tr>
              </thead>
              <tbody>
                <tr><th scope="row">総平均法</th><td>1年間に買った額の合計を、買った数量で割る（200万円 ÷ 1.5枚）</td><td className="num">{yen(CRYPTO_EXAMPLE.average)}円</td></tr>
                <tr><th scope="row">移動平均法</th><td>買うたびに平均を出し直す。3月の時点では1枚100万円</td><td className="num">{yen(CRYPTO_EXAMPLE.moving)}円</td></tr>
              </tbody>
            </table>
          </div>
          <p>
            届け出をしていない個人は、総平均法で計算します。移動平均法を使うには、初めて暗号資産を手に入れた年の確定申告の期限までに、税務署へ届け出ます。毎年好きなほうを選ぶことはできません。
          </p>
          <Sources keys={['cryptoFaq']} />
        </Section>
        <Section title="ツールが必要な人・要らない人">
          <ul>
            <li>要らないことが多い人：国内の取引所を1つだけ使い、売買が年に数回。年間取引報告書の数字で計算できる。</li>
            <li>あると助かる人：取引所が複数ある、海外の取引所や DeFi・NFT を使っている、暗号資産どうしの交換が多い。</li>
            <li>どちらでも必要なこと：取引履歴を毎年ダウンロードして残す。サービスが終わると、後から取れなくなることがある。</li>
          </ul>
          <LinkList
            items={[
              { href: CRYPTO_TAX_PATH, label: '利益にかかる税金と、分離課税になった場合の差を計算する' },
              { href: KAKUTEI_PATH, label: '確定申告が必要かを30秒で判定する' },
              { href: KAKUTEI_HUB_PATH, label: '確定申告の期限とやり方' },
            ]}
          />
        </Section>
        <Section title="損益計算ツールと取引所（PR）">
          <CompareCards rows={rows} specs={[{ label: '区分', key: 'type' }, { label: '対応範囲', key: 'support' }, { label: '費用', key: 'cost' }]} />
          <PrOrderNote />
          <p className="doc__note">各社の公式サイトの内容です（2026年12月24日に確認）。暗号資産は価格が変動し、損をすることがあります。</p>
          <Sources keys={['cryptact', 'gtaxMerged', 'gmoCoin']} />
        </Section>
        <Section title="約20%の分離課税はいつからか">
          <p>
            金融商品取引法の改正法が施行された年の、翌年1月1日以後の売却からです。2027年中に施行されれば、2028年1月からになります。それまでの売却は、給与などと合わせる総合課税で申告します。
          </p>
          <Sources keys={['housingReform', 'cryptoLaw']} />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
      </article>
    ),
  };
};

/* ───────── 文章だけのページ（計算方法・プライバシー・サポート） ───────── */

/* ───────── 一問一答（/shitsumon/） ───────── */

const qaPage = (): PageSpec => {
  const groups = qaGroups();
  const items = groups.flatMap((g) => g.items);
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: 'よくある質問', path: QA_PATH },
  ];
  return {
    path: QA_PATH,
    title: `税金・手取り・金利のよくある質問${items.length}（${YEAR}12月）｜${SITE_NAME}`,
    description: `年収別の手取り、年収の壁、税率、確定申告の期限、預金や住宅ローンの金利。よく聞かれる${items.length}の質問に、結論と条件を短く答えます。計算機と出典のあるページへのリンク付き。`,
    jsonLd: [breadcrumbLd(crumbs), faqLd(items)],
    priority: 0.9,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[1].name }]} />
        <Intro title="税金・手取り・金利のよくある質問">
          <p className="intro__lead">
            よく聞かれる{items.length}の質問に、結論と条件を短く答えます。金額は2026年の制度で計算しています。くわしい内訳と出典は、それぞれのリンク先にあります。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="分野から探す">
          <LinkList items={groups.map((g) => ({ href: `#${g.id}`, label: g.title }))} />
        </Section>
        {groups.map((g) => (
          <Section key={g.id} id={g.id} title={g.title}>
            {g.items.map((item) => (
              <div key={item.q} className="qa">
                <h3 className="qa__q">{item.q}</h3>
                <p>{item.a}</p>
                <p className="qa__more"><a href={item.href}>{item.more}</a></p>
              </div>
            ))}
          </Section>
        ))}
        <Section title="計算の方法と、数字の確かめ方">
          <LinkList
            items={[
              { href: METHOD_PATH, label: '計算の方法と出典' },
              { href: POLICY_PATH, label: '運営と編集の方針' },
            ]}
          />
        </Section>
      </article>
    ),
  };
};

const textPage = (path: string, name: string, title: string, description: string, html: string): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name, path },
  ];
  return {
    path,
    title: `${title}｜${SITE_NAME}`,
    description,
    jsonLd: [breadcrumbLd(crumbs)],
    priority: 0.5,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name }]} />
        <Intro title={title} />
      </>
    ),
    bottom: <article className="doc doc--text" dangerouslySetInnerHTML={{ __html: html }} />,
  };
};

export interface TextSources {
  method: string;
  policy: string;
  privacy: string;
  support: string;
}

export const buildPages = (text: TextSources): PageSpec[] => [
  homePage(),
  enHomePage(),
  zhHomePage(),
  koHomePage(),
  viHomePage(),
  ptHomePage(),
  enTaxesPage(),
  ...EN_SALARY_LIST.map(enSalaryPage),
  ...EN_SALARY_LIST.map(zhSalaryPage),
  ...EN_SALARY_LIST.map(koSalaryPage),
  taxesCatalogPage(),
  ...JAPAN_TAXES.map(taxDetailPage),
  juminzeiPage(),
  hubPage(),
  ...GEKKYU_LIST.map(gekkyuPage),
  ...NENSHU_LIST.map(nenshuPage),
  ...FAMILY_NENSHU_LIST.map(familyNenshuPage),
  ...TEDORI_LIST.map(tedoriPage),
  ...PREFECTURES.map(prefecturePage),
  shinsotsuPage(),
  bonusPage(),
  ...BONUS_AMOUNT_LIST.map(bonusAmountPage),
  ...JIKYU_LIST.map(jikyuPage),
  kabePage(),
  fukugyoPage(),
  taishokukinPage(),
  toushiPage(),
  housingLoanPage(),
  homeBudgetPage(),
  kinriPage(),
  kinriBankPage(),
  kinriRisokuPage(),
  kinriLoanPage(),
  cryptoTaxPage(),
  iryouhiPage(),
  kakuteiPage(),
  kakuteiHubPage(),
  kakuteiHousingPage(),
  kakuteiKojinPage(),
  ...FUKUGYO_SHOTOKU_LIST.map(kakuteiFukugyoPage),
  ...FREELANCE_NENSHO_LIST.map(aoiroPage),
  idecoPage(),
  ...IDECO_JOBS.map(idecoJobPage),
  tenshokuPage(),
  taxCardPayPage(),
  houjinkaPage(),
  freelanceHubPage(),
  ...FREELANCE_NENSHO_LIST.map(freelanceNenshoPage),
  futsuchoshuPage(),
  furusatoPage(),
  onestopPage(),
  change2027Page(),
  shienkinPage(),
  seisakuPage(),
  embedPage(),
  gensenPage(),
  ...NENSHU_LIST.map(furusatoNenshuPage),
  hikakuHubPage(),
  hikakuKaikeiPage(),
  hikakuFurusatoPage(),
  hikakuShokenPage(),
  hikakuCardPage(),
  hikakuFpPage(),
  hikakuTenshokuPage(),
  hikakuHousingPage(),
  hikakuCryptoPage(),
  shindanPage(),
  qaPage(),
  textPage(
    METHOD_PATH,
    '計算の方法と出典',
    '計算の方法と出典',
    `${SITE_NAME}が手取りを計算する方法。所得税・住民税・社会保険料の料率、標準報酬月額、端数処理、前提と出典（財務省・国税庁・協会けんぽ・厚生労働省・日本年金機構）。`,
    text.method,
  ),
  textPage(POLICY_PATH, '運営と編集の方針', '運営と編集の方針', `${SITE_NAME}の数字の確かめ方、更新と訂正、広告の表示、引用のしかた。主な表のCSVファイルもここから保存できます。`, text.policy),
  textPage(PRIVACY_PATH, 'プライバシー', 'プライバシーについて', `${SITE_NAME}（Web・iPhone アプリ）が扱う情報について。入れた金額は端末の外に送りません。`, text.privacy),
  textPage(
    SUPPORT_PATH,
    'サポート',
    'サポート・お問い合わせ',
    `${SITE_NAME}（Web・iPhone アプリ）の使い方、よくある質問、お問い合わせ先。`,
    text.support.replace(
      /<p>\{\{CONTACT\}\}<\/p>/,
      CONTACT_EMAIL
        ? `<p>お問い合わせは <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a> までお送りください。</p>`
        : '<p>お問い合わせ先は準備中です。</p>',
    ),
  ),
];

/* ───────── すべてのページの頭と足 ───────── */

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
        { href: EN_HOME_PATH, label: 'Salary Calculator', active: currentPath === EN_HOME_PATH, Icon: Calculator },
        { href: EN_TAXES_PATH, label: 'All 52 Taxes', active: currentPath === EN_TAXES_PATH, Icon: BookOpen },
        { href: enSalaryPath(5), label: '5M JPY Net', active: currentPath.startsWith('/en/salary-'), Icon: Table2 },
      ]
    : [
        { href: '/', label: '手取り計算', active: currentPath === '/', Icon: Calculator },
        { href: SHINDAN_PATH, label: '節税診断', active: currentPath === SHINDAN_PATH, Icon: SlidersHorizontal },
        { href: TAXES_PATH, label: '税金一覧', active: currentPath.startsWith(TAXES_PATH), Icon: BookOpen },
        { href: KINRI_PATH, label: '金利', active: currentPath.startsWith(KINRI_PATH), Icon: Percent },
        { href: HUB_PATH, label: '早見表', active: currentPath.startsWith(HUB_PATH), Icon: Table2 },
        { href: HIKAKU_HUB_PATH, label: '比較', active: currentPath.startsWith(HIKAKU_HUB_PATH), Icon: Scale },
      ];

  const switchHref = alternateHref ?? (isEn ? '/' : EN_HOME_PATH);

  return (
    <header className="masthead">
      <div className="masthead__top">
        <a className="masthead__brand" href={isEn ? EN_HOME_PATH : '/'}>
          <ZeikinMascot variant="icon" size={34} className="masthead__mascot" />
          <span className="masthead__name">{SITE_NAME}</span>
        </a>
        <p className="masthead__lead">
          {isEn ? 'Japan Salary Calculator & Complete Tax Directory' : '手取り計算と、税金・金利の一覧'}
        </p>
        <p className="masthead__year">{isEn ? '2026 Japan Tax Rates' : TAX_YEAR_LABEL}</p>
      </div>
      <nav className="masthead__nav" aria-label={isEn ? 'Main navigation' : '主なページ'}>
        <ul>
          {navItems.map(({ href, label, active, Icon }) => (
            <li key={href}>
              <a
                href={href}
                className={active ? 'masthead__link masthead__link--active' : 'masthead__link'}
                aria-current={active ? 'page' : undefined}
              >
                <Icon size={15} strokeWidth={1.75} aria-hidden="true" />
                <span>{label}</span>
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
        <div className="site-footer__col">
          <h2 className="site-footer__heading">手取り・働き方</h2>
          <ul>
            <li><a href="/">給与・手取り計算</a></li>
            <li><a href={HUB_PATH}>月給・年収 手取り早見表</a></li>
            <li><a href={BONUS_PATH}>ボーナス（賞与）計算</a></li>
            <li><a href={KABE_PATH}>年収の壁（106万円の撤廃後）</a></li>
            <li><a href={CHANGE_2027_PATH}>2027年に変わる手取りと税金</a></li>
            <li><a href={SHIENKIN_PATH}>就業者負担軽減支援金の計算</a></li>
            <li><a href={GENSEN_PATH}>源泉徴収票の見方と検算</a></li>
            <li><a href={FUKUGYO_PATH}>副業の税金・20万円ルール</a></li>
            <li><a href={FREELANCE_PATH}>フリーランス・個人事業主</a></li>
            <li><a href={HOUJINKA_PATH}>法人化シミュレーション</a></li>
          </ul>
        </div>
        <div className="site-footer__col">
          <h2 className="site-footer__heading">税金一覧・シミュレーター</h2>
          <ul>
            <li><a href={TAXES_PATH}>日本のすべての税金一覧（52種）</a></li>
            <li><a href={taxDetailPath('shotokuzei')}>所得税の税率と計算</a></li>
            <li><a href={JUMINZEI_PATH}>住民税の計算と非課税の年収</a></li>
            <li><a href={FURUSATO_PATH}>ふるさと納税 控除上限額</a></li>
            <li><a href={ONESTOP_PATH}>ワンストップ特例の期限と書類</a></li>
            <li><a href={IDECO_PATH}>iDeCo 累計節税シミュレーター</a></li>
            <li><a href={HOME_BUDGET_PATH}>手取りから考える住宅ローン</a></li>
            <li><a href={KINRI_PATH}>金利の一覧（預金・ローン・延滞税）</a></li>
            <li><a href={KINRI_BANK_PATH}>全国の銀行の預金金利</a></li>
            <li><a href={KINRI_RISOKU_PATH}>預金の利息の計算</a></li>
            <li><a href={HOUSING_LOAN_PATH}>住宅ローン控除 13年間計算</a></li>
            <li><a href={CRYPTO_TAX_PATH}>仮想通貨（暗号資産）税金</a></li>
            <li><a href={IRYOUHI_PATH}>医療費控除 還付金計算</a></li>
            <li><a href={KAKUTEI_PATH}>確定申告 30秒判定</a></li>
          </ul>
        </div>
        <div className="site-footer__col">
          <h2 className="site-footer__heading">診断・サービス比較（PR）</h2>
          <ul>
            <li><a href={SHINDAN_PATH}>節税・手取りの条件診断</a></li>
            <li><a href={HIKAKU_HUB_PATH}>サービス比較まとめ</a></li>
            <li><a href={HIKAKU_KAIKEI_PATH}>クラウド会計ソフト比較</a></li>
            <li><a href={HIKAKU_FURUSATO_PATH}>ふるさと納税サイト比較</a></li>
            <li><a href={HIKAKU_SHOKEN_PATH}>iDeCo・新NISA証券比較</a></li>
            <li><a href={HIKAKU_TENSHOKU_PATH}>転職・年収査定比較</a></li>
            <li><a href={HIKAKU_HOUSING_PATH}>住宅ローンの選び方・比較</a></li>
            <li><a href={HIKAKU_CRYPTO_PATH}>仮想通貨損益ツール比較</a></li>
          </ul>
        </div>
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
