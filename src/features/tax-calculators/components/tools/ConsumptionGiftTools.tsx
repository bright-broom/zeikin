import { useMemo, useState } from 'react';
import { Gift, Scale, ShoppingBag } from 'lucide-react';
import { Choice, Toggle } from '@/components/FormPrimitives';
import { calculateConsumptionTax, calculateGiftTax, calculateInheritanceTax } from '@domain/taxes';
import type { ConsumptionMode, ConsumptionRate, GiftTaxType } from '@domain/taxes';
import { formatYen as yen } from '@utils';
import { ToolAmountField, ToolSegment } from './ToolFields';

/* ───────── 1. 消費税 ───────── */

export const ConsumptionTool = () => {
  const [amount, setAmount] = useState('10000');
  const [rate, setRate] = useState<ConsumptionRate>(0.1);
  const [mode, setMode] = useState<ConsumptionMode>('exclusive');

  const res = useMemo(() => calculateConsumptionTax(Number(amount) || 0, rate, mode), [amount, rate, mode]);

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="消費税の条件">
        <ToolSegment
          label="入力方式"
          value={mode}
          onValue={setMode}
          options={[
            ['exclusive', '税抜から計算'],
            ['inclusive', '税込から逆算'],
          ]}
        />

        <ToolSegment
          label="税率"
          variant="presets"
          value={String(rate)}
          onValue={(v) => setRate(Number(v) as ConsumptionRate)}
          options={[
            ['0.1', '標準 10%'],
            ['0.08', '軽減 8%'],
            ['0.01', '食料品 1%'],
          ]}
          hint="食料品の1%は2027年4月1日から2029年3月31日まで。それまでは8%です。外食とお酒は10%のままです。"
        />

        <ToolAmountField
          label={mode === 'exclusive' ? '税抜金額' : '税込金額'}
          value={amount}
          onValue={setAmount}
          unit="円"
          large
          presetsLabel="金額の候補"
          presets={[1000, 5000, 10000, 50000, 100000, 500000].map((v) => [
            String(v),
            v >= 10000 ? `${v / 10000}万` : v.toLocaleString('ja-JP'),
          ])}
        />
      </section>

      <article className="slip" aria-label="消費税の計算結果">
        <header className="slip__head">
          <h2 className="slip__title">
            <ShoppingBag size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>消費税の計算結果</span>
          </h2>
        </header>
        <div className="net">
          <div>
            <p className="net__label">{mode === 'exclusive' ? '税込金額' : '税抜金額'}</p>
            <p className="net__amount" aria-live="polite">
              {yen(mode === 'exclusive' ? res.taxIncluded : res.taxExcluded)}
              <span className="net__yen">円</span>
            </p>
            <p className="net__rate">
              消費税額 <span className="num">{yen(res.taxAmount)}円</span>（{Math.round(rate * 100)}%）
            </p>
          </div>
        </div>
        <dl className="ledger__rows tax-tool__rows">
          <div className="row">
            <dt>本体価格（税抜）</dt>
            <dd className="num">{yen(res.taxExcluded)}円</dd>
          </div>
          <div className="row">
            <dt>消費税額（国税 {rate === 0.1 ? '7.8%' : rate === 0.08 ? '6.24%' : '0.78%'}）</dt>
            <dd className="num">{yen(res.nationalTax)}円</dd>
          </div>
          <div className="row">
            <dt>地方消費税額（地方 {rate === 0.1 ? '2.2%' : rate === 0.08 ? '1.76%' : '0.22%'}）</dt>
            <dd className="num">{yen(res.localTax)}円</dd>
          </div>
          <div className="row row--total">
            <dt>税込合計</dt>
            <dd className="num">{yen(res.taxIncluded)}円</dd>
          </div>
          <div className="row">
            <dt>インボイス2割特例の納税目安</dt>
            <dd className="num">{yen(res.invoiceSpecialPay)}円</dd>
          </div>
        </dl>
      </article>
    </div>
  );
};

/* ───────── 2. 贈与税 ───────── */

