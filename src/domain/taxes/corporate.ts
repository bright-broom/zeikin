/*
 * 法人にかかる国税（法人税・地方法人税・防衛特別法人税）。2026年4月1日以後に始まる事業年度、12か月決算。
 * 税額控除・留保金課税・グループ通算は考えない。住民税と事業税は自治体で違うため入れない。
 */
const floorTo = (value: number, unit: number) => Math.floor(value / unit) * unit;

export interface CorporateTaxResult {
  corporate: number;
  /** 地方法人税（法人税額の 10.3%） */
  local: number;
  /** 防衛特別法人税（法人税額から年500万円を引いた額の 4%） */
  defense: number;
  total: number;
}

/** small は資本金1億円以下などの中小法人。年800万円以下の部分が 15%（所得が年10億円を超える年度は 17%） */
export const calculateCorporateTax = (profit: number, small = true): CorporateTaxResult => {
  const income = floorTo(Math.max(0, profit), 1_000);
  const lowRate = income > 1_000_000_000 ? 0.17 : 0.15;
  const raw = small ? Math.min(income, 8_000_000) * lowRate + Math.max(0, income - 8_000_000) * 0.232 : income * 0.232;
  const base = floorTo(Math.round(raw), 1_000);
  const corporate = floorTo(Math.round(raw), 100);
  const local = floorTo(Math.round(base * 0.103), 100);
  const defense = floorTo(Math.round(Math.max(0, base - 5_000_000) * 0.04), 100);
  return { corporate, local, defense, total: corporate + local + defense };
};
