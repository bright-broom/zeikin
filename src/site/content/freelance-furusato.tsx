import { calculatePay, furusatoLimitFor, MAN, splitDeductions, TAX_YEAR_LABEL } from '@domain/tax';
import type { TaxCalculationInput, TaxCalculationResult } from '@domain/tax';
import { formatYen as yen } from '@utils';
import { DEFAULT_EXTRA } from '@features/tax-calculator/inputs';
import { SITE_NAME } from '../config';
import { Breadcrumb, FaqList, Intro, Section, CompareCards, LinkList } from '../blocks';
import type { Faq } from '../blocks';
import { baseInput, calcFreelanceNensho, calcNenshu, FAMILY_NENSHU_LIST, familyNenshuPath, FREELANCE_NENSHO_LIST, FREELANCE_PATH, freelanceNenshoPath, FURUSATO_PATH, KAKUTEI_KOJIN_PATH, KAKUTEI_HUB_PATH, aoiroPath, furusatoNenshuPath, FUTSUCHOSHU_PATH, GENSEN_PATH, ONESTOP_PATH, HIKAKU_FURUSATO_PATH, HIKAKU_KAIKEI_PATH, IDECO_PATH, IRYOUHI_PATH, KAKUTEI_PATH, neighbors, NENSHU_LIST, nenshuPath } from '../pages';
import type { PageSpec } from './types';
import { YEAR, manLabel, defaultInputs, breadcrumbLd, faqLd, Premise, PrOrderNote, AffiliateSection, FURUSATO_PORTALS, ONESTOP_FAQ, Sources, freelanceInputs } from './shared';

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
