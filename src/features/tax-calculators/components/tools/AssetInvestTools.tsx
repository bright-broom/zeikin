import { useMemo, useState } from 'react';
import { Briefcase, Coins, PiggyBank, TrendingUp } from 'lucide-react';
import { MAN } from '@domain/tax';
import { calculateCryptoTax, calculateIdecoTaxSaving, calculateInvestmentTax, calculateRetirementTax, IDECO_MAX_MONTHLY } from '@domain/taxes';
import type { IdecoOccupation } from '@domain/taxes';
import { depositInterest } from '@domain/banks';
import { pickOffer } from '../../../../site/affiliates';
import { PrAnchor } from '../../../../site/PrAnchor';
import { formatYen as yen } from '@utils';
import { ToolAmountField, ToolResultSlip, ToolSegment } from './ToolFields';

/* ───────── 7. 退職金 ───────── */

export const RetirementTool = () => {
  const [amountMan, setAmountMan] = useState('1500');
  const [years, setYears] = useState('25');

  const res = useMemo(
    () => calculateRetirementTax((Number(amountMan) || 0) * 10_000, Number(years) || 1),
    [amountMan, years],
  );

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="退職金の条件">
        <ToolAmountField
          label="退職金の額面"
          value={amountMan}
          onValue={setAmountMan}
          unit="万円"
          large
          presetsLabel="退職金の候補"
          presets={[500, 1000, 1500, 2000, 3000].map((v) => [String(v), `${v}万`])}
        />

        <ToolAmountField
          label="勤続年数（1年未満は切り上げ）"
          value={years}
          onValue={setYears}
          unit="年"
          presetsLabel="勤続年数の候補"
          presets={[5, 10, 15, 20, 25, 30, 38].map((v) => [String(v), `${v}年`])}
        />
      </section>

      <ToolResultSlip
        ariaLabel="退職金の計算結果"
        icon={<Briefcase size={18} strokeWidth={1.75} aria-hidden="true" />}
        title="退職金の手取り試算"
        netLabel="退職金の手取り"
        amount={yen(res.takeHome)}
        rate={
          <>
            税金合計 <span className="num">{yen(res.totalTax)}円</span>（退職所得控除{' '}
            <span className="num">{yen(res.deduction)}円</span>）
          </>
        }
        rows={[
          { label: `退職所得控除額（勤続${res.years}年）`, value: `−${yen(res.deduction)}円` },
          { label: '課税退職所得（控除後の1/2）', value: `${yen(res.taxableRetirementIncome)}円` },
          { label: '所得税（復興特別所得税含む）', value: `${yen(res.incomeTax)}円` },
          { label: '住民税（10%）', value: `${yen(res.residentTax)}円` },
          { label: '差引手取り額', value: `${yen(res.takeHome)}円`, total: true },
        ]}
      />
    </div>
  );
};

/* ───────── 8. 株式・投信・新NISA 節税計算 ───────── */

export const InvestmentTool = () => {
  const nisaPr = pickOffer('sbiSec', 'SBI証券を見る');
  const [profitMan, setProfitMan] = useState('100');
  const res = useMemo(() => calculateInvestmentTax((Number(profitMan) || 0) * 10_000), [profitMan]);

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="投資利益の条件">
        <ToolAmountField
          label="株・投資信託の売却益・配当"
          value={profitMan}
          onValue={setProfitMan}
          unit="万円"
          large
          hint="課税口座（特定口座・一般口座）の税率は20.315%です。"
          presetsLabel="利益の候補"
          presets={[30, 50, 100, 300, 500, 1000].map((v) => [String(v), `${v}万`])}
        />
      </section>

      <ToolResultSlip
        ariaLabel="投資の税金と新NISA節税額"
        icon={<TrendingUp size={18} strokeWidth={1.75} aria-hidden="true" />}
        title="新NISA なら浮く税金"
        netLabel="新NISA 非課税メリット（節税額）"
        amount={yen(res.nisaTaxSaved)}
        rate={
          <>
            課税口座の手取り <span className="num">{yen(res.taxableAccountNet)}円</span> vs 新NISA{' '}
            <span className="num">{yen(res.nisaNet)}円</span>
          </>
        }
        rows={[
          { label: '課税口座の所得税・復興税（15.315%）', value: `${yen(res.incomeTaxPart)}円` },
          { label: '課税口座の住民税（5%）', value: `${yen(res.residentTaxPart)}円` },
          { label: '新NISAでの節税額合計', value: `${yen(res.nisaTaxSaved)}円`, total: true },
        ]}
        foot={
          <div className="slip__foot">
            <span>PR：新NISA口座（元本割れの可能性があります）</span>
            <PrAnchor offer={nisaPr.offer} placement="tool" cta={nisaPr.cta} />
          </div>
        }
      />
    </div>
  );
};

