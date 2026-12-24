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
  Building,
  Calculator,
  Car,
  Check,
  ChevronDown,
  Coins,
  FileSignature,
  Gift,
  HandCoins,
  Home,
  KeyRound,
  PiggyBank,
  Scale,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import { calculatePay, MAN } from '@domain/tax';
import {
  calculateCarTax,
  calculateChange2027,
  calculateConsumptionTax,
  calculateCryptoTax,
  calculateGiftTax,
  calculateHomeBudget,
  calculateHousingLoanCredit,
  calculateIdecoTaxSaving,
  calculateInheritanceTax,
  calculateInvestmentTax,
  calculateMedicalDeduction,
  calculatePropertyTax,
  calculateRealEstateAcquisitionTax,
  calculateRegistrationTax,
  calculateRetirementTax,
  calculateShienkin,
  calculateStampDuty,
  calculateTaxCardPay,
  ENGINE_BAND_LABELS,
  FILING_QUESTIONS,
  IDECO_MAX_MONTHLY,
  judgeFiling,
  readWithholdingSlip,
  shienkinLimit,
} from '@domain/taxes';
import { pickOffer } from '../../../site/affiliates';
import { PrAnchor } from '../../../site/PrAnchor';
import type { AffKey } from '../../../site/affiliates';
import type {
  CarTaxCondition,
  ConsumptionMode,
  ConsumptionRate,
  EngineBand,
  FilingQuestionId,
  GiftTaxType,
  HousingType,
  IdecoOccupation,
  StampDocType,
  TaxToolId,
} from '@domain/taxes';
import { depositInterest } from '@domain/banks';
import { formatYen as yen } from '@utils';

const toDigits = (raw: string) => {
  const value = raw.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
  return /^\d*$/.test(value) ? value : null;
};

/** 小数点を1つまで許す（金利など） */
const toDecimal = (raw: string) => {
  const value = raw.replace(/[０-９．]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
  return /^\d*\.?\d*$/.test(value) ? value : null;
};

const TOOL_LINKS: { id: TaxToolId; label: string; href: string; Icon: typeof ShoppingBag }[] = [
  { id: 'change-2027', label: '2027年の変更', href: '/2027/', Icon: TrendingUp },
  { id: 'shienkin', label: '支援金（給付）', href: '/shienkin/', Icon: HandCoins },
  { id: 'shohizei', label: '消費税', href: '/zeikin/shohizei/', Icon: ShoppingBag },
  { id: 'zoyozei', label: '贈与税', href: '/zeikin/zoyozei/', Icon: Gift },
  { id: 'sozokuzei', label: '相続税', href: '/zeikin/sozokuzei/', Icon: Scale },
  { id: 'inshizei', label: '印紙税', href: '/zeikin/inshizei/', Icon: FileSignature },
  { id: 'jidoshazei-shubetsuwari', label: '自動車税', href: '/zeikin/jidoshazei-shubetsuwari/', Icon: Car },
  { id: 'koteishisanzei', label: '固定資産税', href: '/zeikin/koteishisanzei/', Icon: Home },
  { id: 'housing-loan', label: '住宅ローン控除', href: '/tedori/housing-loan/', Icon: KeyRound },
  { id: 'home-budget', label: '住宅ローンの目安', href: '/tedori/jutaku-yosan/', Icon: Home },
  { id: 'deposit-interest', label: '預金の利息', href: '/kinri/risoku/', Icon: PiggyBank },
  { id: 'fudosan-shutokuzei', label: '不動産取得税', href: '/zeikin/fudosan-shutokuzei/', Icon: Building },
  { id: 'toroku-menkyozei', label: '登録免許税', href: '/zeikin/toroku-menkyozei/', Icon: FileSignature },
  { id: 'taishokukin', label: '退職金', href: '/tedori/taishokukin/', Icon: Briefcase },
  { id: 'toushi', label: '株・新NISA', href: '/tedori/toushi-zeikin/', Icon: TrendingUp },
  { id: 'crypto', label: '仮想通貨', href: '/tedori/crypto-tax/', Icon: Coins },
  { id: 'medical', label: '医療費控除', href: '/tedori/iryouhi-koujo/', Icon: FileSignature },
  { id: 'filing-check', label: '確定申告判定', href: '/tedori/kakutei-shinkoku/', Icon: Check },
  { id: 'ideco', label: 'iDeCo節税', href: '/tedori/ideco/', Icon: TrendingUp },
  { id: 'tenshoku', label: '転職手取りアップ', href: '/tedori/tenshoku/', Icon: Briefcase },
  { id: 'gensen', label: '源泉徴収票', href: '/gensen-choshuhyo/', Icon: FileSignature },
  { id: 'card-pay', label: 'クレカ納付', href: '/tedori/tax-card-pay/', Icon: Coins },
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
  const nisaPr = pickOffer('sbiSec', 'SBI証券を見る');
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
          <span>PR：新NISA口座（元本割れの可能性があります）</span>
          <PrAnchor offer={nisaPr.offer} placement="tool" cta={nisaPr.cta} />
        </div>
      </article>
    </div>
  );
};

/* ───────── 9. 住宅ローン控除（13年間） ───────── */

const HOUSING_TYPE_OPTIONS: [HousingType, string][] = [
  ['long-term', '新築：長期優良・低炭素（13年）'],
  ['zeh', '新築：ZEH水準省エネ（13年）'],
  ['energy', '新築：省エネ基準適合（13年）'],
  ['existing-certified', '中古：長期優良・低炭素・ZEH（13年）'],
  ['existing-energy', '中古：省エネ基準適合（13年）'],
  ['existing', '中古：そのほか（10年）'],
];

