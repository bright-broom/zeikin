import { useMemo, useState } from 'react';
import { Building, FileSignature, Home, KeyRound } from '@icons';
import { Choice, Toggle } from '@/components/FormPrimitives';
import { calculatePay, MAN } from '@domain/tax';
import { borrowableFor, calculateHomeBudget, calculateHousingLoanCredit, calculateRealEstateAcquisitionTax, calculateRegistrationTax, flat35IncomeFor, incomeForRepayment, monthlyRepayment } from '@domain/taxes';
import type { HousingType } from '@domain/taxes';
import { formatYen as yen } from '@utils';
import { ToolAmountField, ToolResultSlip, ToolSegment } from './ToolFields';

/* ───────── 9. 住宅ローン控除（13年間） ───────── */

const HOUSING_TYPE_OPTIONS: [HousingType, string][] = [
  ['long-term', '新築：長期優良・低炭素（13年）'],
  ['zeh', '新築：ZEH水準省エネ（13年）'],
  ['energy', '新築：省エネ基準適合（13年）'],
  ['existing-certified', '中古：長期優良・低炭素・ZEH（13年）'],
  ['existing-energy', '中古：省エネ基準適合（13年）'],
  ['existing', '中古：そのほか（10年）'],
];

export const HousingLoanTool = () => {
  const [loanMan, setLoanMan] = useState('4000');
  const [housingType, setHousingType] = useState<HousingType>('energy');
  const [isChildRaising, setIsChildRaising] = useState(false);

  const res = useMemo(
    () => calculateHousingLoanCredit((Number(loanMan) || 0) * 10_000, housingType, isChildRaising),
    [loanMan, housingType, isChildRaising],
  );

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="住宅ローン控除の条件">
        <ToolAmountField
          label="住宅ローン借入額"
          value={loanMan}
          onValue={setLoanMan}
          unit="万円"
          large
          presetsLabel="借入額の候補"
          presets={[2500, 3000, 4000, 5000, 6000].map((v) => [String(v), `${v}万`])}
        />

        <Choice
          label="住宅の省エネ区分"
          value={housingType}
          options={HOUSING_TYPE_OPTIONS}
          onValue={setHousingType}
          small={false}
        />

        <Toggle
          title="子育て世帯・若者夫婦世帯"
          note="19歳未満の扶養親族がいる、または夫婦のどちらかが40歳未満（床面積50㎡以上）"
          checked={isChildRaising}
          onValue={setIsChildRaising}
        />
      </section>

      <ToolResultSlip
        ariaLabel="住宅ローン控除の計算結果"
        icon={<KeyRound size={18} aria-hidden="true" />}
        title={`住宅ローン控除（${res.years}年間）`}
        netLabel={`${res.years}年間の控除上限の目安`}
        amount={yen(res.estimatedTotalCredit)}
        rate={
          <>
            初年度控除上限 <span className="num">{yen(res.firstYearMaxCredit)}円</span>（限度額{' '}
            <span className="num">{yen(res.capAmount)}円</span>）
          </>
        }
        rows={[
          { label: '控除対象借入残高（初年度）', value: `${yen(res.eligibleBalance)}円` },
          { label: '控除率 / 控除期間', value: `0.7% / ${res.years}年間` },
          { label: '累計の控除上限の目安', value: `${yen(res.estimatedTotalCredit)}円`, total: true },
        ]}
      />
    </div>
  );
};

/* ───────── 9-2. 手取りから考える住宅ローン ───────── */

const annualTakeHome = (gross: number) =>
  gross < 12
    ? 0
    : calculatePay({ monthlySalary: Math.floor(gross / 12), annualBonus: 0, prefecture: '東京都', hasSocialInsurance: true, isCareInsured: false }).employee.takeHome.annual;

