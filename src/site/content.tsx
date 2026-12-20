/* eslint-disable react-refresh/only-export-components -- ビルドのときだけ使う。部品と組み立ての関数を 1か所に置く */
import type { ReactNode } from 'react';
import {
  ArrowRight,
  BookOpen,
  Building2,
  Calculator,
  Car,
  FileCheck2,
  FileSignature,
  Gift,
  Home,
  Landmark,
  MapPin,
  Scale,
  ShoppingBag,
  Table2,
  Wallet,
} from 'lucide-react';
import { calculatePay, furusatoLimitFor, MAN, PREFECTURES, splitDeductions, takeHomeRate, TAX_YEAR_LABEL } from '@domain/tax';
import type { TaxCalculationResult } from '@domain/tax';
import {
  AUTHORITY_LABELS,
  CATEGORY_LABELS,
  getCategorySummaries,
  getTaxCatalogStats,
  JAPAN_TAXES,
  NON_STATUTORY_TAX_EXAMPLES,
  PURPOSE_LABELS,
  TAXPAYER_LABELS,
} from '@domain/taxes';
import type { TaxItem, TaxToolId } from '@domain/taxes';
import { formatYen as yen } from '@utils';
import type { ConditionInputs } from '@features/tax-calculator';
import { DEFAULT_EXTRA } from '@features/tax-calculator/inputs';
import { absoluteUrl, APP_STORE_URL, CONTACT_EMAIL, SITE_NAME, SITE_URL } from './config';
import {
  BASE_PREFECTURE,
  baseInput,
  calcFreelanceNensho,
  calcGekkyu,
  calcSalary,
  calcNenshu,
  calcNenshuWithBonus,
  FREELANCE_NENSHO_LIST,
  FREELANCE_PATH,
  freelanceNenshoPath,
  FURUSATO_PATH,
  FUTSUCHOSHU_PATH,
  GEKKYU_LIST,
  gekkyuPath,
  HUB_PATH,
  METHOD_PATH,
  neighbors,
  NENSHU_LIST,
  nenshuPath,
  PRIVACY_PATH,
  requiredSalaryFor,
  SHINSOTSU_LIST,
  SHINSOTSU_PATH,
  SUPPORT_PATH,
  TAXES_PATH,
  taxDetailPath,
  TEDORI_LIST,
  tedoriPath,
} from './pages';

/*
 * 静的なページの中身。ビルドのときに HTML にする（scripts/prerender.mjs）。
 * 計算機（TaxCalculator）は app の部分に入り、ブラウザで動き出す。ここに書くのは計算機の上と下の文章だけ。
 * 書き方は docs/design.md の決まりに従う（飾らない、呼びかけない、数字と罫線で伝える）。
 */

export interface PageSpec {
  path: string;
  title: string;
  description: string;
  /** 構造化データ（JSON-LD） */
  jsonLd: object[];
  top: ReactNode;
  bottom: ReactNode;
  /** 計算機を置くページは、その初期値 */
  app?: ConditionInputs;
  /** 日本のすべての税金一覧（インタラクティブ絞り込み）を置くページ */
  catalog?: boolean;
  /** 個別の税金計算機を置くページ */
  tool?: TaxToolId;
  /** サイトマップでの重み */
  priority: number;
}

const YEAR = '2026年';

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
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  inLanguage: 'ja',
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
    <h1 className="intro__title">{title}</h1>
    {children}
  </div>
);

const Section = ({ title, children, id }: { title: string; children: ReactNode; id?: string }) => (
  <section className="doc__section" id={id}>
    <h2 className="doc__title">{title}</h2>
    {children}
  </section>
);

const FaqList = ({ faqs }: { faqs: Faq[] }) => (
  <dl className="faq">
    {faqs.map((f) => (
      <div key={f.q} className="faq__item">
        <dt>{f.q}</dt>
        <dd>{f.a}</dd>
      </div>
    ))}
  </dl>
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

const LinkList = ({ items }: { items: { href: string; label: string }[] }) => (
  <ul className="links">
    {items.map((item) => (
      <li key={item.href}>
        <a href={item.href}>{item.label}</a>
      </li>
    ))}
  </ul>
);

const CalculatorLead = () => (
  <p className="intro__note">下の計算機で、賞与・都道府県・40歳以上かどうかを変えて確かめられます。</p>
);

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
          <CalculatorLead />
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
        <Section title="都道府県による違い">
          <PrefectureNote monthlySalary={man * MAN} annualBonus={0} />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <Section title="近い月給の手取り">
          <LinkList
            items={neighbors(GEKKYU_LIST, man).map((m) => ({
              href: gekkyuPath(m),
              label: `月給${m}万円の手取り`,
            }))}
          />
          <p>
            <a href={HUB_PATH}>月給・年収別の手取り早見表</a>
          </p>
        </Section>
      </article>
    ),
  };
};

