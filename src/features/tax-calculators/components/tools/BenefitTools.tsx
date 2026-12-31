/* 休んだとき・辞めたときに受け取るお金と、残業代の計算機（計算は src/domain/benefits.ts） */
import { useState } from 'react';
import { Baby, BriefcaseBusiness, Clock, HandHeart, HeartPulse } from '@icons';
import { MAN, standardMonthly } from '@domain/tax';
import { benefitDays, childcareBenefit, MATERNITY_DAYS, overtimePay, sicknessDaily, unemploymentDailyFromSalary } from '@domain/benefits';
import type { BenefitAge, InsuredYears, LeaveReason } from '@domain/benefits';
import { formatYen as yen } from '@utils';
import { ToolAmountField, ToolResultSlip, ToolSegment } from './ToolFields';

const PRESETS = [20, 25, 30, 35, 40, 50].map((v) => [String(v), `${v}万`] as const);
const amountOf = (man: string) => Math.min(500, Number(man) || 0) * MAN;
const SalaryField = ({ value, onValue, hint }: { value: string; onValue: (v: string) => void; hint: string }) => (
  <ToolAmountField label="月給（引かれる前の額）" value={value} onValue={onValue} unit="万円" large decimal presets={PRESETS} presetsLabel="月給の候補" hint={hint} />
);

const AGES = [
  ['0', '30歳未満'],
  ['1', '30〜34歳'],
  ['2', '35〜44歳'],
  ['3', '45〜59歳'],
  ['4', '60〜64歳'],
] as const;
const AGE_KEY: BenefitAge[] = ['under30', '30to44', '30to44', '45to59', '60to64'];

export const UnemploymentTool = () => {
  const [salary, setSalary] = useState('30');
  const [age, setAge] = useState<string>('1');
  const [years, setYears] = useState<InsuredYears>('5to9');
  const [reason, setReason] = useState<LeaveReason>('own');
  const daily = unemploymentDailyFromSalary(amountOf(salary), AGE_KEY[Number(age)]);
  const days = benefitDays(reason, Number(age), years);
  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="辞めたときの条件">
        <SalaryField value={salary} onValue={setSalary} hint="辞める前6か月の平均。残業代と通勤手当は入れ、賞与は入れない" />
        <ToolSegment label="辞めた日の年齢" variant="presets" ariaLabel="辞めた日の年齢" value={age} onValue={setAge} options={AGES} />
        <ToolSegment
          label="雇用保険に入っていた年数"
          variant="presets"
          ariaLabel="雇用保険に入っていた年数"
          value={years}
          onValue={setYears}
          options={[['under1', '1年未満'], ['1to4', '1〜4年'], ['5to9', '5〜9年'], ['10to19', '10〜19年'], ['20plus', '20年以上']]}
        />
        <ToolSegment label="辞めた理由" ariaLabel="辞めた理由" value={reason} onValue={setReason} options={[['own', '自己都合'], ['company', '会社都合']]} hint="倒産、解雇、契約の更新がなかったときなどは会社都合の日数になることがある" />
      </section>
      <ToolResultSlip
        ariaLabel="基本手当の計算結果"
        icon={<BriefcaseBusiness size={18} aria-hidden="true" />}
        title="受け取れる額の目安"
        netLabel="28日ごとの振り込み"
        amount={days === null ? '—' : yen(daily * 28)}
        rate={days === null ? '1年未満の自己都合や、30歳未満で20年以上の組み合わせは、日数の表にありません' : undefined}
        rows={days === null ? undefined : [
          { label: '1日分', value: `${yen(daily)}円` },
          { label: '受け取れる日数', value: `${days}日` },
          { label: '全部受け取ったとき', value: `${yen(daily * days)}円`, total: true },
        ]}
        note="税金はかかりません。上限額は2026年8月1日からのもの。実際の額と日数はハローワークが決めます。"
      />
    </div>
  );
};

export const ChildcareTool = () => {
  const [salary, setSalary] = useState('30');
  const [months, setMonths] = useState('12');
  const [extra, setExtra] = useState('no');
  const b = childcareBenefit(amountOf(salary));
  const days = Number(months) * 30;
  const first = Math.round((b.first / 30) * Math.min(180, days));
  const later = Math.round((b.later / 30) * Math.max(0, days - 180));
  const plus = extra === 'yes' ? b.extra : 0;
  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="育休の条件">
        <SalaryField value={salary} onValue={setSalary} hint="休む前6か月の平均。残業代と通勤手当は入れ、賞与は入れない" />
        <ToolSegment label="育休の長さ" variant="presets" ariaLabel="育休の長さ" value={months} onValue={setMonths} options={[1, 3, 6, 10, 12].map((m) => [String(m), `${m}か月`] as const)} hint="産後休業（出産の翌日から56日）は含めない" />
        <ToolSegment label="28日までの上乗せ（13%）" ariaLabel="28日までの上乗せ" value={extra} onValue={setExtra} options={[['no', 'なし'], ['yes', 'あり']]} hint="出生後の決められた期間に、原則として夫婦とも14日以上の育休を取ったとき" />
      </section>
      <ToolResultSlip
        ariaLabel="育児休業給付の計算結果"
        icon={<Baby size={18} aria-hidden="true" />}
        title="受け取れる額の目安"
        netLabel={`${months}か月の合計`}
        amount={yen(first + later + plus)}
        rows={[
          { label: '最初の180日（30日あたり・67%）', value: `${yen(b.first)}円` },
          { label: '181日目から（30日あたり・50%）', value: `${yen(b.later)}円` },
          ...(plus ? [{ label: '28日分の上乗せ', value: `${yen(plus)}円` }] : []),
        ]}
        note="税金はかかりません。1か月を30日として計算しています。上限額は2026年8月1日からのもの。"
      />
    </div>
  );
};

