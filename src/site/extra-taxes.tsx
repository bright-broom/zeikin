/*
 * 税目のページ（/zeikin/<slug>/）に足す「使う量ごとの額」。1つあたりの税率は domain/taxes/details.ts の答えと同じ。
 * 税率が変わったら、details.ts と一緒に直す。
 */
import type { ReactNode } from 'react';
import { MAN } from '@domain/tax';
import { formatYen as yen } from '@utils';
import { LinkList, Section } from './blocks';
import { NumTable } from './guide';
import * as P from './pages';

const en = (n: number) => `${yen(Math.round(n))}円`;
const manYen = (n: number) => `${yen(n / MAN)}万円`;
const floor100 = (n: number) => Math.floor(n / 100) * 100;

/** 量 × 1つあたりの額 */
const by = (amounts: readonly number[], unit: string, cols: readonly number[]): ReactNode[][] =>
  amounts.map((a) => [`${yen(a)}${unit}`, ...cols.map((c) => en(a * c))]);

interface Example {
  title: string;
  caption: string;
  head: string[];
  rows: ReactNode[][];
  note: ReactNode;
  links?: { href: string; label: string }[];
}

const FUEL_LINKS = [
  { href: P.taxDetailPath('jidosha-juryozei'), label: '車検で納める自動車重量税' },
  { href: P.taxDetailPath('jidoshazei-shubetsuwari'), label: '毎年納める自動車税' },
  { href: P.CAR_TAXES_PATH, label: '車にかかる税金の全体' },
];
const TOBACCO_LINKS = [{ href: P.taxDetailPath('tabakozei'), label: '1箱にかかるたばこの税金の内訳' }];
const COMPANY_LINKS = [{ href: P.taxDetailPath('hojinzei'), label: '法人税の税率と計算' }];
const TONS = [1_000, 10_000, 50_000];
const CORP = [50, 100, 300, 600, 1_000].map((n) => n * MAN);
const tobacco = (perPack: number): ReactNode[][] => [['1日1箱', 365], ['2日に1箱', 182.5], ['週に1箱', 52]].map(([label, n]) => [label as string, en((n as number) * perPack), en((n as number) * 304.88)]);
const TOBACCO_HEAD = ['吸う量', 'この税金', 'たばこの税金の合計'];

