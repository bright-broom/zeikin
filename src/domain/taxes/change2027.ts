import { calculatePay, monthlyWithholding, splitDeductions } from '../tax';

/** 厚生年金の標準報酬月額の上限が 2027年9月に 65万円から 68万円へ上がる（厚生労働省）。68万円の等級は報酬月額 66.5万円以上 */
const PENSION_CAP_2027 = { from: 665_000, increase: 30_000, employeeRate: 0.0915 } as const;

export interface Change2027Input {
  /** 月給（額面・円） */
  monthlySalary: number;
  spouse: boolean;
  /** 源泉控除の対象になる扶養親族（16歳以上）の人数 */
  dependents: number;
  /** 1か月の食費（税込・円。外食とお酒を除く） */
  food: number;
}

export interface Change2027Result {
  withheld2026: number;
  withheld2027: number;
  /** 1月の給料から減る天引き額（月） */
  withholdingCut: number;
  /** 4月から、税率どおりに値下がりしたときに減る食費（月） */
  foodSaving: number;
  /** 9月から増える厚生年金の本人負担（月） */
  pensionIncrease: number;
  /** 1か月の家計の差。1〜3月、4〜8月、9〜12月 */
  monthly: { jan: number; apr: number; sep: number };
}

/** 2027年に毎月の手取りと食費がどう変わるか。東京都・40歳未満の会社員で計算する */
export const calculateChange2027 = ({ monthlySalary, spouse, dependents, food }: Change2027Input): Change2027Result => {
  const salary = Math.max(0, Math.floor(monthlySalary));
  const pay = calculatePay({ monthlySalary: salary, annualBonus: 0, hasSocialInsurance: true, isCareInsured: false, prefecture: '東京都' });
  const after = salary - splitDeductions(pay.employee, 'monthly').insurance;
  const people = Math.max(0, Math.floor(dependents));
  const withheld2026 = monthlyWithholding(after, spouse, people, 2026);
  const withheld2027 = monthlyWithholding(after, spouse, people, 2027);
  const withholdingCut = withheld2026 - withheld2027;
  const meal = Math.max(0, Math.floor(food));
  const foodSaving = meal - Math.floor((meal * 101) / 108);
  const pensionIncrease = salary >= PENSION_CAP_2027.from ? Math.round(PENSION_CAP_2027.increase * PENSION_CAP_2027.employeeRate) : 0;
  return {
    withheld2026,
    withheld2027,
    withholdingCut,
    foodSaving,
    pensionIncrease,
    monthly: { jan: withholdingCut, apr: withholdingCut + foodSaving, sep: withholdingCut + foodSaving - pensionIncrease },
  };
};
