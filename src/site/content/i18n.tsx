import { splitDeductions, takeHomeRate } from '@domain/tax';
import { getTaxCatalogStats, JAPAN_TAXES } from '@domain/taxes';
import type { TaxItem } from '@domain/taxes';
import { moneyFor } from '@features/world-tools';
import { formatYen as yen } from '@utils';
import { absoluteUrl, SITE_NAME } from '../config';
import { Breadcrumb, FaqList, Intro, Section, LinkList } from '../blocks';
import type { Faq } from '../blocks';
import { calcNenshu, EN_HOME_PATH, EN_REFUND_PATH, EN_SALARY_LIST, PT_REFUND_PATH, VI_REFUND_PATH, ZH_REFUND_PATH, EN_TAXES_PATH, enSalaryPath, KO_HOME_PATH, koSalaryPath, nenshuPath, PT_HOME_PATH, taxDetailPath, VI_HOME_PATH, ZH_HOME_PATH, zhSalaryPath, CALC_PATH, CATALOG_PATH } from '../pages';
import type { PageSpec } from './types';
import { YEAR, YEAR_NUM, breadcrumbLd, faqLd, toolAppLd, AffiliateSection } from './shared';

/** ベトナム語とポルトガル語の桁区切り */
const dot = moneyFor('vi');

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