/* ───────── 年収のページ ───────── */

const nenshuPage = (man: number): PageSpec => {
  const r = calcNenshu(man);
  const e = r.employee;
  const withBonus = calcNenshuWithBonus(man).employee;
  const care = calcNenshu(man, { isCareInsured: true }).employee;
  const { tax, insurance } = splitDeductions(e, 'annual');
  const rate = takeHomeRate(e.takeHome.annual, e.grossIncome.annual);
  const monthlyMan = Math.round(man / 12);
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
      q: '40歳以上の場合は',
      a: `40〜64歳は介護保険料がかかるため、年間の手取りは${yen(care.takeHome.annual)}円になります（賞与なしの場合）。`,
    },
  ];

  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '手取り早見表', path: HUB_PATH },
    { name: `年収${man}万円`, path: nenshuPath(man) },
  ];

  return {
    path: nenshuPath(man),
    title: `年収${man}万円の手取りはいくら？月の手取りと内訳（${YEAR}）｜${SITE_NAME}`,
    description: `年収${man}万円の手取りは年${yen(e.takeHome.annual)}円、月${yen(e.takeHome.monthly)}円（${YEAR}・${BASE_PREFECTURE}・40歳未満・賞与なし）。賞与ありの場合、所得税・住民税・社会保険料の内訳、40歳以上の場合も計算します。`,
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.8,
    app: defaultInputs(monthlyMan),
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
          <p className="intro__note">
            下の計算機は月給を万円単位で入れます。年収{man}万円 ÷ 12 ＝ 月給約{monthlyMan}
            万円で始めています。賞与がある人は、月給と賞与に分けて入れてください。
          </p>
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
        <Section title="都道府県による違い">
          <PrefectureNote monthlySalary={e.salary.monthly} annualBonus={0} />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <Section title="近い年収の手取り">
          <LinkList
            items={neighbors(NENSHU_LIST, man).map((m) => ({
              href: nenshuPath(m),
              label: `年収${m}万円の手取り`,
            }))}
          />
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
    jsonLd: [breadcrumbLd(crumbs)],
    priority: 0.9,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[1].name }]} />
        <Intro title={`手取り早見表（${YEAR}）`}>
          <p className="intro__lead">
            月給・年収ごとの手取りと、手取りから逆算した額面の一覧です。{BASE_PREFECTURE}・40歳未満・扶養なしの会社員で計算しています。金額を押すと、内訳と賞与ありの場合を見られます。自分の条件で計算するときは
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
  ];
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: 'ふるさと納税の上限目安と手取り計算', path: FURUSATO_PATH },
  ];
  return {
    path: FURUSATO_PATH,
    title: `ふるさと納税の控除上限額と手取り計算（${YEAR}）｜年収別早見表｜${SITE_NAME}`,
    description: `年収・家族構成・iDeCo・住宅ローン控除・医療費控除を入れたときのふるさと納税の控除上限額（目安）と手取りの変化を計算します。${TAX_YEAR_LABEL}の税制に対応。`,
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.8,
    app: {
      ...defaultInputs(500),
      extra: { ...DEFAULT_EXTRA, inputMode: 'annual' },
    },
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[1].name }]} />
        <Intro title={`ふるさと納税の控除上限額と手取り計算（${YEAR}）`}>
          <p className="intro__lead">
            年収や家族構成、iDeCo・生命保険・医療費控除・住宅ローン控除を入れると、「そのほかの控除」欄と「計算の前提と途中の数字」にふるさと納税の控除上限目安がリアルタイムで表示されます。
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
                        <a href={nenshuPath(m)}>{m.toLocaleString('ja-JP')}万円</a>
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
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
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
    a: '計算はすべてブラウザの中で行い、入れた金額をサーバーに送ることはありません。広告やアクセス解析のための読み込みもしていません。条件はリンクで共有できるようにURLに入れています。',
  },
  {
    q: '計算の結果は実際の給与明細と一致しますか',
    a: '標準報酬月額の等級や保険料の端数処理は、協会けんぽの保険料額表と同じ扱いにしています。明細の所得税は年末調整の後の年税額を月に割った金額で、毎月の源泉徴収額（月額表）は「計算の前提と途中の数字」に別に出しています。配偶者・扶養・iDeCo・生命保険料・通勤手当・健康保険組合の料率も入れられます。',
  },
];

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
    title: `給与計算・手取り計算（${YEAR}）｜日本の税金一覧と手取りシミュレーター｜${SITE_NAME}`,
    description: `月給・年収・賞与やフリーランスの売上から、所得税・住民税・社会保険料と手取りを明細の形で計算。${TAX_YEAR_LABEL}の税率・47都道府県に対応。日本に存在する全${taxStats.total}種の税金一覧も確認できます。`,
    jsonLd: [websiteLd(), appLd(), faqLd(homeFaqs)],
    priority: 1,
    app: defaultInputs(30),
    top: (
      <Intro title="給与計算・手取り計算">
        <p className="intro__note">
          {TAX_YEAR_LABEL}・47都道府県・フリーランス・普通徴収・各種控除対応。
          <a href={TAXES_PATH} className="inline-link">
            <span>全{taxStats.total}種の税金一覧</span>
            <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </p>
      </Intro>
    ),
    bottom: (
      <article className="doc">
        <Section title="いろいろな税金計算機" id="tax-tools">
          <ul className="links">
            <li>
              <a href={taxDetailPath('shohizei')}>
                <ShoppingBag size={15} strokeWidth={1.75} aria-hidden="true" />
                <span>消費税計算</span>
              </a>
            </li>
            <li>
              <a href={taxDetailPath('zoyozei')}>
                <Gift size={15} strokeWidth={1.75} aria-hidden="true" />
                <span>贈与税計算</span>
              </a>
            </li>
            <li>
              <a href={taxDetailPath('sozokuzei')}>
                <Scale size={15} strokeWidth={1.75} aria-hidden="true" />
                <span>相続税計算</span>
              </a>
            </li>
            <li>
              <a href={taxDetailPath('inshizei')}>
                <FileSignature size={15} strokeWidth={1.75} aria-hidden="true" />
                <span>印紙税計算</span>
              </a>
            </li>
            <li>
              <a href={taxDetailPath('jidoshazei-shubetsuwari')}>
                <Car size={15} strokeWidth={1.75} aria-hidden="true" />
                <span>自動車税計算</span>
              </a>
            </li>
            <li>
              <a href={taxDetailPath('koteishisanzei')}>
                <Home size={15} strokeWidth={1.75} aria-hidden="true" />
                <span>固定資産税計算</span>
              </a>
            </li>
          </ul>
        </Section>
        <Section title="日本にあるすべての税金" id="all-taxes">
          <p className="doc__lead">
            国税 <strong className="num">{taxStats.byAuthority.national}</strong>種・地方税{' '}
            <strong className="num">{localTotal}</strong>種（計 <strong className="num">{taxStats.total}</strong>種）を区分別に整理。
          </p>
          <div className="doc__scroll">
            <table className="doc__table tax-digest">
              <caption>法定税目の内訳（課税停止中{taxStats.suspended}種を含む）</caption>
              <thead>
                <tr>
                  <th scope="col">区分</th>
                  <th scope="col">税目数</th>
                  <th scope="col">主な税金</th>
                </tr>
              </thead>
              <tbody>
                {taxCategories.map((row) => {
                  const Icon = catIcon[row.category];
                  return (
                    <tr key={row.category}>
                      <th scope="row">
                        <a href={`${TAXES_PATH}?category=${row.category}`} className="tax-digest__cat">
                          <Icon size={15} strokeWidth={1.75} aria-hidden="true" />
                          <span>{row.label}</span>
                        </a>
                      </th>
                      <td className="num">{row.count}種</td>
                      <td className="tax-digest__names">
                        {row.featured.map((tax, idx) => (
                          <span key={tax.slug}>
                            {idx > 0 && ' / '}
                            <a href={taxDetailPath(tax.slug)}>{tax.name}</a>
                            {tax.calculatorPath && (
                              <a className="tax-digest__calc" href={tax.calculatorPath} title={`${tax.name}を計算`}>
                                <Calculator size={11} strokeWidth={2} aria-hidden="true" />
                                <span>試算</span>
                              </a>
                            )}
                          </span>
                        ))}
                        {row.count > row.featured.length && ' ほか'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="doc__note">宿泊税・産業廃棄物税などの法定外税も一覧ページに掲載しています。</p>
          <ul className="links">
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
        <Section title="働き方・状況別の計算ページ">
          <LinkList
            items={[
              { href: FREELANCE_PATH, label: 'フリーランス・個人事業主の手取り計算' },
              { href: FUTSUCHOSHU_PATH, label: '住民税を別払い（普通徴収）にする場合' },
              { href: SHINSOTSU_PATH, label: '新卒1年目の手取り（住民税なし）' },
              { href: FURUSATO_PATH, label: 'ふるさと納税の控除上限額と手取り計算' },
            ]}
          />
        </Section>
        <Section title="月給から探す">
          <LinkList
            items={[18, 20, 22, 25, 28, 30, 35, 40, 45, 50, 60, 70, 80, 100].map((m) => ({
              href: gekkyuPath(m),
              label: `月給${m}万円の手取り`,
            }))}
          />
        </Section>
        <Section title="手取りから額面を探す">
          <LinkList
            items={[15, 18, 20, 22, 25, 28, 30, 35, 40].map((m) => ({
              href: tedoriPath(m),
              label: `手取り${m}万円の額面`,
            }))}
          />
        </Section>
        <Section title="年収から探す">
          <LinkList
            items={[300, 400, 500, 600, 700, 800, 1000, 1200, 1500, 2000].map((m) => ({
              href: nenshuPath(m),
              label: `年収${m.toLocaleString('ja-JP')}万円の手取り`,
            }))}
          />
          <p>
            <a href={HUB_PATH}>すべての月給・年収の手取り早見表</a>
          </p>
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={homeFaqs} />
        </Section>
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
      a: `法律に定められた法定税目は、国税${stats.byAuthority.national}種・道府県税${stats.byAuthority.prefectural}種・市町村税${stats.byAuthority.municipal}種の合計${stats.total}種です（課税停止中の地価税・特別土地保有税を含みます）。このほか自治体が条例で独自に設ける法定外税（宿泊税など）があります。`,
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
    title: `日本に存在するすべての税金一覧（全${stats.total}種・${YEAR}）｜国税・地方税の分類と税率目安｜${SITE_NAME}`,
    description: `日本にある国税${stats.byAuthority.national}種・地方税${localTotal}種（計${stats.total}種）の法定税目と、宿泊税などの法定外税を一覧で整理。国税/地方税・所得/資産/消費・個人/法人・キーワードで絞り込めます。`,
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.9,
    catalog: true,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[1].name }]} />
        <Intro title={`日本に存在するすべての税金一覧（${YEAR}）`}>
          <p className="intro__lead">
            日本の法律で定められている国税<strong className="num">{stats.byAuthority.national}種</strong>・地方税
            <strong className="num">{localTotal}種</strong>の計<strong className="num">{stats.total}種</strong>
            を一覧にまとめています。国税・地方税、課税の区分、納税者、身近な場面で絞り込めます。
          </p>
          <p className="intro__note">
            「計算する」が付いている税目は、そのまま<a href="/">手取り計算</a>や<a href={FREELANCE_PATH}>フリーランス計算</a>で金額を試算できます。
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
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
};

const taxDetailPage = (tax: TaxItem): PageSpec => {
  const authorityLabel = AUTHORITY_LABELS[tax.authority];
  const categoryLabel = CATEGORY_LABELS[tax.category];
  const purposeLabel = PURPOSE_LABELS[tax.purpose];
  const taxpayerLabel = TAXPAYER_LABELS[tax.taxpayer];
  const path = taxDetailPath(tax.slug);
  const tool = TOOL_BY_SLUG[tax.slug];
  const related = JAPAN_TAXES.filter((t) => t.category === tax.category && t.slug !== tax.slug);

  const faqs: Faq[] = [
    {
      q: `${tax.name}は国税ですか、地方税ですか`,
      a: `${tax.name}は${authorityLabel}（${purposeLabel}）に分類されます。${tax.note ? tax.note : ''}`,
    },
    {
      q: `${tax.name}は誰が納める税金ですか`,
      a: `主な納税者は${taxpayerLabel}です。${tax.summary}`,
    },
    {
      q: `${tax.name}の税率の目安はどのくらいですか`,
      a: `${tax.rateSummary}です。特例措置や自治体ごとの条例によって変わる場合があります。`,
    },
  ];

  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '日本の税金一覧', path: TAXES_PATH },
    { name: tax.name, path },
  ];

  const rawDesc = `${tax.name}（${tax.kana}）は${authorityLabel}・${purposeLabel}（${categoryLabel}課税）。${tax.summary}税率目安：${tax.rateSummary}`;
  const description = rawDesc.length > 165 ? `${rawDesc.slice(0, 164)}…` : rawDesc;

  return {
    path,
    title: tool
      ? `${tax.name}計算シミュレーター（${YEAR}）｜${authorityLabel}の仕組みと税率目安｜${SITE_NAME}`
      : `${tax.name}とは？${authorityLabel}の仕組みと税率目安（${YEAR}）｜${SITE_NAME}`,
    description,
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: tool ? 0.8 : 0.6,
    tool,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: tax.name }]} />
        <Intro title={`${tax.name}（${tax.kana}）`}>
          <p className="intro__lead">{tax.summary}</p>
          <p className="intro__note">
            区分：{authorityLabel}（{purposeLabel}）／ {categoryLabel}課税 ／ 主な納税者：{taxpayerLabel}
            {tax.status === 'suspended' ? ' ／ 現在課税停止中' : ''}
          </p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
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
      </article>
    ),
  };
};

