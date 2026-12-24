/* eslint-disable react-refresh/only-export-components -- SSG ビルド時に静的ページを生成するモジュール */
import type { ReactNode } from 'react';
import { Landmark } from 'lucide-react';
import { MAN } from '@domain/tax';
import { monthlyRepayment } from '@domain/taxes';
import { BANK_GROUPS, BANKS, BANKS_CHECKED, BANKS_NAME_ONLY, bankStats, DEPOSIT_AVERAGE, depositInterest, FLAT35, JGB_RETAIL, MORTGAGE_VARIABLE, POLICY_RATES, PRIME_RATES, TAX_INTEREST } from '@domain/banks';
import type { Bank } from '@domain/banks';
import { formatYen as yen } from '@utils';
import { SITE_NAME } from '../config';
import { Breadcrumb, FaqList, Intro, Section, LinkList } from '../blocks';
import type { Faq } from '../blocks';
import { KAKUTEI_HUB_PATH, HIKAKU_HOUSING_PATH, HOME_BUDGET_PATH, KINRI_BANK_PATH, KINRI_LOAN_PATH, KINRI_PATH, KINRI_RISOKU_PATH, HOUSING_LOAN_PATH, TAX_CARD_PAY_PATH, TOUSHI_PATH, KINRI_MONTH } from '../pages';
import { DATA_FILES } from '../data-files';
import type { PageSpec } from './types';
import { breadcrumbLd, datasetLd, DataLink, faqLd, toolAppLd, Sources } from './shared';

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

export const kinriPage = (): PageSpec => {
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

export const kinriBankPage = (): PageSpec => {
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

export const kinriRisokuPage = (): PageSpec => {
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

export const kinriLoanPage = (): PageSpec => {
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
