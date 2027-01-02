import { useMemo, useState } from 'react';
import { PiggyBank } from '@icons';
import { ToolAmountField, ToolResultSlip, ToolSegment } from '@features/tax-calculators/components/tools/ToolFields';
import { calculatePensionRefund, NATIONAL_REFUND_UNIT } from '@domain/pension-refund';
import { moneyFor } from './format';
import { REFUND_TEXT } from './refund-text';
import type { RefundLang } from './types';

const MONTHLY = [['200000', '20'], ['250000', '25'], ['300000', '30'], ['400000', '40']] as const;
type Year = '2026' | '2025' | '2024';

/** 脱退一時金の計算機。画面の文をすべて、そのページの言語で出す */
export const PensionRefundTool = ({ lang }: { lang: RefundLang }) => {
  const t = REFUND_TEXT[lang];
  const yen = moneyFor(lang);
  const [plan, setPlan] = useState<'employee' | 'national'>('employee');
  const [months, setMonths] = useState('36');
  const [monthly, setMonthly] = useState('250000');
  const [bonus, setBonus] = useState('0');
  const [lastYear, setLastYear] = useState<Year>('2026');

  const count = Math.min(999, Number(months) || 0);
  const r = useMemo(
    () => calculatePensionRefund({ plan, months: count, monthly: Number(monthly) || 0, bonusAnnual: Number(bonus) || 0, lastYear: Number(lastYear) as keyof typeof NATIONAL_REFUND_UNIT }),
    [plan, count, monthly, bonus, lastYear],
  );
  const ok = r.status === 'ok';
  const amounts = lang === 'ja' || lang === 'zh-Hans' ? MONTHLY.map(([v, n]) => [v, `${n}万`] as const) : MONTHLY.map(([v]) => [v, yen(Number(v))] as const);

  return (
    <div className="tax-tool">
      <div className="layout tax-tool__layout">
        <section className="conditions" aria-label={t.form}>
          <ToolSegment label={t.plan} ariaLabel={t.plan} variant="presets" value={plan} onValue={setPlan} options={[['employee', t.plans.employee], ['national', t.plans.national]]} />
          <p className="field__hint">{t.planHint}</p>
          <ToolAmountField label={t.months} value={months} onValue={setMonths} unit={t.monthUnit} large presets={t.monthPresets} presetsLabel={t.months} />
          {plan === 'employee' ? (
            <>
              <ToolAmountField label={t.monthly} value={monthly} onValue={setMonthly} unit={t.yen.trim()} presets={amounts} presetsLabel={t.monthly} />
              <p className="field__hint">{t.monthlyHint}</p>
              <ToolAmountField label={t.bonus} value={bonus} onValue={setBonus} unit={t.yen.trim()} />
            </>
          ) : (
            <ToolSegment label={t.lastYear} ariaLabel={t.lastYear} value={lastYear} onValue={setLastYear} options={(['2026', '2025', '2024'] as const).map((y) => [y, t.yearLabel(Number(y))] as const)} />
          )}
          <p className="field__hint">{t.privacy}</p>
        </section>
        <ToolResultSlip
          ariaLabel={t.result}
          icon={<PiggyBank size={18} aria-hidden="true" />}
          title={t.result}
          netLabel={ok ? t.net : r.status === 'short' ? t.short : t.pension}
          amount={ok ? yen(r.net) : t.none}
          unit={ok ? t.yen : ''}
          rate={r.next && r.next.gain > 0 ? t.next(r.next.months, yen(r.next.gain)) : ok ? t.over : undefined}
          rows={ok ? [
            { label: t.rows.gross, value: yen(r.gross) },
            ...(plan === 'employee' ? [{ label: t.rows.withheld, value: `−${yen(r.withheld)}` }] : []),
            { label: t.rows.net, value: yen(r.net), total: true },
            ...(plan === 'employee' ? [{ label: t.rows.after, value: `+${yen(r.withheld)}` }] : []),
          ] : undefined}
          note={plan === 'employee' ? t.note : t.noteNational}
        />
      </div>
    </div>
  );
};
