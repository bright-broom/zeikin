/*
 * 入口のページ。トップ → 分野 → テーマ の順に進む。中身の並びは tree.ts から出す。
 */
import { DoorOpen, Store, HandTap, Calculator, Clock, House, CircleHelp, ClipboardCheck, HeartPulse, Umbrella, Hammer, Baby, HandHeart } from '@icons';
import type { ReactNode } from 'react';
import { furusatoLimitFor, MAN, TAX_YEAR, TAX_YEAR_LABEL } from '@domain/tax';
import { formatYen as yen } from '@utils';
import { getTaxCatalogStats, JAPAN_TAXES } from '@domain/taxes';
import type { TaxCategory } from '@domain/taxes';
import { Breadcrumb, FaqList, Intro, LinkList, Pic, RowLinks, Section } from './blocks';
import type { Faq } from './blocks';
import type { PageSpec } from './content/types';
import { SITE_NAME } from './config';
import { DataLink, datasetLd, faqLd, Sources } from './content/shared';
import { DATA_FILES, prefectureRanking, RANKING_NENSHU } from './data-files';
import { NumTable } from './guide';
import { Bars, BankMap, CarTimeline, DEADLINES, FurusatoFlow, HealthRateMap, HouseTimeline, PaySplit, PayslipMap, PolicyChart, Remainder, TaxTree, Timeline } from './figures';
import * as P from './pages';
import { TAX_ICON } from './taxIcons';
import { AREAS, CATEGORY_PATH } from './tree';
import type { Area } from './tree';

const YEAR = `${TAX_YEAR}年`;

/** 短いページの共通の形 */
const simplePage = (o: { path: string; title: string; h1: string; description: string; lead: ReactNode; body: ReactNode; priority?: number; jsonLd?: object[] }): PageSpec => ({
  path: o.path,
  title: `${o.title}｜${SITE_NAME}`,
  description: o.description,
  jsonLd: o.jsonLd ?? [],
  priority: o.priority ?? 0.8,
  top: (
    <>
      <Breadcrumb items={[{ name: o.h1 }]} />
      <Intro title={o.h1}><p className="intro__lead">{o.lead}</p></Intro>
    </>
  ),
  bottom: <article className="doc">{o.body}</article>,
});

/* ───────── トップ ───────── */

/** 金額を入れて計算機へ進む欄。条件は home.js が URL の # より後ろに付ける（サーバーに送らないため、金額の欄に name を付けない） */
const QuickForm = () => (
  <form className="quick" action={P.CALC_PATH} data-quick>
    <fieldset className="quick__unit">
      <legend>額面</legend>
      <label><input type="radio" name="unit" value="a" defaultChecked /><span>年収</span></label>
      <label><input type="radio" name="unit" value="m" /><span>月給</span></label>
    </fieldset>
    <div className="quick__row">
      <label className="amount">
        <input className="amount__input" data-amount inputMode="numeric" autoComplete="off" placeholder="500" aria-label="金額（万円）" />
        <span className="amount__unit">万円</span>
      </label>
      <button type="submit" className="button button--primary"><Calculator size={20} aria-hidden="true" /><span>手取りを計算</span></button>
    </div>
    <p className="quick__examples">
      <span>年収の例</span>
      {[300, 400, 500, 600, 800, 1000].map((n) => <a key={n} href={P.nenshuPath(n)}>{yen(n)}万</a>)}
    </p>
  </form>
);

