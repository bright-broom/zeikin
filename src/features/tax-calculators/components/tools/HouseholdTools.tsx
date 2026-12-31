/* 高額療養費・国民健康保険料・年金の手取り・在職老齢年金・インボイスの消費税（計算は src/domain/household.ts） */
import { useState } from 'react';
import { Hammer, HeartPulse, ReceiptText, Umbrella, Wallet } from '@icons';
import { CARE_LIMITS_2026, careRefund, kokuho, pensionNet, salesTaxDue, suspendedPension } from '@domain/household';
import type { SalesTaxMethod } from '@domain/household';
import { MAN } from '@domain/tax';
import { formatYen as yen } from '@utils';
import { ToolAmountField, ToolResultSlip, ToolSegment } from './ToolFields';

const amountOf = (man: string, max: number) => Math.min(max, Number(man) || 0) * MAN;
const presets = (list: readonly number[], unit = '万') => list.map((v) => [String(v), `${v.toLocaleString('ja-JP')}${unit}`] as const);

export const HealthCostTool = () => {
  const [paid, setPaid] = useState('30');
  const [band, setBand] = useState('u');
  const [fourth, setFourth] = useState('no');
  const limit = CARE_LIMITS_2026.find((l) => l.id === band)!;
  const r = careRefund(limit, amountOf(paid, 3_000), fourth === 'yes');
  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="医療費の条件">
        <ToolAmountField label="1か月に窓口で払う額（3割）" value={paid} onValue={setPaid} unit="万円" large decimal presets={presets([10, 20, 30, 50, 100])} presetsLabel="金額の候補" hint="同じ月の1日から末日まで。差額ベッド代、食事代、保険のきかない治療は入れない" />
        <ToolSegment label="年収の目安（70歳未満）" variant="presets" ariaLabel="年収の目安" value={band} onValue={setBand} options={CARE_LIMITS_2026.map((l) => [l.id, l.label] as const)} hint="正しい区分は、標準報酬月額か、国民健康保険の所得で決まる" />
        <ToolSegment label="直近12か月で上限に達した回数" ariaLabel="上限に達した回数" value={fourth} onValue={setFourth} options={[['no', '2回まで'], ['yes', '3回以上']]} hint="4回目からは、上限が下がる" />
      </section>
      <ToolResultSlip
        ariaLabel="高額療養費の計算結果"
        icon={<HeartPulse size={18} aria-hidden="true" />}
        title="1か月の負担"
        netLabel="最後に自分が負担する額"
        amount={yen(r.burden)}
        rows={[
          { label: '1か月の上限', value: `${yen(r.max)}円` },
          { label: '戻る額（窓口で払わずに済む額）', value: `${yen(r.refund)}円` },
          { label: '8月から翌年7月までの上限', value: `${yen(limit.yearly)}円` },
        ]}
        note="2026年8月から2027年7月までの額。マイナ保険証を使うと、窓口での支払いが上限までで済みます。"
      />
    </div>
  );
};

export const KokuhoTool = () => {
  const [income, setIncome] = useState('200');
  const [members, setMembers] = useState('1');
  const [children, setChildren] = useState('0');
  const [age, setAge] = useState('under40');
  const n = Number(members);
  const kids = Math.min(n - 1, Number(children));
  const care = age === 'over40' ? Math.max(1, Math.min(2, n - kids)) : 0;
  const r = kokuho({ income: amountOf(income, 5_000), members: n, children: kids, care, earnerCare: care > 0 });
  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="国民健康保険の条件">
        <ToolAmountField label="前の年の所得" value={income} onValue={setIncome} unit="万円" large decimal presets={presets([50, 100, 200, 300, 400, 500])} presetsLabel="所得の候補" hint="フリーランスは、売上から経費と青色申告特別控除を引いた額。給料は、年収から給与所得控除を引いた額" />
        <ToolSegment label="加入する人数" variant="presets" ariaLabel="加入する人数" value={members} onValue={setMembers} options={[1, 2, 3, 4, 5].map((v) => [String(v), `${v}人`] as const)} hint="会社の健康保険に入っている家族は数えない" />
        <ToolSegment label="うち18歳以下の子" variant="presets" ariaLabel="18歳以下の子の人数" value={children} onValue={setChildren} options={[0, 1, 2, 3].map((v) => [String(v), `${v}人`] as const)} />
        <ToolSegment label="大人の年齢" ariaLabel="大人の年齢" value={age} onValue={setAge} options={[['under40', '40歳未満'], ['over40', '40〜64歳']]} hint="40〜64歳は介護分が加わる" />
      </section>
      <ToolResultSlip
        ariaLabel="国民健康保険料の計算結果"
        icon={<Umbrella size={18} aria-hidden="true" />}
        title="国民健康保険料の目安"
        netLabel="1年分"
        amount={yen(r.annual)}
        rows={[
          { label: '1か月あたり', value: `${yen(r.monthly)}円` },
          { label: '均等割の軽減', value: r.reduction ? `${r.reduction * 10}割` : 'なし' },
        ]}
        note="2026年度・東京23区の基準の料率。所得のある人は1人として計算しています。市区町村で大きく変わります。"
      />
    </div>
  );
};

