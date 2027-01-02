/*
 * 給与の分布（国税庁の統計）と、その中での年収の位置。
 * 統計の値は毎年9月末に新しくなる。このファイルだけを直せば、計算機・平均年収のページ・順位チェックに反映される。
 */

/**
 * 給与階級別の人数（千人）。1年を通じて勤務した給与所得者・男女計。
 * 国税庁「令和7年分 民間給与実態統計調査」第16表（2026年9月公表）
 */
export const SALARY_CLASSES: readonly { over: number; upTo: number | null; people: number }[] = [
  { over: 0, upTo: 100, people: 3703 },
  { over: 100, upTo: 200, people: 5825 },
  { over: 200, upTo: 300, people: 6746 },
  { over: 300, upTo: 400, people: 7987 },
  { over: 400, upTo: 500, people: 7918 },
  { over: 500, upTo: 600, people: 6145 },
  { over: 600, upTo: 700, people: 4035 },
  { over: 700, upTo: 800, people: 2777 },
  { over: 800, upTo: 900, people: 1834 },
  { over: 900, upTo: 1000, people: 1266 },
  { over: 1000, upTo: 1500, people: 2422 },
  { over: 1500, upTo: 2000, people: 610 },
  { over: 2000, upTo: 2500, people: 167 },
  { over: 2500, upTo: null, people: 196 },
];

/** 平均給与（万円）。同じ調査の第8表 */
export const AVERAGE_SALARY = { all: 487, regular: 559 } as const;

export const SALARY_SURVEY = {
  href: 'https://www.nta.go.jp/publication/statistics/kokuzeicho/minkan2025/minkan.htm',
  label: '国税庁「令和7年分 民間給与実態統計調査」',
} as const;

/** 年齢ごとの平均年収（万円）。同じ調査の第14図。[年齢, 計, 男, 女] */
export const SALARY_BY_AGE = [
  ['20〜24歳', 280, 294, 265], ['25〜29歳', 425, 460, 383], ['30〜34歳', 462, 529, 376], ['35〜39歳', 503, 598, 362],
  ['40〜44歳', 531, 648, 370], ['45〜49歳', 550, 683, 377], ['50〜54歳', 568, 715, 376], ['55〜59歳', 573, 734, 357], ['60〜64歳', 481, 613, 307],
] as const;

const TOTAL = SALARY_CLASSES.reduce((sum, c) => sum + c.people, 0);
const percent = (people: number) => Math.round((people / TOTAL) * 1000) / 10;

const classLabel = ({ over, upTo }: { over: number; upTo: number | null }) =>
  upTo === null
    ? `${over.toLocaleString('ja-JP')}万円超`
    : over === 0
      ? `${upTo}万円以下`
      : `${over.toLocaleString('ja-JP')}万円超〜${upTo.toLocaleString('ja-JP')}万円`;

export interface SalaryRank {
  index: number;
  label: string;
  /** 同じ階級の人の割合（%） */
  share: number;
  /** その階級より多い人の割合（%） */
  above: number;
}

/** 年収（円）がどの階級に入り、それより多い人が何%いるか */
export const salaryRank = (annual: number): SalaryRank => {
  // 月給から年収を出すと 12で割った端数で数円足りなくなるため、100円未満の差はそろえる
  const man = Math.round(annual / 100) / 100;
  const found = SALARY_CLASSES.findIndex((c) => c.upTo === null || man <= c.upTo);
  const index = found === -1 ? SALARY_CLASSES.length - 1 : found;
  return {
    index,
    label: classLabel(SALARY_CLASSES[index]),
    share: percent(SALARY_CLASSES[index].people),
    above: percent(SALARY_CLASSES.slice(index + 1).reduce((sum, c) => sum + c.people, 0)),
  };
};

export const classShares = SALARY_CLASSES.map((c) => ({ label: classLabel(c), share: percent(c.people) }));

/**
 * 年収（万円）より多い人の割合（%）の目安。統計は100万円ごとなどの階級でしか分からないので、階級の中は均等に散らばっているとみなす。
 * いちばん上の階級（上限がない）は、中の位置が分からないので、その階級の割合を返す。
 */
export const topShare = (man: number): number => {
  const i = SALARY_CLASSES.findIndex((c) => c.upTo === null || man <= c.upTo);
  const { over, upTo, people } = SALARY_CLASSES[i];
  const higher = SALARY_CLASSES.slice(i + 1).reduce((sum, c) => sum + c.people, 0);
  const inside = upTo === null ? 1 : (upTo - Math.max(over, man)) / (upTo - over);
  return ((higher + people * inside) / TOTAL) * 100;
};

/** 年収の多い順に100人を並べたとき、前から何番目か（1〜100） */
export const placeIn100 = (man: number): number => Math.min(100, Math.max(1, Math.round(topShare(man))));

/** 上位 percent% に入る年収の目安（万円）。10万円単位に丸める */
export const incomeForTop = (percent: number): number => {
  let higher = 0;
  const target = (percent / 100) * TOTAL;
  for (let i = SALARY_CLASSES.length - 1; i >= 0; i -= 1) {
    const { over, upTo, people } = SALARY_CLASSES[i];
    if (higher + people >= target) {
      if (upTo === null) return over;
      return Math.round((upTo - ((target - higher) / people) * (upTo - over)) / 10) * 10;
    }
    higher += people;
  }
  return 0;
};