/* ───────── 預金の利息 ───────── */

export const DepositInterestTool = () => {
  const [amountMan, setAmountMan] = useState('100');
  const [rate, setRate] = useState('0.5');
  const [years, setYears] = useState('1');
  const [compound, setCompound] = useState('no');

  const principal = Math.min(100_000, Number(amountMan) || 0) * MAN;
  const res = useMemo(
    () => depositInterest(principal, Math.min(20, Number(rate) || 0), Number(years), compound === 'yes'),
    [principal, rate, years, compound],
  );

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="預金の条件">
        <ToolAmountField
          label="預ける金額"
          value={amountMan}
          onValue={setAmountMan}
          unit="万円"
          large
          presetsLabel="金額の候補"
          presets={[10, 50, 100, 300, 500, 1000].map((v) => [String(v), `${v}万`])}
        />

        <ToolAmountField
          label="金利（年・税引前）"
          value={rate}
          onValue={setRate}
          unit="%"
          decimal
          hint="0.5%は、多くの銀行の普通預金の金利（2026年12月）"
        />

        <ToolSegment
          label="期間"
          variant="presets"
          ariaLabel="期間"
          value={years}
          onValue={setYears}
          options={[
            ['0.5', '半年'],
            ['1', '1年'],
            ['2', '2年'],
            ['3', '3年'],
            ['5', '5年'],
            ['10', '10年'],
          ]}
        />

        <ToolSegment
          label="利息の付き方"
          variant="presets"
          ariaLabel="利息の付き方"
          value={compound}
          onValue={setCompound}
          options={[
            ['no', '単利'],
            ['yes', '半年複利'],
          ]}
        />
      </section>

      <ToolResultSlip
        ariaLabel="利息の計算結果"
        icon={<PiggyBank size={18} strokeWidth={1.75} aria-hidden="true" />}
        title="受け取る利息"
        netLabel="税引後"
        amount={yen(res.net)}
        rate={
          <>
            元本と合わせて <span className="num">{yen(principal + res.net)}円</span>
          </>
        }
        rows={[
          { label: '税引前の利息', value: `${yen(res.gross)}円` },
          { label: '国税（15.315%）', value: `−${yen(res.nationalTax)}円` },
          { label: '地方税（5%）', value: `−${yen(res.localTax)}円`, total: true },
        ]}
      />
    </div>
  );
};

/* ───────── 12. 暗号資産（仮想通貨）の税金 ───────── */

