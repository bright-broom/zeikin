import { bonusPayment, calculatePay, furusatoLimitFor, MAN, PREFECTURES, splitDeductions, takeHomeRate, TAX_YEAR_LABEL } from '@domain/tax';
import type { Prefecture, TaxCalculationResult } from '@domain/tax';
import { borrowableFor, incomeForRepayment, monthlyRepayment, calculateChange2027, shienkinLimit } from '@domain/taxes';
import { formatYen as yen } from '@utils';
import { DEFAULT_EXTRA } from '@features/tax-calculator/inputs';
import { SITE_NAME } from '../config';
import { AVERAGE_SALARY, salaryRank } from '@features/tax-calculator/life';
import { Breadcrumb, FaqList, Intro, Section, LinkList } from '../blocks';
import type { Faq } from '../blocks';
import { BASE_PREFECTURE, baseInput, BONUS_PATH, calcGekkyu, calcSalary, calcNenshu, calcNenshuWithBonus, EN_SALARY_LIST, enSalaryPath, FAMILY_NENSHU_LIST, familyNenshuPath, FREELANCE_PATH, FUKUGYO_PATH, BONUS_AMOUNT_LIST, bonusAmountPath, JIKYU_LIST, jikyuPath, KAKUTEI_HUB_PATH, kakuteiFukugyoPath, furusatoNenshuPath, FUTSUCHOSHU_PATH, CHANGE_2027_PATH, SHIENKIN_PATH, GEKKYU_LIST, gekkyuPath, HIKAKU_HOUSING_PATH, HIKAKU_SHOKEN_PATH, HIKAKU_TENSHOKU_PATH, HOUJINKA_PATH, HOME_BUDGET_PATH, HOUSING_LOAN_PATH, HUB_PATH, IDECO_PATH, KABE_PATH, koSalaryPath, neighbors, NENSHU_LIST, nenshuPath, prefecturePath, requiredSalaryFor, SHINSOTSU_LIST, SHINSOTSU_PATH, taxDetailPath, TEDORI_LIST, tedoriPath, TENSHOKU_PATH, zhSalaryPath, CALC_PATH } from '../pages';
import { DATA_FILES } from '../data-files';
import { NumTable } from '../guide';
import type { PageSpec } from './types';
import { FILING, YEAR, manLabel, defaultInputs, annualInputs, NearbyTable, nearbyRows, breadcrumbLd, datasetLd, DataLink, faqLd, toolAppLd, Premise, BreakdownTable, PrefectureNote, AffiliateSection, HOME_BUDGET_RATE, homeBudgetAt, Sources, shienkinAt, shienkinCell } from './shared';