const EXAMPLES: Record<string, Example> = {
  kihatsuyuzei: {
    title: '給油の量ごとの額',
    caption: '値段に含まれる税金（1リットル24.3円と4.4円）',
    head: ['給油の量', '揮発油税', '地方揮発油税を足した額'],
    rows: by([30, 50, 600, 1_000], 'リットル', [24.3, 28.7]),
    note: '1か月に50リットル入れると、1年で600リットルです。ガソリンの消費税は、この税金を含めた値段にかかります。',
    links: FUEL_LINKS,
  },
  'chiho-kihatsuyuzei': {
    title: '給油の量ごとの額',
    caption: '値段に含まれる税金（1リットル4.4円）',
    head: ['給油の量', '地方揮発油税', '揮発油税を足した額'],
    rows: by([30, 50, 600, 1_000], 'リットル', [4.4, 28.7]),
    note: '別に払う手続きはありません。製造や輸入をする会社が、揮発油税と一緒に納めます。',
    links: FUEL_LINKS,
  },
  'keiyu-hikitorizei': {
    title: '給油の量ごとの額',
    caption: '1リットル15円。右は廃止前の32.1円で計算した額',
    head: ['給油の量', 'いまの額', '2026年3月までの額'],
    rows: by([50, 100, 600, 2_000], 'リットル', [15, 32.1]),
    note: 'ガソリンの税金と違い、軽油引取税の分には消費税がかかりません。領収書に分けて書かれます。',
    links: FUEL_LINKS,
  },
  sekiyugasuzei: {
    title: '入れる量ごとの額',
    caption: '1kgあたり17.5円',
    head: ['LPガスの量', '石油ガス税'],
    rows: by([20, 40, 500, 5_000], 'kg', [17.5]),
    note: 'ガスを入れるスタンドが国に納め、値段に含めて受け取ります。運転する人が申告することはありません。',
    links: FUEL_LINKS,
  },
  'jidosha-juryozei': {
    title: '車の重さごとの額',
    caption: '自家用の乗用車。エコカー減税と、古い車の割増しがない場合',
    head: ['車の重さ', '1年分', '車検（2年分）', '新車（3年分）'],
    rows: [['1トン以下', 2], ['1.5トン以下', 3], ['2トン以下', 4], ['2.5トン以下', 5], ['3トン以下', 6]].map(([label, n]) => [label as string, ...[1, 2, 3].map((y) => en(4_100 * (n as number) * y))]),
    note: '車の重さは、車検証の「車両重量」で確かめます。人や荷物を含む「車両総重量」ではありません。',
    links: [FUEL_LINKS[1]],
  },
  'keijidoshazei-shubetsuwari': {
    title: '車とバイクの種類ごとの額',
    caption: '1年分の標準の額（自家用）',
    head: ['種類', '1年の額'],
    rows: [['原付 50cc以下', 2_000], ['原付 90cc超125cc以下', 2_400], ['バイク 125cc超250cc以下', 3_600], ['バイク 250cc超', 6_000], ['軽トラックなどの貨物', 5_000], ['軽の乗用車', 10_800], ['軽の乗用車（13年を過ぎたもの）', 12_900]].map(([l, n]) => [l as string, en(n as number)]),
    note: '4月2日以後に手放しても、その年度の分は戻りません。乗らなくなったバイクは、3月中に廃車の手続きをすると、次の年度からかからなくなります。',
    links: FUEL_LINKS,
  },
  nyutozei: {
    title: '人数と泊数ごとの額',
    caption: '1人1日150円で、1泊を1日と数える場合',
    head: ['人数', '1泊', '2泊', '3泊'],
    rows: [1, 2, 4].map((p) => [`${p}人`, ...[1, 2, 3].map((n) => en(150 * p * n))]),
    note: '子どもの分や日帰りの分を、免除したり安くしたりする市町村もあります。宿泊税のある地域では、入湯税とは別にかかります。',
  },
  'golf-riyozei': {
    title: '回数ごとの額',
    caption: '1人1回あたり。標準の800円と、上限の1,200円の場合',
    head: ['回数', '800円のコース', '1,200円のコース'],
    rows: by([1, 12, 24, 50], '回', [800, 1_200]),
    note: 'プレー代と一緒に、ゴルフ場で払います。70歳以上などで対象から外れるときは、年齢の分かるものを受付で見せます。',
  },
  'kokusai-kanko-ryokakuzei': {
    title: '人数と回数ごとの額',
    caption: '1人1回の出国につき3,000円',
    head: ['出国する人（2歳以上）', '1回', '2回', '4回'],
    rows: [1, 2, 3, 4].map((p) => [`${p}人`, ...[1, 2, 4].map((n) => en(3_000 * p * n))]),
    note: '国内の旅行にはかかりません。海外の空港でかかる税金や使用料は、これとは別です。',
  },
  'dengen-kaihatsu-sokushinzei': {
    title: '電気の量ごとの額',
    caption: '電気料金に含まれる額（1,000kWhあたり375円）',
    head: ['1か月の電気', '1か月', '1年'],
    rows: [200, 300, 400, 600].map((k) => [`${k}kWh`, en(k * 0.375), en(k * 0.375 * 12)]),
    note: '検針票や請求書に、この税金の行はありません。電気を送る会社が払う費用として、料金に入っています。',
  },
  'sekiyu-sekitanzei': {
    title: '燃料の量ごとの額',
    caption: '輸入や採取のときにかかる額',
    head: ['燃料', '1単位の額', '100単位の額'],
    rows: [['原油・石油製品（1キロリットル）', 2_800], ['天然ガスなど（1トン）', 1_860], ['石炭（1トン）', 1_370]].map(([l, n]) => [l as string, en(n as number), en((n as number) * 100)]),
    note: '原油なら1リットルあたり2.8円です。ガソリン、灯油、電気、ガスの値段に、少しずつ含まれています。',
    links: [{ href: P.taxDetailPath('kihatsuyuzei'), label: 'ガソリンの税金' }],
  },
  'tabako-tokubetsuzei': { title: '吸う量ごとの1年の額', caption: '20本入りの紙巻きたばこ', head: TOBACCO_HEAD, rows: tobacco(16.4), note: '右の合計は、国のたばこ税、道府県と市町村のたばこ税を足した額です。消費税は別にかかります。', links: TOBACCO_LINKS },
  'dofuken-tabakozei': { title: '吸う量ごとの1年の額', caption: '20本入りの紙巻きたばこ', head: TOBACCO_HEAD, rows: tobacco(21.4), note: '税金は、たばこを売った店のある都道府県に入ります。買う人の住所は関係ありません。', links: TOBACCO_LINKS },
  'shichoson-tabakozei': { title: '吸う量ごとの1年の額', caption: '20本入りの紙巻きたばこ', head: TOBACCO_HEAD, rows: tobacco(131.04), note: '税金は、たばこを売った店のある市区町村に入ります。買う人の住所は関係ありません。', links: TOBACCO_LINKS },
  'chiho-hojinzei': {
    title: '法人税の額ごとの額',
    caption: '法人税の10.3%。100円未満は切り捨て',
    head: ['法人税', '地方法人税', '合わせた額'],
    rows: CORP.map((c) => [manYen(c), en(floor100(c * 0.103)), en(c + floor100(c * 0.103))]),
    note: '赤字で法人税が0円の年は、地方法人税も0円です。',
    links: COMPANY_LINKS,
  },
  'tokubetsu-hojin-jigyozei': {
    title: '法人事業税の額ごとの額',
    caption: '資本金1億円以下の普通法人（37%）。100円未満は切り捨て',
    head: ['法人事業税（標準税率）', '特別法人事業税', '合わせた額'],
    rows: [5, 10, 30, 50, 100].map((n) => n * MAN).map((c) => [manYen(c), en(floor100(c * 0.37)), en(c + floor100(c * 0.37))]),
    note: '納めるときは、都道府県に法人事業税と一緒に申告します。国の税金ですが、税務署には出しません。',
    links: COMPANY_LINKS,
  },
  'boei-tokubetsu-hojinzei': {
    title: '法人税の額ごとの額',
    caption: '（法人税−500万円）×4%',
    head: ['法人税', '防衛特別法人税'],
    rows: [300, 500, 600, 1_000, 5_000].map((n) => n * MAN).map((c) => [manYen(c), en(Math.max(0, c - 500 * MAN) * 0.04)]),
    note: '法人税が500万円以下で納める額が0円でも、法人税の申告書と一緒に申告書を出します。',
    links: COMPANY_LINKS,
  },
  jigyoshozei: {
    title: '広さと給与ごとの額',
    caption: '面積の分（1平方メートル600円）と、給与の分（0.25%）',
    head: ['床面積', '面積の分', '給与総額', '給与の分'],
    rows: [[1_500, 3], [3_000, 5], [5_000, 10]].map(([m, o]) => [`${yen(m)}平方メートル`, en(m * 600), `${o}億円`, en(o * 1e8 * 0.0025)]),
    note: '面積の分と給与の分は、かかるかどうかを別々に判定します。両方の条件に当てはまれば、合計を納めます。',
    links: COMPANY_LINKS,
  },
  tonzei: {
    title: '船の大きさごとの額',
    caption: '1回の入港で納める場合と、1年分をまとめて納める場合',
    head: ['純トン数', '1回', '1年分'],
    rows: by(TONS, 'トン', [16, 48]),
    note: '同じ港に年4回以上入る船なら、1年分をまとめて納めるほうが少なくなります。',
    links: [{ href: P.taxDetailPath('tokubetsu-tonzei'), label: '一緒に納める特別とん税' }],
  },
  'tokubetsu-tonzei': {
    title: '船の大きさごとの額',
    caption: '1回の入港で納める場合と、1年分をまとめて納める場合',
    head: ['純トン数', '1回', '1年分'],
    rows: by(TONS, 'トン', [20, 60]),
    note: '同じ港に年4回以上入る船なら、1年分をまとめて納めるほうが少なくなります。',
    links: [{ href: P.taxDetailPath('tonzei'), label: '一緒に納めるとん税' }],
  },
  kanzei: {
    title: '関税と消費税の計算の例',
    caption: '関税率10%、消費税10%の品物を輸入した場合',
    head: ['関税のもとになる額', '関税', '消費税', '税金の合計'],
    rows: [30_000, 50_000, 100_000].map((v) => [en(v), en(v * 0.1), en(v * 1.1 * 0.1), en(v * 0.1 + v * 0.11)]),
    note: '消費税は、関税を足した額にかかります。関税率は品物ごとに違うので、税関の「実行関税率表」で確かめます。通関の手数料を配送会社に払うこともあります。',
    links: [{ href: P.taxDetailPath('shohizei'), label: '消費税の計算' }],
  },
  'shinrin-kankyozei': {
    title: '住民税の均等割と合わせた額',
    caption: '1人が1年に納める標準の額',
    head: ['内訳', '額'],
    rows: [['森林環境税（国税）', en(1_000)], ['道府県民税の均等割', en(1_000)], ['市町村民税の均等割', en(3_000)], ['合計', en(5_000)]],
    note: '住民税の均等割がかからない人は、森林環境税もかかりません。独自の森林の税金を均等割に足している府県では、合計が数百円ほど高くなります。',
    links: [{ href: `${P.JUMINZEI_PATH}hikazei/`, label: '住民税がかからない年収' }],
  },
  kosanzei: {
    title: '鉱物の価格ごとの額',
    caption: '1か月に掘った鉱物の価格と、標準の税率',
    head: ['1か月の価格', '税率', '鉱産税'],
    rows: [[100, 0.007], [200, 0.007], [500, 0.01], [1_000, 0.01]].map(([m, r]) => [`${yen(m)}万円`, `${(r * 100).toFixed(1)}%`, en(m * MAN * r)]),
    note: '石灰石などを掘る会社が、月ごとに計算して、鉱山のある市町村に納めます。',
  },
};

export const TAX_EXTRA: Record<string, () => ReactNode> = Object.fromEntries(
  Object.entries(EXAMPLES).map(([slug, e]) => [
    P.taxDetailPath(slug),
    () => (
      <Section title={e.title}>
        <NumTable caption={e.caption} head={e.head} rows={e.rows} total={slug === 'shinrin-kankyozei'} />
        <p>{e.note}</p>
        {e.links && <LinkList items={e.links} />}
      </Section>
    ),
  ]),
);
