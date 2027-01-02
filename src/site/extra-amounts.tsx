/*
 * 月給・年収の金額ごとのページに足す「時給・家賃・もしものときの額」。
 * 「月給30万 時給換算」「年収600万 家賃」のように、手取りと一緒に調べられることに答える。金額はすべて計算の関数から出す。
 */
import type { ReactNode } from 'react';
import { MAN, standardMonthly } from '@domain/tax';
import { childcareBenefit, MATERNITY_DAYS, overtimePay, sicknessDaily, unemploymentDailyFromSalary } from '@domain/benefits';
import { topShare } from '@domain/income-rank';
import { formatYen as yen } from '@utils';
import { Section } from './blocks';
import { TextTable } from './guide';
import * as P from './pages';

const Y = (n: number) => `${yen(n)}円`;
const thousand = (n: number) => Y(Math.round(n / 1_000) * 1_000);

const amounts = (label: string, monthly: number, man?: number): ReactNode => {
  const pay = P.calcSalary(monthly).employee;
  const net = pay.takeHome.monthly;
  const daily = unemploymentDailyFromSalary(monthly, '30to44');
  const child = childcareBenefit(monthly);
  const sick = sicknessDaily(standardMonthly(monthly));
  const L = ({ to, children }: { to: string; children: ReactNode }) => <a href={to}>{children}</a>;
  return (
    <Section title={`${label}の時給・家賃と、休んだとき・辞めたときの額`}>
      <TextTable head={['知りたいこと', '目安', '計算のしかた']} rows={[
        ...(man ? [[<a key="r" href={`${P.HEIKIN_PATH}#n=${man}`}>年収の順位</a>, `上位約${topShare(man) < 10 ? topShare(man).toFixed(1) : Math.round(topShare(man))}%`, '1年を通じて勤めた人の中での目安']] : []),
        [<L key="c" to={P.MEISAI_PATH}>給与明細の答え合わせ</L>, `厚生年金${Y(pay.pensionInsurance?.monthly ?? 0)}、所得税${Y(pay.incomeTax.monthly)}`, '40歳未満・扶養なしの例。明細の額と違うときに、理由を確かめる'],
        ['時給に直すと', `約${Y(Math.round(monthly / 160))}`, '1か月160時間（年間休日125日・1日8時間）で割った額'],
        ['家賃の目安', `${thousand(net * 0.25)}〜${thousand(net * 0.3)}`, `手取り月${Y(net)}の25〜30%`],
        [<L key="z" to={P.ZANGYO_PATH}>残業20時間の残業代</L>, Y(overtimePay({ salary: monthly, hours: 160, overtime: 20 }).total), '1時間の額の1.25倍。引かれる前の額'],
        [<L key="s" to={P.SHITSUGYO_PATH}>失業保険（28日分）</L>, Y(daily * 28), '30〜44歳。税金はかからない'],
        [<L key="b" to={P.SHOBYO_PATH}>傷病手当金（30日分）</L>, Y(sick * 30), '病気で休んだとき。4日目から'],
        [<L key="m" to={P.SHUSSAN_PATH}>出産手当金（98日分）</L>, Y(sick * (MATERNITY_DAYS.before + MATERNITY_DAYS.after)), '産前42日と産後56日'],
        [<L key="i" to={P.IKUKYU_PATH}>育休手当（30日分）</L>, `${Y(child.first)}、181日目から${Y(child.later)}`, '給料の67%と50%。上限がある'],
      ]} />
      <p className="doc__note">賞与なしの月給{Y(monthly)}で計算した目安です。</p>
    </Section>
  );
};

export const AMOUNT_EXTRA: Record<string, () => ReactNode> = Object.fromEntries([
  ...P.GEKKYU_LIST.map((m) => [P.gekkyuPath(m), () => amounts(`月給${m}万円`, m * MAN)] as const),
  ...P.NENSHU_LIST.map((m) => [P.nenshuPath(m), () => amounts(`年収${yen(m)}万円`, Math.floor((m * MAN) / 12), m)] as const),
]);