/* ───────── 文章だけのページ（計算方法・プライバシー・サポート） ───────── */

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
  privacy: string;
  support: string;
}

export const buildPages = (text: TextSources): PageSpec[] => [
  homePage(),
  taxesCatalogPage(),
  ...JAPAN_TAXES.map(taxDetailPage),
  hubPage(),
  ...GEKKYU_LIST.map(gekkyuPage),
  ...NENSHU_LIST.map(nenshuPage),
  ...TEDORI_LIST.map(tedoriPage),
  shinsotsuPage(),
  freelanceHubPage(),
  ...FREELANCE_NENSHO_LIST.map(freelanceNenshoPage),
  futsuchoshuPage(),
  furusatoPage(),
  textPage(
    METHOD_PATH,
    '計算の方法と出典',
    '計算の方法と出典',
    `${SITE_NAME}が手取りを計算する方法。所得税・住民税・社会保険料の料率、標準報酬月額、端数処理、前提と出典（財務省・国税庁・協会けんぽ・厚生労働省・日本年金機構）。`,
    text.method,
  ),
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

export const SiteHeader = ({ currentPath = '' }: { currentPath?: string }) => {
  const navItems = [
    { href: '/', label: '手取り計算', active: currentPath === '/', Icon: Calculator },
    { href: TAXES_PATH, label: '日本の税金一覧', active: currentPath.startsWith(TAXES_PATH), Icon: BookOpen },
    { href: HUB_PATH, label: '手取り早見表', active: currentPath.startsWith(HUB_PATH), Icon: Table2 },
  ];

  return (
    <header className="masthead">
      <div className="masthead__top">
        <a className="masthead__name" href="/">
          {SITE_NAME}
        </a>
        <p className="masthead__lead">手取り計算と日本の全税金一覧</p>
        <p className="masthead__year">{TAX_YEAR_LABEL}</p>
      </div>
      <nav className="masthead__nav" aria-label="主なページ">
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
        </ul>
      </nav>
    </header>
  );
};

export const SiteFooter = () => (
  <footer className="site-footer">
    <nav aria-label="サイトの案内">
      <ul>
        <li>
          <a href="/">手取り計算</a>
        </li>
        <li>
          <a href={TAXES_PATH}>日本の税金一覧</a>
        </li>
        <li>
          <a href={HUB_PATH}>手取り早見表</a>
        </li>
        <li>
          <a href={FREELANCE_PATH}>フリーランス計算</a>
        </li>
        <li>
          <a href={FURUSATO_PATH}>ふるさと納税上限</a>
        </li>
        <li>
          <a href={METHOD_PATH}>計算の方法と出典</a>
        </li>
        <li>
          <a href={PRIVACY_PATH}>プライバシー</a>
        </li>
        <li>
          <a href={SUPPORT_PATH}>サポート</a>
        </li>
        {APP_STORE_URL && (
          <li>
            <a href={APP_STORE_URL}>iPhone アプリ</a>
          </li>
        )}
      </ul>
    </nav>
    <p>
      {SITE_NAME}の計算は目安です。実際の金額は勤務先の健康保険・扶養・各種控除によって変わります。
    </p>
  </footer>
);