export const enHomePage = (): PageSpec => {
  const taxStats = getTaxCatalogStats();
  const faqs: Faq[] = [
    {
      q: 'How much take-home pay do you get on a 5 million JPY salary in Japan (2027)?',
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

  const desc = `Free 2027 Japan salary, take-home pay & income tax calculator for expats and employees. Exact 47-prefecture social insurance, resident tax, and all ${taxStats.total} Japanese taxes.`;

  return {
    path: EN_HOME_PATH,
    lang: 'en',
    alternates: { ja: CALC_PATH, en: EN_HOME_PATH, 'zh-Hans': ZH_HOME_PATH, ko: KO_HOME_PATH, vi: VI_HOME_PATH, pt: PT_HOME_PATH },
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
    world: { tool: 'pay', lang: 'en', annual: 5_000_000 },
    top: (
      <Intro title={`Japan Take-Home Pay Calculator (${YEAR_NUM})`}>
        <p className="intro__lead">
          Calculate your 2027 Japanese take-home pay, income tax, resident tax, and social insurance (Tokyo & all 47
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
        <Section title="Japan Annual Salary Take-Home Pay Table (2027, Tokyo)">
          <p>
            Single employee under age 40, Kyokai Kenpo (Tokyo), no dependents, paid equally over 12 months. Click any
            salary for the full tax and social insurance breakdown.
          </p>
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>2027 Japan net salary reference (JPY)</caption>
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
        <Section title="More Japan Tax and Pension Tools">
          <LinkList
            items={[
              { href: EN_REFUND_PATH, label: 'Pension Refund Calculator (Lump-Sum Withdrawal)' },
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

export const enTaxesPage = (): PageSpec => {
  const stats = getTaxCatalogStats();
  const crumbs = [
    { name: `${SITE_NAME} (EN)`, path: EN_HOME_PATH },
    { name: 'All Taxes in Japan', path: EN_TAXES_PATH },
  ];

  return {
    path: EN_TAXES_PATH,
    lang: 'en',
    alternates: { ja: CATALOG_PATH, en: EN_TAXES_PATH },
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
              <caption>National, Prefectural, and Municipal Taxes in Japan (2027)</caption>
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

export const enSalaryPage = (million: number): PageSpec => {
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
      q: `What is the take-home pay for a ${million} million yen salary in Japan in 2027?`,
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
    world: { tool: 'pay', lang: 'en', annual: man * 10_000 },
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
              <caption>Tokyo, under 40, Kyokai Kenpo, 2027 tax rates (JPY)</caption>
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

export const zhHomePage = (): PageSpec => {
  const taxStats = getTaxCatalogStats();
  const faqs: Faq[] = [
    {
      q: '2027年在日本年薪500万日元，税后到手大约多少钱？',
      a: `以东京都40岁以下单身会社员（无奖金）为例，年薪500万日元的年税后到手约${yen(calcNenshu(500).employee.takeHome.annual)}日元（每月约${yen(calcNenshu(500).employee.takeHome.monthly)}日元），到手率約${takeHomeRate(calcNenshu(500).employee.takeHome.annual, calcNenshu(500).employee.grossIncome.annual)}%。`,
    },
    {
      q: '刚来日本工作第一年需要交住民税吗？',
      a: '不需要。日本住民税按上一年度所得计算，来日工作第一年免缴住民税，从第二年6月开始从工资中扣除。',
    },
  ];
  const desc = `2027年最新日本工资税后计算器（个税・住民税・社保・47都道府县）。支持年薪300万〜2000万日元到手速查与日本全${taxStats.total}种税金一览。`;
  return {
    path: ZH_HOME_PATH,
    lang: 'zh-Hans',
    alternates: { ja: CALC_PATH, en: EN_HOME_PATH, 'zh-Hans': ZH_HOME_PATH, ko: KO_HOME_PATH, vi: VI_HOME_PATH, pt: PT_HOME_PATH },
    title: `日本工资税后计算器（${YEAR}）｜年薪到手・所得税・社保与日本全税金｜${SITE_NAME}`,
    description: desc,
    jsonLd: [toolAppLd(`${SITE_NAME} 日本工资税后计算器`, ZH_HOME_PATH, desc, 'zh-Hans'), faqLd(faqs)],
    priority: 0.9,
    world: { tool: 'pay', lang: 'zh-Hans', annual: 5_000_000 },
    top: (
      <Intro title={`日本工资税后计算器（${YEAR}・令和9年最新税率）`}>
        <p className="intro__lead">
          即时计算日本2027年所得税、住民税、健康保险（47都道府县）、厚生年金与雇用保险，精准测算每月与年度实际到手金额。
        </p>
      </Intro>
    ),
    bottom: (
      <article className="doc">
        <Section title="日本年薪税后到手速查表（2027年・东京都）">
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
        <Section title="离开日本时">
          <LinkList items={[{ href: ZH_REFUND_PATH, label: '日本年金退还（脱退一时金）计算器' }]} />
        </Section>
        <Section title="常见问题">
          <FaqList faqs={faqs} />
        </Section>
        <AffiliateSection context="global-en" heading="在日工作・跨境汇款与报税推荐服务" />
      </article>
    ),
  };
};

export const koHomePage = (): PageSpec => {
  const taxStats = getTaxCatalogStats();
  const faqs: Faq[] = [
    {
      q: '2027년 일본 연봉 500만엔의 실수령액은 얼마인가요?',
      a: `도쿄 40세 미만 미혼 직장인(상여금 없음) 기준 연봉 500만엔의 연간 실수령액은 약 ${yen(calcNenshu(500).employee.takeHome.annual)}엔(월 약 ${yen(calcNenshu(500).employee.takeHome.monthly)}엔, 실수령률 ${takeHomeRate(calcNenshu(500).employee.takeHome.annual, calcNenshu(500).employee.grossIncome.annual)}%)입니다.`,
    },
    {
      q: '일본 취업 1년차에도 주민세를 내나요?',
      a: '아니요. 일본 주민세는 전년도 소득 기준으로 부과되므로 1년차에는 공제되지 않고 2년차 6월부터 급여에서 공제됩니다.',
    },
  ];
  const desc = `2027년 최신 일본 연봉 실수령액 계산기(소득세・주민세・건강보험・후생연금・47개 도도부현). 연봉 300만~2000만엔 실수령액표 및 일본 전체 ${taxStats.total}종 세금 안내.`;
  return {
    path: KO_HOME_PATH,
    lang: 'ko',
    alternates: { ja: CALC_PATH, en: EN_HOME_PATH, 'zh-Hans': ZH_HOME_PATH, ko: KO_HOME_PATH, vi: VI_HOME_PATH, pt: PT_HOME_PATH },
    title: `일본 연봉 실수령액 계산기 (${YEAR_NUM}년)｜일본 세금・사회보험료 계산｜${SITE_NAME}`,
    description: desc,
    jsonLd: [toolAppLd(`${SITE_NAME} 일본 연봉 실수령액 계산기`, KO_HOME_PATH, desc, 'ko'), faqLd(faqs)],
    priority: 0.9,
    world: { tool: 'pay', lang: 'ko', annual: 5_000_000 },
    top: (
      <Intro title={`일본 연봉 실수령액 계산기 (${YEAR_NUM}년 최신 세율)`}>
        <p className="intro__lead">
          2027년 일본 소득세, 주민세, 건강보험(47개 도도부현), 후생연금, 고용보험을 반영하여 월별・연간 실수령액을 즉시 계산합니다.
        </p>
      </Intro>
    ),
    bottom: (
      <article className="doc">
        <Section title="일본 연봉별 실수령액 조견표 (2027년・도쿄 기준)">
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

export const zhSalaryPage = (million: number): PageSpec => {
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
    description: `2027年日本年薪${man}万日元（东京都・单身・40岁以下）：年度税后到手${yen(e.takeHome.annual)}日元（每月${yen(e.takeHome.monthly)}日元・到手率${rate}%）。含所得税・住民税・社保明细。`,
    jsonLd: [breadcrumbLd(crumbs)],
    priority: 0.7,
    world: { tool: 'pay', lang: 'zh-Hans', annual: man * 10_000 },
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

export const koSalaryPage = (million: number): PageSpec => {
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
    description: `2027년 일본 연봉 ${man}만엔(도쿄・40세 미만 미혼): 연간 실수령액 ${yen(e.takeHome.annual)}엔(월 ${yen(e.takeHome.monthly)}엔・실수령률 ${rate}%). 소득세・주민세・사회보험 상세 내역.`,
    jsonLd: [breadcrumbLd(crumbs)],
    priority: 0.7,
    world: { tool: 'pay', lang: 'ko', annual: man * 10_000 },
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

export const viHomePage = (): PageSpec => {
  const taxStats = getTaxCatalogStats();
  const faqs: Faq[] = [
    {
      q: 'Lương 5 triệu yên/năm tại Nhật Bản năm 2027 thực nhận bao nhiêu?',
      a: `Với nhân viên độc thân dưới 40 tuổi tại Tokyo (không thưởng), lương 5.000.000 JPY/năm thực nhận khoảng ${dot(calcNenshu(500).employee.takeHome.annual)} JPY/năm (khoảng ${dot(calcNenshu(500).employee.takeHome.monthly)} JPY/tháng).`,
    },
    {
      q: 'Năm đầu tiên sang Nhật có phải đóng thuế thị dân (Juminzei) không?',
      a: 'Không. Thuế thị dân Nhật Bản tính theo thu nhập năm trước đó, nên năm đầu tiên đến Nhật được miễn và bắt đầu khấu trừ từ tháng 6 năm thứ hai.',
    },
  ];
  const desc = `Công cụ tính lương thực nhận (Tedori), thuế thu nhập, thuế thị dân và bảo hiểm xã hội tại Nhật Bản 2027 (47 tỉnh thành, ${taxStats.total} loại thuế).`;
  return {
    path: VI_HOME_PATH,
    lang: 'vi',
    alternates: { ja: CALC_PATH, en: EN_HOME_PATH, 'zh-Hans': ZH_HOME_PATH, ko: KO_HOME_PATH, vi: VI_HOME_PATH, pt: PT_HOME_PATH },
    title: `Tính Lương Thực Nhận & Thuế Tại Nhật Bản (${YEAR_NUM})｜Tedori Calculator｜${SITE_NAME}`,
    description: desc,
    jsonLd: [toolAppLd(`${SITE_NAME} Tính lương thực nhận Nhật Bản`, VI_HOME_PATH, desc, 'vi'), faqLd(faqs)],
    priority: 0.9,
    world: { tool: 'pay', lang: 'vi', annual: 3_000_000 },
    top: (
      <Intro title={`Tính Lương Thực Nhận & Thuế Tại Nhật Bản (${YEAR_NUM})`}>
        <p className="intro__lead">
          Tính nhanh lương thực nhận (手取り), thuế thu nhập, thuế thị dân và bảo hiểm xã hội (47 tỉnh thành) theo mức thuế mới nhất năm 2027.
        </p>
      </Intro>
    ),
    bottom: (
      <article className="doc">
        <Section title="Bảng tra cứu lương thực nhận tại Nhật (2027, Tokyo)">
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
                      <td className="num">{dot(e.takeHome.annual)} JPY</td>
                      <td className="num">{dot(e.takeHome.monthly)} JPY</td>
                      <td className="num">{takeHomeRate(e.takeHome.annual, e.grossIncome.annual)}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="Khi về nước">
          <LinkList items={[{ href: VI_REFUND_PATH, label: 'Tính tiền Nenkin lần 1 và lần 2' }]} />
        </Section>
        <Section title="Câu hỏi thường gặp">
          <FaqList faqs={faqs} />
        </Section>
        <AffiliateSection context="global-en" heading="Dịch vụ chuyển tiền & thuế hữu ích tại Nhật" />
      </article>
    ),
  };
};

export const ptHomePage = (): PageSpec => {
  const taxStats = getTaxCatalogStats();
  const faqs: Faq[] = [
    {
      q: 'Quanto é o salário líquido no Japão para 5 milhões de ienes em 2027?',
      a: `Para um funcionário solteiro com menos de 40 anos em Tóquio (sem bônus), 5.000.000 JPY/ano resulta em cerca de ${dot(calcNenshu(500).employee.takeHome.annual)} JPY líquidos por ano (aprox. ${dot(calcNenshu(500).employee.takeHome.monthly)} JPY/mês).`,
    },
    {
      q: 'Recém-chegados ao Japão pagam imposto residencial (Juminzei) no primeiro ano?',
      a: 'Não. O imposto residencial japonês é calculado sobre a renda do ano anterior, começando a ser cobrado em junho do segundo ano.',
    },
  ];
  const desc = `Calculadora de salário líquido, imposto de renda, imposto residencial e seguro social no Japão 2027 (47 províncias e lista dos ${taxStats.total} impostos).`;
  return {
    path: PT_HOME_PATH,
    lang: 'pt',
    alternates: { ja: CALC_PATH, en: EN_HOME_PATH, 'zh-Hans': ZH_HOME_PATH, ko: KO_HOME_PATH, vi: VI_HOME_PATH, pt: PT_HOME_PATH },
    title: `Calculadora de Salário Líquido e Impostos no Japão (${YEAR_NUM})｜${SITE_NAME}`,
    description: desc,
    jsonLd: [toolAppLd(`${SITE_NAME} Calculadora Salário Japão`, PT_HOME_PATH, desc, 'pt'), faqLd(faqs)],
    priority: 0.9,
    world: { tool: 'pay', lang: 'pt', annual: 3_000_000 },
    top: (
      <Intro title={`Calculadora de Salário Líquido e Impostos no Japão (${YEAR_NUM})`}>
        <p className="intro__lead">
          Calcule instantaneamente seu salário líquido, imposto de renda, imposto residencial e Shakai Hoken em Tóquio e todas as 47 províncias do Japão.
        </p>
      </Intro>
    ),
    bottom: (
      <article className="doc">
        <Section title="Tabela de Salário Líquido no Japão (2027, Tóquio)">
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
                      <td className="num">{dot(e.takeHome.annual)} JPY</td>
                      <td className="num">{dot(e.takeHome.monthly)} JPY</td>
                      <td className="num">{takeHomeRate(e.takeHome.annual, e.grossIncome.annual)}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="Ao sair do Japão">
          <LinkList items={[{ href: PT_REFUND_PATH, label: 'Calculadora do Nenkin (Dattai Ichijikin)' }]} />
        </Section>
        <Section title="Perguntas Frequentes">
          <FaqList faqs={faqs} />
        </Section>
        <AffiliateSection context="global-en" heading="Serviços úteis para residentes no Japão (Remessa & Impostos)" />
      </article>
    ),
  };
};
