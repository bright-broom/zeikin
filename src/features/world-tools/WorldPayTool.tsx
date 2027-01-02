import { useMemo, useState } from 'react';
import { ReceiptText } from '@icons';
import { Choice, Toggle } from '@/components/FormPrimitives';
import { ToolAmountField, ToolResultSlip, ToolSegment } from '@features/tax-calculators/components/tools/ToolFields';
import { calculatePay, takeHomeRate } from '@domain/tax';
import type { Prefecture } from '@domain/tax';
import { moneyFor } from './format';
import { PAY_TEXT } from './pay-text';
import { prefectureOptions } from './prefectures';
import type { WorldLang } from './types';

const MAX = 200_000_000;

/** 日本語以外のページの手取り計算機。年収から計算し、画面の文をすべてその言語で出す */
export const WorldPayTool = ({ lang, annual }: { lang: WorldLang; annual: number }) => {
  const t = PAY_TEXT[lang];
  const yen = moneyFor(lang);
  const [gross, setGross] = useState(String(annual));
  const [bonus, setBonus] = useState('0');
  const [prefecture, setPrefecture] = useState<Prefecture>('東京都');
  const [care, setCare] = useState(false);
  const [firstYear, setFirstYear] = useState(false);
  const [spouse, setSpouse] = useState(false);
  const [dependents, setDependents] = useState('0');

  const { now, later } = useMemo(() => {
    const total = Math.min(MAX, Number(gross) || 0);
    const annualBonus = Math.min(total, Number(bonus) || 0);
    const at = (residentTaxPayment: 'special' | 'none') =>
      calculatePay({
        monthlySalary: Math.floor((total - annualBonus) / 12), annualBonus, hasSocialInsurance: true, isCareInsured: care, prefecture, residentTaxPayment,
        spouse: spouse ? { income: 0, elderly: false } : null,
        dependents: { general: Number(dependents) },
      }).employee;
    const later = at('special');
    return { later, now: firstYear ? at('none') : later };
  }, [gross, bonus, prefecture, care, firstYear, spouse, dependents]);

  const health = now.healthInsurance.annual + (now.careInsurance?.annual ?? 0) + (now.childSupport?.annual ?? 0);

  return (
    <div className="tax-tool">
      <div className="layout tax-tool__layout">
        <section className="conditions" aria-label={t.form}>
          <ToolAmountField label={t.gross} value={gross} onValue={setGross} unit={t.yen.trim()} large presets={t.presets} presetsLabel={t.gross} />
          <p className="field__hint">{t.grossHint} {t.privacy}</p>
          <ToolAmountField label={t.bonus} value={bonus} onValue={setBonus} unit={t.yen.trim()} />
          <p className="field__hint">{t.bonusHint}</p>
          <Choice label={t.prefecture} value={prefecture} options={prefectureOptions(lang)} onValue={setPrefecture} small={false} />
          <Toggle title={t.firstYear} note={t.firstYearNote} checked={firstYear} onValue={setFirstYear} />
          <Toggle title={t.care} note={t.careNote} checked={care} onValue={setCare} />
          <Toggle title={t.spouse} note={t.spouseNote} checked={spouse} onValue={setSpouse} />
          <ToolSegment label={t.dependents} variant="presets" ariaLabel={t.dependents} value={dependents} onValue={setDependents} options={['0', '1', '2', '3', '4'].map((v) => [v, v] as const)} />
        </section>
        <ToolResultSlip
          ariaLabel={t.result}
          icon={<ReceiptText size={18} aria-hidden="true" />}
          title={t.result}
          netLabel={t.net}
          amount={yen(now.takeHome.monthly)}
          unit={t.yen}
          rate={t.perYear(yen(now.takeHome.annual), takeHomeRate(now.takeHome.annual, now.grossIncome.annual))}
          sub={<p className="net__rate">{t.yearly}</p>}
          rows={[
            { label: t.rows.gross, value: yen(now.grossIncome.annual) },
            { label: t.rows.income, value: `−${yen(now.incomeTax.annual)}` },
            { label: t.rows.resident, value: `−${yen(now.residentTax.annual)}` },
            { label: t.rows.health, value: `−${yen(health)}` },
            { label: t.rows.pension, value: `−${yen(now.pensionInsurance?.annual ?? 0)}` },
            { label: t.rows.employment, value: `−${yen(now.employmentInsurance.annual)}` },
            { label: t.rows.net, value: yen(now.takeHome.annual), total: true },
          ]}
          note={<>{firstYear && <>{t.nextYear(yen(later.residentTax.annual))} </>}{t.note}</>}
        />
      </div>
    </div>
  );
};
