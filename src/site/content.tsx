/* eslint-disable react-refresh/only-export-components -- ビルドのときだけ使う。部品と組み立ての関数を 1か所に置く */
import type { ReactNode } from 'react';
import { calculatePay, MAN, PREFECTURES, splitDeductions, takeHomeRate, TAX_YEAR_LABEL } from '@domain/tax';
import type { TaxCalculationResult } from '@domain/tax';
import { formatYen as yen } from '@utils';
import type { ConditionInputs } from '@features/tax-calculator';
import { absoluteUrl, APP_STORE_URL, CONTACT_EMAIL, SITE_NAME, SITE_URL } from './config';
import {
  BASE_PREFECTURE,
  calcGekkyu,
  calcNenshu,
  calcNenshuWithBonus,
  GEKKYU_LIST,
  gekkyuPath,
  HUB_PATH,
  METHOD_PATH,
  neighbors,
  NENSHU_LIST,
  nenshuPath,
  PRIVACY_PATH,
  SUPPORT_PATH,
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
  alternateName: ['ZEIKIN 手取り計算', '手取り計算 ZEIKIN'],
  url: `${SITE_URL}/`,
  applicationCategory: 'FinanceApplication',
  operatingSystem: 'Web, iOS',
  inLanguage: 'ja',
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'JPY' },
  description:
    '月給と賞与から、所得税・住民税・健康保険・厚生年金・雇用保険と手取りを給与明細の形で計算します。2026年（令和8年）の税率と協会けんぽの47都道府県の保険料率に対応。',
  featureList: [
    '月給・賞与から手取りを計算',
    '協会けんぽの47都道府県別の健康保険料率',
    '介護保険・子ども・子育て支援金に対応',
    '会社が負担している社会保険料を表示',
    '月給を変えたときの手取りの図',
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
      a: 'この金額は扶養控除・配偶者控除を入れていません。控除がある人は所得税と住民税が少なくなり、手取りはこの金額より多くなります。',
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

/* ───────── 早見表 ───────── */

const hubPage = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '手取り早見表', path: HUB_PATH },
  ];
  return {
    path: HUB_PATH,
    title: `手取り早見表（${YEAR}）月給15万〜100万円・年収200万〜2000万円｜${SITE_NAME}`,
    description: `月給15万〜100万円、年収200万〜2000万円の手取りを一覧にしました（${YEAR}・${BASE_PREFECTURE}・40歳未満・扶養なし）。所得税・住民税・社会保険料を引いた後の金額と手取り率。`,
    jsonLd: [breadcrumbLd(crumbs)],
    priority: 0.9,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[1].name }]} />
        <Intro title={`手取り早見表（${YEAR}）`}>
          <p className="intro__lead">
            月給・年収ごとの手取りの一覧です。{BASE_PREFECTURE}・40歳未満・扶養なしの会社員で計算しています。金額を押すと、内訳と賞与ありの場合を見られます。自分の条件で計算するときは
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
    a: '標準報酬月額の等級や保険料の端数処理は実務と同じ扱いにしています。所得税は年末調整の後の年税額を月に割った金額なので、毎月の源泉徴収額とは少し違います。扶養控除・生命保険料控除・iDeCo などは入れていません。',
  },
];

const homePage = (): PageSpec => ({
  path: '/',
  title: `手取り計算（${YEAR}）｜月給と賞与から税金・社会保険料の内訳を給与明細で｜${SITE_NAME}`,
  description: `月給と賞与から、所得税・住民税・健康保険・厚生年金・雇用保険と手取りを計算します。${TAX_YEAR_LABEL}の税率と協会けんぽの47都道府県別の保険料率に対応。会社が負担している額、昇給したときの手取りの増え方も出します。登録不要・無料。`,
  jsonLd: [websiteLd(), appLd(), faqLd(homeFaqs)],
  priority: 1,
  app: defaultInputs(30),
  top: (
    <Intro title="手取り計算 — 月給と賞与から、税金と社会保険料の内訳を出します">
      <p className="intro__note">
        月給を入れるとすぐに計算します。{TAX_YEAR_LABEL}の税率と、協会けんぽの47都道府県別の保険料率に対応しています。
      </p>
    </Intro>
  ),
  bottom: (
    <article className="doc">
      <Section title="月給から探す">
        <LinkList
          items={[18, 20, 22, 25, 28, 30, 35, 40, 45, 50, 60, 70, 80, 100].map((m) => ({
            href: gekkyuPath(m),
            label: `月給${m}万円の手取り`,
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
});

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
  hubPage(),
  ...GEKKYU_LIST.map(gekkyuPage),
  ...NENSHU_LIST.map(nenshuPage),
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

export const SiteHeader = () => (
  <header className="masthead">
    <a className="masthead__name" href="/">
      {SITE_NAME}
    </a>
    <p className="masthead__lead">月給から手取りと、引かれるお金の内訳を出します</p>
    <p className="masthead__year">{TAX_YEAR_LABEL}の税率・保険料率</p>
  </header>
);

export const SiteFooter = () => (
  <footer className="site-footer">
    <nav aria-label="サイトの案内">
      <ul>
        <li>
          <a href="/">手取り計算</a>
        </li>
        <li>
          <a href={HUB_PATH}>手取り早見表</a>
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
