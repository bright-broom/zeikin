import { useId, useMemo, useState } from 'react';
import {
  Button,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  Select,
  SelectValue,
  Switch,
  ToggleButton,
  ToggleButtonGroup,
} from 'react-aria-components';
import {
  Briefcase,
  Calculator,
  Car,
  Check,
  ChevronDown,
  ExternalLink,
  FileSignature,
  Gift,
  Home,
  Scale,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import {
  calculateCarTax,
  calculateConsumptionTax,
  calculateGiftTax,
  calculateInheritanceTax,
  calculateInvestmentTax,
  calculatePropertyTax,
  calculateRetirementTax,
  calculateStampDuty,
  ENGINE_BAND_LABELS,
} from '@domain/taxes';
import { AFF_URLS } from '../../../site/affiliates';
import type {
  CarTaxCondition,
  ConsumptionMode,
  ConsumptionRate,
  EngineBand,
  GiftTaxType,
  StampDocType,
  TaxToolId,
} from '@domain/taxes';
import { formatYen as yen } from '@utils';

const toDigits = (raw: string) => {
  const value = raw.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
  return /^\d*$/.test(value) ? value : null;
};

const TOOL_LINKS: { id: TaxToolId; label: string; href: string; Icon: typeof ShoppingBag }[] = [
  { id: 'shohizei', label: '消費税', href: '/zeikin/shohizei/', Icon: ShoppingBag },
  { id: 'zoyozei', label: '贈与税', href: '/zeikin/zoyozei/', Icon: Gift },
  { id: 'sozokuzei', label: '相続税', href: '/zeikin/sozokuzei/', Icon: Scale },
  { id: 'inshizei', label: '印紙税', href: '/zeikin/inshizei/', Icon: FileSignature },
  { id: 'jidoshazei-shubetsuwari', label: '自動車税', href: '/zeikin/jidoshazei-shubetsuwari/', Icon: Car },
  { id: 'koteishisanzei', label: '固定資産税', href: '/zeikin/koteishisanzei/', Icon: Home },
  { id: 'taishokukin', label: '退職金', href: '/tedori/taishokukin/', Icon: Briefcase },
  { id: 'toushi', label: '株・新NISA', href: '/tedori/toushi-zeikin/', Icon: TrendingUp },
];

const ToolSwitcher = ({ active }: { active: TaxToolId }) => (
  <nav className="tool-nav" aria-label="ほかの税金計算機">
    <ul>
      <li>
        <a href="/" className="tool-nav__link">
          <Calculator size={14} strokeWidth={1.75} aria-hidden="true" />
          <span>給与・手取り</span>
        </a>
      </li>
      {TOOL_LINKS.map(({ id, label, href, Icon }) => (
        <li key={id}>
          <a
            href={href}
            className={id === active ? 'tool-nav__link tool-nav__link--active' : 'tool-nav__link'}
            aria-current={id === active ? 'page' : undefined}
          >
            <Icon size={14} strokeWidth={1.75} aria-hidden="true" />
            <span>{label}</span>
          </a>
        </li>
      ))}
    </ul>
  </nav>
);

/* ───────── 1. 消費税 ───────── */

const ConsumptionTool = () => {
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
            className="period period--full"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={new Set([String(rate)])}
            onSelectionChange={(keys) => {
              const next = [...keys][0];
              if (next === '0.1' || next === '0.08') setRate(Number(next) as ConsumptionRate);
            }}
          >
            <ToggleButton id="0.1">標準 10%</ToggleButton>
            <ToggleButton id="0.08">軽減 8%</ToggleButton>
          </ToggleButtonGroup>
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
            <dt>消費税額（国税 {rate === 0.1 ? '7.8%' : '6.24%'}）</dt>
            <dd className="num">{yen(res.nationalTax)}円</dd>
          </div>
          <div className="row">
            <dt>地方消費税額（地方 {rate === 0.1 ? '2.2%' : '1.76%'}）</dt>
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

const GiftTool = () => {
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

const InheritanceTool = () => {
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

/* ───────── 4. 印紙税 ───────── */

const STAMP_DOC_OPTIONS: [StampDocType, string][] = [
  ['receipt', '領収書（第17号文書）'],
  ['real-estate', '不動産売買契約書（第1号・軽減）'],
  ['contract', '建設工事請負契約書（第2号・軽減）'],
  ['loan', '金銭消費貸借契約書（第1号・本則）'],
];

const StampTool = () => {
  const id = useId();
  const [amount, setAmount] = useState('100000');
  const [docType, setDocType] = useState<StampDocType>('receipt');
  const [isElectronic, setIsElectronic] = useState(false);

  const res = useMemo(
    () => calculateStampDuty(Number(amount) || 0, docType, isElectronic),
    [amount, docType, isElectronic],
  );

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="印紙税の条件">
        <Select
          className="field ra-select"
          selectedKey={docType}
          onSelectionChange={(key) => {
            if (key !== null) setDocType(String(key) as StampDocType);
          }}
        >
          <Label className="field__label">文書の種類</Label>
          <Button className="ra-select__trigger">
            <SelectValue className="ra-select__value" />
            <ChevronDown size={16} strokeWidth={1.75} className="ra-select__chevron" aria-hidden="true" />
          </Button>
          <Popover className="ra-popover" offset={4}>
            <ListBox className="ra-listbox">
              {STAMP_DOC_OPTIONS.map(([v, label]) => (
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

        <div className="field">
          <label className="field__label" htmlFor={id}>
            記載金額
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
            {[30000, 100000, 1000000, 5000000, 30000000].map((v) => (
              <ToggleButton key={v} id={String(v)} className="preset">
                {v >= 10000 ? `${v / 10000}万` : `${v.toLocaleString('ja-JP')}`}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </div>

        <Switch className="option ra-switch" isSelected={isElectronic} onChange={setIsElectronic}>
          <span className="option__title">電子契約・PDF発行</span>
          <span className="ra-switch__track" aria-hidden="true">
            <span className="ra-switch__thumb" />
          </span>
          <span className="option__note">紙の原本を作らない場合</span>
        </Switch>
      </section>

      <article className="slip" aria-label="印紙税の計算結果">
        <header className="slip__head">
          <h2 className="slip__title">
            <FileSignature size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>必要な収入印紙額</span>
          </h2>
        </header>
        <div className="net">
          <div>
            <p className="net__label">{res.isExempt ? '非課税' : '印紙税額'}</p>
            <p className="net__amount" aria-live="polite">
              {yen(res.stampTax)}
              <span className="net__yen">円</span>
            </p>
            <p className="net__sub">{res.note}</p>
          </div>
        </div>
      </article>
    </div>
  );
};

/* ───────── 5. 自動車税（種別割） ───────── */

const CAR_CONDITIONS: [CarTaxCondition, string][] = [
  ['new-era', '2019年10月以降に初回登録'],
  ['old-era', '2019年9月以前に初回登録'],
  ['over-13y', '初回登録から13年超（重課）'],
  ['ev-green', 'EV等（グリーン化特例・翌年度）'],
];

const CarTaxTool = () => {
  const [band, setBand] = useState<EngineBand>('1500');
  const [condition, setCondition] = useState<CarTaxCondition>('new-era');

  const res = useMemo(() => calculateCarTax(band, condition), [band, condition]);

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="自動車税の条件">
        <Select
          className="field ra-select"
          selectedKey={band}
          onSelectionChange={(key) => {
            if (key !== null) setBand(String(key) as EngineBand);
          }}
          isDisabled={condition === 'ev-green'}
        >
          <Label className="field__label">総排気量（自家用乗用車）</Label>
          <Button className="ra-select__trigger">
            <SelectValue className="ra-select__value" />
            <ChevronDown size={16} strokeWidth={1.75} className="ra-select__chevron" aria-hidden="true" />
          </Button>
          <Popover className="ra-popover" offset={4}>
            <ListBox className="ra-listbox">
              {(Object.keys(ENGINE_BAND_LABELS) as EngineBand[]).map((k) => (
                <ListBoxItem key={k} id={k} textValue={ENGINE_BAND_LABELS[k]} className="ra-option">
                  {({ isSelected }) => (
                    <>
                      <span>{ENGINE_BAND_LABELS[k]}</span>
                      {isSelected && <Check size={14} strokeWidth={2.25} className="ra-option__check" aria-hidden="true" />}
                    </>
                  )}
                </ListBoxItem>
              ))}
            </ListBox>
          </Popover>
        </Select>

        <Select
          className="field ra-select"
          selectedKey={condition}
          onSelectionChange={(key) => {
            if (key !== null) setCondition(String(key) as CarTaxCondition);
          }}
        >
          <Label className="field__label">登録時期・特例</Label>
          <Button className="ra-select__trigger">
            <SelectValue className="ra-select__value" />
            <ChevronDown size={16} strokeWidth={1.75} className="ra-select__chevron" aria-hidden="true" />
          </Button>
          <Popover className="ra-popover" offset={4}>
            <ListBox className="ra-listbox">
              {CAR_CONDITIONS.map(([v, label]) => (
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
      </section>

      <article className="slip" aria-label="自動車税の計算結果">
        <header className="slip__head">
          <h2 className="slip__title">
            <Car size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>自動車税（種別割）の年額</span>
          </h2>
        </header>
        <div className="net">
          <div>
            <p className="net__label">年額（毎年4月1日時点）</p>
            <p className="net__amount" aria-live="polite">
              {yen(res.annualTax)}
              <span className="net__yen">円</span>
            </p>
            <p className="net__rate">
              月あたり目安 <span className="num">{yen(res.monthlyEquivalent)}円</span>
            </p>
            <p className="net__sub">{res.note}</p>
          </div>
        </div>
      </article>
    </div>
  );
};

/* ───────── 6. 固定資産税・都市計画税 ───────── */

const PropertyTaxTool = () => {
  const landId = useId();
  const bldgId = useId();
  const [landMan, setLandMan] = useState('1500');
  const [bldgMan, setBldgMan] = useState('1200');
  const [isResidentialLand, setIsResidentialLand] = useState(true);
  const [isNewBuilding, setIsNewBuilding] = useState(false);
  const [inUrbanizationArea, setInUrbanizationArea] = useState(true);

  const res = useMemo(
    () =>
      calculatePropertyTax({
        landValue: (Number(landMan) || 0) * 10_000,
        buildingValue: (Number(bldgMan) || 0) * 10_000,
        isResidentialLand,
        isNewBuilding,
        inUrbanizationArea,
      }),
    [landMan, bldgMan, isResidentialLand, isNewBuilding, inUrbanizationArea],
  );

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="固定資産税の条件">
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
            家屋（建物）の固定資産税評価額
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
          <p className="field__hint">評価額は購入価格のおおむね5〜7割が目安です。</p>
        </div>

        <Switch className="option ra-switch" isSelected={isResidentialLand} onChange={setIsResidentialLand}>
          <span className="option__title">小規模住宅用地（200㎡以下）</span>
          <span className="ra-switch__track" aria-hidden="true">
            <span className="ra-switch__thumb" />
          </span>
          <span className="option__note">土地の評価額を1/6（都市計画税は1/3）に軽減</span>
        </Switch>

        <Switch className="option ra-switch" isSelected={isNewBuilding} onChange={setIsNewBuilding}>
          <span className="option__title">新築住宅の軽減措置</span>
          <span className="ra-switch__track" aria-hidden="true">
            <span className="ra-switch__thumb" />
          </span>
          <span className="option__note">建物の固定資産税を1/2に軽減（3〜5年間）</span>
        </Switch>

        <Switch className="option ra-switch" isSelected={inUrbanizationArea} onChange={setInUrbanizationArea}>
          <span className="option__title">市街化区域（都市計画税あり）</span>
          <span className="ra-switch__track" aria-hidden="true">
            <span className="ra-switch__thumb" />
          </span>
          <span className="option__note">上限税率 0.3% で試算</span>
        </Switch>
      </section>

      <article className="slip" aria-label="固定資産税の計算結果">
        <header className="slip__head">
          <h2 className="slip__title">
            <Home size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>固定資産税・都市計画税の年額</span>
          </h2>
        </header>
        <div className="net">
          <div>
            <p className="net__label">年間合計目安</p>
            <p className="net__amount" aria-live="polite">
              {yen(res.totalAnnualTax)}
              <span className="net__yen">円</span>
            </p>
            <p className="net__rate">
              年4回分納の1回あたり目安 <span className="num">{yen(res.quarterlyInstallment)}円</span>
            </p>
          </div>
        </div>
        <dl className="ledger__rows tax-tool__rows">
          <div className="row">
            <dt>固定資産税（土地・1.4%）</dt>
            <dd className="num">{yen(res.landFixedTax)}円</dd>
          </div>
          <div className="row">
            <dt>固定資産税（家屋・1.4%）</dt>
            <dd className="num">{yen(res.buildingFixedTax)}円</dd>
          </div>
          <div className="row">
            <dt>都市計画税（0.3%）</dt>
            <dd className="num">{yen(res.cityPlanningTax)}円</dd>
          </div>
          <div className="row row--total">
            <dt>年間合計</dt>
            <dd className="num">{yen(res.totalAnnualTax)}円</dd>
          </div>
        </dl>
      </article>
    </div>
  );
};

/* ───────── 7. 退職金 ───────── */

const RetirementTool = () => {
  const amtId = useId();
  const yrId = useId();
  const [amountMan, setAmountMan] = useState('1500');
  const [years, setYears] = useState('25');

  const res = useMemo(
    () => calculateRetirementTax((Number(amountMan) || 0) * 10_000, Number(years) || 1),
    [amountMan, years],
  );

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="退職金の条件">
        <div className="field">
          <label className="field__label" htmlFor={amtId}>
            退職金の額面
          </label>
          <div className="amount amount--large">
            <input
              id={amtId}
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
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            selectedKeys={new Set([amountMan])}
            onSelectionChange={(keys) => {
              const next = [...keys][0];
              if (next !== undefined) setAmountMan(String(next));
            }}
            aria-label="退職金の候補"
          >
            {[500, 1000, 1500, 2000, 3000].map((v) => (
              <ToggleButton key={v} id={String(v)} className="preset">
                {v}万
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </div>

        <div className="field">
          <label className="field__label" htmlFor={yrId}>
            勤続年数（1年未満切り上げ）
          </label>
          <div className="amount">
            <input
              id={yrId}
              className="amount__input"
              inputMode="numeric"
              value={years}
              onChange={(e) => {
                const v = toDigits(e.target.value);
                if (v !== null) setYears(v);
              }}
            />
            <span className="amount__unit">年</span>
          </div>
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            selectedKeys={new Set([years])}
            onSelectionChange={(keys) => {
              const next = [...keys][0];
              if (next !== undefined) setYears(String(next));
            }}
            aria-label="勤続年数の候補"
          >
            {[5, 10, 15, 20, 25, 30, 38].map((v) => (
              <ToggleButton key={v} id={String(v)} className="preset">
                {v}年
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </div>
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

const InvestmentTool = () => {
  const id = useId();
  const [profitMan, setProfitMan] = useState('100');
  const res = useMemo(() => calculateInvestmentTax((Number(profitMan) || 0) * 10_000), [profitMan]);

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="投資利益の条件">
        <div className="field">
          <label className="field__label" htmlFor={id}>
            株・投資信託の売却益・配当
          </label>
          <div className="amount amount--large">
            <input
              id={id}
              className="amount__input"
              inputMode="numeric"
              value={profitMan}
              onChange={(e) => {
                const v = toDigits(e.target.value);
                if (v !== null) setProfitMan(v);
              }}
            />
            <span className="amount__unit">万円</span>
          </div>
          <p className="field__hint">課税口座（特定口座・一般口座）の税率は20.315%です。</p>
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            selectedKeys={new Set([profitMan])}
            onSelectionChange={(keys) => {
              const next = [...keys][0];
              if (next !== undefined) setProfitMan(String(next));
            }}
            aria-label="利益の候補"
          >
            {[30, 50, 100, 300, 500, 1000].map((v) => (
              <ToggleButton key={v} id={String(v)} className="preset">
                {v}万
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </div>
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
          <span>PR：新NISA口座（手数料無料）</span>
          <a href={AFF_URLS.sbiSec} className="affiliate__cta" target="_blank" rel="sponsored noopener noreferrer">
            <span>SBI証券を見る</span>
            <ExternalLink size={13} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
      </article>
    </div>
  );
};

export const MultiTaxCalculator = ({ tool }: { tool: TaxToolId }) => (
  <div className="tax-tool">
    <ToolSwitcher active={tool} />
    {tool === 'shohizei' && <ConsumptionTool />}
    {tool === 'zoyozei' && <GiftTool />}
    {tool === 'sozokuzei' && <InheritanceTool />}
    {tool === 'inshizei' && <StampTool />}
    {tool === 'jidoshazei-shubetsuwari' && <CarTaxTool />}
    {tool === 'koteishisanzei' && <PropertyTaxTool />}
    {tool === 'taishokukin' && <RetirementTool />}
    {tool === 'toushi' && <InvestmentTool />}
  </div>
);
