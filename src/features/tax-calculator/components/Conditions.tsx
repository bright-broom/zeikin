import { memo, useId } from 'react';
import type { ChangeEvent, ReactNode } from 'react';
import { texts } from '@constants';
import { PREFECTURES } from '@domain/tax';
import type { AgeGroup, Industry, Prefecture } from '@domain/tax';
import { DEFAULT_EXTRA } from '../inputs';
import type { ConditionInputs, ExtraInputs } from '../inputs';

export type { ConditionInputs } from '../inputs';

interface ConditionsProps {
  inputs: ConditionInputs;
  salaryError: string | null;
  onChange: <K extends keyof ConditionInputs>(key: K, value: ConditionInputs[K]) => void;
}

const PRESETS = [20, 25, 30, 35, 40, 50, 70] as const;
const SLIDER_MIN = 10;
const SLIDER_MAX = 120;

const AGES = Object.keys(texts.form.age.options) as AgeGroup[];
const INDUSTRIES = Object.keys(texts.form.industry.options) as Industry[];
const COUNTS = ['0', '1', '2', '3', '4', '5', '6'];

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

/** 選択肢の入力欄 */
const Choice = <T extends string>({
  label,
  value,
  options,
  onValue,
  hint,
}: {
  label: string;
  value: T;
  options: readonly (readonly [T, string])[];
  onValue: (v: T) => void;
  hint?: string;
}) => {
  const id = useId();
  return (
    <div className="field field--small">
      <label className="field__label field__label--small" htmlFor={id}>
        {label}
      </label>
      <select id={id} className="select" value={value} onChange={(e) => onValue(e.target.value as T)} aria-describedby={hint ? `${id}-hint` : undefined}>
        {options.map(([v, text]) => (
          <option key={v} value={v}>
            {text}
          </option>
        ))}
      </select>
      {hint && (
        <p className="field__hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
    </div>
  );
};

/** オン・オフ */
const Toggle = ({ title, note, checked, onValue }: { title: string; note?: string; checked: boolean; onValue: (v: boolean) => void }) => (
  <label className="option">
    <span className="option__title">{title}</span>
    <input type="checkbox" role="switch" className="switch" checked={checked} onChange={(e) => onValue(e.target.checked)} />
    {note && <span className="option__note">{note}</span>}
  </label>
);

/** 折りたたむ条件のまとまり */
const More = ({ title, count, children }: { title: string; count: number; children: ReactNode }) => (
  <details className="more" open={count > 0 || undefined}>
    <summary>
      <span>{title}</span>
      <small>{texts.form.more.changed(count)}</small>
    </summary>
    <div className="more__body">{children}</div>
  </details>
);

const FAMILY_KEYS: (keyof ExtraInputs)[] = [
  'spouse', 'spouseIncome', 'spouseElderly', 'depUnder16', 'depGeneral', 'depSpecific', 'depElderlyLiving', 'depElderly',
  'disability', 'family', 'workingStudent',
];
const INSURANCE_KEYS: (keyof ExtraInputs)[] = [
  'commuting', 'healthPlan', 'kumiaiHealthEmployee', 'kumiaiHealthEmployer', 'kumiaiCareEmployee', 'kumiaiCareEmployer', 'industry',
];
const DEDUCTION_KEYS: (keyof ExtraInputs)[] = ['ideco', 'lifeGeneral', 'lifeMedical', 'lifePension', 'earthquake'];
const countIn = (x: ExtraInputs, keys: (keyof ExtraInputs)[]) => keys.filter((k) => x[k] !== DEFAULT_EXTRA[k]).length;

export const Conditions = memo(({ inputs, salaryError, onChange }: ConditionsProps) => {
  const salaryId = useId();
  const bonusId = useId();
  const prefId = useId();
  const sliderValue = Math.min(SLIDER_MAX, Math.max(SLIDER_MIN, Number(inputs.salary) || SLIDER_MIN));

  const x = inputs.extra;
  const setExtra: ExtraChange = (key, value) => onChange('extra', { ...x, [key]: value });

  const handleDigits = (key: 'salary' | 'bonus') => (e: ChangeEvent<HTMLInputElement>) => {
    const value = toDigits(e.target.value);
    if (value !== null) onChange(key, value);
  };

  return (
    <section className="conditions" aria-label="条件">
      <div className="field">
        <label className="field__label" htmlFor={salaryId}>
          {texts.form.salary.label}
        </label>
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
        <p className="field__hint" id={`${salaryId}-hint`}>
          {texts.form.salary.hint}
        </p>
        {salaryError && (
          <p className="field__error" id={`${salaryId}-error`} role="alert">
            {salaryError}
          </p>
        )}
        <input
          type="range"
          className="slider"
          min={SLIDER_MIN}
          max={SLIDER_MAX}
          step={1}
          value={sliderValue}
          onChange={(e) => onChange('salary', e.target.value)}
          aria-label={texts.form.salary.sliderLabel}
          aria-valuetext={`${sliderValue}万円`}
        />
        <ul className="presets" aria-label={texts.form.salary.presetsLabel}>
          {PRESETS.map((value) => (
            <li key={value}>
              <button
                type="button"
                className="preset"
                aria-pressed={Number(inputs.salary) === value}
                onClick={() => onChange('salary', String(value))}
              >
                {value}万
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="field">
        <label className="field__label" htmlFor={bonusId}>
          {texts.form.bonus.label}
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

      <div className="field">
        <label className="field__label" htmlFor={prefId}>
          {texts.form.prefecture.label}
        </label>
        <select
          id={prefId}
          className="select"
          value={inputs.prefecture}
          onChange={(e) => onChange('prefecture', e.target.value as Prefecture)}
          aria-describedby={`${prefId}-hint`}
        >
          {PREFECTURES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <p className="field__hint" id={`${prefId}-hint`}>
          {texts.form.prefecture.hint}
        </p>
      </div>

      <Choice
        label={texts.form.age.label}
        value={x.age}
        options={AGES.map((a) => [a, texts.form.age.options[a]] as const)}
        onValue={(age) => {
          onChange('extra', { ...x, age });
          onChange('isCareInsured', age === '40to64');
        }}
        hint={texts.form.age.hint}
      />

      <fieldset className="options">
        <legend className="field__label">{texts.form.options.legend}</legend>
        <Toggle
          title={texts.form.options.socialInsurance.title}
          note={texts.form.options.socialInsurance.note}
          checked={inputs.hasSocialInsurance}
          onValue={(v) => onChange('hasSocialInsurance', v)}
        />
      </fieldset>

      <More title={texts.form.more.family} count={countIn(x, FAMILY_KEYS)}>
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

      <More title={texts.form.more.insurance} count={countIn(x, INSURANCE_KEYS)}>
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

      <More title={texts.form.more.deductions} count={countIn(x, DEDUCTION_KEYS)}>
        <SmallAmount label={texts.form.deductions.ideco} unit="円" value={x.ideco} onValue={(v) => setExtra('ideco', v)} hint={texts.form.deductions.idecoHint} />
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
