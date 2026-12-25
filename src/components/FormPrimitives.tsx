import { useId } from 'react';
import type { ReactNode } from 'react';
import {
  Button,
  Dialog,
  DialogTrigger,
  Disclosure,
  DisclosurePanel,
  Heading,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  Select,
  SelectValue,
  Switch,
} from 'react-aria-components';
import { Check, ChevronDown, CircleHelp } from '@icons';
import { toDigits, toRateDecimal } from '@utils';

/** 補足。ふだんは「？」だけを見せ、押すと文を出す。読み上げと検索には、文をそのまま残す */
export const Hint = ({ label, id, children }: { label: string; id?: string; children: ReactNode }) => (
  <span className="hint">
    <DialogTrigger>
      <Button className="hint__button" aria-label={`${label}の説明`}>
        <CircleHelp size={20} aria-hidden="true" />
      </Button>
      <Popover className="ra-popover hint__popover" placement="bottom end" offset={2}>
        <Dialog className="hint__body" aria-label={`${label}の説明`}>
          {children}
        </Dialog>
      </Popover>
    </DialogTrigger>
    <span className="sr-only" id={id}>
      {children}
    </span>
  </span>
);

/** 小さな金額の入力欄（円・万円・%） */
export const SmallAmount = ({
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
            const v = decimal ? toRateDecimal(e.target.value) : toDigits(e.target.value);
            if (v !== null) onValue(v);
          }}
          aria-describedby={hint ? `${id}-hint` : undefined}
        />
        <span className="amount__unit">{unit}</span>
      </div>
      {hint && (
        <Hint label={label} id={`${id}-hint`}>
          {hint}
        </Hint>
      )}
    </div>
  );
};

/** React Aria Select による選択肢の入力欄 */
export const Choice = <T extends string>({
  label,
  icon,
  value,
  options,
  onValue,
  hint,
  small = true,
  isDisabled = false,
}: {
  label: string;
  icon?: ReactNode;
  value: T;
  options: readonly (readonly [T, string])[];
  onValue: (v: T) => void;
  hint?: string;
  small?: boolean;
  isDisabled?: boolean;
}) => {
  const labelClass = [
    'field__label',
    small && 'field__label--small',
    icon && 'field__label--icon',
  ]
    .filter(Boolean)
    .join(' ');
  const select = (
    <Select
      className={small ? 'field field--small ra-select' : 'field ra-select'}
      selectedKey={value}
      isDisabled={isDisabled}
      onSelectionChange={(key) => {
        if (key !== null) onValue(String(key) as T);
      }}
    >
      <Label className={labelClass}>
        {icon}
        {icon ? <span>{label}</span> : label}
      </Label>
      <Button className="ra-select__trigger">
        <SelectValue className="ra-select__value" />
        <ChevronDown size={16} className="ra-select__chevron" aria-hidden="true" />
      </Button>
      <Popover className="ra-popover" offset={4}>
        <ListBox className="ra-listbox">
          {options.map(([v, text]) => (
            <ListBoxItem key={v} id={v} textValue={text} className="ra-option">
              {({ isSelected }) => (
                <>
                  <span>{text}</span>
                  {isSelected && <Check size={14} className="ra-option__check" aria-hidden="true" />}
                </>
              )}
            </ListBoxItem>
          ))}
        </ListBox>
      </Popover>
    </Select>
  );
  // 「？」のボタンは Select の外に置く（中に置くと、選択肢を開くボタンとして扱われる）
  return hint ? (
    <div className="field">
      {select}
      <Hint label={label}>{hint}</Hint>
    </div>
  ) : (
    select
  );
};

/** React Aria Switch によるオン・オフ */
export const Toggle = ({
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
export const More = ({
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
        <ChevronDown size={16} className="disclosure__chevron" aria-hidden="true" />
      </Button>
    </Heading>
    <DisclosurePanel className="more__body">{children}</DisclosurePanel>
  </Disclosure>
);
