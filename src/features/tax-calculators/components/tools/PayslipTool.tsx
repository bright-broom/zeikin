import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Check, ReceiptText, Search } from '@icons';
import { Choice, Toggle } from '@/components/FormPrimitives';
import { PREFECTURES } from '@domain/tax';
import type { Prefecture } from '@domain/tax';
import { checkPayslip, PAYSLIP_EXAMPLE } from '@domain/payslip-check';
import type { CheckStatus } from '@domain/payslip-check';
import { formatYen as yen } from '@utils';
import { ToolAmountField, ToolResultSlip, ToolSegment } from './ToolFields';

type Field = keyof typeof PAYSLIP_EXAMPLE;

interface Line {
  name: string;
  status: CheckStatus;
  actual: number;
  text: ReactNode;
}

const STATUS_LABEL: Record<CheckStatus, string> = { ok: '合っています', look: '確かめてください', none: '引かれていません' };

const Lines = ({ lines }: { lines: Line[] }) => (
  <ul className="checks">
    {lines.map((l) => (
      <li key={l.name} className={`checks__item checks__item--${l.status}`}>
        <span className="checks__mark" aria-hidden="true">{l.status === 'ok' ? <Check size={20} /> : l.status === 'look' ? <Search size={20} /> : '—'}</span>
        <div>
          <p className="checks__head"><b>{l.name}</b><span className="num">{yen(l.actual)}円</span><strong>{STATUS_LABEL[l.status]}</strong></p>
          <p>{l.text}</p>
        </div>
      </li>
    ))}
  </ul>
);