export const GiftTool = () => {
  const [amountMan, setAmountMan] = useState('300');
  const [type, setType] = useState<GiftTaxType>('special');

  const res = useMemo(() => calculateGiftTax((Number(amountMan) || 0) * 10_000, type), [amountMan, type]);

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="贈与税の条件">
        <ToolSegment
          label="贈与の区分"
          value={type}
          onValue={setType}
          options={[
            ['special', '特例（親・祖父母→18歳以上）'],
            ['general', '一般（それ以外）'],
          ]}
        />

        <ToolAmountField
          label="年間にもらう贈与額"
          value={amountMan}
          onValue={setAmountMan}
          unit="万円"
          large
          hint="暦年課税では年110万円まで非課税です。"
          presetsLabel="贈与額の候補"
          presets={[110, 200, 300, 500, 1000, 2000].map((v) => [String(v), `${v}万`])}
        />
      </section>

      <article className="slip" aria-label="贈与税の計算結果">
        <header className="slip__head">
          <h2 className="slip__title">
            <Gift size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>贈与税の試算（暦年課税）</span>
          </h2>
        </header>
        <div className="net">
          <div>
            <p className="net__label">贈与税額</p>
            <p className="net__amount" aria-live="polite">
              {yen(res.taxAmount)}
              <span className="net__yen">円</span>
            </p>
            <p className="net__rate">
              実効税率 <span className="num">{res.effectiveRate.toFixed(1)}%</span>（税引後{' '}
              <span className="num">{yen(res.netReceived)}円</span>）
            </p>
          </div>
        </div>
        <dl className="ledger__rows tax-tool__rows">
          <div className="row">
            <dt>贈与額</dt>
            <dd className="num">{yen(res.giftAmount)}円</dd>
          </div>
          <div className="row">
            <dt>基礎控除</dt>
            <dd className="num">−{yen(res.basicDeduction)}円</dd>
          </div>
          <div className="row">
            <dt>課税価格</dt>
            <dd className="num">{yen(res.taxableAmount)}円</dd>
          </div>
          <div className="row">
            <dt>適用税率 / 速算控除額</dt>
            <dd className="num">
              {Math.round(res.rate * 100)}% / {yen(res.deduction)}円
            </dd>
          </div>
          <div className="row row--total">
            <dt>手元に残る額</dt>
            <dd className="num">{yen(res.netReceived)}円</dd>
          </div>
        </dl>
      </article>
    </div>
  );
};

/* ───────── 3. 相続税 ───────── */

export const InheritanceTool = () => {
  const [estateMan, setEstateMan] = useState('8000');
  const [hasSpouse, setHasSpouse] = useState(true);
  const [children, setChildren] = useState('2');

  const res = useMemo(
    () => calculateInheritanceTax((Number(estateMan) || 0) * 10_000, hasSpouse, Number(children) || 0),
    [estateMan, hasSpouse, children],
  );

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="相続税の条件">
        <ToolAmountField
          label="正味の遺産総額"
          value={estateMan}
          onValue={setEstateMan}
          unit="万円"
          large
          presetsLabel="遺産総額の候補"
          presets={[4000, 5000, 8000, 10000, 15000, 30000].map((v) => [
            String(v),
            v >= 10000 ? `${v / 10000}億` : `${v}万`,
          ])}
        />

        <Toggle
          title="配偶者がいる"
          note="法定相続分どおりの配偶者軽減を反映"
          checked={hasSpouse}
          onValue={setHasSpouse}
        />

        <Choice
          label="子どもの人数"
          value={children}
          options={['0', '1', '2', '3', '4', '5'].map((c) => [c, `${c}人`] as const)}
          onValue={setChildren}
          small={false}
        />
      </section>

      <article className="slip" aria-label="相続税の計算結果">
        <header className="slip__head">
          <h2 className="slip__title">
            <Scale size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>相続税の試算（法定相続分）</span>
          </h2>
        </header>
        <div className="net">
          <div>
            <p className="net__label">納税額の目安（配偶者軽減後）</p>
            <p className="net__amount" aria-live="polite">
              {yen(res.estimatedTotalTax)}
              <span className="net__yen">円</span>
            </p>
            <p className="net__rate">
              基礎控除 <span className="num">{yen(res.basicDeduction)}円</span>（法定相続人 {res.heirCount}人）
            </p>
          </div>
        </div>
        <dl className="ledger__rows tax-tool__rows">
          <div className="row">
            <dt>遺産総額</dt>
            <dd className="num">{yen(res.estateAmount)}円</dd>
          </div>
          <div className="row">
            <dt>基礎控除（3,000万円＋600万円×{res.heirCount}人）</dt>
            <dd className="num">−{yen(res.basicDeduction)}円</dd>
          </div>
          <div className="row">
            <dt>課税遺産総額</dt>
            <dd className="num">{yen(res.taxableEstate)}円</dd>
          </div>
          <div className="row">
            <dt>相続税の総額（軽減前）</dt>
            <dd className="num">{yen(res.totalTaxBeforeSpouseRelief)}円</dd>
          </div>
          {hasSpouse && (
            <div className="row">
              <dt>配偶者の税額軽減</dt>
              <dd className="num">−{yen(res.spouseTaxRelief)}円</dd>
            </div>
          )}
          <div className="row row--total">
            <dt>納付見込額</dt>
            <dd className="num">{yen(res.estimatedTotalTax)}円</dd>
          </div>
        </dl>
      </article>
    </div>
  );
};
