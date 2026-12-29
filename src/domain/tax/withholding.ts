import { TAX_YEAR, WITHHOLDING_2026, WITHHOLDING_2027 } from './rates';

/**
 * 毎月の給与から引かれる所得税（月額表 甲欄）を、国税庁の電算機計算の特例で出す。
 * 月額表の税額とは数円ずれることがあり、1年分の過不足は年末調整で精算される。
 *
 * @param afterPremiums その月の給与（非課税の通勤手当を除く）から本人の社会保険料を引いた額
 * @param spouse 源泉控除対象配偶者がいるか
 * @param dependents 扶養親族等の数（配偶者を除く。障害者・寡婦・ひとり親・勤労学生も 1人と数える）
 * @param year 給与を支払う年。省くと TAX_YEAR
 */
export const monthlyWithholding = (afterPremiums: number, spouse: boolean, dependents: number, year: 2026 | 2027 = TAX_YEAR) => {
  const W = year === 2027 ? WITHHOLDING_2027 : WITHHOLDING_2026;
  const a = Math.max(0, afterPremiums);
  const row = W.salaryDeduction.find((r) => a <= r.upTo) ?? W.salaryDeduction[W.salaryDeduction.length - 1];
  // 給与所得控除の額に 1円未満の端数があるときは切り上げる
  const salaryDeduction = row.fixed || Math.ceil(a * row.rate + row.plus);
  const basic = (W.basic.find((r) => a <= r.upTo) ?? W.basic[W.basic.length - 1]).amount;
  const family = (spouse ? W.perDependent : 0) + W.perDependent * dependents;
  const taxable = Math.max(0, a - salaryDeduction - basic - family);
  if (taxable === 0) return 0;
  const bracket = W.brackets.find((r) => taxable <= r.upTo) ?? W.brackets[W.brackets.length - 1];
  // 10円未満は四捨五入
  return Math.max(0, Math.round((taxable * bracket.rate - bracket.minus) / 10) * 10);
};