export const SicknessTool = () => {
  const [salary, setSalary] = useState('30');
  const [days, setDays] = useState('30');
  const standard = standardMonthly(amountOf(salary));
  const daily = amountOf(salary) > 0 ? sicknessDaily(standard) : 0;
  const paid = Math.max(0, Math.min(549, Number(days) || 0) - 3);
  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="休んだときの条件">
        <SalaryField value={salary} onValue={setSalary} hint="直近12か月の平均の目安。通勤手当も入れる。標準報酬月額が分かるなら、その額を入れる" />
        <ToolAmountField label="続けて休む日数" value={days} onValue={setDays} unit="日" presets={[10, 30, 60, 90, 180].map((d) => [String(d), `${d}日`] as const)} presetsLabel="日数の候補" hint="土日と祝日も数える。最初の3日は対象外" />
      </section>
      <ToolResultSlip
        ariaLabel="傷病手当金の計算結果"
        icon={<HeartPulse size={18} aria-hidden="true" />}
        title="受け取れる額の目安"
        netLabel={`${paid}日分`}
        amount={yen(daily * paid)}
        rows={[
          { label: '標準報酬月額', value: `${yen(standard)}円` },
          { label: '1日分', value: `${yen(daily)}円` },
        ]}
        note="税金はかかりません。休んでいる間も、社会保険料と住民税は払います。健康保険に入って12か月未満の人は、少なくなることがあります。"
      />
    </div>
  );
};

export const MaternityTool = () => {
  const [salary, setSalary] = useState('25');
  const [kind, setKind] = useState('one');
  const [late, setLate] = useState('0');
  const daily = amountOf(salary) > 0 ? sicknessDaily(standardMonthly(amountOf(salary))) : 0;
  const days = (kind === 'one' ? MATERNITY_DAYS.before : MATERNITY_DAYS.twinsBefore) + MATERNITY_DAYS.after + Math.min(30, Number(late) || 0);
  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="産休の条件">
        <SalaryField value={salary} onValue={setSalary} hint="直近12か月の平均の目安。標準報酬月額が分かるなら、その額を入れる" />
        <ToolSegment label="赤ちゃんの人数" ariaLabel="赤ちゃんの人数" value={kind} onValue={setKind} options={[['one', '1人'], ['more', '双子以上']]} />
        <ToolAmountField label="予定日より遅れた日数" value={late} onValue={setLate} unit="日" hint="遅れた日数だけ、受け取れる日が増える" />
      </section>
      <ToolResultSlip
        ariaLabel="出産手当金の計算結果"
        icon={<HandHeart size={18} aria-hidden="true" />}
        title="受け取れる額の目安"
        netLabel={`${days}日分`}
        amount={yen(daily * days)}
        rows={[{ label: '1日分', value: `${yen(daily)}円` }]}
        note="税金はかかりません。産休の全期間を休み、給料が出なかったときの額です。"
      />
    </div>
  );
};

export const OvertimeTool = () => {
  const [salary, setSalary] = useState('25');
  const [hours, setHours] = useState('160');
  const [overtime, setOvertime] = useState('20');
  const [night, setNight] = useState('0');
  const [holiday, setHoliday] = useState('0');
  const r = overtimePay({ salary: amountOf(salary), hours: Number(hours) || 0, overtime: Math.min(300, Number(overtime) || 0), night: Number(night) || 0, holiday: Math.min(200, Number(holiday) || 0) });
  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="残業の条件">
        <SalaryField value={salary} onValue={setSalary} hint="基本給と、役職手当など。家族手当・通勤手当・住宅手当などは、決まりを満たせば除く" />
        <ToolAmountField label="1か月の平均の所定労働時間" value={hours} onValue={setHours} unit="時間" decimal hint="（365日−年間休日）×1日の時間÷12。年間休日125日・1日8時間なら160時間" />
        <ToolAmountField label="残業した時間" value={overtime} onValue={setOvertime} unit="時間" decimal presets={[10, 20, 30, 45, 60].map((h) => [String(h), `${h}時間`] as const)} presetsLabel="残業時間の候補" hint="1日8時間・週40時間を超えた分" />
        <ToolAmountField label="そのうち夜10時から朝5時" value={night} onValue={setNight} unit="時間" decimal />
        <ToolAmountField label="法定休日に働いた時間" value={holiday} onValue={setHoliday} unit="時間" decimal hint="週1日の、法律で決められた休み" />
      </section>
      <ToolResultSlip
        ariaLabel="残業代の計算結果"
        icon={<Clock size={18} aria-hidden="true" />}
        title="残業代の目安"
        netLabel="1か月分（引かれる前）"
        amount={yen(r.total)}
        rows={[
          { label: '1時間あたりの賃金', value: `${yen(r.hourly)}円` },
          { label: '残業（25%増し。60時間を超えた分は50%増し）', value: `${yen(r.base)}円` },
          ...(r.nightPay ? [{ label: '深夜の上乗せ（25%）', value: `${yen(r.nightPay)}円` }] : []),
          ...(r.holidayPay ? [{ label: '法定休日（35%増し）', value: `${yen(r.holidayPay)}円` }] : []),
        ]}
        note="法律の最低の割増率で計算しています。会社の決まりのほうが高ければ、そちらが使われます。"
      />
    </div>
  );
};