export const homePage = (websiteLd: object): PageSpec => ({
  path: '/',
  title: `${SITE_NAME}｜手取り計算と、税金・金利のしくみが分かるサイト（${YEAR}）`,
  description: '給料から引かれる税金と社会保険料、確定申告、住宅ローン、銀行の金利。知りたいことから順にたどれて、自分の金額で計算できます。2027年の制度に対応。',
  og: { kicker: `${TAX_YEAR_LABEL}の制度`, title: '手取りと税金と金利', note: '知りたいことから順にたどれて、自分の金額で計算できます' },
  jsonLd: [websiteLd],
  priority: 1,
  top: (
    <div className="welcome">
      <div className="welcome__body">
        <h1><span>給料から何が引かれて、</span><span>いくら残る？</span></h1>
        <p>金額を入れるだけ。登録なし、送信なし。</p>
        <QuickForm />
      </div>
      <div className="welcome__slip">
        <PayslipMap />
        <p><HandTap size={18} aria-hidden="true" /><span>行を押すと説明へ</span></p>
      </div>
    </div>
  ),
  bottom: (
    <article className="doc doc--home">
      <Section title="こんなとき、どうする" plain>
        <RowLinks
          items={[
            { path: `${P.NAVI_PATH}#taishoku`, label: '会社を辞めた・辞める', text: '保険・年金・住民税', Icon: DoorOpen },
            { path: `${P.NAVI_PATH}#fukugyo`, label: '副業を始めた', text: '申告が要るか', Icon: Store },
            { path: `${P.NAVI_PATH}#ie`, label: '家を買った', text: '控除と、届く税金', Icon: House },
            { path: `${P.NAVI_PATH}#kodomo`, label: '子どもが生まれた', text: '手当と一時金', Icon: Baby },
            { path: `${P.NAVI_PATH}#iryohi`, label: '医療費が多くかかった', text: '戻るお金', Icon: HeartPulse },
            { path: `${P.NAVI_PATH}#sozoku`, label: '家族が亡くなった', text: '期限の順に確かめる', Icon: HandHeart },
          ]}
        />
      </Section>
      <Section title="金額を計算する" plain>
        <RowLinks
          items={[
            { path: P.FURUSATO_PATH, label: 'ふるさと納税の上限', text: '寄附できる額' },
            { path: P.KAKUTEI_PATH, label: '確定申告の判定', text: '必要か、戻るか' },
            { path: P.IRYOUHI_PATH, label: '医療費控除', text: '戻る税金' },
            { path: P.HOME_BUDGET_PATH, label: '住宅ローンの借入額', text: '手取りから計算' },
            { path: P.HOUSING_LOAN_PATH, label: '住宅ローン控除', text: '13年間で減る額' },
            { path: P.SHITSUGYO_PATH, label: '失業保険', text: '1日の額と日数' },
            { path: P.IKUKYU_PATH, label: '育休手当', text: '休んだ月の額' },
            { path: P.FREELANCE_PATH, label: 'フリーランスの手取り', text: '売上から残る額' },
            { path: P.HOUJINKA_PATH, label: '会社にすると変わる税金', text: '個人と法人の差' },
            { path: P.taxDetailPath('sozokuzei'), label: '相続税', text: '財産と家族から' },
            { path: P.taxDetailPath('zoyozei'), label: '贈与税', text: 'もらった額から' },
            { path: P.taxDetailPath('jidoshazei-shubetsuwari'), label: '自動車税', text: '排気量から' },
          ]}
        />
      </Section>
      <Section title="分野から探す" id="areas" plain>
        <ul className="directory">
          {AREAS.map((a) => (
            <li key={a.path}>
              <a href={a.path} className="directory__area"><Pic to={a.path} Icon={a.Icon} size={52} /><strong>{a.name}</strong></a>
              <ul>
                {a.groups.flatMap((g) => g.items).slice(0, 4).map((i) => <li key={i.path}><a href={i.path}>{i.label}</a></li>)}
              </ul>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="これから近い期限と変更">
        <Timeline items={DEADLINES} caption="2027年の主な期限" />
      </Section>
      <Section title="迷ったときは">
        <RowLinks
          items={[
            { path: P.SHINDAN_PATH, label: '3つの質問で診断', text: '見るページが決まる', Icon: ClipboardCheck },
            { path: P.QA_PATH, label: 'よくある質問', text: '一問一答', Icon: CircleHelp },
          ]}
        />
      </Section>
    </article>
  ),
});

/* ───────── 給与明細の計算機 ───────── */

export const calcPage = (base: Pick<PageSpec, 'app' | 'jsonLd' | 'alternates'>, faqs: Faq[]): PageSpec => ({
  path: P.CALC_PATH,
  ...base,
  title: `給与計算・手取り計算（${YEAR}）｜月給・年収から税金と社会保険料の内訳｜${SITE_NAME}`,
  description: '月給・年収・賞与やフリーランスの売上から、所得税・住民税・社会保険料と手取りを給与明細の形で計算します。47都道府県、扶養、各種控除に対応。',
  priority: 1,
  top: (
    <>
      <Breadcrumb items={[{ name: '給与明細の計算' }]} />
      <div className="intro intro--slim">
        <div className="intro__body">
          <h1 className="intro__title">給与計算・手取り計算</h1>
          <p className="intro__lead">金額を入れると、すぐに明細が出ます。送信はされません。</p>
        </div>
      </div>
    </>
  ),
  bottom: (
    <article className="doc">
      <Section title="よくある質問"><FaqList faqs={faqs} /></Section>
    </article>
  ),
});

/* ───────── 分野のページ ───────── */

const AREA_COPY: Record<string, { title: string; description: string; lead: string; figure: () => ReactNode }> = {
  '/kyuyo/': {
    title: `給料と手取りのしくみ（${YEAR}）｜計算・早見表・年収の壁`,
    description: '給料から引かれるものと、残る額。月給・年収・ボーナス・退職金の手取り計算、早見表、年収の壁、源泉徴収票の見方へ進めます。',
    lead: '年収500万円の会社員なら、税金と社会保険料でだいたい2割が引かれます。',
    figure: () => <PaySplit result={P.calcNenshu(500)} subject="年収500万円の会社員（東京都・40歳未満・扶養なし）" />,
  },
  '/shinkoku/': {
    title: '確定申告と控除のまとめ｜必要な人・期限・減らせる税金',
    description: '確定申告が必要な人、期限、やり方と、ふるさと納税・医療費控除・住宅ローン控除・iDeCoで減る税金。知りたい手続きへ進めます。',
    lead: '多くの会社員は年末調整で終わりますが、申告で税金が戻る人もいます。',
    figure: () => <Timeline items={DEADLINES.slice(0, 2)} caption="2026年分の手続きの期限" />,
  },
  '/jigyo/': {
    title: 'フリーランスと副業の税金のまとめ｜手取り・申告・法人化',
    description: 'フリーランスの手取り計算、副業の20万円ルール、個人事業主の確定申告、個人事業税、法人化の目安。売上から残る額と必要な手続きが分かります。',
    lead: '税金と保険料は自分で納めます。売上のうち、いくら残るかを確かめられます。',
    figure: () => {
      const e = P.calcFreelanceNensho(600, 120).employee;
      const g = 6_000_000;
      const net = e.takeHome.annual;
      return <Remainder caption="年商600万円・経費20%の例。税金と保険料は、国民健康保険・国民年金・所得税・住民税・個人事業税の合計です" rows={[{ label: '売上', value: g, kind: 'gross' }, { label: '経費', value: g * 0.2, kind: 'cost' }, { label: '税金と保険料', value: g * 0.8 - net, kind: 'tax' }, { label: '残る額', value: net, kind: 'net' }]} />;
    },
  },
  '/sumai/': {
    title: '家と住宅ローンのまとめ｜借入額・金利・税金・控除',
    description: '手取りから考える住宅ローンの借入額、いまの金利、家を買ったときの税金、住宅ローン控除、固定資産税。買う前から住んだ後まで順番に確かめられます。',
    lead: '契約のときから毎年まで、時期ごとに違う税金がかかります。',
    figure: () => <HouseTimeline />,
  },
  '/kuruma/': {
    title: `車の税金と保険のまとめ（${YEAR}）｜自動車税・車検・自動車保険`,
    description: '自動車税、軽自動車税、車検の重量税、ガソリン代の税金、自賠責保険と任意保険。車を買うときから手放すときまでにかかるお金を、場面ごとに調べられます。',
    lead: '買うとき、毎年5月、車検、給油のたびに税金がかかります。保険は、法律で入るものと、自分で選ぶものの2つです。',
    figure: () => <CarTimeline />,
  },
  '/tameru/': {
    title: '貯める・増やすときの税金のまとめ｜iDeCo・NISA・暗号資産',
    description: 'iDeCoで減る税金、株と投資信託の利益にかかる税金とNISA、暗号資産、預金の利息。同じ利益でも、口座や商品で残る額が変わります。',
    lead: '同じ10万円の利益でも、残る額が変わります。元本が減る可能性も、商品ごとに違います。',
    figure: () => (
      <Bars
        caption="利益が10万円出たときに残る額。暗号資産は、ほかの所得と合わせた税率（15〜55%ほど）で変わるため、所得税と住民税を合わせて30%の人の例です"
        rows={[
          { label: 'NISA口座', value: 100_000, show: '100,000円' },
          { label: '株・投資信託', value: 79_685, show: '79,685円' },
          { label: '暗号資産', value: 70_000, show: '約70,000円' },
        ]}
      />
    ),
  },
};

const areaPage = (area: Area): PageSpec => {
  const c = AREA_COPY[area.path];
  return simplePage({
    path: area.path,
    title: c.title,
    h1: area.name,
    description: c.description,
    lead: c.lead,
    priority: 0.9,
    body: (
      <>
        <section className="doc__section">{c.figure()}</section>
        <p className="legend"><span className="pic pic--calc"><Calculator size={28} aria-hidden="true" /></span>金色の絵は、金額を計算できるページ</p>
        {area.groups.map((g) => (
          <Section key={g.title} title={g.title} plain><RowLinks items={g.items} /></Section>
        ))}
      </>
    ),
  });
};

/* ───────── 税金：入口と、かかるもの別 ───────── */

const zeikinHub = (): PageSpec => {
  const area = AREAS.find((a) => a.path === P.TAXES_PATH)!;
  const s = getTaxCatalogStats();
  return simplePage({
    path: P.TAXES_PATH,
    title: `日本の税金は全部で${s.total}種（${YEAR}）｜国税・地方税の種類と分け方`,
    h1: '税金の種類',
    description: `日本の法定税目は国税${s.byAuthority.national}種・地方税${s.byAuthority.prefectural + s.byAuthority.municipal}種の計${s.total}種。所得・財産・買い物・契約のどれにかかるかで分け、それぞれの税率と計算へ進めます。`,
    lead: `法律で決まっている税金は${s.total}種。何にかかるかで分けました。`,
    priority: 0.9,
    body: (
      <>
        <section className="doc__section"><TaxTree /></section>
        {area.groups.map((g) => <Section key={g.title} title={g.title} plain><RowLinks items={g.items} /></Section>)}
        <Section title="よく調べられる税金" plain>
          <RowLinks
            items={['shotokuzei', 'shohizei', 'sozokuzei', 'zoyozei', 'koteishisanzei', 'jidoshazei-shubetsuwari'].map((slug) => {
              const t = JAPAN_TAXES.find((x) => x.slug === slug)!;
              return { path: P.taxDetailPath(slug), label: t.name, text: `${t.scenes.slice(0, 3).join('、')}に`, Icon: TAX_ICON[slug] };
            })}
          />
        </Section>
      </>
    ),
  });
};

const CATEGORY_COPY: Record<TaxCategory, { h1: string; lead: string; description: string }> = {
  income: { h1: '所得にかかる税金', lead: '個人は所得税と住民税、会社は法人税が中心です。', description: '所得税、住民税、法人税、事業税など、もうけにかかる税金の一覧。税率の目安と、それぞれの計算ページへ進めます。' },
  asset: { h1: '財産にかかる税金', lead: '家や車を持つとき、相続や贈与で受け取ったときにかかります。', description: '相続税、贈与税、固定資産税、自動車税、不動産取得税など、財産を持つ・受け取るとかかる税金の一覧。税率の目安と計算ページへ進めます。' },
  consumption: { h1: '買い物や利用にかかる税金', lead: '使ったときにかかります。値段に含まれているものが多くあります。', description: '消費税、酒税、たばこ税、ガソリン税、出国税、入湯税など、買い物や利用にかかる税金の一覧。税率の目安と説明へ進めます。' },
  other: { h1: '契約や輸入などにかかる税金', lead: '契約書、登記、輸入などの場面でかかります。', description: '印紙税、登録免許税、関税、とん税、事業所税など、契約・登記・輸入などの場面でかかる税金の一覧。税率の目安と説明へ進めます。' },
};

const categoryPages = (): PageSpec[] =>
  (Object.keys(CATEGORY_COPY) as TaxCategory[]).map((c) => {
    const taxes = JAPAN_TAXES.filter((t) => t.category === c);
    const row = (t: (typeof taxes)[number]) => ({
      path: P.taxDetailPath(t.slug),
      label: t.name,
      text: t.rateSummary.replace(/（.*$/, '').slice(0, 34),
      Icon: TAX_ICON[t.slug],
    });
    const active = taxes.filter((t) => t.status === 'active');
    const ended = taxes.filter((t) => t.status !== 'active');
    const levels = [
      { title: '国に納める税金', items: active.filter((t) => t.authority === 'national') },
      { title: '都道府県に納める税金', items: active.filter((t) => t.authority === 'prefectural') },
      { title: '市区町村に納める税金', items: active.filter((t) => t.authority === 'municipal') },
    ].filter((l) => l.items.length > 0);
    const copy = CATEGORY_COPY[c];
    return simplePage({
      path: CATEGORY_PATH[c],
      title: `${copy.h1}の一覧（${taxes.length}種・${YEAR}）`,
      h1: copy.h1,
      description: copy.description,
      lead: copy.lead,
      body: (
        <>
          {c === 'income' && (
            <Section title="給料から引かれる2つの税金" plain>
              <RowLinks
                items={[
                  { path: P.taxDetailPath('shotokuzei'), label: '所得税', text: '5%から45%の7段階', Icon: TAX_ICON.shotokuzei },
                  { path: P.JUMINZEI_PATH, label: '住民税', text: '所得の10%と年5,000円', Icon: TAX_ICON.shichosonminzei },
                ]}
              />
            </Section>
          )}
          {levels.map((l) => <Section key={l.title} title={l.title} plain><RowLinks items={l.items.map(row)} /></Section>)}
          {ended.length > 0 && <Section title="いまはかかっていない税金" plain><RowLinks items={ended.map(row)} /></Section>}
        </>
      ),
    });
  });

/* ───────── 早見表の入口 ───────── */

const pill = (path: string, label: string) => ({ href: path, label });
const amounts = (title: string, list: readonly number[], to: (m: number) => string, name: (m: number) => string) => (
  <Section title={title}><LinkList items={list.map((m) => pill(to(m), name(m)))} /></Section>
);

const prefecturePage = (): PageSpec => {
  const path = '/tedori/prefecture/';
  const rows = prefectureRanking();
  const [top, last] = [rows[0], rows[rows.length - 1]];
  const tokyo = rows.find((r) => r.prefecture === '東京都')!;
  const osaka = rows.find((r) => r.prefecture === '大阪府')!;
  const condition = '協会けんぽ・40歳未満・扶養なし・賞与なしの会社員';
  const faqs: Faq[] = [
    { q: '手取りがいちばん多い都道府県はどこですか', a: `${top.prefecture}です。協会けんぽの健康保険料率が${top.rate.toFixed(2)}%で全国でいちばん低く、年収500万円の手取りは年${yen(top.net[1])}円です。いちばん少ない${last.prefecture}とは、年${yen(last.gap)}円の差があります。` },
    { q: '東京と大阪では、手取りはどちらが多いですか', a: `年収が同じなら東京都です。年収500万円で、東京都は年${yen(tokyo.net[1])}円（${tokyo.rank}位）、大阪府は年${yen(osaka.net[1])}円（${osaka.rank}位）です。` },
    { q: '住んでいる県と、会社のある県のどちらで決まりますか', a: '健康保険料率は、会社が入っている協会けんぽの支部で決まります。多くは本社のある都道府県です。県外に住んでいても、会社の側の料率がかかります。' },
    { q: '大きな会社の健康保険組合でも、同じ順位ですか', a: '違います。健康保険組合や公務員の共済組合は、組合ごとに料率を決めています。料率は給与明細か、組合のホームページで確かめられます。' },
    { q: 'なぜ都道府県で料率が違うのですか', a: 'その県の加入者にかかった医療費などをもとに決めるためです。年齢と所得の違いをならしたうえで、医療費が多い県ほど高くなります。料率は毎年見直され、例年3月分から変わります。' },
  ];
  return simplePage({
    path,
    title: `都道府県別の手取りランキング（${YEAR}）｜47都道府県の健康保険料率と年収別の差`,
    h1: '都道府県別の手取りランキング',
    description: `同じ年収でも、会社のある都道府県で手取りが変わります。1位は${top.prefecture}、47位は${last.prefecture}で、年収500万円なら年${yen(last.gap)}円の差。47都道府県の順位と、年収300万・500万・700万円の手取りの一覧です（${YEAR}）。`,
    lead: `同じ年収500万円でも、1位の${top.prefecture}と最下位の${last.prefecture}では、手取りが年${yen(last.gap)}円違います。健康保険料率が、都道府県で違うためです。`,
    jsonLd: [
      faqLd(faqs),
      datasetLd(`都道府県別の手取り（${YEAR}）`, `47都道府県の協会けんぽの健康保険料率と、年収300万・500万・700万円の会社員の手取り。${condition}。`, path, DATA_FILES.prefectures, ['順位', '都道府県', '健康保険料率', '年収300万円の手取り', '年収500万円の手取り', '年収700万円の手取り', '1位との差']),
    ],
    body: (
      <>
        <section className="doc__section"><HealthRateMap /></section>
        <Section title="47都道府県の手取り早見表">
          <NumTable
            caption={`1年の手取り。${condition}。料率は会社と本人の合計`}
            head={['都道府県', '順位', '料率', ...RANKING_NENSHU.map((m) => `年収${m}万円`), '1位との差（500万円）']}
            rows={rows.map((r) => [<a key="p" href={P.prefecturePath(r.prefecture)}>{r.prefecture}</a>, `${r.rank}位`, `${r.rate.toFixed(2)}%`, ...r.net.map((n) => `${yen(n)}円`), r.gap === 0 ? '—' : `−${yen(r.gap)}円`])}
          />
          <DataLink files={[{ href: DATA_FILES.prefectures, label: '都道府県別の手取り' }]} />
        </Section>
        <Section title="差がつくしくみ">
          <ul className="doc__list">
            <li>健康保険料は、会社と本人が半分ずつ払う。料率が1%違うと、本人の負担は給料の0.5%変わる</li>
            <li>保険料が高い県では、そのぶん所得税と住民税が少し下がる。手取りの差は、保険料の差より小さくなる</li>
            <li>厚生年金、雇用保険、所得税の率は全国で同じ</li>
            <li>住民税は標準の率で計算した。県や市が独自に決めた上乗せや引き下げは入れていない</li>
          </ul>
          <p>順位は、健康保険料率の低い順です。税金は端数を切り捨てて計算するので、順位の近い県では手取りが数百円ほど前後することがあります。家賃や物価の違いは入っていません。</p>
          <Sources keys={['kenpoRates']} />
          <LinkList items={[{ href: P.SHAKAIHOKEN_PATH, label: '社会保険料のしくみ' }, { href: P.CALC_PATH, label: '自分の給料と都道府県で計算する' }]} />
        </Section>
        <Section title="よくある質問"><FaqList faqs={faqs} /></Section>
      </>
    ),
  });
};

const listPages = (): PageSpec[] => {
  const familyList = P.FAMILY_NENSHU_LIST;
  return [
    simplePage({
      path: '/tedori/jikyu/',
      title: `時給別の月収と手取り（${YEAR}）｜時給1,000円から3,000円`,
      h1: '時給から月収と手取りを探す',
      description: '時給1,000円から3,000円までの、働き方別の月収と手取り、年収の壁に収まる月の時間。時給を選ぶとくわしい表が出ます。',
      lead: '時給を選ぶと、月収と手取り、扶養のまま働ける時間が分かります。',
      body: (
        <>
          {amounts('時給を選ぶ', P.JIKYU_LIST, P.jikyuPath, (w) => `${yen(w)}円`)}
          <Section title="働く時間を決める前に"><RowLinks items={[{ path: P.KABE_PATH, label: '年収の壁', text: '週20時間と、130万円・178万円', Icon: Clock }]} /></Section>
        </>
      ),
    }),
    simplePage({
      path: '/tedori/kazoku/',
      title: `家族構成別の手取り比較（${YEAR}）｜独身・夫婦・子あり`,
      h1: '家族の人数で手取りを比べる',
      description: '同じ年収でも、配偶者や子どもを扶養していると手取りが増えます。年収300万〜1,500万円の、独身・夫婦・子ありの差を比べます。',
      lead: '扶養する家族がいると、税金が減ります。年収500万円の例です。',
      body: (
        <>
          <section className="doc__section">
            <Bars
              caption="年収500万円の年間の手取り（東京都・40歳未満・賞与なし）"
              rows={[
                { label: '独身', o: {} },
                { label: '配偶者を扶養', o: { spouse: { income: 0, elderly: false } } },
                { label: '配偶者と高校生', o: { spouse: { income: 0, elderly: false }, dependents: { general: 1 } } },
              ].map(({ label, o }) => {
                const v = P.calcNenshu(500, o).employee.takeHome.annual;
                return { label, value: v, show: `${yen(v)}円` };
              })}
            />
          </section>
          {amounts('年収を選んで比べる', familyList, P.familyNenshuPath, (m) => `${yen(m)}万円`)}
        </>
      ),
    }),
    prefecturePage(),
  ];
};

/* ───────── 社会保険料のしくみ ───────── */

const shakaihokenPage = (sources: ReactNode): PageSpec => {
  const e = P.calcGekkyu(30).employee;
  const faqs: Faq[] = [
    { q: '会社はどのくらい払っていますか', a: '健康保険、介護保険、厚生年金は、会社と本人が半分ずつ払います。雇用保険は会社のほうが多く、労災保険は会社だけが払います。' },
    { q: '社会保険料は、いつ変わりますか', a: '毎年4月から6月の給料の平均をもとに、9月分から決め直すのが基本です。昇給などで給料が大きく変わると、途中で見直されることもあります。健康保険の料率は、例年3月分から変わります。' },
    { q: '年収が上がると、厚生年金もずっと上がりますか', a: '標準報酬月額が65万円で頭打ちになります。2027年9月からは、上限が68万円に上がります。' },
  ];
  const parts = [
    { label: '厚生年金', value: e.pensionInsurance?.monthly ?? 0 },
    { label: '健康保険', value: e.healthInsurance.monthly },
    { label: '雇用保険', value: e.employmentInsurance.monthly },
    { label: '子育て支援金', value: e.childSupport?.monthly ?? 0 },
  ];
  return simplePage({
    path: P.SHAKAIHOKEN_PATH,
    title: `社会保険料のしくみ（${YEAR}）｜健康保険・厚生年金・雇用保険の料率`,
    h1: '社会保険料のしくみ',
    description: '給料から引かれる健康保険、厚生年金、雇用保険、介護保険、子ども・子育て支援金の料率と、何のための保険か。月給30万円の例で説明します。',
    lead: `月給30万円なら、毎月${yen(parts.reduce((a, p) => a + p.value, 0))}円。いちばん大きいのは厚生年金です。`,
    jsonLd: [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }],
    body: (
      <>
        <section className="doc__section">
          <Bars caption="月給30万円の人が毎月払う額（東京都・40歳未満）" rows={parts.map((p) => ({ ...p, show: `${yen(p.value)}円` }))} />
        </section>
        <Section title="それぞれ、何のための保険か">
          <ul className="cards">
            {[
              { Icon: HeartPulse, name: '健康保険', rate: '東京都は9.85%を会社と半分ずつ', text: '病院の窓口で払うのが、かかった医療費の3割などで済む。病気で休んだときの手当もある。' },
              { Icon: Umbrella, name: '厚生年金', rate: '18.3%を会社と半分ずつ', text: '老後の年金に上乗せされる。障害を負ったときや、亡くなったときの家族への年金もある。' },
              { Icon: Hammer, name: '雇用保険', rate: '本人は0.5%', text: '仕事を失ったとき、育児や介護で休むときに給付を受けられる。' },
              { Icon: HandHeart, name: '介護保険', rate: '1.62%を会社と半分ずつ', text: '40歳から64歳までの人が、健康保険と一緒に払う。' },
              { Icon: Baby, name: '子ども・子育て支援金', rate: '0.23%を会社と半分ずつ', text: '2026年4月に始まった。児童手当などの費用にあてられる。' },
            ].map((c) => (
              <li key={c.name}><c.Icon size={34} aria-hidden="true" /><strong>{c.name}</strong><b>{c.rate}</b><p>{c.text}</p></li>
            ))}
          </ul>
          {sources}
        </Section>
        <Section title="よくある質問"><FaqList faqs={faqs} /></Section>
      </>
    ),
  });
};

export const areaPages = (healthSources: ReactNode): PageSpec[] => [
  ...AREAS.filter((a) => AREA_COPY[a.path]).map(areaPage),
  zeikinHub(),
  ...categoryPages(),
  ...listPages(),
  shakaihokenPage(healthSources),
];

/** 既にあるページの本文の先頭に置く図 */
export const LEAD_FIGURES: Record<string, () => ReactNode> = {
  [P.KINRI_BANK_PATH]: () => <BankMap />,
  [`${P.KINRI_PATH}seisaku/`]: () => <PolicyChart />,
  [P.FURUSATO_PATH]: () => <FurusatoFlow limit={furusatoLimitFor(P.baseInput(Math.floor((500 * MAN) / 12)))} />,
};
