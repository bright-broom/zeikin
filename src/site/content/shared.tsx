import { calculatePay, FILING_YEAR, MAN, PREFECTURES, TAX_YEAR, TAX_YEAR_LABEL } from '@domain/tax';
import type { TaxCalculationResult } from '@domain/tax';
import { calculateHomeBudget, calculateShienkin, JAPAN_TAXES } from '@domain/taxes';
import type { ShienkinPhase } from '@domain/taxes';
import { formatYen as yen } from '@utils';
import type { ConditionInputs } from '@features/tax-calculator';
import { DEFAULT_EXTRA } from '@features/tax-calculator/inputs';
import { absoluteUrl, ADSENSE_CLIENT, ADSENSE_SLOT, SITE_NAME, SITE_URL } from '../config';
import { AFFILIATE_OFFERS, hasPartners, partneredFirst } from '../affiliates';
import { PrAnchor } from '../PrAnchor';
import { HeadingIcon } from '../blocks';
import type { Faq } from '../blocks';
import { offerImages } from '../images';
import { TopicPhoto } from '../TopicPhoto';
import type { AffiliateContext, AffKey } from '../affiliates';
import { BASE_PREFECTURE, calcNenshu, METHOD_PATH, neighbors, taxDetailPath, POLICY_PATH, CALC_PATH, CATALOG_PATH } from '../pages';
import { ORG_ID, PAGE_DATE, WEBSITE_ID } from '../ld';

export const YEAR = `${TAX_YEAR}年`;

/** 確定申告・源泉徴収票・ワンストップ特例のページの年分。1〜3月に申告するのは前の年の分 */
export const FILING = `${FILING_YEAR}年`;

/** 日本語・中国語以外のページで使う年（「年」の字を付けない） */
export const YEAR_NUM = String(TAX_YEAR);

/** 23万4,567円 → 「23.5万円」 */
export const manLabel = (amount: number) => `${(Math.round(amount / 1000) / 10).toLocaleString('ja-JP')}万円`;

/** 万円の数を「8,000万円」「1億5,000万円」と書く */
export const okuLabel = (man: number) => {
  const oku = Math.floor(man / 10_000);
  const rest = man % 10_000;
  return `${oku ? `${oku}億` : ''}${rest || !oku ? `${rest.toLocaleString('ja-JP')}万` : ''}円`;
};

export const shienkinAt = (man: number, children: number, phase: ShienkinPhase) =>
  calculateShienkin({ revenue: man * MAN, children, insured: true }, phase);

export const shienkinCell = (amount: number) => (amount > 0 ? `${yen(amount)}円` : '対象外');

export const defaultInputs = (salaryMan: number, bonusMan = 0): ConditionInputs => ({
  salary: String(salaryMan),
  bonus: bonusMan ? String(bonusMan) : '',
  prefecture: BASE_PREFECTURE,
  hasSocialInsurance: true,
  isCareInsured: false,
  extra: DEFAULT_EXTRA,
});

/** 年収のページの初期値。年収をそのまま入れ、本文の金額と計算機の結果をそろえる */
export const annualInputs = (man: number): ConditionInputs => ({
  ...defaultInputs(man),
  extra: { ...DEFAULT_EXTRA, inputMode: 'annual' },
});

