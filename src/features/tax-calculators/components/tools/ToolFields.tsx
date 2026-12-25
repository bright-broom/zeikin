import { useId } from 'react';
import type { ReactNode } from 'react';
import { ToggleButton, ToggleButtonGroup } from 'react-aria-components';
import { Hint } from '@/components/FormPrimitives';
import { toDecimal, toDigits } from '@utils';

/** 単一選択の候補ボタン群（金額・年数・割合のプリセット用） */
export const ToolPresets = <T extends string = string>({
  value,
  onValue,
  options,
  ariaLabel,
  disallowEmptySelection = false,
}: {
  value: T;
  onValue: (v: T) => void;
  options: readonly (readonly [T, string])[];
  ariaLabel?: string;
  disallowEmptySelection?: boolean;
}) => (
  <ToggleButtonGroup
    className="presets"
    selectionMode="single"
    disallowEmptySelection={disallowEmptySelection}
    selectedKeys={new Set([value])}
    onSelectionChange={(keys) => {
      const next = [...keys][0];
      if (next !== undefined) onValue(String(next) as T);
    }}
    aria-label={ariaLabel}
  >
    {options.map(([id, label]) => (
      <ToggleButton key={id} id={id} className="preset">
        {label}
      </ToggleButton>
    ))}
  </ToggleButtonGroup>
);

/** ラベル付きの単一選択トグル群（セグメント切替 / プリセット選択） */
export const ToolSegment = <T extends string>({
  label,
  value,
  onValue,
  options,
  variant = 'period',
  ariaLabel,
  hint,
}: {
  label: string;
  value: T;
  onValue: (v: T) => void;
  options: readonly (readonly [T, string])[];
  variant?: 'period' | 'presets';
  ariaLabel?: string;
  hint?: ReactNode;
}) => (
  <div className="field">
    <span className="field__label">{label}</span>
    {variant === 'presets' ? (
      <ToolPresets value={value} onValue={onValue} options={options} ariaLabel={ariaLabel} disallowEmptySelection />
    ) : (
      <ToggleButtonGroup
        className="period period--full"
        selectionMode="single"
        disallowEmptySelection
        selectedKeys={new Set([value])}
        onSelectionChange={(keys) => {
          const next = [...keys][0];
          if (next !== undefined) onValue(String(next) as T);
        }}
        aria-label={ariaLabel}
      >
        {options.map(([id, text]) => (
          <ToggleButton key={id} id={id}>
            {text}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    )}
    {hint && <Hint label={label}>{hint}</Hint>}
  </div>
);

/** ラベル＋数値入力＋単位＋任意プリセット＋任意ヒント */
export const ToolAmountField = ({
  label,
  value,
  onValue,
  unit,
  large = false,
  decimal = false,
  presets,
  presetsLabel,
  hint,
}: {
  label: string;
  value: string;
  onValue: (v: string) => void;
  unit: string;
  large?: boolean;
  decimal?: boolean;
  presets?: readonly (readonly [string, string])[];
  presetsLabel?: string;
  hint?: ReactNode;
}) => {
  const id = useId();
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <div className={large ? 'amount amount--large' : 'amount'}>
        <input
          id={id}
          className="amount__input"
          inputMode={decimal ? 'decimal' : 'numeric'}
          value={value}
          onChange={(e) => {
            const v = decimal ? toDecimal(e.target.value) : toDigits(e.target.value);
            if (v !== null) onValue(v);
          }}
        />
        <span className="amount__unit">{unit}</span>
      </div>
      {presets && <ToolPresets value={value} onValue={onValue} options={presets} ariaLabel={presetsLabel} />}
      {hint && <Hint label={label}>{hint}</Hint>}
    </div>
  );
};

export interface SlipRow {
  label: ReactNode;
  value: ReactNode;
  total?: boolean;
}

/** 各種税金計算機の共通結果カード（見出し・主役金額・内訳行・注記） */
export const ToolResultSlip = ({
  ariaLabel,
  icon,
  title,
  netLabel,
  amount,
  unit = '円',
  rate,
  sub,
  rows,
  note,
  foot,
}: {
  ariaLabel: string;
  icon: ReactNode;
  title: ReactNode;
  netLabel: ReactNode;
  amount?: ReactNode;
  unit?: string;
  rate?: ReactNode;
  sub?: ReactNode;
  rows?: readonly SlipRow[];
  note?: ReactNode;
  foot?: ReactNode;
}) => (
  <article className="slip" aria-label={ariaLabel}>
    <header className="slip__head">
      <h2 className="slip__title">
        {icon}
        <span>{title}</span>
      </h2>
    </header>
    <div className="net">
      <div>
        <p className="net__label">{netLabel}</p>
        {amount !== undefined && (
          <p className="net__amount" aria-live="polite">
            {amount}
            <span className="net__yen">{unit}</span>
          </p>
        )}
        {rate && (
          <p className="net__rate" aria-live={amount === undefined ? 'polite' : undefined}>
            {rate}
          </p>
        )}
        {sub}
      </div>
    </div>
    {rows && rows.length > 0 && (
      <dl className="ledger__rows tax-tool__rows">
        {rows.map((row, idx) => (
          <div key={idx} className={row.total ? 'row row--total' : 'row'}>
            <dt>{row.label}</dt>
            <dd className="num">{row.value}</dd>
          </div>
        ))}
      </dl>
    )}
    {note && <p className="slip__note">{note}</p>}
    {foot}
  </article>
);
