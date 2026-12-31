import type { PageSpec } from './content/types';
import * as P from './pages';
import type { Prefecture } from '@domain/tax';

/*
 * 検索エンジンに登録してもらうページを決める。
 * 金額別・都道府県別のページは数字のほかがほぼ同じなので、よく探される代表だけを登録の対象にし、
 * 残りは noindex,follow にしてサイトマップから外す。ページ自体は残るので、サイトの中からは今までどおり開ける。
 * Search Console で代表のページが登録され、表示が増えてきたら、ここのリストを少しずつ広げる（docs/seo.md）。
 */
const among = <T>(all: readonly T[], keep: readonly T[]) => all.filter((v) => !keep.includes(v));

const GEKKYU = [15, 18, 20, 22, 25, 28, 30, 35, 40, 45, 50, 60, 70, 80, 100];
const NENSHU = [200, 300, 400, 500, 600, 700, 800, 900, 1000, 1200, 1500, 2000];
const TEDORI = [15, 20, 25, 30, 35, 40, 50];
const FURUSATO = [300, 400, 500, 600, 700, 800, 1000, 1500];
const BONUS = [20, 30, 50, 100];
const JIKYU = [1000, 1200, 1500, 2000];
const FAMILY = [500, 1000];
const FREELANCE = [500, 1000];
const FUKUGYO = [20, 50, 100];
const PREFECTURES: Prefecture[] = ['北海道', '東京都', '神奈川県', '埼玉県', '千葉県', '愛知県', '大阪府', '兵庫県', '福岡県'];

export const buildUnlisted = (furusatoList: readonly number[], prefectures: readonly Prefecture[]): Set<string> =>
  new Set([
    // 試作のページ。公開を決めたら、ここから外して tree.ts に足す
    P.NAVI_PATH,
    ...among(P.GEKKYU_LIST, GEKKYU).map(P.gekkyuPath),
    ...among(P.NENSHU_LIST, NENSHU).map(P.nenshuPath),
    ...among(P.TEDORI_LIST, TEDORI).map(P.tedoriPath),
    ...among(furusatoList, FURUSATO).map(P.furusatoNenshuPath),
    ...among<number>(P.BONUS_AMOUNT_LIST, BONUS).map(P.bonusAmountPath),
    ...among<number>(P.JIKYU_LIST, JIKYU).map(P.jikyuPath),
    ...among<number>(P.FAMILY_NENSHU_LIST, FAMILY).map(P.familyNenshuPath),
    ...among<number>(P.FREELANCE_NENSHO_LIST, FREELANCE).flatMap((n) => [P.freelanceNenshoPath(n), P.aoiroPath(n)]),
    ...among<number>(P.FUKUGYO_SHOTOKU_LIST, FUKUGYO).map(P.kakuteiFukugyoPath),
    ...among(prefectures, PREFECTURES).map(P.prefecturePath),
    // 外国語の金額別ページは、計算機の表示がまだ日本語のまま。各言語の入口だけを登録の対象にする
    ...P.EN_SALARY_LIST.flatMap((n) => [P.enSalaryPath(n), P.zhSalaryPath(n), P.koSalaryPath(n)]),
  ]);

/** ほかの言語のページが登録の対象でないときは、言語の対応（hreflang）を出さない */
export const listedAlternates = (alternates: PageSpec['alternates'], unlisted: Set<string>): PageSpec['alternates'] =>
  alternates && Object.values(alternates).some((path) => path && unlisted.has(path)) ? undefined : alternates;