export const HomeBudgetTool = () => {
  const [from, setFrom] = useState<'income' | 'repayment'>('income');
  const [repayMan, setRepayMan] = useState('10');
  const [incomeMan, setIncomeMan] = useState('500');
  const [rate, setRate] = useState('2');
  const [years, setYears] = useState('35');
  const [share, setShare] = useState('25');
  const [otherMan, setOtherMan] = useState('0');

  const res = useMemo(() => {
    const grossAnnual = Math.min(10_000, Number(incomeMan) || 0) * MAN;
    const takeHomeAnnual = annualTakeHome(grossAnnual);
    return {
      takeHomeMonthly: Math.floor(takeHomeAnnual / 12),
      ...calculateHomeBudget({
        grossAnnual,
        takeHomeAnnual,
        share: Number(share) / 100,
        rate: Math.min(10, Number(rate) || 0),
        years: Number(years),
        otherMonthly: (Number(otherMan) || 0) * MAN,
      }),
    };
  }, [incomeMan, rate, years, share, otherMan]);

  const back = useMemo(() => {
    const monthly = Math.round(Math.min(200, Number(repayMan) || 0) * MAN);
    const other = (Number(otherMan) || 0) * MAN;
    const r = Math.min(10, Number(rate) || 0);
    const income = incomeForRepayment(monthly, Number(share) / 100, other, annualTakeHome);
    const principal = borrowableFor(monthly, r, Number(years));
    return {
      monthly,
      income,
      principal,
      takeHomeMonthly: income === null ? 0 : Math.floor(annualTakeHome(income * MAN) / 12),
      interest: Math.max(0, monthlyRepayment(principal, r, Number(years)) * Number(years) * 12 - principal),
      flat35: Math.ceil(flat35IncomeFor(monthly, other) / MAN),
    };
  }, [repayMan, otherMan, rate, years, share]);

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="住宅ローンの条件">
        <ToolSegment
          label="どちらから計算するか"
          ariaLabel="どちらから計算するか"
          value={from}
          onValue={setFrom}
          options={[['income', '年収から'], ['repayment', '毎月の返済から']]}
        />

        {from === 'income' ? (
          <ToolAmountField
            label="年収（額面）"
            value={incomeMan}
            onValue={setIncomeMan}
            unit="万円"
            large
            presetsLabel="年収の候補"
            presets={[400, 500, 600, 700, 800, 1000].map((v) => [String(v), `${v}万`])}
          />
        ) : (
          <ToolAmountField
            label="毎月の返済"
            value={repayMan}
            onValue={setRepayMan}
            unit="万円"
            large
            decimal
            presetsLabel="毎月の返済の候補"
            presets={[6, 8, 10, 12, 15, 20].map((v) => [String(v), `${v}万`])}
          />
        )}

        <ToolSegment
          label="手取りのうち返済に回す割合"
          variant="presets"
          ariaLabel="手取りのうち返済に回す割合"
          value={share}
          onValue={setShare}
          options={[20, 25, 30, 35].map((v) => [String(v), `${v}%`])}
        />

        <ToolAmountField
          label="金利（年）"
          value={rate}
          onValue={setRate}
          unit="%"
          decimal
          hint="はじめの2%は計算用の仮の値です。検討している銀行の金利に変えてください。"
        />

        <ToolSegment
          label="返済期間"
          variant="presets"
          ariaLabel="返済期間"
          value={years}
          onValue={setYears}
          options={[20, 25, 30, 35, 40, 50].map((v) => [String(v), `${v}年`])}
        />

        <ToolAmountField
          label="ほかの借入れの返済（毎月）"
          value={otherMan}
          onValue={setOtherMan}
          unit="万円"
          decimal
          hint="車、教育、カードのローンなど"
        />
      </section>

      {from === 'income' ? (
        <ToolResultSlip
          ariaLabel="住宅ローンの計算結果"
          icon={<Home size={18} aria-hidden="true" />}
          title={`手取りの${share}%で返せる借入額`}
          netLabel="借入額の目安"
          amount={yen(res.principal / MAN)}
          unit="万円"
          rate={
            <>
              毎月の返済 <span className="num">{yen(res.monthly)}円</span>（毎月の手取り{' '}
              <span className="num">{yen(res.takeHomeMonthly)}円</span>）
            </>
          }
          rows={[
            { label: `${years}年間に払う利息`, value: `${yen(res.totalInterest)}円` },
            { label: '金利が1%高いと、毎月の返済は', value: `+${yen(res.risePerMonth)}円` },
            { label: `フラット35の基準（年収の${Math.round(res.ceiling.ratio * 100)}%）まで借りると`, value: `${yen(res.ceiling.principal / MAN)}万円` },
            { label: 'そのとき、返済が手取りに占める割合（ほかの借入れも含む）', value: `${Math.round(res.ceiling.shareOfTakeHome * 100)}%`, total: true },
          ]}
        />
      ) : (
        <ToolResultSlip
          ariaLabel="住宅ローンの計算結果"
          icon={<Home size={18} aria-hidden="true" />}
          title={`返済を手取りの${share}%に収めるには`}
          netLabel="必要な年収（額面）の目安"
          amount={back.income === null ? '—' : yen(back.income)}
          unit="万円"
          rate={
            back.income === null ? (
              '毎月の返済を、1万円以上で入れてください。高すぎる場合も計算できません。'
            ) : (
              <>
                毎月の手取りで <span className="num">{yen(back.takeHomeMonthly)}円</span>
              </>
            )
          }
          rows={[
            { label: `毎月${yen(back.monthly)}円で借りられる額（${years}年）`, value: `${yen(back.principal / MAN)}万円` },
            { label: `${years}年間に払う利息`, value: `${yen(back.interest)}円` },
            { label: 'フラット35の基準だけで見た、必要な年収', value: `${yen(back.flat35)}万円`, total: true },
          ]}
          note="基準の年収ぎりぎりで借りると、手取りに占める返済の割合は高くなります。"
        />
      )}
    </div>
  );
};

