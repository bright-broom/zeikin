import { memo } from 'react';
import type { CSSProperties } from 'react';
import { ToggleButton, ToggleButtonGroup } from 'react-aria-components';
import { FileText, Landmark, Receipt, Shield, Wallet } from 'lucide-react';
import { splitDeductions, takeHomeRate } from '@domain/tax';
import type { MonthlyAnnual, TaxCalculationInput, TaxCalculationResult } from '@domain/tax';
import { texts } from '@constants';
import { formatYen as yen } from '@utils';

export type Period = keyof MonthlyAnnual;

interface PaySlipProps {
  result: TaxCalculationResult;
  input: TaxCalculationInput;
  period: Period;
  onPeriodChange: (period: Period) => void;
}

// 内訳の色。CSS の --ai / --shu / --ocher / --ink-faint と同じ
const COLOR = {
  takeHome: 'var(--ai)',
  tax: 'var(--shu)',
  insurance: 'var(--ocher)',
  expenses: 'var(--ink-faint)',
} as const;

const Row = ({ label, value, group }: { label: string; value: number; group?: string }) => (
  <div className={group ? 'row row--group' : 'row'} style={group ? ({ '--c': group } as CSSProperties) : undefined}>
    <dt>{label}</dt>
    <dd className="num">{yen(value)}</dd>
  </div>
);

