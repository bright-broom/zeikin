import { useId, useMemo, useState } from 'react';
import { Button, Label, ListBox, ListBoxItem, Popover, Select, SelectValue, Switch, ToggleButton, ToggleButtonGroup } from 'react-aria-components';
import { Building, Check, ChevronDown, FileSignature, Home, KeyRound } from 'lucide-react';
import { calculatePay, MAN } from '@domain/tax';
import { calculateHomeBudget, calculateHousingLoanCredit, calculateRealEstateAcquisitionTax, calculateRegistrationTax } from '@domain/taxes';
import type { HousingType } from '@domain/taxes';
import { formatYen as yen } from '@utils';
import { toDigits, toDecimal } from './inputUtils';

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
  const id = useId();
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
        <div className="field">
          <label className="field__label" htmlFor={id}>
            住宅ローン借入額
          </label>
          <div className="amount amount--large">
            <input
              id={id}
              className="amount__input"
              inputMode="numeric"
              value={loanMan}
              onChange={(e) => {
                const v = toDigits(e.target.value);
                if (v !== null) setLoanMan(v);
              }}
            />
            <span className="amount__unit">万円</span>
          </div>
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            selectedKeys={new Set([loanMan])}
            onSelectionChange={(keys) => {
              const next = [...keys][0];
              if (next !== undefined) setLoanMan(String(next));
            }}
            aria-label="借入額の候補"
          >
            {[2500, 3000, 4000, 5000, 6000].map((v) => (
              <ToggleButton key={v} id={String(v)} className="preset">
                {v}万
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </div>

        <Select
          className="field ra-select"
          selectedKey={housingType}
          onSelectionChange={(key) => {
            if (key !== null) setHousingType(String(key) as HousingType);
          }}
        >
          <Label className="field__label">住宅の省エネ区分</Label>
          <Button className="ra-select__trigger">
            <SelectValue className="ra-select__value" />
            <ChevronDown size={16} strokeWidth={1.75} className="ra-select__chevron" aria-hidden="true" />
          </Button>
          <Popover className="ra-popover" offset={4}>
            <ListBox className="ra-listbox">
              {HOUSING_TYPE_OPTIONS.map(([v, label]) => (
                <ListBoxItem key={v} id={v} textValue={label} className="ra-option">
                  {({ isSelected }) => (
                    <>
                      <span>{label}</span>
                      {isSelected && <Check size={14} strokeWidth={2.25} className="ra-option__check" aria-hidden="true" />}
                    </>
                  )}
                </ListBoxItem>
              ))}
            </ListBox>
          </Popover>
        </Select>

        <Switch className="option ra-switch" isSelected={isChildRaising} onChange={setIsChildRaising}>
          <span className="option__title">子育て世帯・若者夫婦世帯</span>
          <span className="ra-switch__track" aria-hidden="true">
            <span className="ra-switch__thumb" />
          </span>
          <span className="option__note">19歳未満の扶養親族がいる、または夫婦のどちらかが40歳未満（床面積50㎡以上）</span>
        </Switch>
      </section>

      <article className="slip" aria-label="住宅ローン控除の計算結果">
        <header className="slip__head">
          <h2 className="slip__title">
            <KeyRound size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>住宅ローン控除（{res.years}年間）</span>
          </h2>
        </header>
        <div className="net">
          <div>
            <p className="net__label">{res.years}年間の控除上限の目安</p>
            <p className="net__amount" aria-live="polite">
              {yen(res.estimatedTotalCredit)}
              <span className="net__yen">円</span>
            </p>
            <p className="net__rate">
              初年度控除上限 <span className="num">{yen(res.firstYearMaxCredit)}円</span>（限度額{' '}
              <span className="num">{yen(res.capAmount)}円</span>）
            </p>
          </div>
        </div>
        <dl className="ledger__rows tax-tool__rows">
          <div className="row">
            <dt>控除対象借入残高（初年度）</dt>
            <dd className="num">{yen(res.eligibleBalance)}円</dd>
          </div>
          <div className="row">
            <dt>控除率 / 控除期間</dt>
            <dd className="num">0.7% / {res.years}年間</dd>
          </div>
          <div className="row row--total">
            <dt>累計の控除上限の目安</dt>
            <dd className="num">{yen(res.estimatedTotalCredit)}円</dd>
          </div>
        </dl>
      </article>
    </div>
  );
};

/* ───────── 9-2. 手取りから考える住宅ローン ───────── */

export const HomeBudgetTool = () => {
  const incomeId = useId();
  const rateId = useId();
  const otherId = useId();
  const [incomeMan, setIncomeMan] = useState('500');
  const [rate, setRate] = useState('2');
  const [years, setYears] = useState('35');
  const [share, setShare] = useState('25');
  const [otherMan, setOtherMan] = useState('0');

  const res = useMemo(() => {
    const grossAnnual = Math.min(10_000, Number(incomeMan) || 0) * MAN;
    const takeHomeAnnual =
      grossAnnual === 0
        ? 0
        : calculatePay({ monthlySalary: Math.floor(grossAnnual / 12), annualBonus: 0, prefecture: '東京都', hasSocialInsurance: true, isCareInsured: false }).employee.takeHome.annual;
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

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="住宅ローンの条件">
        <div className="field">
          <label className="field__label" htmlFor={incomeId}>年収（額面）</label>
          <div className="amount amount--large">
            <input id={incomeId} className="amount__input" inputMode="numeric" value={incomeMan} onChange={(e) => { const v = toDigits(e.target.value); if (v !== null) setIncomeMan(v); }} />
            <span className="amount__unit">万円</span>
          </div>
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            selectedKeys={new Set([incomeMan])}
            onSelectionChange={(keys) => { const next = [...keys][0]; if (next !== undefined) setIncomeMan(String(next)); }}
            aria-label="年収の候補"
          >
            {[400, 500, 600, 700, 800, 1000].map((v) => (
              <ToggleButton key={v} id={String(v)} className="preset">{v}万</ToggleButton>
            ))}
          </ToggleButtonGroup>
        </div>

        <div className="field">
          <span className="field__label">手取りのうち返済に回す割合</span>
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={new Set([share])}
            onSelectionChange={(keys) => { const next = [...keys][0]; if (next !== undefined) setShare(String(next)); }}
            aria-label="手取りのうち返済に回す割合"
          >
            {[20, 25, 30, 35].map((v) => (
              <ToggleButton key={v} id={String(v)} className="preset">{v}%</ToggleButton>
            ))}
          </ToggleButtonGroup>
        </div>

        <div className="field">
          <label className="field__label" htmlFor={rateId}>金利（年）</label>
          <div className="amount">
            <input id={rateId} className="amount__input" inputMode="decimal" value={rate} onChange={(e) => { const v = toDecimal(e.target.value); if (v !== null) setRate(v); }} />
            <span className="amount__unit">%</span>
          </div>
          <p className="field__hint">はじめの2%は計算用の仮の値です。検討している銀行の金利に変えてください。</p>
        </div>

        <div className="field">
          <span className="field__label">返済期間</span>
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={new Set([years])}
            onSelectionChange={(keys) => { const next = [...keys][0]; if (next !== undefined) setYears(String(next)); }}
            aria-label="返済期間"
          >
            {[20, 25, 30, 35, 40, 50].map((v) => (
              <ToggleButton key={v} id={String(v)} className="preset">{v}年</ToggleButton>
            ))}
          </ToggleButtonGroup>
        </div>

        <div className="field">
          <label className="field__label" htmlFor={otherId}>ほかの借入れの返済（毎月）</label>
          <div className="amount">
            <input id={otherId} className="amount__input" inputMode="decimal" value={otherMan} onChange={(e) => { const v = toDecimal(e.target.value); if (v !== null) setOtherMan(v); }} />
            <span className="amount__unit">万円</span>
          </div>
          <p className="field__hint">車、教育、カードのローンなど</p>
        </div>
      </section>

      <article className="slip" aria-label="住宅ローンの計算結果">
        <header className="slip__head">
          <h2 className="slip__title">
            <Home size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>手取りの{share}%で返せる借入額</span>
          </h2>
        </header>
        <div className="net">
          <div>
            <p className="net__label">借入額の目安</p>
            <p className="net__amount" aria-live="polite">
              {yen(res.principal / MAN)}
              <span className="net__yen">万円</span>
            </p>
            <p className="net__rate">
              毎月の返済 <span className="num">{yen(res.monthly)}円</span>（毎月の手取り <span className="num">{yen(res.takeHomeMonthly)}円</span>）
            </p>
          </div>
        </div>
        <dl className="ledger__rows tax-tool__rows">
          <div className="row"><dt>{years}年間に払う利息</dt><dd className="num">{yen(res.totalInterest)}円</dd></div>
          <div className="row"><dt>金利が1%高いと、毎月の返済は</dt><dd className="num">+{yen(res.risePerMonth)}円</dd></div>
          <div className="row"><dt>フラット35の基準（年収の{Math.round(res.ceiling.ratio * 100)}%）まで借りると</dt><dd className="num">{yen(res.ceiling.principal / MAN)}万円</dd></div>
          <div className="row row--total"><dt>そのとき、返済が手取りに占める割合（ほかの借入れも含む）</dt><dd className="num">{Math.round(res.ceiling.shareOfTakeHome * 100)}%</dd></div>
        </dl>
      </article>
    </div>
  );
};

/* ───────── 10. 不動産取得税 ───────── */

export const RealEstateAcqTool = () => {
  const landId = useId();
  const bldgId = useId();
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
        <div className="field">
          <label className="field__label" htmlFor={landId}>
            土地の固定資産税評価額
          </label>
          <div className="amount">
            <input
              id={landId}
              className="amount__input"
              inputMode="numeric"
              value={landMan}
              onChange={(e) => {
                const v = toDigits(e.target.value);
                if (v !== null) setLandMan(v);
              }}
            />
            <span className="amount__unit">万円</span>
          </div>
        </div>
        <div className="field">
          <label className="field__label" htmlFor={bldgId}>
            建物の固定資産税評価額
          </label>
          <div className="amount">
            <input
              id={bldgId}
              className="amount__input"
              inputMode="numeric"
              value={bldgMan}
              onChange={(e) => {
                const v = toDigits(e.target.value);
                if (v !== null) setBldgMan(v);
              }}
            />
            <span className="amount__unit">万円</span>
          </div>
        </div>
        <Switch className="option ra-switch" isSelected={isNew} onChange={setIsNew}>
          <span className="option__title">新築住宅の軽減特例を適用</span>
          <span className="ra-switch__track" aria-hidden="true">
            <span className="ra-switch__thumb" />
          </span>
          <span className="option__note">建物評価額から1,200万円控除・土地軽減</span>
        </Switch>
      </section>

      <article className="slip" aria-label="不動産取得税の計算結果">
        <header className="slip__head">
          <h2 className="slip__title">
            <Building size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>不動産取得税の目安</span>
          </h2>
        </header>
        <div className="net">
          <div>
            <p className="net__label">不動産取得税 合計</p>
            <p className="net__amount" aria-live="polite">
              {yen(res.totalTax)}
              <span className="net__yen">円</span>
            </p>
          </div>
        </div>
        <dl className="ledger__rows tax-tool__rows">
          <div className="row">
            <dt>土地の不動産取得税（宅地1/2特例×3%）</dt>
            <dd className="num">{yen(res.landTax)}円</dd>
          </div>
          <div className="row">
            <dt>建物の不動産取得税（3%）</dt>
            <dd className="num">{yen(res.buildingTax)}円</dd>
          </div>
          <div className="row row--total">
            <dt>合計</dt>
            <dd className="num">{yen(res.totalTax)}円</dd>
          </div>
        </dl>
      </article>
    </div>
  );
};

/* ───────── 11. 登録免許税 ───────── */

export const RegistrationTaxTool = () => {
  const landId = useId();
  const bldgId = useId();
  const loanId = useId();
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
        <div className="field">
          <label className="field__label" htmlFor={landId}>土地の評価額</label>
          <div className="amount">
            <input id={landId} className="amount__input" inputMode="numeric" value={landMan} onChange={(e) => { const v = toDigits(e.target.value); if (v !== null) setLandMan(v); }} />
            <span className="amount__unit">万円</span>
          </div>
        </div>
        <div className="field">
          <label className="field__label" htmlFor={bldgId}>新築建物の評価額</label>
          <div className="amount">
            <input id={bldgId} className="amount__input" inputMode="numeric" value={bldgMan} onChange={(e) => { const v = toDigits(e.target.value); if (v !== null) setBldgMan(v); }} />
            <span className="amount__unit">万円</span>
          </div>
        </div>
        <div className="field">
          <label className="field__label" htmlFor={loanId}>住宅ローン借入額（抵当権）</label>
          <div className="amount">
            <input id={loanId} className="amount__input" inputMode="numeric" value={loanMan} onChange={(e) => { const v = toDigits(e.target.value); if (v !== null) setLoanMan(v); }} />
            <span className="amount__unit">万円</span>
          </div>
        </div>
        <Switch className="option ra-switch" isSelected={useReduction} onChange={setUseReduction}>
          <span className="option__title">マイホーム軽減税率を適用</span>
          <span className="ra-switch__track" aria-hidden="true">
            <span className="ra-switch__thumb" />
          </span>
          <span className="option__note">土地1.5%・新築0.15%・抵当権0.1%</span>
        </Switch>
      </section>

      <article className="slip" aria-label="登録免許税の計算結果">
        <header className="slip__head">
          <h2 className="slip__title">
            <FileSignature size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>登録免許税の合計</span>
          </h2>
        </header>
        <div className="net">
          <div>
            <p className="net__label">登記にかかる登録免許税</p>
            <p className="net__amount" aria-live="polite">
              {yen(res.totalTax)}
              <span className="net__yen">円</span>
            </p>
          </div>
        </div>
        <dl className="ledger__rows tax-tool__rows">
          <div className="row">
            <dt>土地の所有権移転登記</dt>
            <dd className="num">{yen(res.landTransferTax)}円</dd>
          </div>
          <div className="row">
            <dt>新築建物の所有権保存登記</dt>
            <dd className="num">{yen(res.buildingPreserveTax)}円</dd>
          </div>
          <div className="row">
            <dt>住宅ローンの抵当権設定登記</dt>
            <dd className="num">{yen(res.mortgageTax)}円</dd>
          </div>
          <div className="row row--total">
            <dt>登録免許税 合計</dt>
            <dd className="num">{yen(res.totalTax)}円</dd>
          </div>
        </dl>
      </article>
    </div>
  );
};
