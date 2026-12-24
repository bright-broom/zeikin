import { useMemo, useState } from 'react';
import { Briefcase, Coins, PiggyBank, TrendingUp } from 'lucide-react';
import { MAN } from '@domain/tax';
import { calculateCryptoTax, calculateIdecoTaxSaving, calculateInvestmentTax, calculateRetirementTax, IDECO_MAX_MONTHLY } from '@domain/taxes';
import type { IdecoOccupation } from '@domain/taxes';
import { depositInterest } from '@domain/banks';
import { pickOffer } from '../../../../site/affiliates';
import { PrAnchor } from '../../../../site/PrAnchor';
import { formatYen as yen } from '@utils';
import { ToolAmountField, ToolSegment } from './ToolFields';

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
          label="勤続年数（1年未満切り上げ）"
          value={years}
          onValue={setYears}
          unit="年"
          presetsLabel="勤続年数の候補"
          presets={[5, 10, 15, 20, 25, 30, 38].map((v) => [String(v), `${v}年`])}
        />
      </section>

      <article className="slip" aria-label="退職金の計算結果">
        <header className="slip__head">
          <h2 className="slip__title">
            <Briefcase size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>退職金の手取り試算</span>
          </h2>
        </header>
        <div className="net">
          <div>
            <p className="net__label">退職金の手取り</p>
            <p className="net__amount" aria-live="polite">
              {yen(res.takeHome)}
              <span className="net__yen">円</span>
            </p>
            <p className="net__rate">
              税金合計 <span className="num">{yen(res.totalTax)}円</span>（退職所得控除{' '}
              <span className="num">{yen(res.deduction)}円</span>）
            </p>
          </div>
        </div>
        <dl className="ledger__rows tax-tool__rows">
          <div className="row">
            <dt>退職所得控除額（勤続{res.years}年）</dt>
            <dd className="num">−{yen(res.deduction)}円</dd>
          </div>
          <div className="row">
            <dt>課税退職所得（控除後の1/2）</dt>
            <dd className="num">{yen(res.taxableRetirementIncome)}円</dd>
          </div>
          <div className="row">
            <dt>所得税（復興特別所得税含む）</dt>
            <dd className="num">{yen(res.incomeTax)}円</dd>
          </div>
          <div className="row">
            <dt>住民税（10%）</dt>
            <dd className="num">{yen(res.residentTax)}円</dd>
          </div>
          <div className="row row--total">
            <dt>差引手取り額</dt>
            <dd className="num">{yen(res.takeHome)}円</dd>
          </div>
        </dl>
      </article>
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

      <article className="slip" aria-label="投資の税金と新NISA節税額">
        <header className="slip__head">
          <h2 className="slip__title">
            <TrendingUp size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>新NISA なら浮く税金</span>
          </h2>
        </header>
        <div className="net">
          <div>
            <p className="net__label">新NISA 非課税メリット（節税額）</p>
            <p className="net__amount" aria-live="polite">
              {yen(res.nisaTaxSaved)}
              <span className="net__yen">円</span>
            </p>
            <p className="net__rate">
              課税口座の手取り <span className="num">{yen(res.taxableAccountNet)}円</span> vs 新NISA{' '}
              <span className="num">{yen(res.nisaNet)}円</span>
            </p>
          </div>
        </div>
        <dl className="ledger__rows tax-tool__rows">
          <div className="row">
            <dt>課税口座の所得税・復興税（15.315%）</dt>
            <dd className="num">{yen(res.incomeTaxPart)}円</dd>
          </div>
          <div className="row">
            <dt>課税口座の住民税（5%）</dt>
            <dd className="num">{yen(res.residentTaxPart)}円</dd>
          </div>
          <div className="row row--total">
            <dt>新NISAでの節税額合計</dt>
            <dd className="num">{yen(res.nisaTaxSaved)}円</dd>
          </div>
        </dl>
        <div className="slip__foot">
          <span>PR：新NISA口座（元本割れの可能性があります）</span>
          <PrAnchor offer={nisaPr.offer} placement="tool" cta={nisaPr.cta} />
        </div>
      </article>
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

      <article className="slip" aria-label="利息の計算結果">
        <header className="slip__head">
          <h2 className="slip__title">
            <PiggyBank size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>受け取る利息</span>
          </h2>
        </header>
        <div className="net">
          <div>
            <p className="net__label">税引後</p>
            <p className="net__amount" aria-live="polite">
              {yen(res.net)}
              <span className="net__yen">円</span>
            </p>
            <p className="net__rate">元本と合わせて <span className="num">{yen(principal + res.net)}円</span></p>
          </div>
        </div>
        <dl className="ledger__rows tax-tool__rows">
          <div className="row"><dt>税引前の利息</dt><dd className="num">{yen(res.gross)}円</dd></div>
          <div className="row"><dt>国税（15.315%）</dt><dd className="num">−{yen(res.nationalTax)}円</dd></div>
          <div className="row row--total"><dt>地方税（5%）</dt><dd className="num">−{yen(res.localTax)}円</dd></div>
        </dl>
      </article>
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
          label="本業の課税所得（目安：年収500万なら約230万円）"
          value={baseMan}
          onValue={setBaseMan}
          unit="万円"
        />
      </section>

      <article className="slip" aria-label="暗号資産の税金計算結果">
        <header className="slip__head">
          <h2 className="slip__title">
            <Coins size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>暗号資産（仮想通貨）の税金目安</span>
          </h2>
        </header>
        <div className="net">
          <div>
            <p className="net__label">暗号資産の利益にかかる追加税額</p>
            <p className="net__amount" aria-live="polite">
              {yen(res.totalAdditionalTax)}
              <span className="net__yen">円</span>
            </p>
            <p className="net__rate">
              実効税率 <span className="num">{res.effectiveRate.toFixed(1)}%</span>（税引後{' '}
              <span className="num">{yen(res.netCryptoProfit)}円</span>）
            </p>
          </div>
        </div>
        <dl className="ledger__rows tax-tool__rows">
          <div className="row">
            <dt>増加する所得税（復興特別所得税含む）</dt>
            <dd className="num">{yen(res.additionalIncomeTax)}円</dd>
          </div>
          <div className="row">
            <dt>増加する住民税（10%）</dt>
            <dd className="num">{yen(res.additionalResidentTax)}円</dd>
          </div>
          <div className="row row--total">
            <dt>税引後の手残り利益</dt>
            <dd className="num">{yen(res.netCryptoProfit)}円</dd>
          </div>
        </dl>
      </article>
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
          label="課税所得の目安（年収500万なら約230万円）"
          value={taxableMan}
          onValue={setTaxableMan}
          unit="万円"
        />
      </section>

      <article className="slip" aria-label="iDeCo節税額の計算結果">
        <header className="slip__head">
          <h2 className="slip__title">
            <TrendingUp size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>iDeCo 60歳までの累計節税額</span>
          </h2>
        </header>
        <div className="net">
          <div>
            <p className="net__label">60歳までの確定節税メリット（{res.yearsUntil60}年間）</p>
            <p className="net__amount" aria-live="polite">
              {yen(res.totalTaxSaving)}
              <span className="net__yen">円</span>
            </p>
            <p className="net__rate">
              毎年 <span className="num">{yen(res.annualTaxSaving)}円</span> 節税（実質利回り{' '}
              <span className="num">{res.marginalRate.toFixed(1)}%</span> 相当）
            </p>
          </div>
        </div>
        <dl className="ledger__rows tax-tool__rows">
          <div className="row"><dt>毎月の掛金（年額）</dt><dd className="num">{yen(res.monthlyContribution)}円（年{yen(res.annualContribution)}円）</dd></div>
          <div className="row"><dt>60歳までの累計積立元本</dt><dd className="num">{yen(res.totalContribution)}円</dd></div>
          <div className="row row--total"><dt>累計節税額（所得控除のみ）</dt><dd className="num">{yen(res.totalTaxSaving)}円</dd></div>
        </dl>
      </article>
    </div>
  );
};