export const PayslipTool = () => {
  const [values, setValues] = useState(PAYSLIP_EXAMPLE);
  const [year, setYear] = useState<'2027' | '2026'>('2027');
  const [prefecture, setPrefecture] = useState<Prefecture>('東京都');
  const [care, setCare] = useState(false);
  const [dependents, setDependents] = useState('0');

  const n = (key: Field) => Math.min(99_999_999, Number(values[key]) || 0);
  const r = useMemo(() => {
    const v = (key: Field) => Math.min(99_999_999, Number(values[key]) || 0);
    return checkPayslip({
      year: year === '2026' ? 2026 : 2027, prefecture, care, dependents: Number(dependents),
      gross: v('gross'), commuting: v('commuting'), health: v('health'), pension: v('pension'), employment: v('employment'), incomeTax: v('incomeTax'), residentTax: v('residentTax'),
    });
  }, [values, year, prefecture, care, dependents]);

  const field = (key: Field, label: string, hint?: ReactNode, large = false) => (
    <ToolAmountField label={label} value={values[key]} onValue={(v) => setValues((old) => ({ ...old, [key]: v }))} unit="円" hint={hint} large={large} />
  );

  const gap = r.pension.gradeGap;
  const lines: Line[] = [
    {
      name: '厚生年金',
      status: r.pension.status,
      actual: n('pension'),
      text:
        r.pension.status === 'none' ? '社会保険に入っていないか、70歳以上の人です。'
          : r.pension.standard === null ? '標準報酬月額の表に、この額になる等級がありません。入れた数字が明細と同じか見てください。同じなら、2か月分をまとめて引いていないかを会社に聞きます。'
            : <>標準報酬月額<span className="num">{yen(r.pension.standard)}円</span>の等級の額です。{Math.abs(gap) >= 2
              ? gap > 0
                ? `いまの総支給額は、これより${gap}等級高くなります。残業や昇給から間もない月なら、ふつうのことです。固定の給料が上がって4か月たっても同じなら、会社に決め直しの時期を聞きます。`
                : `いまの総支給額は、これより${-gap}等級低くなります。残業が減った月なら、ふつうのことです。固定の給料が下がって4か月たっても同じなら、会社に決め直しの時期を聞きます。`
              : 'いまの総支給額とも合っています。'}</>,
    },
    {
      name: '健康保険',
      status: r.health.status,
      actual: n('health'),
      text:
        r.health.status === 'none' ? '社会保険に入っていない人です。'
          : r.health.status === 'ok' ? `${prefecture}の協会けんぽの料率で計算した額です${care ? '（介護保険を含む）' : ''}。`
            : r.health.matches.length > 0 ? <>{r.health.matches.join('、')}の料率なら合います。会社の本社がある都道府県を選び直してください。</>
              : <>協会けんぽなら<span className="num">{yen(r.health.expected ?? 0)}円</span>です。{r.health.rate !== null && <>明細の額は、本人の率にすると<span className="num">{r.health.rate.toFixed(2)}%</span>です。</>}会社の健康保険組合に入っている人は率が違うので、組合のホームページの率と比べます。40歳になった月と、介護保険の欄の入れ忘れも見てください。</>,
    },
    {
      name: '雇用保険',
      status: r.employment.status,
      actual: n('employment'),
      text:
        r.employment.status === 'none' ? '週20時間以上働く人は、原則として引かれます。学生や役員は、入らないのがふつうです。'
          : r.employment.otherIndustry ? '農林水産業と建設業などの率（0.6%）で計算した額です。'
            : r.employment.status === 'ok' ? '総支給額の0.5%です。通勤手当も入れて計算します。'
              : <>総支給額の0.5%なら<span className="num">{yen(r.employment.expected)}円</span>です。総支給額に通勤手当が入っているかを見てください。</>,
    },
    {
      name: '所得税',
      status: r.incomeTax.status,
      actual: n('incomeTax'),
      text:
        r.incomeTax.status === 'ok' ? <>課税対象額<span className="num">{yen(r.incomeTax.taxable)}円</span>、扶養{dependents}人の表の額です。表の区切りで、計算した額と少し違うことがあります。</>
          : r.incomeTax.fits !== null ? <>扶養{r.incomeTax.fits}人なら合います。会社に出した「扶養控除等申告書」の人数を確かめてください。違っていても、年末調整か確定申告で精算されます。</>
            : <>扶養{dependents}人なら、約<span className="num">{yen(r.incomeTax.expected)}円</span>です。課税対象額が、明細の<span className="num">{yen(r.incomeTax.taxable)}円</span>と同じか見てください。「扶養控除等申告書」を会社に出していない人は、高い税率で引かれます。</>,
    },
  ];
  const wrong = r.checked - r.matched;
  const ready = n('gross') > 0;

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="給与明細の金額">
        <p className="field__hint">月給30万円の例が入っています。自分の明細の数字に書き換えてください。入れた金額は、この端末の外に送りません。</p>
        {field('gross', '総支給額', '「支給」の合計です。残業代と通勤手当も入れます。', true)}
        {field('commuting', 'うち、税金のかからない通勤手当')}
        {field('health', '健康保険料', '「介護保険料」「子ども・子育て支援金」が別の欄にあるときは、足した額を入れます。')}
        {field('pension', '厚生年金保険料')}
        {field('employment', '雇用保険料')}
        {field('incomeTax', '所得税')}
        {field('residentTax', '住民税', '前の年の所得で決まるので、明細からは確かめられません。6月に届く「特別徴収税額の決定通知書」と比べます。')}
        <ToolSegment label="給料を受け取った年" ariaLabel="給料を受け取った年" value={year} onValue={setYear} options={[['2027', '2027年'], ['2026', '2026年']]} />
        <Choice label="会社のある都道府県" value={prefecture} options={PREFECTURES.map((p) => [p, p] as const)} onValue={setPrefecture} small={false} />
        <ToolSegment label="扶養の人数（配偶者と16歳以上の家族）" variant="presets" ariaLabel="扶養の人数" value={dependents} onValue={setDependents} options={['0', '1', '2', '3', '4'].map((v) => [v, `${v}人`])} />
        <Toggle title="40〜64歳" note="介護保険料がかかる人" checked={care} onValue={setCare} />
      </section>

      <ToolResultSlip
        ariaLabel="給与明細の答え合わせの結果"
        icon={<ReceiptText size={18} aria-hidden="true" />}
        title="明細の答え合わせ"
        netLabel={!ready ? '総支給額を入れると、答え合わせを始めます' : wrong === 0 ? '確かめた項目は、すべて合っています' : `確かめたほうがよい項目が、${wrong}つあります`}
        amount={ready ? `${r.matched} / ${r.checked}` : '—'}
        unit={ready ? '項目が一致' : ''}
        rate={ready && <>ここに入れた控除だけを引いた手取りは <span className="num">{yen(Math.max(0, r.takeHome))}円</span></>}
        foot={ready && <Lines lines={lines} />}
      />
    </div>
  );
};