export const PaySlip = memo(({ result, input, period: p, onPeriodChange }: PaySlipProps) => {
  const e = result.employee;
  const isFreelance = input.workStyle === 'freelance';
  const gross = e.grossIncome[p];
  const takeHome = e.takeHome[p];
  const { tax, insurance, expenses } = splitDeductions(e, p);
  const rate = takeHomeRate(takeHome, gross);
  const share = (v: number) => (gross > 0 ? (v / gross) * 100 : 0);

  const segments = [
    { key: 'takeHome', label: texts.slip.split.takeHome, value: takeHome, color: COLOR.takeHome, Icon: Wallet },
    { key: 'tax', label: texts.slip.split.tax, value: tax, color: COLOR.tax, Icon: Landmark },
    { key: 'insurance', label: texts.slip.split.insurance, value: insurance, color: COLOR.insurance, Icon: Shield },
    ...(expenses > 0
      ? [{ key: 'expenses', label: texts.slip.split.expenses, value: expenses, color: COLOR.expenses, Icon: Receipt }]
      : []),
  ];

  const insuranceRows = isFreelance
    ? [
        { label: texts.labels.nationalHealthInsurance, item: e.healthInsurance.annual > 0 ? e.healthInsurance : undefined },
        { label: texts.labels.careInsurance, item: e.careInsurance },
        { label: texts.labels.childSupport, item: e.childSupport },
        { label: texts.labels.nationalPension, item: e.pensionInsurance },
      ]
    : [
        { label: texts.labels.healthInsurance, item: e.healthInsurance },
        { label: texts.labels.careInsurance, item: e.careInsurance },
        { label: texts.labels.childSupport, item: e.childSupport },
        { label: texts.labels.pensionInsurance, item: e.pensionInsurance },
        { label: texts.labels.employmentInsurance, item: e.employmentInsurance.annual > 0 ? e.employmentInsurance : undefined },
      ];

  return (
    <article className="slip" id="slip" aria-labelledby="slip-title">
      <header className="slip__head">
        <h2 className="slip__title" id="slip-title">
          <FileText size={18} strokeWidth={1.75} aria-hidden="true" />
          <span>{isFreelance ? texts.slip.freelanceTitle : texts.slip.title}</span>
        </h2>
        <ToggleButtonGroup
          className="period"
          selectionMode="single"
          disallowEmptySelection
          selectedKeys={new Set([p])}
          onSelectionChange={(keys) => {
            const next = [...keys][0];
            if (next === 'monthly' || next === 'annual') onPeriodChange(next);
          }}
          aria-label={texts.slip.period.label}
        >
          <ToggleButton id="monthly">{texts.slip.period.monthly}</ToggleButton>
          <ToggleButton id="annual">{texts.slip.period.annual}</ToggleButton>
        </ToggleButtonGroup>
      </header>

      <div className="net">
        <div>
          <p className="net__label">{isFreelance ? texts.slip.freelanceNet : texts.slip.net}</p>
          <p className="net__amount" aria-live="polite">
            {yen(takeHome)}
            <span className="net__yen">{texts.currency.yen}</span>
          </p>
          <p className="net__sub">
            {isFreelance ? texts.slip.freelanceNetSub[p](yen(gross)) : texts.slip.netSub[p](yen(gross))}
          </p>
          <p className="net__rate">
            {texts.slip.rate} <span className="num">{rate.toFixed(1)}%</span>
          </p>
          {e.residentTaxSeparate && e.netAfterSeparateResidentTax && (
            <p className="net__separate">
              {texts.slip.separateResidentNote(
                yen(e.residentTaxSeparate[p]),
                yen(e.netAfterSeparateResidentTax[p]),
                yen(e.residentTaxSeparate.annual),
              )}
            </p>
          )}
        </div>
      </div>

      <div className="split">
        <div className="split__bar" aria-hidden="true">
          {segments.map((s) => (
            <div key={s.key} className="split__seg" style={{ flexBasis: `${share(s.value)}%`, background: s.color }} />
          ))}
        </div>
        <ul className="split__legend" style={segments.length > 3 ? { gridTemplateColumns: `repeat(${segments.length}, minmax(0, 1fr))` } : undefined}>
          {segments.map(({ key, label, value, color, Icon }) => (
            <li key={key} style={{ '--c': color } as CSSProperties}>
              <span className="split__label">
                <Icon size={13} strokeWidth={2} aria-hidden="true" />
                <span>{label}</span>
              </span>
              <span className="num">{yen(value)}円</span>
              <small>{Math.round(share(value))}%</small>
            </li>
          ))}
        </ul>
      </div>

      <div className="ledger">
        <section className="ledger__col" aria-labelledby="pay-caption">
          <h3 className="ledger__caption" id="pay-caption">
            {isFreelance ? texts.slip.freelancePay : texts.slip.pay}
          </h3>
          <dl className="ledger__rows">
            <Row label={isFreelance ? texts.labels.sales : texts.labels.salary} value={e.salary[p]} />
            {e.commuting && <Row label={texts.labels.commuting} value={e.commuting[p]} />}
            {p === 'annual' && e.bonus.annual > 0 && <Row label={texts.labels.bonus} value={e.bonus.annual} />}
          </dl>
          <dl className="ledger__rows ledger__rows--total">
            <div className="row row--total">
              <dt>{isFreelance ? texts.slip.freelancePayTotal : texts.slip.payTotal}</dt>
              <dd className="num">{yen(gross)}</dd>
            </div>
          </dl>
        </section>
        <section className="ledger__col" aria-labelledby="deduction-caption">
          <h3 className="ledger__caption" id="deduction-caption">
            {isFreelance ? texts.slip.freelanceDeduction : texts.slip.deduction}
          </h3>
          <dl className="ledger__rows">
            {e.expenses && <Row label={texts.labels.expenses} value={e.expenses[p]} group={COLOR.expenses} />}
            <Row label={texts.labels.incomeTax} value={e.incomeTax[p]} group={COLOR.tax} />
            <Row
              label={e.residentTaxSeparate ? texts.labels.residentTaxSeparate : texts.labels.residentTax}
              value={e.residentTax[p]}
              group={COLOR.tax}
            />
            {e.businessTax && <Row label={texts.labels.businessTax} value={e.businessTax[p]} group={COLOR.tax} />}
            {insuranceRows.map(({ label, item }) =>
              item ? <Row key={label} label={label} value={item[p]} group={COLOR.insurance} /> : null,
            )}
          </dl>
          <dl className="ledger__rows ledger__rows--total">
            <div className="row row--total">
              <dt>{isFreelance ? texts.slip.freelanceDeductionTotal : texts.slip.deductionTotal}</dt>
              <dd className="num">{yen(e.totalTax[p])}</dd>
            </div>
          </dl>
        </section>
      </div>

      <p className="slip__foot">
        <span>{isFreelance ? texts.slip.freelanceNetShort : texts.slip.netShort}</span>
        <span className="slip__formula">
          <span className="num">{yen(gross)}</span>
          <span aria-label="ひく"> − </span>
          <span className="num">{yen(e.totalTax[p])}</span>
          <span aria-label="は"> ＝ </span>
          <strong className="num">{yen(takeHome)}円</strong>
        </span>
      </p>
    </article>
  );
});
PaySlip.displayName = 'PaySlip';