/** 額面ごとの手取りの並び。いまのページの行は太字にし、ほかの行は各ページへつなぐ */
export const NearbyTable = ({ rows, unit }: { unit: '年収' | '月給'; rows: { man: number; href: string | null; annual: number; monthly: number }[] }) => (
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

export const nearbyRows = (list: readonly number[], man: number, calc: (m: number) => TaxCalculationResult, path: (m: number) => string) =>
  [...neighbors([...list], man), man]
    .sort((a, b) => a - b)
    .map((m) => {
      const t = calc(m).employee.takeHome;
      return { man: m, href: m === man ? null : path(m), annual: t.annual, monthly: t.monthly };
    });

export const breadcrumbLd = (items: { name: string; path: string }[]) => ({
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
export const datasetLd = (name: string, description: string, path: string, file: string, columns: string[]) => ({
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
export const DataLink = ({ files }: { files: { href: string; label: string }[] }) => (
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

export const faqLd = (faqs: Faq[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
});

export const appLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: SITE_NAME,
  alternateName: ['ZEIKIN 給与計算・手取り計算', '手取り計算 ZEIKIN', '給与計算ツール ZEIKIN'],
  url: absoluteUrl(CALC_PATH),
  applicationCategory: 'FinanceApplication',
  operatingSystem: 'Web, iOS',
  inLanguage: 'ja',
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'JPY' },
  description:
    `月給・年収・賞与から、所得税・住民税・健康保険・厚生年金・雇用保険と手取りを給与明細の形で計算します。${TAX_YEAR_LABEL}の税率・協会けんぽ47都道府県・住民税の普通徴収・フリーランス（個人事業主）・ふるさと納税上限・住宅ローン控除に対応。`,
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

export const websiteLd = () => ({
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
      urlTemplate: `${SITE_URL}${CATALOG_PATH}?q={search_term_string}`,
    },
    'query-input': 'required name=search_term_string',
  },
});

export const toolAppLd = (name: string, path: string, description: string, lang = 'ja') => ({
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name,
  url: absoluteUrl(path),
  applicationCategory: 'FinanceApplication',
  operatingSystem: 'Web',
  inLanguage: lang,
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'JPY' },
  description,
});

export const taxCatalogLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: `日本に存在するすべての税金一覧（全${JAPAN_TAXES.length}種・${YEAR}）`,
  url: absoluteUrl(CATALOG_PATH),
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

export const Premise = () => (
  <p className="doc__note">
    {TAX_YEAR_LABEL}の制度で、{BASE_PREFECTURE}・40歳未満・扶養なし・給与だけの会社員の場合。所得税は年末調整の後、住民税は前の年も同じ収入とした額です。<a href={METHOD_PATH}>計算の方法</a>
  </p>
);

/** 明細の内訳の表。月額と年額 */
export const BreakdownTable = ({ result, caption }: { result: TaxCalculationResult; caption: string }) => {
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

export const freelanceInputs = (nenshoMan: number, expensesMan = 0): ConditionInputs => ({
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

/** 47都道府県で手取りがいちばん多いところと少ないところ（健康保険料率の違い） */
const prefectureSpread = (monthlySalary: number, annualBonus: number) => {
  const all = PREFECTURES.map((prefecture) => ({
    prefecture,
    takeHome: calculatePay({ monthlySalary, annualBonus, prefecture, hasSocialInsurance: true, isCareInsured: false })
      .employee.takeHome.annual,
  })).sort((a, b) => b.takeHome - a.takeHome);
  return { best: all[0], worst: all[all.length - 1] };
};

export const PrefectureNote = ({ monthlySalary, annualBonus }: { monthlySalary: number; annualBonus: number }) => {
  const { best, worst } = prefectureSpread(monthlySalary, annualBonus);
  return (
    <p>
      健康保険料率の違いで、都道府県ごとに手取りが変わります。いちばん多いのは{best.prefecture}（{yen(best.takeHome)}円）、少ないのは{worst.prefecture}（{yen(worst.takeHome)}円）で、差は年{yen(best.takeHome - worst.takeHome)}円です。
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

export const PrOrderNote = () => (hasPartners ? <p className="doc__note">{PR_ORDER_NOTE}</p> : null);

export const AffiliateSection = ({ context, heading }: { context: AffiliateContext; heading?: string }) => {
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

/** 住宅ローンの表で使う仮の金利（%）。銀行の金利ではなく、比べやすいように置いた値 */
export const HOME_BUDGET_RATE = 2;

export const homeBudgetAt = (man: number, rate = HOME_BUDGET_RATE, share = 0.25) =>
  calculateHomeBudget({ grossAnnual: man * MAN, takeHomeAnnual: calcNenshu(man).employee.takeHome.annual, share, rate, years: 35, otherMonthly: 0 });

/** ふるさと納税ポータル（比較表・年収別上限ページで共通） */
export const FURUSATO_PORTALS = [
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

/** 確定申告とワンストップ特例の関係。東京国税局が誤りの多い例として挙げている */
export const ONESTOP_FAQ: Faq = {
  q: 'ワンストップ特例を申請した後に確定申告をするとどうなりますか',
  a: '確定申告をするとワンストップ特例の申請は無効になります。申請済みの寄附も含めて、申告書の寄附金控除にすべての寄附額を書きます。書き忘れると、その分の控除を受けられません。',
};

const NTA_SOURCES = {
  zoyoSeikatsuhi: { href: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/zoyo/4405.htm', label: '国税庁「No.4405 贈与税がかからない場合」' },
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
  taishokuShort: { href: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/gensen/2740.htm', label: '国税庁 No.2740 短期退職手当等' },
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
  nenkin2026: { href: 'https://www.nenkin.go.jp/oshirase/taisetu/kojin/2026/202604/0401.html', label: '日本年金機構「令和8年4月分からの年金額等について」' },
  hoshuHirei: { href: 'https://www.nenkin.go.jp/service/yougo/hagyo/hoshuhirei.html', label: '日本年金機構「報酬比例部分」' },
  ikujiMenjo: { href: 'https://www.nenkin.go.jp/service/kokunen/menjo/ikujimenjo.html', label: '日本年金機構「国民年金第1号被保険者の育児期間の免除」' },
  izokuKiso: { href: 'https://www.nenkin.go.jp/service/jukyu/seido/izokunenkin/jukyu-yoken/20150401-04.html', label: '日本年金機構「遺族基礎年金」' },
  shogaiKiso: { href: 'https://www.nenkin.go.jp/service/jukyu/seido/shougainenkin/jukyu-yoken/20150514.html', label: '日本年金機構「障害基礎年金」' },
  shogaiKosei: { href: 'https://www.nenkin.go.jp/service/jukyu/seido/shougainenkin/jukyu-yoken/20150401-02.html', label: '日本年金機構「障害厚生年金」' },
  shobyo: { href: 'https://www.mhlw.go.jp/stf/newpage_22308.html', label: '厚生労働省「傷病手当金」' },
  kenpoRates: { href: 'https://www.kyoukaikenpo.or.jp/about/business/insurance_rate/rate_prefectures/r08', label: '協会けんぽ「令和8年度都道府県単位保険料率」' },
  niniKeizoku: { href: 'https://www.kyoukaikenpo.or.jp/benefit/voluntary_continuation/index.html', label: '協会けんぽ「任意継続」' },
  niniJogen: { href: 'https://www.kyoukaikenpo.or.jp/news/r07_dec/1259.html', label: '協会けんぽ「任意継続の標準報酬月額の上限」（令和8年度）' },
  kaigyoTokurei: { href: 'https://www.mhlw.go.jp/content/11607000/000954820.pdf', label: '厚生労働省「離職後に事業を開始等した方の受給期間の特例」' },
  rosaiTokubetsu: { href: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/rousai/kanyu_r3.4.1_00010.html', label: '厚生労働省「フリーランスの労災保険の特別加入」' },
  freelanceHo: { href: 'https://www.jftc.go.jp/freelancelaw_2024/', label: '公正取引委員会「フリーランス法 特設サイト」' },
  toriteki: { href: 'https://www.jftc.go.jp/toriteki_2025/index.html', label: '公正取引委員会「取適法 特設サイト」' },
  rodoKijun: { href: 'https://laws.e-gov.go.jp/law/322AC0000000049', label: 'e-Gov 法令検索「労働基準法」' },
  shokibo: { href: 'https://kyosai-web.smrj.go.jp/customer/skyosai/installment/index.html', label: '中小機構「小規模企業共済の掛金」' },
  ikujiKyufu: { href: 'https://www.mhlw.go.jp/content/11900000/001573172.pdf', label: '厚生労働省「育児休業を取得される方へ」' },
  kihonTeate: { href: 'https://www.hellowork.mhlw.go.jp/insurance/insurance_basicbenefit.html', label: 'ハローワーク「基本手当について」' },
  kihonNichigaku: { href: 'https://www.mhlw.go.jp/stf/newpage_74837.html', label: '厚生労働省「基本手当日額の変更」（2026年8月）' },
  kyufuSeigen: { href: 'https://jsite.mhlw.go.jp/wakayama-roudoukyoku/content/contents/002384194.pdf', label: '和歌山労働局「離職された皆様へ」' },
  yoteiNozei: { href: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2040.htm', label: '国税庁 No.2040 予定納税' },
  gensenHoshu: { href: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/gensen/2795.htm', label: '国税庁 No.2795 原稿料や講演料等を支払ったとき' },
  minkanLoan: { href: 'https://www.mlit.go.jp/jutakukentiku/house/content/002004971.pdf', label: '国土交通省「民間住宅ローンの実態に関する調査」（令和7年度、2026年6月の訂正後）' },
  flat35User: { href: 'https://www.jhf.go.jp/files/topics/4941_ext_99_1.pdf', label: '住宅金融支援機構「2025年度 フラット35利用者調査」' },
  flat35Danshin: { href: 'https://www.netbk.co.jp/contents/lineup/home-loan/flat35/danshin/', label: 'ドコモSMTBネット銀行「フラット35の団体信用生命保険」' },
  loanFee: { href: 'https://www.bk.mufg.jp/kariru/jutaku/column/022/index.html', label: '三菱UFJ銀行「住宅ローンの事務手数料とは」' },
  chukai: { href: 'https://www.mlit.go.jp/totikensangyo/const/1_6_bf_000013.html', label: '国土交通省「不動産取引に関するお知らせ」' },
  baikai: { href: 'https://www.juutakuseisaku.metro.tokyo.lg.jp/juutaku_seisaku/pdf/ansingaido_6.pdf', label: '東京都「不動産売買の手引」（媒介契約）' },
  takkenHo: { href: 'https://laws.e-gov.go.jp/law/327AC1000000176', label: 'e-Gov 法令検索「宅地建物取引業法」' },
  coolingOff: { href: 'https://www.juutakuseisaku.metro.tokyo.lg.jp/documents/d/juutakuseisaku/tokyo_douga_2410_07', label: '東京都「クーリングオフについて」' },
  tekigoTokyo: { href: 'https://www.juutakuseisaku.metro.tokyo.lg.jp/documents/d/juutakuseisaku/tokyo_douga_2310_03', label: '東京都「宅建業者が売主の場合の規制」' },
  hosho10: { href: 'https://www.mlit.go.jp/jutakukentiku/house/content/001314769.pdf', label: '国土交通省「住宅瑕疵担保履行制度」の資料' },
  inspection: { href: 'https://www.mlit.go.jp/jutakukentiku/jutaku-kentiku.files/kashitanpocorner/consumer/existing_housing_kizonjutaku.html', label: '国土交通省「既存住宅の建物状況調査」' },
  mansionChosa: { href: 'https://www.mlit.go.jp/report/press/content/001750093.pdf', label: '国土交通省「令和5年度マンション総合調査」' },
  tsumitate: { href: 'https://www.mlit.go.jp/jutakukentiku/house/content/001747009.pdf', label: '国土交通省「マンションの修繕積立金に関するガイドライン」' },
  kodateShuzen: { href: 'https://www.athome.co.jp/contents/data/trend/house-repairs/', label: 'アットホーム「一戸建て修繕の実態調査」（2026年）' },
  buildPeriod: { href: 'https://www.athome.co.jp/contents/data/trend/average-building-period/', label: 'アットホーム「注文住宅を建てるまでの期間」' },
  koteiEncho: { href: 'https://www.mlit.go.jp/page/content/001975596.pdf', label: '国土交通省「令和8年度 住宅の税制改正」' },
  uru3302: { href: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/joto/3302.htm', label: '国税庁 No.3302 マイホームを売ったときの特例' },
  uruKurashi: { href: 'https://www.nta.go.jp/publication/pamph/koho/kurashi/html/05_3.htm', label: '国税庁「土地や建物の譲渡所得に対する税金」' },
  genjo: { href: 'https://www.mlit.go.jp/jutakukentiku/house/content/001595124.pdf', label: '国土交通省「原状回復をめぐるトラブルとガイドライン」の案内' },
  carTaxSoumu: { href: 'https://www.soumu.go.jp/main_sosiki/jichi_zeisei/czaisei/czaisei_seido/149767_13.html', label: '総務省「自動車税・軽自動車税」' },
  carTaxTokyo: { href: 'https://www.tax.metro.tokyo.lg.jp/shitsumon/automobiles/j', label: '東京都主税局「自動車税」のよくある質問' },
  carMof: { href: 'https://www.mof.go.jp/tax_policy/summary/consumption/d10.htm', label: '財務省「自動車関係諸税・エネルギー関係諸税に関する資料」' },
  fuelAbolish: { href: 'https://www.nta.go.jp/information/other/data/r07/kihatsu/index.htm', label: '国税庁「揮発油税等の特例税率の廃止について」' },
  kankyoAbolish: { href: 'https://www.tax.metro.tokyo.lg.jp/kazei/automobiles/kankyou/abolition', label: '東京都主税局「環境性能割は廃止されました」' },
  carWeightTable: { href: 'https://www.mlit.go.jp/jidosha/content/001993968.pdf', label: '国土交通省「2026年5月1日からの自動車重量税の税額表」' },
  weightFlow: { href: 'https://www.mlit.go.jp/jidosha/content/001999427.pdf', label: '国土交通省「自動車重量税の税額の基本的な考え方」' },
  ecoCarNta: { href: 'https://www.nta.go.jp/publication/pamph/kansetsu/eco_car.pdf', label: '国税庁「自動車重量税の減免措置」（2026年4月）' },
  inspectionFee: { href: 'https://wwwtb.mlit.go.jp/tohoku/am/touroku/sonota/202604_tesuuryou_kaitei.pdf', label: '国土交通省「自動車の登録・検査の法定手数料変更について」' },
  weightRefund: { href: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/inshi/7193.htm', label: '国税庁 No.7193 自動車重量税の廃車還付' },
  weightRefundPdf: { href: 'https://www.nta.go.jp/taxes/tetsuzuki/shinsei/jidoshajuryo/pdf/01.pdf', label: '国税庁「廃車還付制度について」' },
  carGreenMlit: { href: 'https://www.mlit.go.jp/jidosha/content/001993314.pdf', label: '国土交通省「自動車税のグリーン化特例の概要」' },
  carGreenAomori: { href: 'https://www.pref.aomori.lg.jp/soshiki/zaimu/zeimu/files/R8green_ura.pdf', label: '青森県「自動車税のグリーン化税率」（令和8年度）' },
  carGreenShizuoka: { href: 'https://www.pref.shizuoka.jp/kurashikankyo/zei/kenzeigaiyou/1002344/1011892.html', label: '静岡県「自動車税のグリーン化」' },
  truckShizuoka: { href: 'https://www.pref.shizuoka.jp/kurashikankyo/zei/kenzeigaiyou/1002344/1011818.html', label: '静岡県「自動車税」の税率' },
  localLate: { href: 'https://www.pref.chiba.lg.jp/zeimu/aramashi/entaikin.html', label: '千葉県「延滞金・加算金」' },
  genmenTokyo: { href: 'https://www.zeikyo.or.jp/files/libs/5133/202604301334432152.pdf', label: '東京都税務協会「わかりやすい自動車税」（令和8年度版）' },
  keiKyoto: { href: 'https://www.city.kyoto.lg.jp/gyozai/page/0000247839.html', label: '京都市「軽自動車税の税率」' },
  keiNishinomiya: { href: 'https://www.nishi.or.jp/kurashi/shizei/keijidoshazei/zeiritsu.html', label: '西宮市「軽自動車税の税率について」' },
  recycleEnv: { href: 'https://www.env.go.jp/content/000040297.pdf', label: '環境省「リサイクル料金の負担」' },
  taiyoNensu: { href: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/pdf/2100_01.pdf', label: '国税庁「主な減価償却資産の耐用年数表」' },
  kajiKanren: { href: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2210.htm', label: '国税庁 No.2210 必要経費の知識' },
  teigaku: { href: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2106.htm', label: '国税庁 No.2106 定額法と定率法による減価償却' },
  chukoTaiyo: { href: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/hojin/5404.htm', label: '国税庁 No.5404 中古資産の耐用年数' },
  tsukinTeate: { href: 'https://www.nta.go.jp/users/gensen/2026tsukin/index.htm', label: '国税庁「通勤手当の非課税限度額の改正について」' },
  taikou2027: { href: 'https://www.mof.go.jp/tax_policy/tax_reform/outline/fy2027/20261225taikou.pdf', label: '財務省「令和9年度税制改正の大綱」（2026年12月25日）' },
  jutakuZoyo: { href: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4508.htm', label: '国税庁 No.4508 直系尊属から住宅取得等資金の贈与を受けた場合の非課税' },
  kosaihi: { href: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/hojin/5265.htm', label: '国税庁 No.5265 交際費等の範囲と損金不算入額の計算' },
  kosaihiChusho: { href: 'https://www.chusho.meti.go.jp/zaimu/zeisei/tokurei/kousai.html', label: '中小企業庁「交際費課税の特例」' },
  taikou2027Gaiyo: { href: 'https://www.mof.go.jp/tax_policy/tax_reform/outline/fy2027/09taikou_gaiyou.pdf', label: '財務省「令和9年度税制改正の大綱の概要」' },
  jibaisekiRate: { href: 'https://www.giroj.or.jp/ratemaking/cali/pdf/202604_table.pdf', label: '損害保険料率算出機構「自賠責保険基準料率」（2026年4月30日届出）' },
  jibaisekiNotice: { href: 'https://www.giroj.or.jp/ratemaking/cali/pdf/202604_announcement.pdf', label: '損害保険料率算出機構「基準料率届出のご案内」' },
  jibaisekiOverview: { href: 'https://www.mlit.go.jp/jidosha/jibaiseki/about/overview/index.html', label: '国土交通省「自賠責保険・共済ってどんなもの？」' },
  jibaisekiPayment: { href: 'https://www.mlit.go.jp/jidosha/jibaiseki/about/payment/index.html', label: '国土交通省「限度額と補償内容」' },
  jibaisekiPunish: { href: 'https://www.mlit.go.jp/jidosha/jibaiseki/about/punish/index.html', label: '国土交通省「自賠責保険・共済に加入していないと」' },
  jibaisekiFaq: { href: 'https://www.mlit.go.jp/jidosha/jibaiseki/faq/index.html', label: '国土交通省「自賠責保険のよくあるご質問」' },
  kashitsu: { href: 'https://www.pref.hiroshima.lg.jp/site/tihoukoumuinnsaigaihosyoukikinn/2265-11.html', label: '広島県「重過失の場合の減額について」' },
  hokenGaikyo: { href: 'https://www.giroj.or.jp/publication/outline_j/j_2025.pdf', label: '損害保険料率算出機構「2025年度 自動車保険の概況」' },
  hokenShurui: { href: 'https://www.mlit.go.jp/jidosha/content/001364996.pdf', label: '日本損害保険協会の資料（国土交通省の会議）' },
  sankoTop: { href: 'https://www.giroj.or.jp/ratemaking/automobile/', label: '損害保険料率算出機構「自動車保険参考純率」' },
  sankoJunritsu: { href: 'https://www.giroj.or.jp/ratemaking/automobile/202606_announcement.html', label: '損害保険料率算出機構「参考純率改定のご案内」（2026年6月）' },
  sankoKaisetsu: { href: 'https://www.seibikai.co.jp/archives/news/company-info/12232', label: '整備界「自動車保険の参考純率が平均14.4%引上げ」' },
  tokyuAxa: { href: 'https://www.axa-direct.co.jp/auto/guide/grade_system_guide/grade_system.html', label: 'アクサ損害保険「自動車保険の等級とは」' },
  tokyuSompo: { href: 'https://www.sompo-direct.co.jp/otona/oshiete/insurance/grade-inheritance.html', label: 'SOMPOダイレクト「等級の引き継ぎ」' },
  jikoMlit: { href: 'https://www.mlit.go.jp/jidosha/jibaiseki/accident/correspondence/index.html', label: '国土交通省「交通事故にあったらまずどうする？」' },
  jikoPolice: { href: 'https://www.police.pref.osaka.lg.jp/material/files/group/2/jiko_gimu.pdf', label: '大阪府警察「交通事故を起こしたら」' },
  jikoSasshi: { href: 'https://www.mlit.go.jp/jidosha/202501_kotsujikoniattatokiniwa/pageindices/index26.html', label: '国土交通省「交通事故にあったときには」' },
  jishinKojo: { href: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1145.htm', label: '国税庁 No.1145 地震保険料控除' },
  baishoNta: { href: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1700.htm', label: '国税庁 No.1700 加害者から治療費、慰謝料および損害賠償金などを受け取ったとき' },
  jinshinNta: { href: 'https://www.nta.go.jp/law/bunshokaito/shotoku/991018/03.htm', label: '国税庁「人身傷害補償保険金に係る課税関係」の文書回答' },
} as const;

export const Sources = ({ keys }: { keys: (keyof typeof NTA_SOURCES)[] }) => (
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

export const homeFaqs: Faq[] = [
  {
    q: '手取りとは何ですか',
    a: '額面（総支給額）から、所得税・住民税と、健康保険・厚生年金・雇用保険などの社会保険料を引いた後に受け取る金額です。給与明細の「差引支給額」にあたります。',
  },
  {
    q: '何年の税率で計算していますか',
    a: `${TAX_YEAR_LABEL}の所得税、その所得にかかる住民税、協会けんぽの令和8年度の都道府県別の健康保険料率、介護保険、2026年4月から始まった子ども・子育て支援金で計算しています。`,
  },
  {
    q: '入れた金額はどこかに送られますか',
    a: '計算はすべてブラウザの中で行い、入れた金額をサーバーに送ることはありません。広告の表示とアクセス解析のための読み込みはありますが、入れた金額や条件は渡しません。条件をリンクで共有するときは、URLの「#」より後ろに入ります。',
  },
  {
    q: '計算の結果は実際の給与明細と一致しますか',
    a: '標準報酬月額の等級や保険料の端数処理は、協会けんぽの保険料額表と同じ扱いにしています。明細の所得税は年末調整の後の年税額を月に割った金額で、毎月の源泉徴収額（月額表）は「計算の根拠」に別に出しています。配偶者・扶養・iDeCo・生命保険料・通勤手当・健康保険組合の料率も入れられます。',
  },
];
