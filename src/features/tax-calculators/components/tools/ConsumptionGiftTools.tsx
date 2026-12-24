import { useId, useMemo, useState } from 'react';
import { Button, Label, ListBox, ListBoxItem, Popover, Select, SelectValue, Switch, ToggleButton, ToggleButtonGroup } from 'react-aria-components';
import { Check, ChevronDown, Gift, Scale, ShoppingBag } from 'lucide-react';
import { calculateConsumptionTax, calculateGiftTax, calculateInheritanceTax } from '@domain/taxes';
import type { ConsumptionMode, ConsumptionRate, GiftTaxType } from '@domain/taxes';
import { formatYen as yen } from '@utils';
import { toDigits } from './inputUtils';

/* ───────── 1. 消費税 ───────── */

export const ConsumptionTool = () => {
  const id = useId();
  const [amount, setAmount] = useState('10000');
  const [rate, setRate] = useState<ConsumptionRate>(0.1);
  const [mode, setMode] = useState<ConsumptionMode>('exclusive');

  const res = useMemo(() => calculateConsumptionTax(Number(amount) || 0, rate, mode), [amount, rate, mode]);

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="消費税の条件">
        <div className="field">
          <span className="field__label">入力方式</span>
          <ToggleButtonGroup
            className="period period--full"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={new Set([mode])}
            onSelectionChange={(keys) => {
              const next = [...keys][0];
              if (next === 'exclusive' || next === 'inclusive') setMode(next);
            }}
          >
            <ToggleButton id="exclusive">税抜から計算</ToggleButton>
            <ToggleButton id="inclusive">税込から逆算</ToggleButton>
          </ToggleButtonGroup>
        </div>

        <div className="field">
          <span className="field__label">税率</span>
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={new Set([String(rate)])}
            onSelectionChange={(keys) => {
              const next = [...keys][0];
              if (next === '0.1' || next === '0.08' || next === '0.01') setRate(Number(next) as ConsumptionRate);
            }}
          >
            <ToggleButton className="preset" id="0.1">標準 10%</ToggleButton>
            <ToggleButton className="preset" id="0.08">軽減 8%</ToggleButton>
            <ToggleButton className="preset" id="0.01">食料品 1%</ToggleButton>
          </ToggleButtonGroup>
          <p className="field__hint">食料品の1%は2027年4月1日から2029年3月31日まで。それまでは8%です。外食とお酒は10%のままです。</p>
        </div>

        <div className="field">
          <label className="field__label" htmlFor={id}>
            {mode === 'exclusive' ? '税抜金額' : '税込金額'}
          </label>
          <div className="amount amount--large">
            <input
              id={id}
              className="amount__input"
              inputMode="numeric"
              value={amount}
              onChange={(e) => {
                const v = toDigits(e.target.value);
                if (v !== null) setAmount(v);
              }}
            />
            <span className="amount__unit">円</span>
          </div>
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            selectedKeys={new Set([amount])}
            onSelectionChange={(keys) => {
              const next = [...keys][0];
              if (next !== undefined) setAmount(String(next));
            }}
            aria-label="金額の候補"
          >
            {[1000, 5000, 10000, 50000, 100000, 500000].map((v) => (
              <ToggleButton key={v} id={String(v)} className="preset">
                {v >= 10000 ? `${v / 10000}万` : `${v.toLocaleString('ja-JP')}`}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </div>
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
  const id = useId();
  const [amountMan, setAmountMan] = useState('300');
  const [type, setType] = useState<GiftTaxType>('special');

  const res = useMemo(() => calculateGiftTax((Number(amountMan) || 0) * 10_000, type), [amountMan, type]);

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="贈与税の条件">
        <div className="field">
          <span className="field__label">贈与の区分</span>
          <ToggleButtonGroup
            className="period period--full"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={new Set([type])}
            onSelectionChange={(keys) => {
              const next = [...keys][0];
              if (next === 'special' || next === 'general') setType(next);
            }}
          >
            <ToggleButton id="special">特例（親・祖父母→18歳以上）</ToggleButton>
            <ToggleButton id="general">一般（それ以外）</ToggleButton>
          </ToggleButtonGroup>
        </div>

        <div className="field">
          <label className="field__label" htmlFor={id}>
            年間にもらう贈与額
          </label>
          <div className="amount amount--large">
            <input
              id={id}
              className="amount__input"
              inputMode="numeric"
              value={amountMan}
              onChange={(e) => {
                const v = toDigits(e.target.value);
                if (v !== null) setAmountMan(v);
              }}
            />
            <span className="amount__unit">万円</span>
          </div>
          <p className="field__hint">暦年課税では年110万円まで非課税です。</p>
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            selectedKeys={new Set([amountMan])}
            onSelectionChange={(keys) => {
              const next = [...keys][0];
              if (next !== undefined) setAmountMan(String(next));
            }}
            aria-label="贈与額の候補"
          >
            {[110, 200, 300, 500, 1000, 2000].map((v) => (
              <ToggleButton key={v} id={String(v)} className="preset">
                {v}万
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </div>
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
  const id = useId();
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
        <div className="field">
          <label className="field__label" htmlFor={id}>
            正味の遺産総額
          </label>
          <div className="amount amount--large">
            <input
              id={id}
              className="amount__input"
              inputMode="numeric"
              value={estateMan}
              onChange={(e) => {
                const v = toDigits(e.target.value);
                if (v !== null) setEstateMan(v);
              }}
            />
            <span className="amount__unit">万円</span>
          </div>
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            selectedKeys={new Set([estateMan])}
            onSelectionChange={(keys) => {
              const next = [...keys][0];
              if (next !== undefined) setEstateMan(String(next));
            }}
            aria-label="遺産総額の候補"
          >
            {[4000, 5000, 8000, 10000, 15000, 30000].map((v) => (
              <ToggleButton key={v} id={String(v)} className="preset">
                {v >= 10000 ? `${v / 10000}億` : `${v}万`}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </div>

        <Switch className="option ra-switch" isSelected={hasSpouse} onChange={setHasSpouse}>
          <span className="option__title">配偶者がいる</span>
          <span className="ra-switch__track" aria-hidden="true">
            <span className="ra-switch__thumb" />
          </span>
          <span className="option__note">法定相続分どおりの配偶者軽減を反映</span>
        </Switch>

        <Select
          className="field ra-select"
          selectedKey={children}
          onSelectionChange={(key) => {
            if (key !== null) setChildren(String(key));
          }}
        >
          <Label className="field__label">子どもの人数</Label>
          <Button className="ra-select__trigger">
            <SelectValue className="ra-select__value" />
            <ChevronDown size={16} strokeWidth={1.75} className="ra-select__chevron" aria-hidden="true" />
          </Button>
          <Popover className="ra-popover" offset={4}>
            <ListBox className="ra-listbox">
              {['0', '1', '2', '3', '4', '5'].map((c) => (
                <ListBoxItem key={c} id={c} textValue={`${c}人`} className="ra-option">
                  {({ isSelected }) => (
                    <>
                      <span>{c}人</span>
                      {isSelected && <Check size={14} strokeWidth={2.25} className="ra-option__check" aria-hidden="true" />}
                    </>
                  )}
                </ListBoxItem>
              ))}
            </ListBox>
          </Popover>
        </Select>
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
