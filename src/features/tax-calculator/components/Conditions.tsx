import { memo, useId } from 'react';
import type { ChangeEvent, ReactNode } from 'react';
import {
  Button,
  Disclosure,
  DisclosurePanel,
  Heading,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  Select,
  SelectValue,
  Slider,
  SliderThumb,
  SliderTrack,
  Switch,
  ToggleButton,
  ToggleButtonGroup,
} from 'react-aria-components';
import {
  Briefcase,
  Calendar,
  Check,
  ChevronDown,
  Coins,
  Landmark,
  Laptop,
  MapPin,
  Receipt,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { texts } from '@constants';
import { PREFECTURES } from '@domain/tax';
import type { AgeGroup, BlueReturnDeduction, BusinessTaxRate, Industry, Prefecture, ResidentTaxPayment, WorkStyle } from '@domain/tax';
import { formatYen as yen } from '@utils';
import { DEFAULT_EXTRA } from '../inputs';
import type { ConditionInputs, ExtraInputs, SalaryInputMode } from '../inputs';

export type { ConditionInputs } from '../inputs';

interface ConditionsProps {
  inputs: ConditionInputs;
  salaryError: string | null;
  furusatoLimit: number;
  onChange: <K extends keyof ConditionInputs>(key: K, value: ConditionInputs[K]) => void;
  /** 賞与・都道府県・年齢を折りたたみ、結果までを短くする */
  compact?: boolean;
  /** 前に入れた条件の名前。あれば入れ直すボタンを出す */
  restoreLabel?: string;
  onRestore?: () => void;
}

const MONTHLY_PRESETS = [20, 25, 30, 35, 40, 50, 70] as const;
const ANNUAL_PRESETS = [300, 400, 500, 600, 800, 1000] as const;
const MONTHLY_SLIDER = { min: 10, max: 120, step: 1 } as const;
const ANNUAL_SLIDER = { min: 120, max: 1500, step: 10 } as const;

const AGES = Object.keys(texts.form.age.options) as AgeGroup[];
const INDUSTRIES = Object.keys(texts.form.industry.options) as Industry[];
const RESIDENT_PAYMENTS = Object.keys(texts.form.residentTaxPayment.options) as ResidentTaxPayment[];
const BLUE_RETURNS: [string, string][] = [
  ['650000', texts.form.blueReturn.options['650000']],
  ['550000', texts.form.blueReturn.options['550000']],
  ['100000', texts.form.blueReturn.options['100000']],
  ['0', texts.form.blueReturn.options['0']],
];
const BUSINESS_TAXES: [string, string][] = [
  ['0.05', texts.form.businessTax.options['0.05']],
  ['0.04', texts.form.businessTax.options['0.04']],
  ['0.03', texts.form.businessTax.options['0.03']],
  ['0', texts.form.businessTax.options['0']],
];
const COUNTS = ['0', '1', '2', '3', '4', '5', '6'];
const MEMBERS = ['1', '2', '3', '4', '5', '6'];

// 全角数字のまま打たれても受け付ける。整数だけを通す
const toDigits = (raw: string) => {
  const value = raw.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
  return /^\d*$/.test(value) ? value : null;
};

// 料率（%）は小数を受け付ける（例 4.75）
const toDecimal = (raw: string) => {
  const value = raw.replace(/[０-９．]/g, (c) => (c === '．' ? '.' : String.fromCharCode(c.charCodeAt(0) - 0xfee0)));
  return /^\d{0,2}(\.\d{0,3})?$/.test(value) ? value : null;
};

type ExtraChange = <K extends keyof ExtraInputs>(key: K, value: ExtraInputs[K]) => void;

/** 小さな金額の入力欄（円・万円・%） */
const SmallAmount = ({
  label,
  unit,
  value,
  onValue,
  decimal = false,
  hint,
}: {
  label: string;
  unit: string;
  value: string;
  onValue: (v: string) => void;
  decimal?: boolean;
  hint?: string;
}) => {
  const id = useId();
  return (
    <div className="field field--small">
      <label className="field__label field__label--small" htmlFor={id}>
        {label}
      </label>
      <div className="amount amount--small">
        <input
          id={id}
          className="amount__input"
          inputMode={decimal ? 'decimal' : 'numeric'}
          autoComplete="off"
          placeholder="0"
          value={value}
          onChange={(e) => {
            const v = decimal ? toDecimal(e.target.value) : toDigits(e.target.value);
            if (v !== null) onValue(v);
          }}
          aria-describedby={hint ? `${id}-hint` : undefined}
        />
        <span className="amount__unit">{unit}</span>
      </div>
      {hint && (
        <p className="field__hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
    </div>
  );
};

/** React Aria Select による選択肢の入力欄 */
const Choice = <T extends string>({
  label,
  icon,
  value,
  options,
  onValue,
  hint,
  small = true,
}: {
  label: string;
  icon?: ReactNode;
  value: T;
  options: readonly (readonly [T, string])[];
  onValue: (v: T) => void;
  hint?: string;
  small?: boolean;
}) => (
  <Select
    className={small ? 'field field--small ra-select' : 'field ra-select'}
    selectedKey={value}
    onSelectionChange={(key) => {
      if (key !== null) onValue(String(key) as T);
    }}
  >
    <Label className={small ? 'field__label field__label--small field__label--icon' : 'field__label field__label--icon'}>
      {icon}
      <span>{label}</span>
    </Label>
    <Button className="ra-select__trigger">
      <SelectValue className="ra-select__value" />
      <ChevronDown size={16} strokeWidth={1.75} className="ra-select__chevron" aria-hidden="true" />
    </Button>
    <Popover className="ra-popover" offset={4}>
      <ListBox className="ra-listbox">
        {options.map(([v, text]) => (
          <ListBoxItem key={v} id={v} textValue={text} className="ra-option">
            {({ isSelected }) => (
              <>
                <span>{text}</span>
                {isSelected && <Check size={14} strokeWidth={2.25} className="ra-option__check" aria-hidden="true" />}
              </>
            )}
          </ListBoxItem>
        ))}
      </ListBox>
    </Popover>
    {hint && <p className="field__hint">{hint}</p>}
  </Select>
);

/** React Aria Switch によるオン・オフ */
const Toggle = ({
  title,
  note,
  checked,
  onValue,
}: {
  title: string;
  note?: string;
  checked: boolean;
  onValue: (v: boolean) => void;
}) => (
  <Switch className="option ra-switch" isSelected={checked} onChange={onValue}>
    <span className="option__title">{title}</span>
    <span className="ra-switch__track" aria-hidden="true">
      <span className="ra-switch__thumb" />
    </span>
    {note && <span className="option__note">{note}</span>}
  </Switch>
);

/** React Aria Disclosure による折りたたみ */
const More = ({
  title,
  icon,
  count,
  children,
}: {
  title: string;
  icon: ReactNode;
  count: number;
  children: ReactNode;
}) => (
  <Disclosure className="more" defaultExpanded={count > 0}>
    <Heading className="more__heading">
      <Button slot="trigger" className="more__trigger">
        <span className="more__title">
          {icon}
          <span>{title}</span>
        </span>
        {count > 0 && <small className="more__count">{count}項目</small>}
        <ChevronDown size={16} strokeWidth={1.75} className="disclosure__chevron" aria-hidden="true" />
      </Button>
    </Heading>
    <DisclosurePanel className="more__body">{children}</DisclosurePanel>
  </Disclosure>
);

const FAMILY_KEYS: (keyof ExtraInputs)[] = [
  'spouse', 'spouseIncome', 'spouseElderly', 'depUnder16', 'depGeneral', 'depSpecific', 'depElderlyLiving', 'depElderly',
  'disability', 'family', 'workingStudent',
];
const INSURANCE_KEYS: (keyof ExtraInputs)[] = [
  'commuting', 'healthPlan', 'kumiaiHealthEmployee', 'kumiaiHealthEmployer', 'kumiaiCareEmployee', 'kumiaiCareEmployer', 'industry',
];
const DEDUCTION_KEYS: (keyof ExtraInputs)[] = [
  'ideco', 'smallBusiness', 'lifeGeneral', 'lifeMedical', 'lifePension', 'earthquake', 'medical', 'furusato', 'housingLoan',
];
const ENROLLMENT_KEYS: (keyof ExtraInputs)[] = ['residentTaxPayment', 'hasEmploymentInsurance'];
const FREELANCE_ENROLLMENT_KEYS: (keyof ExtraInputs)[] = ['residentTaxPayment', 'hasNationalHealth', 'nhiMembers', 'hasNationalPension'];
const countIn = (x: ExtraInputs, keys: (keyof ExtraInputs)[]) => keys.filter((k) => x[k] !== DEFAULT_EXTRA[k]).length;

export const Conditions = memo(({ inputs, salaryError, furusatoLimit, onChange, compact = false, restoreLabel, onRestore }: ConditionsProps) => {
  const salaryId = useId();
  const bonusId = useId();
  const expensesId = useId();

  const x = inputs.extra;
  const isFreelance = x.workStyle === 'freelance';
  const isAnnual = x.inputMode === 'annual';
  const slider = isAnnual ? ANNUAL_SLIDER : MONTHLY_SLIDER;
  const presets = isAnnual ? ANNUAL_PRESETS : MONTHLY_PRESETS;
  const sliderValue = Math.min(slider.max, Math.max(slider.min, Number(inputs.salary) || slider.min));

  const setExtra: ExtraChange = (key, value) => onChange('extra', { ...x, [key]: value });

  const handleWorkStyle = (next: WorkStyle) => {
    if (next === x.workStyle) return;
    setExtra('workStyle', next);
  };

  const handleInputMode = (next: SalaryInputMode) => {
    if (next === x.inputMode) return;
    const current = Number(inputs.salary);
    const bonus = isFreelance ? 0 : Number(inputs.bonus) || 0;
    if (Number.isFinite(current) && current > 0) {
      const converted =
        next === 'annual'
          ? Math.max(1, Math.round(current * 12 + bonus))
          : Math.max(1, Math.round((current - bonus) / 12));
      onChange('salary', String(converted));
    }
    setExtra('inputMode', next);
  };

  const handleDigits = (key: 'salary' | 'bonus') => (e: ChangeEvent<HTMLInputElement>) => {
    const value = toDigits(e.target.value);
    if (value !== null) onChange(key, value);
  };

  const salaryLabel = isFreelance
    ? isAnnual
      ? texts.form.salary.freelanceAnnualLabel
      : texts.form.salary.freelanceLabel
    : isAnnual
      ? texts.form.salary.annualLabel
      : texts.form.salary.label;

  const salaryHint = isFreelance
    ? isAnnual
      ? texts.form.salary.freelanceAnnualHint
      : texts.form.salary.freelanceHint
    : isAnnual
      ? texts.form.salary.annualHint
      : texts.form.salary.hint;

  // ふるさと納税のページ（compact）では、上限額にほとんど関わらない項目は、変えてあるときだけ出す
  const enrollmentCount =
    countIn(x, isFreelance ? FREELANCE_ENROLLMENT_KEYS : ENROLLMENT_KEYS) + (!isFreelance && !inputs.hasSocialInsurance ? 1 : 0);

  const basics = (
    <>
      {isFreelance ? (
        <>
          <div className="field">
            <label className="field__label field__label--icon" htmlFor={expensesId}>
              <Receipt size={15} strokeWidth={1.75} aria-hidden="true" />
              <span>{texts.form.expenses.label}</span>
            </label>
            <div className="amount">
              <input
                id={expensesId}
                className="amount__input"
                inputMode="numeric"
                autoComplete="off"
                placeholder="0"
                value={x.annualExpenses}
                onChange={(e) => {
                  const v = toDigits(e.target.value);
                  if (v !== null) setExtra('annualExpenses', v);
                }}
                aria-describedby={`${expensesId}-hint`}
              />
              <span className="amount__unit">{texts.form.expenses.unit}</span>
            </div>
            <p className="field__hint" id={`${expensesId}-hint`}>
              {texts.form.expenses.hint}
            </p>
          </div>

          <Choice
            label={texts.form.blueReturn.label}
            value={String(x.blueReturnDeduction)}
            options={BLUE_RETURNS}
            onValue={(v) => setExtra('blueReturnDeduction', Number(v) as BlueReturnDeduction)}
            hint={texts.form.blueReturn.hint}
            small={false}
          />

          <Choice
            label={texts.form.businessTax.label}
            value={String(x.businessTaxRate)}
            options={BUSINESS_TAXES}
            onValue={(v) => setExtra('businessTaxRate', Number(v) as BusinessTaxRate)}
            hint={texts.form.businessTax.hint}
            small={false}
          />
        </>
      ) : (
        <>
          <div className="field">
            <label className="field__label field__label--icon" htmlFor={bonusId}>
              <Coins size={15} strokeWidth={1.75} aria-hidden="true" />
              <span>{texts.form.bonus.label}</span>
            </label>
            <div className="amount">
              <input
                id={bonusId}
                className="amount__input"
                inputMode="numeric"
                autoComplete="off"
                placeholder="0"
                value={inputs.bonus}
                onChange={handleDigits('bonus')}
                aria-describedby={`${bonusId}-hint`}
              />
              <span className="amount__unit">{texts.form.bonus.unit}</span>
            </div>
            <p className="field__hint" id={`${bonusId}-hint`}>
              {texts.form.bonus.hint}
            </p>
          </div>

          <Choice
            label={texts.form.prefecture.label}
            icon={<MapPin size={15} strokeWidth={1.75} aria-hidden="true" />}
            value={inputs.prefecture}
            options={PREFECTURES.map((p) => [p, p] as const)}
            onValue={(p) => onChange('prefecture', p as Prefecture)}
            hint={texts.form.prefecture.hint}
            small={false}
          />
        </>
      )}

      <Choice
        label={texts.form.age.label}
        icon={<Calendar size={15} strokeWidth={1.75} aria-hidden="true" />}
        value={x.age}
        options={AGES.map((a) => [a, texts.form.age.options[a]] as const)}
        onValue={(age) => {
          onChange('extra', { ...x, age });
          onChange('isCareInsured', age === '40to64');
        }}
        hint={texts.form.age.hint}
        small={false}
      />
    </>
  );

  return (
    <section className="conditions" aria-label="条件">
      <div className="field">
        <span className="field__label">{texts.form.workStyle.label}</span>
        <ToggleButtonGroup
          className="period period--full"
          selectionMode="single"
          disallowEmptySelection
          selectedKeys={new Set([x.workStyle])}
          onSelectionChange={(keys) => {
            const next = [...keys][0];
            if (next === 'employee' || next === 'freelance') handleWorkStyle(next);
          }}
          aria-label={texts.form.workStyle.label}
        >
          <ToggleButton id="employee">
            <Briefcase size={15} strokeWidth={1.75} aria-hidden="true" />
            <span>{texts.form.workStyle.employee}</span>
          </ToggleButton>
          <ToggleButton id="freelance">
            <Laptop size={15} strokeWidth={1.75} aria-hidden="true" />
            <span>{texts.form.workStyle.freelance}</span>
          </ToggleButton>
        </ToggleButtonGroup>
      </div>

      <div className="field">
        <div className="field__head">
          <label className="field__label field__label--icon" htmlFor={salaryId}>
            <Coins size={15} strokeWidth={1.75} aria-hidden="true" />
            <span>{salaryLabel}</span>
          </label>
          <ToggleButtonGroup
            className="period period--compact"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={new Set([x.inputMode])}
            onSelectionChange={(keys) => {
              const next = [...keys][0];
              if (next === 'monthly' || next === 'annual') handleInputMode(next);
            }}
            aria-label={texts.form.inputMode.label}
          >
            <ToggleButton id="monthly">
              {isFreelance ? texts.form.inputMode.freelanceMonthly : texts.form.inputMode.monthly}
            </ToggleButton>
            <ToggleButton id="annual">
              {isFreelance ? texts.form.inputMode.freelanceAnnual : texts.form.inputMode.annual}
            </ToggleButton>
          </ToggleButtonGroup>
        </div>
        <div className="amount amount--large">
          <input
            id={salaryId}
            className="amount__input"
            inputMode="numeric"
            autoComplete="off"
            value={inputs.salary}
            onChange={handleDigits('salary')}
            aria-describedby={`${salaryId}-hint${salaryError ? ` ${salaryId}-error` : ''}`}
            aria-invalid={salaryError ? true : undefined}
          />
          <span className="amount__unit">{texts.form.salary.unit}</span>
        </div>
        <p className="field__hint field__hint--salary" id={`${salaryId}-hint`}>
          {restoreLabel ? (
            <Button className="restore" onPress={onRestore}>
              前回の条件（{restoreLabel}）で計算する
            </Button>
          ) : (
            salaryHint
          )}
        </p>
        {salaryError && (
          <p className="field__error" id={`${salaryId}-error`} role="alert">
            {salaryError}
          </p>
        )}
        <Slider
          className="ra-slider"
          minValue={slider.min}
          maxValue={slider.max}
          step={slider.step}
          value={sliderValue}
          onChange={(v) => onChange('salary', String(v))}
          aria-label={salaryLabel}
        >
          <SliderTrack className="ra-slider__track">
            {({ state }) => (
              <>
                <div className="ra-slider__fill" style={{ width: `${state.getThumbPercent(0) * 100}%` }} />
                <SliderThumb className="ra-slider__thumb" />
              </>
            )}
          </SliderTrack>
        </Slider>
        <ToggleButtonGroup
          className="presets"
          selectionMode="single"
          selectedKeys={
            presets.includes(Number(inputs.salary) as never) ? new Set([String(Number(inputs.salary))]) : new Set()
          }
          onSelectionChange={(keys) => {
            const next = [...keys][0];
            if (next !== undefined) onChange('salary', String(next));
          }}
          aria-label={texts.form.salary.presetsLabel}
        >
          {presets.map((value) => (
            <ToggleButton key={value} id={String(value)} className="preset">
              {value}万
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </div>

      {compact && !isFreelance ? (
        <More
          title="賞与・都道府県・年齢"
          icon={<Coins size={15} strokeWidth={1.75} aria-hidden="true" />}
          count={(inputs.bonus ? 1 : 0) + (inputs.prefecture !== '東京都' ? 1 : 0) + (x.age !== DEFAULT_EXTRA.age ? 1 : 0)}
        >
          {basics}
        </More>
      ) : (
        basics
      )}

      {(!compact || enrollmentCount > 0) && (
      <More
        title={texts.form.more.enrollment}
        icon={<Landmark size={15} strokeWidth={1.75} aria-hidden="true" />}
        count={enrollmentCount}
      >
        <Choice
          label={texts.form.residentTaxPayment.label}
          icon={<Landmark size={15} strokeWidth={1.75} aria-hidden="true" />}
          value={x.residentTaxPayment}
          options={
            isFreelance
              ? [
                  ['special', 'あり（前年も同水準の所得）'],
                  ['none', texts.form.residentTaxPayment.options.none],
                ]
              : RESIDENT_PAYMENTS.map((p) => [p, texts.form.residentTaxPayment.options[p]] as const)
          }
          onValue={(v) => setExtra('residentTaxPayment', v as ResidentTaxPayment)}
          hint={isFreelance ? undefined : texts.form.residentTaxPayment.hint}
          small={false}
        />

        <fieldset className="options">
          <legend className="field__label field__label--icon">
            <ShieldCheck size={15} strokeWidth={1.75} aria-hidden="true" />
            <span>{texts.form.options.legend}</span>
          </legend>
          {isFreelance ? (
            <>
              <Toggle
                title={texts.form.options.nationalHealth.title}
                note={texts.form.options.nationalHealth.note}
                checked={x.hasNationalHealth}
                onValue={(v) => setExtra('hasNationalHealth', v)}
              />
              {x.hasNationalHealth && (
                <Choice
                  label={texts.form.options.nhiMembers.label}
                  value={x.nhiMembers}
                  options={MEMBERS.map((m) => [m, `${m}人`] as const)}
                  onValue={(v) => setExtra('nhiMembers', v)}
                  hint={texts.form.options.nhiMembers.hint}
                />
              )}
              <Toggle
                title={texts.form.options.nationalPension.title}
                note={texts.form.options.nationalPension.note}
                checked={x.hasNationalPension}
                onValue={(v) => setExtra('hasNationalPension', v)}
              />
            </>
          ) : (
            <>
              <Toggle
                title={texts.form.options.socialInsurance.title}
                note={texts.form.options.socialInsurance.note}
                checked={inputs.hasSocialInsurance}
                onValue={(v) => onChange('hasSocialInsurance', v)}
              />
              <Toggle
                title={texts.form.options.employmentInsurance.title}
                note={texts.form.options.employmentInsurance.note}
                checked={x.hasEmploymentInsurance}
                onValue={(v) => setExtra('hasEmploymentInsurance', v)}
              />
            </>
          )}
        </fieldset>
      </More>
      )}

      <More
        title={texts.form.more.family}
        icon={<Users size={15} strokeWidth={1.75} aria-hidden="true" />}
        count={countIn(x, FAMILY_KEYS)}
      >
        <Toggle title={texts.form.spouse.title} note={texts.form.spouse.note} checked={x.spouse} onValue={(v) => setExtra('spouse', v)} />
        {x.spouse && (
          <>
            <SmallAmount label={texts.form.spouse.income} unit="万円" value={x.spouseIncome} onValue={(v) => setExtra('spouseIncome', v)} />
            <Toggle title={texts.form.spouse.elderly} checked={x.spouseElderly} onValue={(v) => setExtra('spouseElderly', v)} />
          </>
        )}
        <fieldset className="counts">
          <legend className="field__label field__label--small">{texts.form.dependents.legend}</legend>
          <p className="field__hint">{texts.form.dependents.hint}</p>
          {(
            [
              ['depUnder16', texts.form.dependents.under16],
              ['depGeneral', texts.form.dependents.general],
              ['depSpecific', texts.form.dependents.specific],
              ['depElderlyLiving', texts.form.dependents.elderlyLiving],
              ['depElderly', texts.form.dependents.elderly],
            ] as const
          ).map(([key, label]) => (
            <Choice key={key} label={label} value={x[key]} options={COUNTS.map((c) => [c, `${c}人`] as const)} onValue={(v) => setExtra(key, v)} />
          ))}
        </fieldset>
        <Choice
          label={texts.form.self.disability}
          value={x.disability}
          options={(Object.keys(texts.form.self.disabilityOptions) as ExtraInputs['disability'][]).map((k) => [k, texts.form.self.disabilityOptions[k]] as const)}
          onValue={(v) => setExtra('disability', v)}
        />
        <Choice
          label={texts.form.self.family}
          value={x.family}
          options={(Object.keys(texts.form.self.familyOptions) as ExtraInputs['family'][]).map((k) => [k, texts.form.self.familyOptions[k]] as const)}
          onValue={(v) => setExtra('family', v)}
        />
        <Toggle title={texts.form.self.student} note={texts.form.self.studentNote} checked={x.workingStudent} onValue={(v) => setExtra('workingStudent', v)} />
      </More>

      {!isFreelance && (!compact || countIn(x, INSURANCE_KEYS) > 0) && (
        <More
          title={texts.form.more.insurance}
          icon={<ShieldCheck size={15} strokeWidth={1.75} aria-hidden="true" />}
          count={countIn(x, INSURANCE_KEYS)}
        >
          <SmallAmount label={texts.form.commuting.label} unit={texts.form.commuting.unit} value={x.commuting} onValue={(v) => setExtra('commuting', v)} hint={texts.form.commuting.hint} />
          <Choice
            label={texts.form.healthPlan.label}
            value={x.healthPlan}
            options={[['kyokai', texts.form.healthPlan.kyokai], ['kumiai', texts.form.healthPlan.kumiai]] as const}
            onValue={(v) => setExtra('healthPlan', v)}
          />
          {x.healthPlan === 'kumiai' && (
            <div className="rates">
              <p className="field__hint">{texts.form.healthPlan.hint}</p>
              <div className="rates__grid">
                <SmallAmount label={`${texts.form.healthPlan.health}（${texts.form.healthPlan.employee}）`} unit="%" decimal value={x.kumiaiHealthEmployee} onValue={(v) => setExtra('kumiaiHealthEmployee', v)} />
                <SmallAmount label={`${texts.form.healthPlan.health}（${texts.form.healthPlan.employer}）`} unit="%" decimal value={x.kumiaiHealthEmployer} onValue={(v) => setExtra('kumiaiHealthEmployer', v)} />
                <SmallAmount label={`${texts.form.healthPlan.care}（${texts.form.healthPlan.employee}）`} unit="%" decimal value={x.kumiaiCareEmployee} onValue={(v) => setExtra('kumiaiCareEmployee', v)} />
                <SmallAmount label={`${texts.form.healthPlan.care}（${texts.form.healthPlan.employer}）`} unit="%" decimal value={x.kumiaiCareEmployer} onValue={(v) => setExtra('kumiaiCareEmployer', v)} />
              </div>
            </div>
          )}
          <Choice
            label={texts.form.industry.label}
            value={x.industry}
            options={INDUSTRIES.map((k) => [k, texts.form.industry.options[k]] as const)}
            onValue={(v) => setExtra('industry', v)}
          />
        </More>
      )}

      <More
        title={texts.form.more.deductions}
        icon={<Receipt size={15} strokeWidth={1.75} aria-hidden="true" />}
        count={countIn(x, DEDUCTION_KEYS)}
      >
        <SmallAmount label={texts.form.deductions.ideco} unit="円" value={x.ideco} onValue={(v) => setExtra('ideco', v)} hint={texts.form.deductions.idecoHint} />
        {isFreelance && (
          <SmallAmount label={texts.form.deductions.smallBusiness} unit="円" value={x.smallBusiness} onValue={(v) => setExtra('smallBusiness', v)} hint={texts.form.deductions.smallBusinessHint} />
        )}
        <SmallAmount label={texts.form.deductions.furusato} unit="円" value={x.furusato} onValue={(v) => setExtra('furusato', v)} hint={texts.form.deductions.furusatoHint(yen(furusatoLimit))} />
        <SmallAmount label={texts.form.deductions.housingLoan} unit="円" value={x.housingLoan} onValue={(v) => setExtra('housingLoan', v)} hint={texts.form.deductions.housingLoanHint} />
        <SmallAmount label={texts.form.deductions.medical} unit="円" value={x.medical} onValue={(v) => setExtra('medical', v)} hint={texts.form.deductions.medicalHint} />
        <fieldset className="counts">
          <legend className="field__label field__label--small">{texts.form.deductions.life}</legend>
          <p className="field__hint">{texts.form.deductions.lifeHint}</p>
          <SmallAmount label={texts.form.deductions.lifeGeneral} unit="円" value={x.lifeGeneral} onValue={(v) => setExtra('lifeGeneral', v)} />
          <SmallAmount label={texts.form.deductions.lifeMedical} unit="円" value={x.lifeMedical} onValue={(v) => setExtra('lifeMedical', v)} />
          <SmallAmount label={texts.form.deductions.lifePension} unit="円" value={x.lifePension} onValue={(v) => setExtra('lifePension', v)} />
        </fieldset>
        <SmallAmount label={texts.form.deductions.earthquake} unit="円" value={x.earthquake} onValue={(v) => setExtra('earthquake', v)} />
      </More>
    </section>
  );
});
Conditions.displayName = 'Conditions';