export const PensionTool = () => {
  const [amount, setAmount] = useState('200');
  const p = amountOf(amount, 2_000);
  const r = pensionNet(p);
  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="年金の条件">
        <ToolAmountField label="1年に受け取る年金" value={amount} onValue={setAmount} unit="万円" large decimal presets={presets([120, 150, 180, 200, 250, 300])} presetsLabel="年金額の候補" hint="国民年金と厚生年金の合計。引かれる前の額" />
      </section>
      <ToolResultSlip
        ariaLabel="年金の手取りの計算結果"
        icon={<Wallet size={18} aria-hidden="true" />}
        title="年金の手取りの目安"
        netLabel="1か月あたり"
        amount={yen(Math.round(r.net / 12))}
        rows={[
          { label: '1年の手取り', value: `${yen(r.net)}円` },
          { label: '国民健康保険料', value: `${yen(r.health)}円` },
          { label: '介護保険料', value: `${yen(r.care)}円` },
          { label: '所得税', value: `${yen(r.incomeTax)}円` },
          { label: '住民税', value: `${yen(r.residentTax)}円` },
        ]}
        note="65〜74歳・ひとり暮らし・収入は年金だけの例。国民健康保険は東京23区、介護保険は全国平均で計算しています。"
      />
    </div>
  );
};

export const WorkingPensionTool = () => {
  const [pension, setPension] = useState('10');
  const [salary, setSalary] = useState('50');
  const [bonus, setBonus] = useState('120');
  const p = amountOf(pension, 100);
  const pay = amountOf(salary, 1_000) + Math.round(amountOf(bonus, 5_000) / 12);
  const stop = suspendedPension(p, pay);
  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="働きながら年金を受け取る条件">
        <ToolAmountField label="厚生年金（1か月分）" value={pension} onValue={setPension} unit="万円" large decimal presets={presets([5, 8, 10, 12, 15])} presetsLabel="厚生年金の候補" hint="国民年金（老齢基礎年金）は入れない" />
        <ToolAmountField label="月給（標準報酬月額）" value={salary} onValue={setSalary} unit="万円" decimal presets={presets([20, 30, 40, 50, 60])} presetsLabel="月給の候補" />
        <ToolAmountField label="1年の賞与" value={bonus} onValue={setBonus} unit="万円" decimal hint="直近1年の合計。12で割って月給に足す" />
      </section>
      <ToolResultSlip
        ariaLabel="在職老齢年金の計算結果"
        icon={<Hammer size={18} aria-hidden="true" />}
        title="止まる年金の目安"
        netLabel="1か月に受け取れる厚生年金"
        amount={yen(p - stop)}
        rows={[
          { label: '止まる額（1か月）', value: `${yen(stop)}円` },
          { label: '給料と賞与の1か月分', value: `${yen(pay)}円` },
          { label: '年金との合計', value: `${yen(p + pay)}円` },
        ]}
        note="合計が65万円を超えると、超えた分の半分が止まります（2026年4月から）。国民年金は止まりません。"
      />
    </div>
  );
};

export const InvoiceTool = () => {
  const [sales, setSales] = useState('500');
  const [purchases, setPurchases] = useState('100');
  const [kind, setKind] = useState('kani5');
  const s = amountOf(sales, 5_000);
  const due = (m: SalesTaxMethod) => `${yen(salesTaxDue(s, m, amountOf(purchases, 5_000)))}円`;
  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="消費税の条件">
        <ToolAmountField label="1年の売上（税込み）" value={sales} onValue={setSales} unit="万円" large decimal presets={presets([300, 500, 700, 1000])} presetsLabel="売上の候補" hint="すべて10%の売上として計算する" />
        <ToolAmountField label="1年の仕入れと経費（税込み）" value={purchases} onValue={setPurchases} unit="万円" decimal hint="給料、保険料、税金など、消費税のかからないものは入れない" />
        <ToolSegment label="仕事の種類（簡易課税）" variant="presets" ariaLabel="仕事の種類" value={kind} onValue={setKind} options={[['kani1', '卸売'], ['kani2', '小売'], ['kani3', '製造・建設'], ['kani4', '飲食など'], ['kani5', 'サービス・IT'], ['kani6', '不動産']]} />
      </section>
      <ToolResultSlip
        ariaLabel="インボイスの消費税の計算結果"
        icon={<ReceiptText size={18} aria-hidden="true" />}
        title="納める消費税の目安"
        netLabel="2割特例（2026年分まで）"
        amount={yen(salesTaxDue(s, '2wari'))}
        rows={[
          { label: '3割特例（2027年分・2028年分）', value: due('3wari') },
          { label: '簡易課税', value: due(kind as SalesTaxMethod) },
          { label: '一般課税（実際の経費で計算）', value: due('ippan') },
        ]}
        note="一般課税は、経費がすべてインボイスのある10%の支払いとして計算しています。"
      />
    </div>
  );
};