/* ───────── 10. 不動産取得税 ───────── */

export const RealEstateAcqTool = () => {
  const [landMan, setLandMan] = useState('1500');
  const [bldgMan, setBldgMan] = useState('1400');
  const [isNew, setIsNew] = useState(true);

  const res = useMemo(
    () => calculateRealEstateAcquisitionTax((Number(landMan) || 0) * 10_000, (Number(bldgMan) || 0) * 10_000, isNew),
    [landMan, bldgMan, isNew],
  );

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="不動産取得税の条件">
        <ToolAmountField label="土地の固定資産税評価額" value={landMan} onValue={setLandMan} unit="万円" />
        <ToolAmountField label="建物の固定資産税評価額" value={bldgMan} onValue={setBldgMan} unit="万円" />
        <Toggle
          title="新築住宅の軽減特例を適用"
          note="建物評価額から1,200万円控除・土地軽減"
          checked={isNew}
          onValue={setIsNew}
        />
      </section>

      <ToolResultSlip
        ariaLabel="不動産取得税の計算結果"
        icon={<Building size={18} aria-hidden="true" />}
        title="不動産取得税の目安"
        netLabel="不動産取得税 合計"
        amount={yen(res.totalTax)}
        rows={[
          { label: '土地の不動産取得税（宅地1/2特例×3%）', value: `${yen(res.landTax)}円` },
          { label: '建物の不動産取得税（3%）', value: `${yen(res.buildingTax)}円` },
          { label: '合計', value: `${yen(res.totalTax)}円`, total: true },
        ]}
      />
    </div>
  );
};

/* ───────── 11. 登録免許税 ───────── */

export const RegistrationTaxTool = () => {
  const [landMan, setLandMan] = useState('1500');
  const [bldgMan, setBldgMan] = useState('1200');
  const [loanMan, setLoanMan] = useState('3500');
  const [useReduction, setUseReduction] = useState(true);

  const res = useMemo(
    () =>
      calculateRegistrationTax(
        (Number(landMan) || 0) * 10_000,
        (Number(bldgMan) || 0) * 10_000,
        (Number(loanMan) || 0) * 10_000,
        useReduction,
      ),
    [landMan, bldgMan, loanMan, useReduction],
  );

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="登録免許税の条件">
        <ToolAmountField label="土地の評価額" value={landMan} onValue={setLandMan} unit="万円" />
        <ToolAmountField label="新築建物の評価額" value={bldgMan} onValue={setBldgMan} unit="万円" />
        <ToolAmountField label="住宅ローン借入額（抵当権）" value={loanMan} onValue={setLoanMan} unit="万円" />
        <Toggle
          title="マイホーム軽減税率を適用"
          note="土地1.5%・新築0.15%・抵当権0.1%"
          checked={useReduction}
          onValue={setUseReduction}
        />
      </section>

      <ToolResultSlip
        ariaLabel="登録免許税の計算結果"
        icon={<FileSignature size={18} aria-hidden="true" />}
        title="登録免許税の合計"
        netLabel="登記にかかる登録免許税"
        amount={yen(res.totalTax)}
        rows={[
          { label: '土地の所有権移転登記', value: `${yen(res.landTransferTax)}円` },
          { label: '新築建物の所有権保存登記', value: `${yen(res.buildingPreserveTax)}円` },
          { label: '住宅ローンの抵当権設定登記', value: `${yen(res.mortgageTax)}円` },
          { label: '登録免許税 合計', value: `${yen(res.totalTax)}円`, total: true },
        ]}
      />
    </div>
  );
};
