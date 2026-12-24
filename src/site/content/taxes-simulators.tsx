import { calculatePay, MAN } from '@domain/tax';
import type { TaxCalculationInput } from '@domain/tax';
import { calculateCryptoTax, calculateHousingLoanCredit, calculateChange2027 } from '@domain/taxes';
import type { ShienkinPhase } from '@domain/taxes';
import { formatYen as yen } from '@utils';
import { SITE_NAME } from '../config';
import { Breadcrumb, FaqList, Intro, Section, LinkList } from '../blocks';
import type { Faq } from '../blocks';
import { BASE_PREFECTURE, baseInput, calcNenshu, CRYPTO_TAX_PATH, FURUSATO_PATH, idecoJobPath, KAKUTEI_HOUSING_PATH, KAKUTEI_KOJIN_PATH, KAKUTEI_HUB_PATH, FUTSUCHOSHU_PATH, CHANGE_2027_PATH, SHIENKIN_PATH, GENSEN_PATH, gekkyuPath, HIKAKU_CRYPTO_PATH, HIKAKU_FP_PATH, HIKAKU_SHOKEN_PATH, HIKAKU_TENSHOKU_PATH, HOUJINKA_PATH, HOME_BUDGET_PATH, HOUSING_LOAN_PATH, HUB_PATH, IDECO_PATH, KABE_PATH, KAKUTEI_PATH, NENSHU_LIST, nenshuPath, TAISHOKUKIN_PATH, TAX_CARD_PAY_PATH, taxDetailPath, TENSHOKU_PATH, TOUSHI_PATH, CALC_PATH } from '../pages';
import type { IdecoJobSlug } from '../pages';
import type { PageSpec } from './types';
import { YEAR, breadcrumbLd, faqLd, toolAppLd, AffiliateSection, Sources, okuLabel, shienkinAt, shienkinCell } from './shared';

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

export const change2027Page = (): PageSpec => {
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
              { href: CALC_PATH, label: 'いまの手取りを計算する' },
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

const SHIENKIN_ASOF = '2026年12月24日';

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

export const shienkinPage = (): PageSpec => {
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
export const IDECO_JOBS: IdecoJob[] = [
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

export const idecoJobPage = (job: IdecoJob): PageSpec => {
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

export const taishokukinPage = (): PageSpec => {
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
          <p>
            控除を引いた残りは、2分の1にしてから税率をかけます。ただし勤続5年以下の人は、残りのうち300万円を超える部分を2分の1にしません。勤続5年以下の役員は、全額が2分の1になりません。上の計算機は、役員でない人の計算です。
          </p>
          <Sources keys={['taishokuShort']} />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <AffiliateSection context="salary" heading="退職金の運用・キャリア相談に役立つサービス" />
      </article>
    ),
  };
};

export const toushiPage = (): PageSpec => {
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
                      <th scope="row" className="num">{okuLabel(m)}</th>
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

export const housingLoanPage = (): PageSpec => {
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
                      <th scope="row" className="num">{okuLabel(m)}</th>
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

export const cryptoTaxPage = (): PageSpec => {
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
                      <th scope="row" className="num">{okuLabel(m)}</th>
                      <td className="num">{yen(r.totalAdditionalTax)}円</td>
                      <td className="num">{r.effectiveRate.toFixed(1)}%</td>
                      <td className="num">{yen(r.netCryptoProfit)}円</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p>
            合計所得が489万円を超えると所得税の基礎控除が減り、2,500万円を超えると0円になります。この表はその分を含まないため、利益が大きい人の税額は、これより多くなります。
          </p>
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
                    <th scope="row" className="num">{okuLabel(m)}</th>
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

export const idecoPage = (): PageSpec => {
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

export const tenshokuPage = (): PageSpec => {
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

export const taxCardPayPage = (): PageSpec => {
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