export const gekkyuPage = (man: number): PageSpec => {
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
          <p className="intro__lead">賞与のない月の手取りは<strong className="num">{yen(e.takeHome.monthly)}円</strong>（{rate}%）。税金が{yen(tax)}円、社会保険料が{yen(insurance)}円引かれます。{BASE_PREFECTURE}・40歳未満・扶養なしの会社員の場合です。</p>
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
            月給が1万円上がると、手取りは毎月{yen(next.takeHome.monthly - e.takeHome.monthly)}円増えます。残りの{yen(MAN - (next.takeHome.monthly - e.takeHome.monthly))}円は税金と社会保険料です。社会保険料は段になって増えるので、手取りの増え方が小さくなることもあります。
          </p>
        </Section>
        <Section title="会社が払っている額">
          <p>
            会社は額面のほかに、社会保険料などを毎月{yen(r.employer.total.monthly)}円払っています。合わせて毎月{yen(e.grossIncome.monthly + r.employer.total.monthly)}円です。
          </p>
        </Section>
        <Section title="2027年1月に変わった天引き額">
          <p>
            扶養なしの場合、月給{man}万円から天引きされる所得税は、2026年の{yen(change.withheld2026)}円から、2027年1月の
            {yen(change.withheld2027)}円へ、{yen(change.withholdingCut)}円減りました。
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

export const nenshuPage = (man: number): PageSpec => {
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
          <p className="intro__lead">年間の手取りは<strong className="num">{yen(e.takeHome.annual)}円</strong>（{rate}%）、月{yen(e.takeHome.monthly)}円です。税金が{yen(tax)}円、社会保険料が{yen(insurance)}円引かれます。{BASE_PREFECTURE}・40歳未満・扶養なし・賞与なしの会社員の場合です。</p>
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
            会社は額面のほかに、社会保険料などを年{yen(r.employer.total.annual)}円払っています。合わせて年{yen(e.grossIncome.annual + r.employer.total.annual)}円です。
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
            <p>2027年の秋から年1回、現金で振り込まれる新しい給付です。正式な額はこれから政令で決まります。</p>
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

export const tedoriPage = (man: number): PageSpec => {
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
          <p className="intro__lead">手取り{man}万円には、額面の月給<strong className="num">{yen(salary)}円</strong>が必要です。年収なら{yen(e.grossIncome.annual)}円。{BASE_PREFECTURE}・40歳未満・扶養なし・賞与なしの会社員の場合です。</p>
          <p className="intro__note">計算機は月給{salaryMan}万円から始まります。</p>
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

export const shinsotsuPage = (): PageSpec => {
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
          <p className="intro__lead">1年目は住民税が引かれません。初任給25万円なら毎月<strong className="num">{yen(r25.takeHome.monthly + r25.residentTax.monthly)}円</strong>、2年目の6月からは{yen(r25.takeHome.monthly)}円です。</p>
          <p className="intro__note">計算機は2年目の6月以降（住民税あり）の金額です。</p>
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

export const hubPage = (): PageSpec => {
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
      datasetLd(`年収別の手取り（${YEAR}）`, `年収200万〜2,000万円の会社員の手取り、所得税、住民税、社会保険料。${BASE_PREFECTURE}・40歳未満・扶養なし・賞与なし。`, HUB_PATH, DATA_FILES.nenshu, ['年収', '手取り', '所得税', '住民税', '社会保険料', '手取り率']),
      datasetLd(`月給別の手取り（${YEAR}）`, `月給15万〜100万円の会社員の手取り、所得税、住民税、社会保険料。${BASE_PREFECTURE}・40歳未満・扶養なし・賞与なし。`, HUB_PATH, DATA_FILES.gekkyu, ['月給', '手取り', '所得税', '住民税', '社会保険料', '手取り率']),
    ],
    priority: 0.9,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[1].name }]} />
        <Intro title={`手取り早見表（${YEAR}）`}>
          <p className="intro__lead">月給30万円なら{yen(calcGekkyu(30).employee.takeHome.monthly)}円、年収500万円なら年{yen(calcNenshu(500).employee.takeHome.annual)}円。{BASE_PREFECTURE}・40歳未満・扶養なしの会社員の場合です。<a href={CALC_PATH}>自分の条件で計算</a></p>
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

const BONUS_BASE_SALARY = 30;

const BONUS_SALARY_ROWS = [20, 25, 30, 35, 40, 50, 60] as const;

export const bonusAmountPage = (man: number): PageSpec => {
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
          <p className="intro__lead">ボーナス{man}万円の手取りは<strong className="num">{yen(young.takeHome)}円</strong>（{rate}%）。社会保険料{yen(young.socialTotal)}円と所得税{yen(young.incomeTax)}円が引かれます。月給{BONUS_BASE_SALARY}万円・40歳未満の会社員の場合です。</p>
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

export const jikyuPage = (wage: number): PageSpec => {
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
      a: '2026年分と2027年分の所得税は、給与所得控除（最低74万円）と基礎控除（104万円）を合わせた年収178万円以下ならかかりません。住民税は、扶養する家族がいない人なら年収119万円（東京23区など）を超えるとかかります。',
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
          <p className="intro__lead">1日8時間・月20日なら、月収{yen(full.monthly)}円、手取り<strong className="num">{yen(full.e.takeHome.monthly)}円</strong>（年収{yen(full.annual)}円）。扶養内（年130万円未満）は月{fusoku130}時間までです。</p>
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
                  <th scope="row">年119万円の壁（{YEAR}の収入）</th>
                  <td>住民税がかかりはじめる（東京23区などの場合）</td>
                  <td className="num">{hoursUnder(Math.floor(1_190_000 / 12) + 1, wage)}時間まで</td>
                </tr>
                <tr>
                  <th scope="row">年130万円の壁</th>
                  <td>家族の社会保険の扶養から外れる</td>
                  <td className="num">{fusoku130}時間まで</td>
                </tr>
                <tr>
                  <th scope="row">年178万円の壁（{YEAR}分）</th>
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

export const bonusPage = (): PageSpec => {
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
          <p className="intro__lead">賞与から引かれるのは社会保険料と所得税です。住民税は引かれません。</p>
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

export const kabePage = (): PageSpec => {
  const walls = [
    { wall: '週20時間の壁（旧106万円の壁）', target: '社会保険（従業員51人以上の会社など）', detail: '週20時間以上働くと、年収に関係なく勤務先の健康保険・厚生年金に入る（学生などを除く）。月8.8万円以上という条件は2026年10月1日に撤廃。' },
    { wall: `119万円の壁（${YEAR}の収入）`, target: '住民税', detail: '東京23区などで扶養する家族がいない人は、年収119万円を超えると住民税がかかる。地域によって約112万円から。' },
    { wall: '130万円の壁', target: '社会保険（扶養）', detail: '配偶者などの社会保険の扶養から外れ、自身で国民健康保険・国民年金または勤務先の社会保険に加入。' },
    { wall: `136万円の壁（${YEAR}の収入）`, target: '家族の税金（扶養控除・配偶者控除）', detail: '扶養されている人の年収が136万円を超えると、家族が受ける控除が変わる。配偶者は、超えても配偶者特別控除で段階的に減る。' },
    { wall: `178万円の壁（${YEAR}分）`, target: '所得税', detail: '給与所得控除（最低74万円）＋基礎控除（104万円）＝178万円以下は所得税が非課税。' },
  ];
  const faqs: Faq[] = [
    {
      q: `${TAX_YEAR_LABEL}の所得税の壁はいくらですか`,
      a: '178万円です。給与所得控除の最低額74万円と、基礎控除104万円（合計所得489万円以下）を足した額で、2026年分と同じです。この額は2027年分までの特例を含みます。',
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
    { name: `年収の壁（${YEAR}）`, path: KABE_PATH },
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
          <p className="intro__lead">「106万円の壁」（月8.8万円の条件）は2026年10月1日に撤廃されました。いまの社会保険の基準は週20時間、所得税は年収178万円からです。</p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title={`${TAX_YEAR_LABEL}の主な年収の壁一覧`}>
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

export const fukugyoPage = (): PageSpec => {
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
          <p className="intro__lead">税金がかかるのは、売上から経費を引いた「所得」です。本業と合わせて計算できます。</p>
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
              { href: KAKUTEI_HUB_PATH, label: `確定申告（${FILING}分）の期限とやり方` },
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

const PREF_RANKING = PREFECTURES.map((prefecture) => {
  const r = calculatePay({ ...baseInput(30 * MAN), prefecture });
  return { prefecture, rate: r.basis.healthRate, takeHomeAnnual: r.employee.takeHome.annual };
}).sort((a, b) => a.rate - b.rate);

export const prefecturePage = (prefecture: Prefecture): PageSpec => {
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
          <p className="intro__lead">健康保険料率は<strong className="num">{healthPct}%</strong>（安い方から<strong className="num">{rank}位</strong>）。月給30万円の手取りは毎月<strong className="num">{yen(r30.employee.takeHome.monthly)}円</strong>です。</p>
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

export const houjinkaPage = (): PageSpec => {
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
      ...defaultInputs(1000),
      extra: { ...DEFAULT_EXTRA, workStyle: 'freelance', inputMode: 'annual', annualExpenses: '200' },
    },
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`個人事業主の法人化（法人成り）ラインと税金比較（${YEAR}）`}>
          <p className="intro__lead">所得税は最大45%（住民税と合わせ55%）。中小法人の法人税は年800万円以下15%、超えた分は23.2%です。</p>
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

/** 年収（円）から、1年の手取り（円） */
const netOf = (gross: number) => calcSalary(Math.floor(gross / 12)).employee.takeHome.annual;

export const homeBudgetPage = (): PageSpec => {
  const REPAYMENTS = [6, 7, 8, 9, 10, 12, 15, 20].map((man) => {
    const income = incomeForRepayment(man * MAN, 0.25, 0, netOf) ?? 0;
    return { man, income, net: Math.floor(netOf(income * MAN) / 12) };
  });
  const ten = REPAYMENTS.find((r) => r.man === 10)!;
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
      q: '住宅ローンが月々10万円だと、年収はいくら必要ですか',
      a: `返済を手取りの25%に収めるなら、毎月の手取りは40万円、年収は約${yen(ten.income)}万円が目安です。35年・金利${HOME_BUDGET_RATE}%なら、約${yen(borrowableFor(10 * MAN, HOME_BUDGET_RATE, 35) / MAN)}万円を借りられる返済額です。`,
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
    title: `手取りから考える住宅ローン｜月々10万円に必要な年収と、年収別の借入額（${YEAR}）｜${SITE_NAME}`,
    description: `年収から手取りを出し、無理なく返せる住宅ローンの借入額と毎月の返済額を計算。年収300万〜1,000万円の早見表、フラット35の基準まで借りた場合との差、金利が1%上がったときの返済額も比べられます。`,
    og: { kicker: '手取りから考える住宅ローン', title: '年収500万円で返せる借入額', figureLabel: '手取りの25%で返す場合', figure: `約${yen(at500.principal / MAN)}万円`, note: `毎月 ${yen(at500.monthly)}円・35年・金利${HOME_BUDGET_RATE}%で計算` },
    jsonLd: [breadcrumbLd(crumbs), toolAppLd('ZEIKIN 手取りから考える住宅ローン', HOME_BUDGET_PATH, '年収から手取りを計算し、返せる住宅ローンの借入額と毎月の返済額を出します。'), faqLd(faqs)],
    priority: 0.9,
    tool: 'home-budget',
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[2].name }]} />
        <Intro title={`手取りから考える住宅ローンの借入額（${YEAR}）`}>
          <p className="intro__lead">審査は額面で決まりますが、返済は手取りから払います。年収から借入額を、毎月の返済から必要な年収を計算できます。</p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="毎月の返済ごとに必要な年収と手取り">
          <NumTable
            caption={`返済を手取りの25%に収める場合。借入額は35年・金利${HOME_BUDGET_RATE}%`}
            head={['毎月の返済', '必要な年収', '毎月の手取り', '借りられる額']}
            rows={REPAYMENTS.map(({ man, income, net }) => [`${man}万円`, `約${yen(income)}万円`, `${yen(net)}円`, `${yen(borrowableFor(man * MAN, HOME_BUDGET_RATE, 35) / MAN)}万円`])}
          />
          <p>月々10万円の返済なら、毎月の手取りは40万円、年収は約{yen(ten.income)}万円が目安です。手取りの30%まで使うなら、年収は約{yen(incomeForRepayment(10 * MAN, 0.3, 0, netOf) ?? 0)}万円に下がります。</p>
          <p className="doc__note">東京都・40歳未満・扶養なし・賞与なしの会社員で、ほかの借入れがない場合。</p>
        </Section>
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

export const familyNenshuPage = (man: number): PageSpec => {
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
          <p className="intro__lead">年収{man}万円なら、配偶者控除や扶養控除で手取りが最大で年<strong className="num">+{yen(diff)}円</strong>変わります。</p>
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