export const CryptoTaxTool = () => {
  const [baseMan, setBaseMan] = useState('300');
  const [profitMan, setProfitMan] = useState('200');

  const res = useMemo(
    () => calculateCryptoTax((Number(baseMan) || 0) * 10_000, (Number(profitMan) || 0) * 10_000),
    [baseMan, profitMan],
  );

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="暗号資産の税金条件">
        <ToolAmountField
          label="暗号資産の年間利益（売却・交換益）"
          value={profitMan}
          onValue={setProfitMan}
          unit="万円"
          large
          presetsLabel="利益の候補"
          presets={[50, 100, 200, 500, 1000, 3000].map((v) => [String(v), `${v}万`])}
        />

        <ToolAmountField
          label="本業の課税所得（目安：年収500万円なら約180万円、700万円なら約350万円）"
          value={baseMan}
          onValue={setBaseMan}
          unit="万円"
        />
      </section>

      <ToolResultSlip
        ariaLabel="暗号資産の税金計算結果"
        icon={<Coins size={18} strokeWidth={1.75} aria-hidden="true" />}
        title="暗号資産（仮想通貨）の税金目安"
        netLabel="暗号資産の利益にかかる追加税額"
        amount={yen(res.totalAdditionalTax)}
        rate={
          <>
            実効税率 <span className="num">{res.effectiveRate.toFixed(1)}%</span>（税引後{' '}
            <span className="num">{yen(res.netCryptoProfit)}円</span>）
          </>
        }
        rows={[
          { label: '増加する所得税（復興特別所得税含む）', value: `${yen(res.additionalIncomeTax)}円` },
          { label: '増加する住民税（10%）', value: `${yen(res.additionalResidentTax)}円` },
          { label: '税引後の手残り利益', value: `${yen(res.netCryptoProfit)}円`, total: true },
        ]}
      />
    </div>
  );
};

/* ───────── 15. iDeCo 60歳までの累計節税シミュレーター ───────── */

export const IdecoTool = () => {
  const [age, setAge] = useState('35');
  const [taxableMan, setTaxableMan] = useState('300');
  const [occ, setOcc] = useState<IdecoOccupation>('employee');

  const [monthlyYen, setMonthlyYen] = useState('23000');
  const max = IDECO_MAX_MONTHLY[occ];
  const monthly = Math.min(max, Number(monthlyYen) || 0);
  const res = useMemo(
    () => calculateIdecoTaxSaving(Number(age) || 35, (Number(taxableMan) || 0) * 10_000, monthly),
    [age, taxableMan, monthly],
  );

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="iDeCoの条件">
        <ToolSegment
          label="職業区分"
          variant="presets"
          value={occ}
          onValue={setOcc}
          options={[
            ['employee', '会社員'],
            ['civil', '公務員'],
            ['freelance', '自営業'],
          ]}
          hint={`上限は月${yen(max)}円（2027年1月の引き落とし分から）。企業年金がある会社員は、その掛金を引いた額まで`}
        />
        <ToolAmountField
          label="毎月の掛金（5,000円から）"
          value={monthlyYen}
          onValue={setMonthlyYen}
          unit="円"
          presetsLabel="掛金の候補"
          presets={[10_000, 23_000, max].map((v) => [String(v), v === max ? '上限' : `${v / 10_000}万`])}
        />
        <ToolAmountField
          label="現在の年齢"
          value={age}
          onValue={setAge}
          unit="歳"
          presetsLabel="年齢の候補"
          presets={[25, 30, 35, 40, 45, 50].map((v) => [String(v), `${v}歳`])}
        />
        <ToolAmountField
          label="課税所得の目安（年収500万円なら約180万円、700万円なら約350万円）"
          value={taxableMan}
          onValue={setTaxableMan}
          unit="万円"
        />
      </section>

      <ToolResultSlip
        ariaLabel="iDeCo節税額の計算結果"
        icon={<TrendingUp size={18} strokeWidth={1.75} aria-hidden="true" />}
        title="iDeCo 60歳までの累計節税額"
        netLabel={`60歳までに減る税金の目安（${res.yearsUntil60}年間）`}
        amount={yen(res.totalTaxSaving)}
        rate={
          <>
            毎年 <span className="num">{yen(res.annualTaxSaving)}円</span>（掛金の{' '}
            <span className="num">{res.marginalRate.toFixed(1)}%</span>）
          </>
        }
        rows={[
          { label: '毎月の掛金（年額）', value: `${yen(res.monthlyContribution)}円（年${yen(res.annualContribution)}円）` },
          { label: '60歳までの累計積立元本', value: `${yen(res.totalContribution)}円` },
          { label: '累計節税額（所得控除のみ）', value: `${yen(res.totalTaxSaving)}円`, total: true },
        ]}
      />
    </div>
  );
};
