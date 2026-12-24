import type { ReactNode } from 'react';
import { INCOME_TAX_BRACKETS, incomeTaxFor, MAN, marginalIncomeTaxRate } from '@domain/tax';
import { AUTHORITY_LABELS, calculateCarTax, calculateConsumptionTax, calculateGiftTax, calculateCorporateTax, liquorTax, TOBACCO_LOCAL, TOBACCO_STAGES, tobaccoPackTax, calculateInheritanceTax, calculatePropertyTax, calculateStampDuty, CATEGORY_LABELS, ENGINE_BAND_LABELS, getTaxCatalogStats, JAPAN_TAXES, NON_STATUTORY_TAX_EXAMPLES, PURPOSE_LABELS, TAXPAYER_LABELS, TAX_DETAILS } from '@domain/taxes';
import type { EngineBand, TaxItem, TaxToolId } from '@domain/taxes';
import { formatYen as yen } from '@utils';
import { SITE_NAME } from '../config';
import { Breadcrumb, FaqList, Intro, Section, LinkList } from '../blocks';
import type { Faq } from '../blocks';
import { calcNenshu, EN_TAXES_PATH, FREELANCE_PATH, FURUSATO_PATH, KAKUTEI_HUB_PATH, FUTSUCHOSHU_PATH, CHANGE_2027_PATH, GENSEN_PATH, HOUJINKA_PATH, HUB_PATH, JUMINZEI_PATH, KABE_PATH, METHOD_PATH, nenshuPath, SHINSOTSU_PATH, TAXES_PATH, taxDetailPath, CALC_PATH, CATALOG_PATH } from '../pages';
import { DATA_FILES } from '../data-files';
import type { PageSpec } from './types';
import { YEAR, breadcrumbLd, datasetLd, DataLink, faqLd, toolAppLd, taxCatalogLd, AffiliateSection, Sources, okuLabel } from './shared';

export const taxesCatalogPage = (): PageSpec => {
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
    path: CATALOG_PATH,
    alternates: { ja: CATALOG_PATH, en: EN_TAXES_PATH },
    title: `日本に存在するすべての税金一覧（全${stats.total}種・${YEAR}）｜国税・地方税の分類と税率目安｜${SITE_NAME}`,
    description: `日本にある国税${stats.byAuthority.national}種・地方税${localTotal}種（計${stats.total}種）の法定税目と、宿泊税などの法定外税を一覧で整理。国税/地方税・所得/資産/消費・個人/法人・キーワードで絞り込めます。`,
    jsonLd: [
      breadcrumbLd(crumbs),
      taxCatalogLd(),
      datasetLd(`日本の税金の一覧（${YEAR}）`, `日本の法定税目${stats.total}種の区分、税率の目安、概要、公式の出典。`, CATALOG_PATH, DATA_FILES.taxes, ['税目', '国税・地方税', '状態', '税率の目安']),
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
            「計算する」が付いている税目は、そのまま<a href={CALC_PATH}>手取り計算</a>や<a href={FREELANCE_PATH}>フリーランス計算</a>で金額を試算できます。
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
              { href: CALC_PATH, label: '給与・手取り計算に戻る' },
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
                    <th scope="row" className="num">{okuLabel(m)}</th>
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
                    <th scope="row" className="num">{okuLabel(m)}</th>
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
            <caption>領収書（第17号）と、軽減税率の契約書（2027年3月31日まで）、金銭消費貸借契約書の印紙税</caption>
            <thead>
              <tr>
                <th scope="col">記載金額</th>
                <th scope="col">領収書</th>
                <th scope="col">不動産売買（軽減）</th>
                <th scope="col">工事の請負（軽減）</th>
                <th scope="col">金銭消費貸借</th>
              </tr>
            </thead>
            <tbody>
              {amounts.map((a) => (
                <tr key={a}>
                  <th scope="row" className="num">{yen(a)}円</th>
                  <td className="num">{yen(calculateStampDuty(a, 'receipt').stampTax)}円</td>
                  <td className="num">{yen(calculateStampDuty(a, 'real-estate').stampTax)}円</td>
                  <td className="num">{yen(calculateStampDuty(a, 'contract').stampTax)}円</td>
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
              { href: CALC_PATH, label: '自分の条件で所得税と手取りを計算する' },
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
  const vat = Math.round((TOBACCO_PRICE * 100) / 11) / 100;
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

export const juminzeiPage = (): PageSpec => {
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
          <LinkList items={[{ href: CALC_PATH, label: '家族や控除を入れて、自分の住民税を計算する' }]} />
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

export const taxDetailPage = (tax: TaxItem): PageSpec => {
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
                    <a href={`${CATALOG_PATH}?authority=${tax.authority}`}>{authorityLabel}</a>
                  </td>
                </tr>
                <tr>
                  <th scope="row">普通税・目的税</th>
                  <td>{purposeLabel}</td>
                </tr>
                <tr>
                  <th scope="row">課税の区分</th>
                  <td>
                    <a href={`${CATALOG_PATH}?category=${tax.category}`}>{categoryLabel}</a>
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
            <a href={TAXES_PATH}>税金の種類の入口へ</a>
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