const HousingLoanTool = () => {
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

const HomeBudgetTool = () => {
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

/* ───────── 預金の利息 ───────── */

const DepositInterestTool = () => {
  const amountId = useId();
  const rateId = useId();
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
        <div className="field">
          <label className="field__label" htmlFor={amountId}>預ける金額</label>
          <div className="amount amount--large">
            <input id={amountId} className="amount__input" inputMode="numeric" value={amountMan} onChange={(e) => { const v = toDigits(e.target.value); if (v !== null) setAmountMan(v); }} />
            <span className="amount__unit">万円</span>
          </div>
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            selectedKeys={new Set([amountMan])}
            onSelectionChange={(keys) => { const next = [...keys][0]; if (next !== undefined) setAmountMan(String(next)); }}
            aria-label="金額の候補"
          >
            {[10, 50, 100, 300, 500, 1000].map((v) => (
              <ToggleButton key={v} id={String(v)} className="preset">{v}万</ToggleButton>
            ))}
          </ToggleButtonGroup>
        </div>

        <div className="field">
          <label className="field__label" htmlFor={rateId}>金利（年・税引前）</label>
          <div className="amount">
            <input id={rateId} className="amount__input" inputMode="decimal" value={rate} onChange={(e) => { const v = toDecimal(e.target.value); if (v !== null) setRate(v); }} />
            <span className="amount__unit">%</span>
          </div>
          <p className="field__hint">0.5%は、多くの銀行の普通預金の金利（2026年12月）</p>
        </div>

        <div className="field">
          <span className="field__label">期間</span>
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={new Set([years])}
            onSelectionChange={(keys) => { const next = [...keys][0]; if (next !== undefined) setYears(String(next)); }}
            aria-label="期間"
          >
            {[['0.5', '半年'], ['1', '1年'], ['2', '2年'], ['3', '3年'], ['5', '5年'], ['10', '10年']].map(([id, label]) => (
              <ToggleButton key={id} id={id} className="preset">{label}</ToggleButton>
            ))}
          </ToggleButtonGroup>
        </div>

        <div className="field">
          <span className="field__label">利息の付き方</span>
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={new Set([compound])}
            onSelectionChange={(keys) => { const next = [...keys][0]; if (next !== undefined) setCompound(String(next)); }}
            aria-label="利息の付き方"
          >
            <ToggleButton id="no" className="preset">単利</ToggleButton>
            <ToggleButton id="yes" className="preset">半年複利</ToggleButton>
          </ToggleButtonGroup>
        </div>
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

/* ───────── 10. 不動産取得税 ───────── */

const RealEstateAcqTool = () => {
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

const RegistrationTaxTool = () => {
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

/* ───────── 12. 暗号資産（仮想通貨）の税金 ───────── */

const CryptoTaxTool = () => {
  const baseId = useId();
  const profId = useId();
  const [baseMan, setBaseMan] = useState('300');
  const [profitMan, setProfitMan] = useState('200');

  const res = useMemo(
    () => calculateCryptoTax((Number(baseMan) || 0) * 10_000, (Number(profitMan) || 0) * 10_000),
    [baseMan, profitMan],
  );

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="暗号資産の税金条件">
        <div className="field">
          <label className="field__label" htmlFor={profId}>
            暗号資産の年間利益（売却・交換益）
          </label>
          <div className="amount amount--large">
            <input
              id={profId}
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
            {[50, 100, 200, 500, 1000, 3000].map((v) => (
              <ToggleButton key={v} id={String(v)} className="preset">
                {v}万
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </div>

        <div className="field">
          <label className="field__label" htmlFor={baseId}>
            本業の課税所得（目安：年収500万なら約230万円）
          </label>
          <div className="amount">
            <input
              id={baseId}
              className="amount__input"
              inputMode="numeric"
              value={baseMan}
              onChange={(e) => {
                const v = toDigits(e.target.value);
                if (v !== null) setBaseMan(v);
              }}
            />
            <span className="amount__unit">万円</span>
          </div>
        </div>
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

/* ───────── 13. 医療費控除シミュレーター ───────── */

const MedicalTool = () => {
  const costId = useId();
  const reimbId = useId();
  const incId = useId();
  const [cost, setCost] = useState('300000');
  const [reimbursed, setReimbursed] = useState('0');
  const [taxableMan, setTaxableMan] = useState('300');

  const res = useMemo(
    () => calculateMedicalDeduction((Number(taxableMan) || 0) * 10_000, Number(cost) || 0, Number(reimbursed) || 0),
    [taxableMan, cost, reimbursed],
  );

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="医療費控除の条件">
        <div className="field">
          <label className="field__label" htmlFor={costId}>1年間の医療費合計（家族合算可）</label>
          <div className="amount amount--large">
            <input id={costId} className="amount__input" inputMode="numeric" value={cost} onChange={(e) => { const v = toDigits(e.target.value); if (v !== null) setCost(v); }} />
            <span className="amount__unit">円</span>
          </div>
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            selectedKeys={new Set([cost])}
            onSelectionChange={(keys) => { const next = [...keys][0]; if (next !== undefined) setCost(String(next)); }}
            aria-label="医療費の候補"
          >
            {[150000, 200000, 300000, 500000, 1000000].map((v) => (
              <ToggleButton key={v} id={String(v)} className="preset">{v / 10000}万</ToggleButton>
            ))}
          </ToggleButtonGroup>
        </div>
        <div className="field">
          <label className="field__label" htmlFor={reimbId}>保険金・高額療養費などの補填額</label>
          <div className="amount">
            <input id={reimbId} className="amount__input" inputMode="numeric" value={reimbursed} onChange={(e) => { const v = toDigits(e.target.value); if (v !== null) setReimbursed(v); }} />
            <span className="amount__unit">円</span>
          </div>
        </div>
        <div className="field">
          <label className="field__label" htmlFor={incId}>課税所得の目安（年収500万なら約230万円）</label>
          <div className="amount">
            <input id={incId} className="amount__input" inputMode="numeric" value={taxableMan} onChange={(e) => { const v = toDigits(e.target.value); if (v !== null) setTaxableMan(v); }} />
            <span className="amount__unit">万円</span>
          </div>
        </div>
      </section>

      <article className="slip" aria-label="医療費控除の還付・減額結果">
        <header className="slip__head">
          <h2 className="slip__title">
            <FileSignature size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>医療費控除で戻る・減る税金</span>
          </h2>
        </header>
        <div className="net">
          <div>
            <p className="net__label">所得税還付 ＋ 翌年住民税減額 合計</p>
            <p className="net__amount" aria-live="polite">
              {yen(res.totalBenefit)}
              <span className="net__yen">円</span>
            </p>
            <p className="net__rate">
              医療費控除額 <span className="num">{yen(res.deductionAmount)}円</span>
            </p>
          </div>
        </div>
        <dl className="ledger__rows tax-tool__rows">
          <div className="row"><dt>所得税の還付目安</dt><dd className="num">{yen(res.incomeTaxRefund)}円</dd></div>
          <div className="row"><dt>翌年住民税の減額目安（10%）</dt><dd className="num">{yen(res.residentTaxReduction)}円</dd></div>
          <div className="row row--total"><dt>トータル節税額</dt><dd className="num">{yen(res.totalBenefit)}円</dd></div>
        </dl>
      </article>
    </div>
  );
};

/* ───────── 14. 確定申告が必要か30秒判定ツール ───────── */

const FILING_KIND_NOTES = {
  must: '申告義務に関わる項目',
  refund: '還付（節税）に関わる項目',
  note: '申告のしかたに関わる項目',
} as const;

const FILING_VERDICTS = {
  required: {
    title: '確定申告が必要です',
    detail: '該当項目があるため、2026年分は2027年2月16日〜3月15日に確定申告と納税を行います。クラウド会計を使うとe-Taxまで自動化できます。',
  },
  refund: {
    title: '確定申告をすると税金が戻る可能性が高いです',
    detail: '義務はありませんが、還付申告（2026年分は2027年1月1日から5年間）で、払いすぎた所得税の還付や翌年の住民税の減額を受けられます。',
  },
  none: { title: '原則として確定申告は不要です', detail: '勤務先の年末調整のみで完了します。' },
} as const;

const TaxFilingCheckerTool = () => {
  const [checked, setChecked] = useState<Partial<Record<FilingQuestionId, boolean>>>({});
  const toggle = (id: FilingQuestionId, val: boolean) => setChecked((prev) => ({ ...prev, [id]: val }));

  const { verdict, mustCount, refundCount, cautions } = judgeFiling(checked);
  const { title, detail } = FILING_VERDICTS[verdict];

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="当てはまる項目を選択">
        {FILING_QUESTIONS.map((q) => (
          <Switch key={q.id} className="option ra-switch" isSelected={Boolean(checked[q.id])} onChange={(v) => toggle(q.id, v)}>
            <span className="option__title">{q.label}</span>
            <span className="ra-switch__track" aria-hidden="true">
              <span className="ra-switch__thumb" />
            </span>
            <span className="option__note">{FILING_KIND_NOTES[q.kind]}</span>
          </Switch>
        ))}
      </section>

      <article className="slip" aria-label="確定申告の判定結果">
        <header className="slip__head">
          <h2 className="slip__title">
            <Check size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>判定結果</span>
          </h2>
        </header>
        <div className="net">
          <div>
            <p className="net__label">あなたの状況</p>
            <p className="net__rate" aria-live="polite">
              <strong>{title}</strong>
            </p>
            <p className="net__sub">{detail}</p>
            {cautions.map((c) => (
              <p key={c} className="net__sub">{c}</p>
            ))}
          </div>
        </div>
        <dl className="ledger__rows tax-tool__rows">
          <div className="row"><dt>申告義務に該当した項目</dt><dd className="num">{mustCount}件</dd></div>
          <div className="row"><dt>還付・節税に該当した項目</dt><dd className="num">{refundCount}件</dd></div>
        </dl>
      </article>
    </div>
  );
};

/* ───────── 15. iDeCo 60歳までの累計節税シミュレーター ───────── */

const IdecoTool = () => {
  const ageId = useId();
  const incId = useId();
  const monthlyId = useId();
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
        <div className="field">
          <span className="field__label">職業区分</span>
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={new Set([occ])}
            onSelectionChange={(keys) => {
              const next = [...keys][0];
              if (next === 'employee' || next === 'civil' || next === 'freelance') setOcc(next);
            }}
          >
            <ToggleButton id="employee" className="preset">会社員</ToggleButton>
            <ToggleButton id="civil" className="preset">公務員</ToggleButton>
            <ToggleButton id="freelance" className="preset">自営業</ToggleButton>
          </ToggleButtonGroup>
          <p className="field__hint">上限は月{yen(max)}円（2027年1月の引き落とし分から）。企業年金がある会社員は、その掛金を引いた額まで</p>
        </div>
        <div className="field">
          <label className="field__label" htmlFor={monthlyId}>毎月の掛金（5,000円から）</label>
          <div className="amount">
            <input id={monthlyId} className="amount__input" inputMode="numeric" value={monthlyYen} onChange={(e) => { const v = toDigits(e.target.value); if (v !== null) setMonthlyYen(v); }} />
            <span className="amount__unit">円</span>
          </div>
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            selectedKeys={new Set([monthlyYen])}
            onSelectionChange={(keys) => { const next = [...keys][0]; if (next !== undefined) setMonthlyYen(String(next)); }}
            aria-label="掛金の候補"
          >
            {[10_000, 23_000, max].map((v) => (
              <ToggleButton key={v} id={String(v)} className="preset">{v === max ? '上限' : `${v / 10_000}万`}</ToggleButton>
            ))}
          </ToggleButtonGroup>
        </div>
        <div className="field">
          <label className="field__label" htmlFor={ageId}>現在の年齢</label>
          <div className="amount">
            <input id={ageId} className="amount__input" inputMode="numeric" value={age} onChange={(e) => { const v = toDigits(e.target.value); if (v !== null) setAge(v); }} />
            <span className="amount__unit">歳</span>
          </div>
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            selectedKeys={new Set([age])}
            onSelectionChange={(keys) => { const next = [...keys][0]; if (next !== undefined) setAge(String(next)); }}
            aria-label="年齢の候補"
          >
            {[25, 30, 35, 40, 45, 50].map((v) => (
              <ToggleButton key={v} id={String(v)} className="preset">{v}歳</ToggleButton>
            ))}
          </ToggleButtonGroup>
        </div>
        <div className="field">
          <label className="field__label" htmlFor={incId}>課税所得の目安（年収500万なら約230万円）</label>
          <div className="amount">
            <input id={incId} className="amount__input" inputMode="numeric" value={taxableMan} onChange={(e) => { const v = toDigits(e.target.value); if (v !== null) setTaxableMan(v); }} />
            <span className="amount__unit">万円</span>
          </div>
        </div>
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

/* ───────── 16. 転職・昇給の手取りアップシミュレーター ───────── */

const TenshokuTool = () => {
  const curId = useId();
  const [currentMan, setCurrentMan] = useState('500');
  const [raiseMan, setRaiseMan] = useState('100');

  const res = useMemo(() => {
    const cur = Math.max(100, Number(currentMan) || 500);
    const inc = Math.max(0, Number(raiseMan) || 0);
    const calc = (man: number) =>
      calculatePay({
        monthlySalary: Math.floor((man * MAN) / 12),
        annualBonus: 0,
        prefecture: '東京都',
        hasSocialInsurance: true,
        isCareInsured: false,
      }).employee;
    const before = calc(cur);
    const after = calc(cur + inc);
    const annualGain = after.takeHome.annual - before.takeHome.annual;
    const monthlyGain = after.takeHome.monthly - before.takeHome.monthly;
    return { cur, next: cur + inc, before, after, annualGain, monthlyGain, tenYearGain: annualGain * 10 };
  }, [currentMan, raiseMan]);

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="転職・昇給の条件">
        <div className="field">
          <label className="field__label" htmlFor={curId}>現在の年収</label>
          <div className="amount amount--large">
            <input id={curId} className="amount__input" inputMode="numeric" value={currentMan} onChange={(e) => { const v = toDigits(e.target.value); if (v !== null) setCurrentMan(v); }} />
            <span className="amount__unit">万円</span>
          </div>
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            selectedKeys={new Set([currentMan])}
            onSelectionChange={(keys) => { const next = [...keys][0]; if (next !== undefined) setCurrentMan(String(next)); }}
            aria-label="現在年収の候補"
          >
            {[350, 400, 500, 600, 700, 800, 1000].map((v) => (
              <ToggleButton key={v} id={String(v)} className="preset">{v}万</ToggleButton>
            ))}
          </ToggleButtonGroup>
        </div>

        <div className="field">
          <span className="field__label">転職・昇給による年収アップ額</span>
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={new Set([raiseMan])}
            onSelectionChange={(keys) => { const next = [...keys][0]; if (next !== undefined) setRaiseMan(String(next)); }}
            aria-label="昇給額の候補"
          >
            {[50, 100, 150, 200, 300, 500].map((v) => (
              <ToggleButton key={v} id={String(v)} className="preset">+{v}万</ToggleButton>
            ))}
          </ToggleButtonGroup>
        </div>
      </section>

      <article className="slip" aria-label="転職後の手取り増加シミュレーション">
        <header className="slip__head">
          <h2 className="slip__title">
            <Briefcase size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>年収 {res.cur}万 → {res.next}万円の手取り差</span>
          </h2>
        </header>
        <div className="net">
          <div>
            <p className="net__label">10年間で増える手取り累計</p>
            <p className="net__amount" aria-live="polite">
              +{yen(res.tenYearGain)}
              <span className="net__yen">円</span>
            </p>
            <p className="net__rate">
              年間 <span className="num">+{yen(res.annualGain)}円</span>（毎月{' '}
              <span className="num">+{yen(res.monthlyGain)}円</span> アップ）
            </p>
          </div>
        </div>
        <dl className="ledger__rows tax-tool__rows">
          <div className="row"><dt>現在（年収{res.cur}万円）の年間手取り</dt><dd className="num">{yen(res.before.takeHome.annual)}円</dd></div>
          <div className="row"><dt>転職後（年収{res.next}万円）の年間手取り</dt><dd className="num">{yen(res.after.takeHome.annual)}円</dd></div>
          <div className="row row--total"><dt>年間の手取り増加額</dt><dd className="num">+{yen(res.annualGain)}円</dd></div>
        </dl>
      </article>
    </div>
  );
};

/* ───────── 17. 税金クレカ納付 損益分岐点シミュレーター ───────── */

const CardPayTool = () => {
  const taxId = useId();
  const [taxMan, setTaxMan] = useState('30');
  const [rateStr, setRateStr] = useState('1.5');

  const res = useMemo(
    () => calculateTaxCardPay((Number(taxMan) || 0) * 10_000, Number(rateStr) || 0),
    [taxMan, rateStr],
  );

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="税金クレカ納付の条件">
        <div className="field">
          <label className="field__label" htmlFor={taxId}>
            納付する税額（所得税・消費税・法人税など）
          </label>
          <div className="amount amount--large">
            <input
              id={taxId}
              className="amount__input"
              inputMode="numeric"
              value={taxMan}
              onChange={(e) => {
                const v = toDigits(e.target.value);
                if (v !== null) setTaxMan(v);
              }}
            />
            <span className="amount__unit">万円</span>
          </div>
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            selectedKeys={new Set([taxMan])}
            onSelectionChange={(keys) => {
              const next = [...keys][0];
              if (next !== undefined) setTaxMan(String(next));
            }}
            aria-label="納税額の候補"
          >
            {[5, 10, 30, 50, 100, 300].map((v) => (
              <ToggleButton key={v} id={String(v)} className="preset">
                {v}万
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </div>

        <div className="field">
          <span className="field__label">クレジットカードのポイント還元率</span>
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={new Set([rateStr])}
            onSelectionChange={(keys) => {
              const next = [...keys][0];
              if (next !== undefined) setRateStr(String(next));
            }}
            aria-label="還元率の候補"
          >
            {['0.2', '0.5', '1.0', '1.2', '1.5', '2.0'].map((r) => (
              <ToggleButton key={r} id={r} className="preset">
                {r}%
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
          <p className="field__hint">国税の決済手数料は1万円ごとに99円（約0.99%）です。税金の支払いだけ還元率を下げているカードもあるので、税金の支払いでの率を選んでください。</p>
        </div>
      </section>

      <article className="slip" aria-label="税金クレカ納付の損益結果">
        <header className="slip__head">
          <h2 className="slip__title">
            <Coins size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>{res.isProfitable ? 'クレカ納付でお得' : '手数料が上回ります'}</span>
          </h2>
        </header>
        <div className="net">
          <div>
            <p className="net__label">ポイント − 決済手数料（純損益）</p>
            <p className="net__amount" aria-live="polite">
              {res.netGain >= 0 ? `+${yen(res.netGain)}` : yen(res.netGain)}
              <span className="net__yen">円</span>
            </p>
            <p className="net__rate">
              損益分岐の還元率 <span className="num">{res.breakEvenRatePct.toFixed(2)}%</span>
            </p>
          </div>
        </div>
        <dl className="ledger__rows tax-tool__rows">
          <div className="row"><dt>獲得ポイント目安（{rateStr}%）</dt><dd className="num">+{yen(res.pointsEarned)}円</dd></div>
          <div className="row"><dt>国税クレカ決済手数料</dt><dd className="num">−{yen(res.fee)}円</dd></div>
          <div className="row row--total"><dt>差引メリット</dt><dd className="num">{res.netGain >= 0 ? `+${yen(res.netGain)}` : yen(res.netGain)}円</dd></div>
        </dl>
      </article>
    </div>
  );
};

/* ───────── 19. 2027年の手取りと食費の変化 ───────── */

const signed = (n: number) => (n > 0 ? `+${yen(n)}` : yen(n));

const Change2027Tool = () => {
  const salaryId = useId();
  const foodId = useId();
  const [salaryMan, setSalaryMan] = useState('30');
  const [food, setFood] = useState('50000');
  const [family, setFamily] = useState('0');

  const res = useMemo(
    () =>
      calculateChange2027({
        monthlySalary: (Number(salaryMan) || 0) * 10_000,
        spouse: family !== '0',
        dependents: family === '2' ? 1 : family === '3' ? 2 : 0,
        food: Number(food) || 0,
      }),
    [salaryMan, food, family],
  );

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="2027年の変化の条件">
        <div className="field">
          <label className="field__label" htmlFor={salaryId}>
            月給（額面）
          </label>
          <div className="amount amount--large">
            <input
              id={salaryId}
              className="amount__input"
              inputMode="numeric"
              value={salaryMan}
              onChange={(e) => {
                const v = toDigits(e.target.value);
                if (v !== null) setSalaryMan(v);
              }}
            />
            <span className="amount__unit">万円</span>
          </div>
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            selectedKeys={new Set([salaryMan])}
            onSelectionChange={(keys) => {
              const next = [...keys][0];
              if (next !== undefined) setSalaryMan(String(next));
            }}
            aria-label="月給の候補"
          >
            {[20, 25, 30, 40, 50, 70].map((v) => (
              <ToggleButton key={v} id={String(v)} className="preset">
                {v}万
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </div>
        <div className="field">
          <span className="field__label">扶養している家族</span>
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={new Set([family])}
            onSelectionChange={(keys) => {
              const next = [...keys][0];
              if (next !== undefined) setFamily(String(next));
            }}
            aria-label="扶養している家族"
          >
            {[
              ['0', 'なし'],
              ['1', '配偶者'],
              ['2', '配偶者＋1人'],
              ['3', '配偶者＋2人'],
            ].map(([id, label]) => (
              <ToggleButton key={id} id={id} className="preset">
                {label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
          <p className="field__hint">人数に入れるのは16歳以上の子どもや親です。15歳以下は天引き額に関係しません。</p>
        </div>
        <div className="field">
          <label className="field__label" htmlFor={foodId}>
            1か月の食費（税込）
          </label>
          <div className="amount amount--large">
            <input
              id={foodId}
              className="amount__input"
              inputMode="numeric"
              value={food}
              onChange={(e) => {
                const v = toDigits(e.target.value);
                if (v !== null) setFood(v);
              }}
            />
            <span className="amount__unit">円</span>
          </div>
          <p className="field__hint">スーパーや持ち帰りの分だけを入れます。外食とお酒は税率が変わりません。</p>
        </div>
      </section>

      <article className="slip" aria-label="2027年の変化の結果">
        <header className="slip__head">
          <h2 className="slip__title">
            <TrendingUp size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>2027年の1か月の変化</span>
          </h2>
        </header>
        <div className="net">
          <div>
            <p className="net__label">4月からの1か月の差（手取り＋食費）</p>
            <p className="net__amount" aria-live="polite">
              {signed(res.monthly.apr)}
              <span className="net__yen">円</span>
            </p>
            <p className="net__rate">
              1月の給料からは <span className="num">{signed(res.monthly.jan)}円</span>
            </p>
          </div>
        </div>
        <dl className="ledger__rows tax-tool__rows">
          <div className="row"><dt>天引きの所得税（2026年）</dt><dd className="num">{yen(res.withheld2026)}円</dd></div>
          <div className="row"><dt>天引きの所得税（2027年1月から）</dt><dd className="num">{yen(res.withheld2027)}円</dd></div>
          <div className="row"><dt>食費の消費税が下がる分（4月から）</dt><dd className="num">{signed(res.foodSaving)}円</dd></div>
          <div className="row"><dt>厚生年金の上限の引き上げ（9月分から）</dt><dd className="num">{res.pensionIncrease > 0 ? `−${yen(res.pensionIncrease)}` : '0'}円</dd></div>
          <div className="row row--total"><dt>9月分からの1か月の差</dt><dd className="num">{signed(res.monthly.sep)}円</dd></div>
        </dl>
        <p className="slip__note">
          東京都・40歳未満の会社員の目安です。食費は、店の値段が税率どおりに下がった場合の額です。天引きが減った分は、年末調整で戻る額がその分少なくなります。
        </p>
      </article>
    </div>
  );
};

/* ───────── 就業者負担軽減支援金 ───────── */

const ShienkinTool = () => {
  const revenueId = useId();
  const [revenueMan, setRevenueMan] = useState('350');
  const [children, setChildren] = useState('0');
  const [insured, setInsured] = useState('yes');

  const { first, full } = useMemo(() => {
    const input = { revenue: (Number(revenueMan) || 0) * 10_000, children: Number(children), insured: insured === 'yes' };
    return { first: calculateShienkin(input, 'first'), full: calculateShienkin(input, 'full') };
  }, [revenueMan, children, insured]);
  const limit = (phase: 'first' | 'full') => `${yen(shienkinLimit(Number(children), phase) / 10_000)}万円`;

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="支援金の条件">
        <div className="field">
          <label className="field__label" htmlFor={revenueId}>
            自分の年収（額面）
          </label>
          <div className="amount amount--large">
            <input
              id={revenueId}
              className="amount__input"
              inputMode="numeric"
              value={revenueMan}
              onChange={(e) => {
                const v = toDigits(e.target.value);
                if (v !== null) setRevenueMan(v);
              }}
            />
            <span className="amount__unit">万円</span>
          </div>
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            selectedKeys={new Set([revenueMan])}
            onSelectionChange={(keys) => {
              const next = [...keys][0];
              if (next !== undefined) setRevenueMan(String(next));
            }}
            aria-label="年収の候補"
          >
            {[100, 200, 300, 400, 450, 500].map((v) => (
              <ToggleButton key={v} id={String(v)} className="preset">
                {v}万
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
          <p className="field__hint">世帯の合計ではなく、1人ずつの年収です。2027年の支給は、2026年の年収で決まります。</p>
        </div>
        <div className="field">
          <span className="field__label">自分の扶養に入れている子ども</span>
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={new Set([children])}
            onSelectionChange={(keys) => {
              const next = [...keys][0];
              if (next !== undefined) setChildren(String(next));
            }}
            aria-label="子どもの人数"
          >
            {['0', '1', '2', '3'].map((n) => (
              <ToggleButton key={n} id={n} className="preset">
                {n === '0' ? 'なし' : `${n}人`}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
          <p className="field__hint">2027・2028年度は16歳未満、2029年度からは19歳未満の子どもを数えます。共働きなら、税金の扶養に入れている親だけに加算されます。</p>
        </div>
        <div className="field">
          <span className="field__label">健康保険と年金</span>
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={new Set([insured])}
            onSelectionChange={(keys) => {
              const next = [...keys][0];
              if (next !== undefined) setInsured(String(next));
            }}
            aria-label="健康保険と年金"
          >
            <ToggleButton id="yes" className="preset">
              自分で払っている
            </ToggleButton>
            <ToggleButton id="no" className="preset">
              配偶者の扶養
            </ToggleButton>
          </ToggleButtonGroup>
        </div>
      </section>

      <article className="slip" aria-label="支援金の目安">
        <header className="slip__head">
          <h2 className="slip__title">
            <HandCoins size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>支援金の目安</span>
          </h2>
        </header>
        <div className="net">
          <div>
            <p className="net__label">2027年秋からの支給額（年1回）</p>
            <p className="net__amount" aria-live="polite">
              {yen(first)}
              <span className="net__yen">円</span>
            </p>
            <p className="net__rate">
              2029年度からの案では <span className="num">{yen(full)}円</span>
            </p>
          </div>
        </div>
        <dl className="ledger__rows tax-tool__rows">
          <div className="row"><dt>2027・2028年度（1年あたり）</dt><dd className="num">{yen(first)}円</dd></div>
          <div className="row"><dt>0円になる年収（2027・2028年度）</dt><dd className="num">{limit('first')}</dd></div>
          <div className="row"><dt>2029年度から（1年あたり）</dt><dd className="num">{yen(full)}円</dd></div>
          <div className="row"><dt>0円になる年収（2029年度から）</dt><dd className="num">{limit('full')}</dd></div>
        </dl>
        <p className="slip__note">
          {insured === 'no'
            ? '配偶者の会社の扶養に入り、自分で保険料を払っていない人（第3号被保険者）は、内閣府の案内では支援金の対象になりません。'
            : '2026年12月9日の政府案による、給与だけの人の目安です。正式な額と条件は、これから政令で決まります。'}
        </p>
      </article>
    </div>
  );
};

/* ───────── 18. 源泉徴収票の読み取り ───────── */

const SLIP_FIELDS = [
  { key: 'payment', label: '支払金額', hint: '1年間の額面。上の段の「種別」の右の欄' },
  { key: 'deductions', label: '所得控除の額の合計額', hint: '空欄なら 0 のままにする（年末調整をしていない票）' },
  { key: 'tax', label: '源泉徴収税額', hint: '上の段のいちばん右の欄' },
  { key: 'premiums', label: '社会保険料等の金額', hint: '中ほどの段の左の欄' },
] as const;

const SlipTool = () => {
  const id = useId();
  const [values, setValues] = useState({ payment: '5000000', deductions: '1780000', tax: '90800', premiums: '740000' });
  const res = useMemo(
    () =>
      readWithholdingSlip({
        payment: Number(values.payment) || 0,
        deductions: Number(values.deductions) || 0,
        tax: Number(values.tax) || 0,
        premiums: Number(values.premiums) || 0,
      }),
    [values],
  );
  const gap = yen(Math.abs(res.difference));
  const verdict = {
    match: { title: '税額は合っています', detail: '票の金額から計算した所得税と、源泉徴収税額が一致しています。' },
    less: {
      title: `計算より${gap}円少ない税額です`,
      detail: '住宅ローン控除や、年収850万円を超える人の所得金額調整控除があると少なくなります。「住宅借入金等特別控除の額」の欄を見てください。',
    },
    more: {
      title: `計算より${gap}円多い税額です`,
      detail: '入れた数字が票と同じか確かめてください。同じなら、勤務先に年末調整の内容を確認します。',
    },
    unadjusted:
      res.difference > 0
        ? {
            title: `確定申告で約${gap}円戻る見込みです`,
            detail: '年末調整をしていない票として、社会保険料控除と基礎控除だけで計算しました。ほかの給与や収入があると変わります。',
          }
        : { title: '年末調整をしていない票です', detail: 'ほかの給与や収入と合わせて、確定申告が必要か確かめてください。' },
  }[res.verdict];

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="源泉徴収票の金額">
        {SLIP_FIELDS.map((f) => (
          <div className="field" key={f.key}>
            <label className="field__label" htmlFor={`${id}-${f.key}`}>{f.label}</label>
            <div className="amount">
              <input
                id={`${id}-${f.key}`}
                className="amount__input"
                inputMode="numeric"
                autoComplete="off"
                aria-describedby={`${id}-${f.key}-hint`}
                value={values[f.key]}
                onChange={(e) => {
                  const v = toDigits(e.target.value.replace(/[,，]/g, ''));
                  if (v !== null && v.length <= 10) setValues((prev) => ({ ...prev, [f.key]: v }));
                }}
              />
              <span className="amount__unit">円</span>
            </div>
            <p className="field__hint" id={`${id}-${f.key}-hint`}>{f.hint}</p>
          </div>
        ))}
      </section>

      <article className="slip" aria-label="源泉徴収票の読み取り結果">
        <header className="slip__head">
          <h2 className="slip__title">
            <FileSignature size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>源泉徴収票から分かること</span>
          </h2>
        </header>
        <div className="net">
          <div>
            <p className="net__label">1年間の手取りの目安</p>
            <p className="net__amount" aria-live="polite">
              {yen(res.takeHome)}
              <span className="net__yen">円</span>
            </p>
            <p className="net__rate"><strong>{verdict.title}</strong></p>
            <p className="net__sub">{verdict.detail}</p>
          </div>
        </div>
        <dl className="ledger__rows tax-tool__rows">
          <div className="row"><dt>給与所得控除後の金額</dt><dd className="num">{yen(res.income)}円</dd></div>
          <div className="row"><dt>課税される所得</dt><dd className="num">{yen(res.taxable)}円</dd></div>
          <div className="row"><dt>計算した所得税（税率{Math.round(res.marginalRate * 100)}%）</dt><dd className="num">{yen(res.expectedTax)}円</dd></div>
          <div className="row"><dt>翌年6月からの住民税の目安</dt><dd className="num">{yen(res.residentTax)}円</dd></div>
          <div className="row row--total"><dt>ふるさと納税の上限の目安</dt><dd className="num">{yen(res.furusatoLimit)}円</dd></div>
        </dl>
      </article>
    </div>
  );
};

const TOOL_PR: Record<TaxToolId, { tag: string; text: string; cta: string; offer: AffKey }> = {
  shohizei: { tag: 'インボイス・確定申告', text: '消費税申告・2割特例を自動計算するクラウド会計', cta: 'freee会計を見る', offer: 'freee' },
  zoyozei: { tag: '贈与・節税相談', text: '生前贈与の非課税設計を相続専門の税理士に無料相談', cta: '税理士に相談', offer: 'inheritance' },
  sozokuzei: { tag: '相続税対策', text: '土地評価・小規模宅地特例で相続税を下げる専門家比較', cta: '相続税理士を比較', offer: 'inheritance' },
  inshizei: { tag: '電子契約で非課税', text: 'クラウド会計・電子契約で印紙代と経理の手間を削減', cta: 'freeeを見る', offer: 'freee' },
  'jidoshazei-shubetsuwari': { tag: '自動車保険の見直し', text: '毎年の維持費を下げる自動車保険一括見積もり', cta: '保険料を比較', offer: 'carInsurance' },
  koteishisanzei: { tag: '不動産の相場確認', text: '所有する土地・マンションの売却・活用相場を一括査定', cta: '無料で一括査定', offer: 'realEstate' },
  'housing-loan': { tag: '住宅ローンの比較', text: '銀行ごとの金利を無料で比べる（新規の借入れ・借り換え）', cta: '金利を比較する', offer: 'housingLoan' },
  'home-budget': { tag: '住宅ローンの比較', text: '銀行ごとの金利を無料で比べる（新規の借入れ・借り換え）', cta: '金利を比較する', offer: 'housingLoan' },
  'deposit-interest': { tag: 'ふるさと納税', text: '上限の目安までなら、自己負担2,000円で返礼品を受け取れる', cta: '楽天ふるさと納税を見る', offer: 'rakutenFurusato' },
  'fudosan-shutokuzei': { tag: '住宅ローン・不動産', text: '銀行ごとの住宅ローンの金利を無料で比べる', cta: 'ローン金利を比較', offer: 'housingLoan' },
  'toroku-menkyozei': { tag: '住宅ローン・不動産', text: '銀行ごとの住宅ローンの金利を無料で比べる', cta: 'ローン金利を比較', offer: 'housingLoan' },
  taishokukin: { tag: '退職金の資産運用', text: '退職金の一部を新NISAで運用する（元本割れの可能性があります）', cta: 'SBI証券を見る', offer: 'sbiSec' },
  toushi: { tag: '新NISA口座', text: '運用益が非課税になる新NISA口座（元本割れの可能性があります）', cta: 'SBI証券を見る', offer: 'sbiSec' },
  crypto: { tag: '損益計算を自動化', text: '取引所・DeFi履歴から確定申告用の損益を自動算出', cta: 'クリプタクトを見る', offer: 'cryptoTax' },
  medical: { tag: '確定申告を簡単に', text: 'スマホから医療費控除・e-Taxを簡単に作成できるクラウド会計', cta: 'freee会計を見る', offer: 'freee' },
  'filing-check': { tag: '確定申告・青色65万', text: '質問に答えるだけで確定申告書を自動作成・e-Tax提出', cta: 'freee会計を無料で試す', offer: 'freee' },
  ideco: { tag: 'iDeCo口座', text: '商品の数と手数料で比べて選ぶ（60歳まで原則引き出せず、元本割れの可能性もあります）', cta: '松井証券 iDeCoを見る', offer: 'matsuiIdeco' },
  tenshoku: { tag: '年収の相場', text: 'いまの経験でどのくらいの年収が提示されるかを、無料の登録で確かめる', cta: 'ビズリーチを見る', offer: 'bizreach' },
  'card-pay': { tag: 'ビジネスカード', text: '事業の支払いを私用と分け、明細を会計ソフトに取り込みやすくする', cta: 'カード詳細を見る', offer: 'bizCard' },
  'change-2027': { tag: 'ふるさと納税', text: '上限の目安までなら、自己負担2,000円で返礼品を受け取れる', cta: '楽天ふるさと納税を見る', offer: 'rakutenFurusato' },
  shienkin: { tag: 'ふるさと納税', text: '上限の目安までなら、自己負担2,000円で返礼品を受け取れる', cta: '楽天ふるさと納税を見る', offer: 'rakutenFurusato' },
  gensen: { tag: 'ふるさと納税', text: '上限の目安までなら、自己負担2,000円で返礼品を受け取れる', cta: '楽天ふるさと納税を見る', offer: 'rakutenFurusato' },
};

/** plain は、契約先のサイトに置くとき。ほかの計算機への案内と PR を出さない */
export const MultiTaxCalculator = ({ tool, plain = false }: { tool: TaxToolId; plain?: boolean }) => {
  const pr = { ...TOOL_PR[tool], ...pickOffer(TOOL_PR[tool].offer, TOOL_PR[tool].cta) };
  return (
    <div className="tax-tool">
      {!plain && <ToolSwitcher active={tool} />}
      {tool === 'shohizei' && <ConsumptionTool />}
      {tool === 'zoyozei' && <GiftTool />}
      {tool === 'sozokuzei' && <InheritanceTool />}
      {tool === 'inshizei' && <StampTool />}
      {tool === 'jidoshazei-shubetsuwari' && <CarTaxTool />}
      {tool === 'koteishisanzei' && <PropertyTaxTool />}
      {tool === 'housing-loan' && <HousingLoanTool />}
      {tool === 'home-budget' && <HomeBudgetTool />}
      {tool === 'deposit-interest' && <DepositInterestTool />}
      {tool === 'fudosan-shutokuzei' && <RealEstateAcqTool />}
      {tool === 'toroku-menkyozei' && <RegistrationTaxTool />}
      {tool === 'taishokukin' && <RetirementTool />}
      {tool === 'toushi' && <InvestmentTool />}
      {tool === 'crypto' && <CryptoTaxTool />}
      {tool === 'medical' && <MedicalTool />}
      {tool === 'filing-check' && <TaxFilingCheckerTool />}
      {tool === 'ideco' && <IdecoTool />}
      {tool === 'tenshoku' && <TenshokuTool />}
      {tool === 'card-pay' && <CardPayTool />}
      {tool === 'gensen' && <SlipTool />}
      {tool === 'change-2027' && <Change2027Tool />}
      {tool === 'shienkin' && <ShienkinTool />}
      {!plain && (
        <aside className="tool-pr" aria-label="関連サービス（PR）">
          <div className="tool-pr__body">
            <span className="affiliate__pr">PR</span>
            <span className="affiliate__tag">{pr.tag}</span>
            <span className="tool-pr__text">{pr.text}</span>
          </div>
          <PrAnchor offer={pr.offer} placement="tool" cta={pr.cta} />
        </aside>
      )}
    </div>
  );
};
