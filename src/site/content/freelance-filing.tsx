import { BLUE_RETURN_MAX, calculatePay, furusatoLimitFor, MAN, sideJobTax, splitDeductions, TAX_YEAR_LABEL } from '@domain/tax';
import type { BlueReturnDeduction, TaxCalculationInput, TaxCalculationResult } from '@domain/tax';
import { calculateHousingLoanCredit, calculateMedicalDeduction } from '@domain/taxes';
import type { HousingType } from '@domain/taxes';
import { formatYen as yen } from '@utils';
import type { ConditionInputs } from '@features/tax-calculator';
import { DEFAULT_EXTRA } from '@features/tax-calculator/inputs';
import { SITE_NAME } from '../config';
import { Breadcrumb, FaqList, Intro, Section, CompareCards, LinkList } from '../blocks';
import type { Faq } from '../blocks';
import { BASE_PREFECTURE, baseInput, calcFreelanceNensho, calcNenshu, CRYPTO_TAX_PATH, FAMILY_NENSHU_LIST, familyNenshuPath, FREELANCE_NENSHO_LIST, FREELANCE_PATH, freelanceNenshoPath, FUKUGYO_PATH, FURUSATO_PATH, FUKUGYO_SHOTOKU_LIST, KAKUTEI_HOUSING_PATH, KAKUTEI_KOJIN_PATH, KAKUTEI_HUB_PATH, kakuteiFukugyoPath, aoiroPath, furusatoNenshuPath, FUTSUCHOSHU_PATH, GENSEN_PATH, ONESTOP_PATH, HIKAKU_FURUSATO_PATH, HIKAKU_KAIKEI_PATH, HOUJINKA_PATH, HOME_BUDGET_PATH, HOUSING_LOAN_PATH, IDECO_PATH, IRYOUHI_PATH, KAKUTEI_PATH, neighbors, NENSHU_LIST, nenshuPath, TAX_CARD_PAY_PATH, taxDetailPath, CALC_PATH } from '../pages';
import type { PageSpec } from './types';
import { YEAR, manLabel, defaultInputs, breadcrumbLd, faqLd, toolAppLd, Premise, PrOrderNote, AffiliateSection, FURUSATO_PORTALS, ONESTOP_FAQ, Sources } from './shared';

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

export const freelanceHubPage = (): PageSpec => {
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

export const freelanceNenshoPage = (man: number): PageSpec => {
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

export const futsuchoshuPage = (): PageSpec => {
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

export const furusatoPage = (): PageSpec => {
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

const SLIP_COLUMNS = [
  { name: '支払金額', mean: '1年間の額面の給与と賞与。「年収」を聞かれたらこの額', use: '転職・ローン・ふるさと納税の年収' },
  { name: '給与所得控除後の金額', mean: '年収から会社員の経費にあたる控除を引いた額。「所得」を聞かれたらこの額', use: '所得の額を書く申請書や手続き' },
  { name: '所得控除の額の合計額', mean: '社会保険料・基礎控除・扶養・生命保険料などの合計', use: '控除の入れ忘れの確認' },
  { name: '源泉徴収税額', mean: '1年分の所得税（復興特別所得税を含む）。年末調整の後の額', use: '確定申告で戻る額の上限' },
  { name: '社会保険料等の金額', mean: '健康保険・厚生年金・雇用保険などの本人の負担', use: '手取りの計算' },
  { name: '住宅借入金等特別控除の額', mean: '年末調整で受けた住宅ローン控除の額。2年目から載る', use: '控除しきれたかの確認' },
];

const SLIP_NENSHU = [300, 400, 500, 600, 700, 800, 1000] as const;

export const gensenPage = (): PageSpec => {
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
              { href: CALC_PATH, label: '手取りを給与明細の形で計算する' },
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

const ONESTOP_CASES = [
  { who: '寄附先が6自治体以上', do: '確定申告。5自治体分だけ特例を使うことはできない' },
  { who: '医療費控除・住宅ローン控除1年目・副業などで確定申告をする', do: '確定申告。申請済みの寄附もすべて申告書に書く' },
  { who: '申請書が期限に間に合わなかった', do: '確定申告。寄附先から届く受領証明書などを使う' },
  { who: '同じ自治体に2回以上寄附した', do: '1自治体と数える。申請は寄附のたびに必要' },
  { who: '申請した後、翌年1月1日までに住所や名字が変わった', do: '寄附先に変更届を1月10日までに出す' },
];

export const onestopPage = (): PageSpec => {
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

export const kakuteiHubPage = (): PageSpec => {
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

export const kakuteiHousingPage = (): PageSpec => {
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

export const kakuteiFukugyoPage = (man: number): PageSpec => {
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

export const aoiroPage = (man: number): PageSpec => {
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

export const kakuteiKojinPage = (): PageSpec => {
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

export const furusatoNenshuPage = (man: number): PageSpec => {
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

export const iryouhiPage = (): PageSpec => {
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

export const kakuteiPage = (): PageSpec => {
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
