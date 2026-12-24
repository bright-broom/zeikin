/*
 * 就業者負担軽減支援金の目安。
 * 内閣官房「就業者負担軽減支援金に関する国会審議の状況等」（2026年12月9日）の政府案の数字で計算する。
 * 法律（2026年12月14日成立）には金額の定めがなく、正式な額は政令で決まる。決まったらここを直す。
 */

export type ShienkinPhase = 'first' | 'full';

/** first は 2027・2028年度の先行的導入、full は 2029年度からの本格導入 */
export const SHIENKIN_PHASES = {
  first: { fixed: 5_000, base: 25_000, child: 5_000, childAge: 16 },
  full: { fixed: 40_000, base: 100_000, child: 40_000, childAge: 19 },
} as const;

/** 給与収入（円）で示された線。floor は超える必要があり、ほかは境目の額 */
export const SHIENKIN_LINES = {
  floor: 560_000,
  fallFrom: 2_800_000,
  /** 子どもがいない人で 0円になる年収 */
  limit: 4_800_000,
  /** 社会保険料を年13万円ほど以上払う人が、満額に届く年収（就業促進特例加算）。加算がない人は 119万〜169万円で少しずつ増える */
  wallFrom: 1_120_000,
} as const;

export interface ShienkinInput {
  /** 支給される年の前年の給与収入（額面・円） */
  revenue: number;
  /** 扶養している子どもの人数（2027・2028年度は16歳未満、2029年度からは19歳未満） */
  children: number;
  /** 自分で健康保険・年金の保険料を払っているか。家族の扶養に入っている人は false */
  insured: boolean;
}

/** 1人あたりの年額（円）。1,000円未満は切り上げる（大綱）。対象にならない見込みのときは 0 */
export const calculateShienkin = ({ revenue, children, insured }: ShienkinInput, phase: ShienkinPhase): number => {
  const { fixed, base, child } = SHIENKIN_PHASES[phase];
  const L = SHIENKIN_LINES;
  // 家族の扶養に入っている人（第3号被保険者）は、保険料の負担の要件を満たさない（内閣府のFAQ 問2-33）
  if (!insured || revenue <= L.floor) return 0;
  const full = (revenue >= L.wallFrom ? base : fixed) + child * Math.max(0, Math.floor(children));
  // 子どもの加算を足した額が、支援基本額だけの場合と同じ率で減る
  const reduced = full - (base * Math.max(0, revenue - L.fallFrom)) / (L.limit - L.fallFrom);
  return reduced <= 0 ? 0 : Math.ceil(reduced / 1_000) * 1_000;
};

/** 0円になる年収（円）。子どもの人数で上がる */
export const shienkinLimit = (children: number, phase: ShienkinPhase): number => {
  const { base, child } = SHIENKIN_PHASES[phase];
  return SHIENKIN_LINES.fallFrom + ((base + child * children) * (SHIENKIN_LINES.limit - SHIENKIN_LINES.fallFrom)) / base;
};
