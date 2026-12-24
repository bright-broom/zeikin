/*
 * 住宅ローンの返済額と、手取りから考える借入額。元利均等返済・賞与返済なし・金利は最後まで同じとして計算する。
 */

/** 毎月の返済額（円未満切り捨て）。rate は年利（%） */
export const monthlyRepayment = (principal: number, rate: number, years: number): number => {
  const n = years * 12;
  if (principal <= 0 || n <= 0) return 0;
  const r = rate / 100 / 12;
  return Math.floor(r === 0 ? principal / n : (principal * r) / (1 - (1 + r) ** -n));
};

/** 毎月 monthly 円まで返せるときに借りられる額（1万円未満切り捨て） */
export const borrowableFor = (monthly: number, rate: number, years: number): number => {
  const n = years * 12;
  if (monthly <= 0 || n <= 0) return 0;
  const r = rate / 100 / 12;
  const principal = r === 0 ? monthly * n : (monthly * (1 - (1 + r) ** -n)) / r;
  // 端数の誤差で1万円下がらないよう、1円足してから切り捨てる
  return Math.floor((principal + 1) / 10_000) * 10_000;
};

/** フラット35の総返済負担率の基準（年収に対する、すべての借入れの年間返済額の割合） */
export const flat35Ratio = (grossAnnual: number): number => (grossAnnual < 4_000_000 ? 0.3 : 0.35);

export interface HomeBudgetInput {
  /** 額面の年収 */
  grossAnnual: number;
  takeHomeAnnual: number;
  /** 手取りのうち住宅ローンなどの返済に回す割合（0.25 ＝ 25%） */
  share: number;
  rate: number;
  years: number;
  /** 車のローンなど、ほかの借入れの毎月の返済 */
  otherMonthly: number;
}

export interface HomeBudgetResult {
  /** 手取りの割合から決めた、住宅ローンに回せる毎月の額 */
  budget: number;
  principal: number;
  monthly: number;
  totalInterest: number;
  /** 借りたときから金利が1%高かった場合の、毎月の返済の増え方 */
  risePerMonth: number;
  /** フラット35の基準いっぱいまで借りた場合 */
  ceiling: { ratio: number; principal: number; monthly: number; shareOfTakeHome: number };
}

export const calculateHomeBudget = ({ grossAnnual, takeHomeAnnual, share, rate, years, otherMonthly }: HomeBudgetInput): HomeBudgetResult => {
  const budget = Math.max(0, Math.floor((takeHomeAnnual / 12) * share) - otherMonthly);
  const principal = borrowableFor(budget, rate, years);
  const monthly = monthlyRepayment(principal, rate, years);
  const ratio = flat35Ratio(grossAnnual);
  const max = borrowableFor(Math.max(0, Math.floor((grossAnnual * ratio) / 12) - otherMonthly), rate, years);
  const maxMonthly = monthlyRepayment(max, rate, years);
  return {
    budget,
    principal,
    monthly,
    totalInterest: Math.max(0, monthly * years * 12 - principal),
    risePerMonth: monthlyRepayment(principal, rate + 1, years) - monthly,
    ceiling: { ratio, principal: max, monthly: maxMonthly, shareOfTakeHome: takeHomeAnnual > 0 ? ((maxMonthly + otherMonthly) * 12) / takeHomeAnnual : 0 },
  };
};
