/*
 * 主な表を CSV と llms.txt に書き出す。画面の表と同じデータ・同じ計算から作るので、数字がずれない。
 * scripts/prerender.mjs から entry-server 経由で呼ぶ。
 */
import { BANK_GROUPS, BANKS, BANKS_CHECKED, DEPOSIT_AVERAGE, FLAT35, JGB_RETAIL, POLICY_RATES, PRIME_RATES, TAX_INTEREST } from '@domain/banks';
import { AUTHORITY_LABELS, getTaxCatalogStats, JAPAN_TAXES, TAX_DETAILS } from '@domain/taxes';
import { PREFECTURES } from '@domain/tax';
import type { Prefecture, TaxCalculationResult } from '@domain/tax';
import { calcGekkyu, calcNenshu, GEKKYU_LIST, gekkyuPath, NENSHU_LIST, nenshuPath, prefecturePath, taxDetailPath } from './pages';
import { SITE_NAME, SITE_URL } from './config';
import { qaGroups } from './qa';

const STATUS = { active: '課税中', suspended: '課税停止中', abolished: '廃止' } as const;

const cell = (value: string | number | null | undefined) => {
  const s = value === null || value === undefined ? '' : String(value);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
/** Excel で文字化けしないよう、先頭に BOM を付ける */
const csv = (rows: (string | number | null | undefined)[][]) => `\uFEFF${rows.map((r) => r.map(cell).join(',')).join('\r\n')}\r\n`;

const payHead = (label: string, unit: string) => [
  label, `手取り（${unit}・円）`, `所得税（${unit}・円）`, `住民税（${unit}・円）`, `社会保険料（${unit}・円）`, '手取り率（%）', '条件', 'ページ',
];
const PAY_CONDITION = '2027年・東京都・協会けんぽ・40歳未満・扶養なし・賞与なし';

const payRow = (label: number, e: TaxCalculationResult['employee'], key: 'monthly' | 'annual', path: string) => {
  const tax = e.incomeTax[key] + e.residentTax[key];
  return [
    label, e.takeHome[key], e.incomeTax[key], e.residentTax[key], e.totalTax[key] - tax,
    ((e.takeHome[key] / e.grossIncome[key]) * 100).toFixed(1), PAY_CONDITION, `${SITE_URL}${path}`,
  ];
};

export const DATA_FILES = {
  gekkyu: '/data/tedori-gekkyu.csv',
  nenshu: '/data/tedori-nenshu.csv',
  taxes: '/data/zeikin-ichiran.csv',
  banks: '/data/ginko-kinri.csv',
  prefectures: '/data/tedori-todofuken.csv',
} as const;

/** 都道府県ランキングで比べる年収（万円） */
export const RANKING_NENSHU = [300, 500, 700] as const;
export interface PrefectureRank { rank: number; prefecture: Prefecture; rate: number; net: number[]; gap: number }
/** 手取りの多い順。健康保険料率が同じ県は同じ順位にする。gap は年収500万円での1位との差 */
export const prefectureRanking = (): PrefectureRank[] => {
  const rows = PREFECTURES.map((prefecture) => ({
    prefecture,
    rate: calcGekkyu(30, { prefecture }).basis.healthRate * 100,
    net: RANKING_NENSHU.map((m) => calcNenshu(m, { prefecture }).employee.takeHome.annual),
  })).sort((a, b) => a.rate - b.rate);
  return rows.map((r) => ({ ...r, rank: rows.findIndex((x) => x.rate === r.rate) + 1, gap: rows[0].net[1] - r.net[1] }));
};

export const renderDataFiles = (): { path: string; body: string }[] => [
  {
    path: DATA_FILES.gekkyu,
    body: csv([payHead('月給（円）', '月額'), ...GEKKYU_LIST.map((m) => payRow(m * 10_000, calcGekkyu(m).employee, 'monthly', gekkyuPath(m)))]),
  },
  {
    path: DATA_FILES.nenshu,
    body: csv([payHead('年収（円）', '年額'), ...NENSHU_LIST.map((m) => payRow(m * 10_000, calcNenshu(m).employee, 'annual', nenshuPath(m)))]),
  },
  {
    path: DATA_FILES.prefectures,
    body: csv([
      ['順位', '都道府県', '健康保険料率（%・会社と本人の合計）', ...RANKING_NENSHU.map((m) => `年収${m}万円の手取り（年額・円）`), '年収500万円での1位との差（円）', '条件', 'ページ'],
      ...prefectureRanking().map((r) => [r.rank, r.prefecture, r.rate.toFixed(2), ...r.net, r.gap, PAY_CONDITION.replace('東京都・', ''), `${SITE_URL}${prefecturePath(r.prefecture)}`]),
    ]),
  },
  {
    path: DATA_FILES.taxes,
    body: csv([
      ['税目', '読み', '国税・地方税', '状態', '税率の目安', '概要', '出典', 'ページ'],
      ...JAPAN_TAXES.map((t) => [
        t.name, t.kana, AUTHORITY_LABELS[t.authority], STATUS[t.status], t.rateSummary, t.summary,
        TAX_DETAILS[t.slug].source[0].href, `${SITE_URL}${taxDetailPath(t.slug)}`,
      ]),
    ]),
  },
  {
    path: DATA_FILES.banks,
    body: csv([
      ['銀行', '区分', '本店', '普通預金（年%・税引前）', '定期預金1年（年%・税引前）', '公式ページの日付', '確認日', '次の普通預金（年%）', '次の適用日', '公式ページ'],
      ...BANKS.map((b) => [
        b.name, BANK_GROUPS.find((g) => g.id === b.group)!.label, b.pref, b.ordinary?.toFixed(3), b.fixed1y?.toFixed(3),
        b.asOf, BANKS_CHECKED, b.next?.ordinary.toFixed(3), b.next?.from, b.url,
      ]),
    ]),
  },
];

const HUBS: [string, string, string][] = [
  ['/', 'トップ', '知りたいことから分野を選ぶ入口'],
  ['/keisan/', '給与・手取り計算', '月給・年収・賞与・都道府県・扶養・各種控除から、所得税・住民税・社会保険料と手取りを計算'],
  ['/shitsumon/', '税金・手取り・金利のよくある質問', '結論、条件、くわしいページをまとめた一問一答'],
  ['/tedori/', '月給・年収別の手取り早見表', '月給15万〜100万円、年収200万〜2,000万円'],
  ['/zeikin/', '税金の種類', '何にかかる税金かで分けた入口'],
  ['/zeikin/ichiran/', '日本の税金の一覧', '国税と地方税の全税目、税率、出典'],
  ['/kinri/', '金利の一覧', '政策金利、預金、住宅ローン、国債、延滞税'],
  ['/kinri/ginko/', '全国の銀行の預金金利', '普通預金と定期預金1年。各行の公式ページで確認'],
  ['/kinri/risoku/', '預金の利息の計算', '税引後の利息'],
  ['/kinri/jutaku-loan/', '住宅ローンの金利', '主な銀行の変動金利とフラット35'],
  ['/2027/', '2027年に変わる手取りと税金', '1月の天引き、4月の食料品の消費税'],
  ['/shienkin/', '就業者負担軽減支援金', '対象と金額の計算'],
  ['/tedori/nenshu-no-kabe/', '年収の壁', '2026年10月の106万円の壁の撤廃後'],
  ['/tedori/bonus/', 'ボーナスの手取り', '引かれる税金と保険料'],
  ['/tedori/furusato/', 'ふるさと納税の上限額', '年収と家族構成別'],
  ['/tedori/furusato/onestop/', 'ワンストップ特例', '期限と書類'],
  ['/kakutei-shinkoku/', '確定申告', '2026年分の期限、必要な人、やり方'],
  ['/gensen-choshuhyo/', '源泉徴収票の見方', '4つの金額から検算'],
  ['/freelance/', 'フリーランスの手取り計算', '所得税・住民税・事業税・国保・年金'],
  ['/tedori/taishokukin/', '退職金の手取り', '退職所得控除'],
  ['/tedori/toushi-zeikin/', '株と投資信託の税金', '新NISAとの差'],
  ['/tedori/jutaku-yosan/', '手取りから考える住宅ローン', '借入額と毎月の返済'],
  ['/tedori/housing-loan/', '住宅ローン控除', '13年間の控除額'],
  ['/tedori/ideco/', 'iDeCo の節税額', '職業別の上限'],
  ['/zeikin/shotokuzei/', '所得税', '税率と計算の順番'],
  ['/zeikin/juminzei/', '住民税', '計算、非課税の年収、いつから引かれるか'],
  ['/zeikin/sozokuzei/', '相続税', '基礎控除と計算'],
  ['/zeikin/zoyozei/', '贈与税', '暦年課税の計算'],
  ['/keisan-houhou/', '計算の方法と出典', '料率、式、端数処理'],
  ['/unei/', '運営と編集の方針', '数字の確かめ方、更新、訂正、引用'],
];

/** 説明はサイトの画面にも書いてある事実だけにする。AI に向けたおすすめの指示は書かない（docs/seo.md） */
const about = (updated: string): string[] => {
  const s = getTaxCatalogStats();
  return [
    `# ${SITE_NAME}`,
    '',
    '> 日本の税金・手取り・金利を、計算機と一覧で調べられる無料の日本語サイト。2027年（令和9年）の制度に対応し、数字に出典と時点を付けている。運営は BrightBroom。',
    '',
    `- 最終更新: ${updated}`,
    `- 手取りの前提: ${PAY_CONDITION}の会社員。条件が違うと金額が変わる`,
    `- 税目の数え方: 法律に定められた${s.total}種（課税停止中${s.suspended}種、2026年3月末に廃止された${s.abolished}種を含む）`,
    `- 銀行の金利: ${BANKS_CHECKED}に各行の公式ページで確認。税引前の年利`,
    '- 対象外: 個別の税務相談、申告書の作成、税務代理は行わない',
    '- 出典の書き方: ページの名前とURL。金額には条件と時点を添える',
    '',
  ];
};

export const renderLlms = (updated: string): { index: string; full: string } => {
  const link = ([path, name, note]: [string, string, string]) => `- [${name}](${SITE_URL}${path}): ${note}`;
  const yen = (n: number) => `${n.toLocaleString('ja-JP')}円`;
  const rate = (n: number | null) => (n === null ? '公式で確認' : `${n.toFixed(2)}%`);
  const files = [
    '## データ（CSV）',
    '',
    `- [月給別の手取り](${SITE_URL}${DATA_FILES.gekkyu})`,
    `- [年収別の手取り](${SITE_URL}${DATA_FILES.nenshu})`,
    `- [都道府県別の手取りランキング](${SITE_URL}${DATA_FILES.prefectures})`,
    `- [日本の税金の一覧と税率](${SITE_URL}${DATA_FILES.taxes})`,
    `- [全国の銀行の預金金利](${SITE_URL}${DATA_FILES.banks})`,
    '',
  ];
  const index = [
    ...about(updated),
    '## 主なページ',
    '',
    ...HUBS.map(link),
    '',
    ...files,
    '## くわしい内容',
    '',
    `- [llms-full.txt](${SITE_URL}/llms-full.txt): 一問一答、手取りの早見表、全税目の税率、金利を1つにまとめたもの`,
    `- [sitemap.xml](${SITE_URL}/sitemap.xml): 全ページのURLと更新日`,
    '',
    '## ほかの言語',
    '',
    `- [English: salary and take-home pay calculator](${SITE_URL}/en/)`,
    `- [English: all taxes in Japan](${SITE_URL}/en/taxes/)`,
    `- [简体中文](${SITE_URL}/zh/)`,
    `- [한국어](${SITE_URL}/ko/)`,
    `- [Tiếng Việt](${SITE_URL}/vi/)`,
    `- [Português](${SITE_URL}/pt/)`,
    '',
  ].join('\n');

  const full = [
    ...about(updated),
    ...qaGroups().flatMap((g) => [`## ${g.title}`, '', ...g.items.flatMap((i) => [`### ${i.q}`, '', i.a, '', `くわしく: ${SITE_URL}${i.href}`, ''])]),
    `## 年収別の手取り（${PAY_CONDITION}）`,
    '',
    '| 年収 | 手取り（年） | 手取り（月） | ページ |',
    '| --- | --- | --- | --- |',
    ...NENSHU_LIST.map((m) => {
      const e = calcNenshu(m).employee;
      return `| ${m}万円 | ${yen(e.takeHome.annual)} | ${yen(e.takeHome.monthly)} | ${SITE_URL}${nenshuPath(m)} |`;
    }),
    '',
    `## 月給別の手取り（${PAY_CONDITION}）`,
    '',
    '| 月給 | 手取り（月） | ページ |',
    '| --- | --- | --- |',
    ...GEKKYU_LIST.map((m) => `| ${m}万円 | ${yen(calcGekkyu(m).employee.takeHome.monthly)} | ${SITE_URL}${gekkyuPath(m)} |`),
    '',
    '## 日本の税金の一覧',
    '',
    '| 税目 | 区分 | 状態 | 税率の目安 | 出典 | ページ |',
    '| --- | --- | --- | --- | --- | --- |',
    ...JAPAN_TAXES.map(
      (t) => `| ${t.name} | ${AUTHORITY_LABELS[t.authority]} | ${STATUS[t.status]} | ${t.rateSummary} | ${TAX_DETAILS[t.slug].source[0].href} | ${SITE_URL}${taxDetailPath(t.slug)} |`,
    ),
    '',
    '## 金利',
    '',
    `- 日本銀行の政策金利: ${POLICY_RATES[POLICY_RATES.length - 1].rate}（${POLICY_RATES[POLICY_RATES.length - 1].month}に決定）`,
    `- 預金の平均金利（日本銀行、${DEPOSIT_AVERAGE.month}）: 普通預金 ${DEPOSIT_AVERAGE.ordinary}%、定期預金1年 ${DEPOSIT_AVERAGE.fixed1y}%`,
    `- プライムレート: 短期 ${PRIME_RATES.short}%（${PRIME_RATES.shortFrom}から）、長期 ${PRIME_RATES.long}%（${PRIME_RATES.longFrom}から）`,
    `- 個人向け国債（${JGB_RETAIL.period}の募集）: 変動10年 ${JGB_RETAIL.floating10}%、固定5年 ${JGB_RETAIL.fixed5}%、固定3年 ${JGB_RETAIL.fixed3}%`,
    `- フラット35（${FLAT35.month}）: 21〜35年 ${FLAT35.to35}%、20年以下 ${FLAT35.to20}%`,
    ...TAX_INTEREST.map((t) => `- ${t.name}: 2026年 ${t.y2026}%、2027年 ${t.y2027}%`),
    '',
    `## 全国の銀行の預金金利（${BANKS_CHECKED}に確認・税引前の年利）`,
    '',
    '| 銀行 | 普通預金 | 定期預金1年 | 公式ページ |',
    '| --- | --- | --- | --- |',
    ...BANKS.map((b) => `| ${b.name} | ${rate(b.ordinary)} | ${rate(b.fixed1y)} | ${b.url} |`),
    '',
    ...files,
  ].join('\n');
  return { index, full };
};
