import type { PageSpec } from './content/types';
import * as P from './pages';
import type { Prefecture } from '@domain/tax';

/*
 * 検索エンジンに登録してもらうページを決める。
 * 金額別・都道府県別のページは数字のほかがほぼ同じなので、よく探される代表だけを登録の対象にし、
 * 残りは noindex,follow にしてサイトマップから外す。ページ自体は残るので、サイトの中からは今までどおり開ける。
 * Search Console で代表のページが登録され、表示が増えてきたら、ここのリストを少しずつ広げる（docs/seo.md）。
 */
const GEKKYU = [15, 18, 20, 22, 25, 28, 30, 35, 40, 45, 50, 60, 70, 80, 100];
const NENSHU = [200, 300, 400, 500, 600, 700, 800, 900, 1000, 1200, 1500, 2000];
const TEDORI = [15, 20, 25, 30, 35, 40, 50];
const FURUSATO = [300, 400, 500, 600, 700, 800, 1000, 1500];
const BONUS = [20, 30, 50, 100];
const JIKYU = [1000, 1200, 1500, 2000];
const FAMILY = [500, 1000];
const FREELANCE = [500, 1000];
const FUKUGYO = [20, 50, 100];
const EN_SALARY: readonly number[] = [4, 5, 6, 8, 10];
const PREFECTURES: Prefecture[] = ['北海道', '東京都', '神奈川県', '埼玉県', '千葉県', '愛知県', '大阪府', '兵庫県', '福岡県'];

interface Group {
  /** ページの終わりに並べるときの見出し */
  title: string;
  /** すべてのページ */
  all: string[];
  /** 登録の対象にするページ。文字は9文字までにすると、絵のない短い並びになる */
  listed: { href: string; label: string }[];
}
const group = <T extends string | number>(title: string, all: readonly T[], keep: readonly T[], path: (v: T) => string, label: (v: T) => string): Group => ({
  title,
  all: all.map(path),
  listed: all.filter((v) => keep.includes(v)).map((v) => ({ href: path(v), label: label(v) })),
});
const man = (n: number) => `${n.toLocaleString('ja-JP')}万円`;
const prefecture = (name: Prefecture) => (name === '北海道' ? name : name.slice(0, -1));

const buildGroups = (furusatoList: readonly number[], prefectures: readonly Prefecture[]): Group[] => [
  group('よく調べられる月給の手取り', P.GEKKYU_LIST, GEKKYU, P.gekkyuPath, man),
  group('よく調べられる年収の手取り', P.NENSHU_LIST, NENSHU, P.nenshuPath, man),
  group('よく調べられる手取りの額面', P.TEDORI_LIST, TEDORI, P.tedoriPath, man),
  group('よく調べられる年収のふるさと納税', furusatoList, FURUSATO, P.furusatoNenshuPath, man),
  group<number>('よく調べられるボーナスの手取り', P.BONUS_AMOUNT_LIST, BONUS, P.bonusAmountPath, man),
  group<number>('よく調べられる時給の手取り', P.JIKYU_LIST, JIKYU, P.jikyuPath, (n) => `${n.toLocaleString('ja-JP')}円`),
  group<number>('よく調べられる年収の家族別の手取り', P.FAMILY_NENSHU_LIST, FAMILY, P.familyNenshuPath, man),
  group<number>('よく調べられる年商の手取り', P.FREELANCE_NENSHO_LIST, FREELANCE, P.freelanceNenshoPath, man),
  group<number>('よく調べられる年商の青色申告', P.FREELANCE_NENSHO_LIST, FREELANCE, P.aoiroPath, man),
  group<number>('よく調べられる副業の所得', P.FUKUGYO_SHOTOKU_LIST, FUKUGYO, P.kakuteiFukugyoPath, man),
  group('よく調べられる都道府県の手取り', prefectures, PREFECTURES, P.prefecturePath, prefecture),
];

export const buildUnlisted = (furusatoList: readonly number[], prefectures: readonly Prefecture[]): Set<string> =>
  new Set([
    ...buildGroups(furusatoList, prefectures).flatMap((g) => {
      const keep = new Set(g.listed.map((l) => l.href));
      return g.all.filter((path) => !keep.has(path));
    }),
    // 外国語の金額別ページは、計算機をその言語にした（2027-01-02）。まず英語の代表だけを登録の対象にする
    ...P.EN_SALARY_LIST.flatMap((n) => [...(EN_SALARY.includes(n) ? [] : [P.enSalaryPath(n)]), P.zhSalaryPath(n), P.koSalaryPath(n)]),
  ]);

/**
 * 金額・都道府県のページの終わりに並べる、同じ種類の代表のページ。
 * 代表どうしをつながないと、一覧からの1本しかリンクがないページができ、検索エンジンに見つけてもらいにくい。
 */
export const buildPeers = (furusatoList: readonly number[], prefectures: readonly Prefecture[]): Map<string, Pick<Group, 'title' | 'listed'>> =>
  new Map(
    buildGroups(furusatoList, prefectures).flatMap((g) =>
      g.all.map((path) => [path, { title: g.title, listed: g.listed.filter((l) => l.href !== path) }] as const),
    ),
  );

/** ほかの言語のページが登録の対象でないときは、言語の対応（hreflang）を出さない */
export const listedAlternates = (alternates: PageSpec['alternates'], unlisted: Set<string>): PageSpec['alternates'] =>
  alternates && Object.values(alternates).some((path) => path && unlisted.has(path)) ? undefined : alternates;
