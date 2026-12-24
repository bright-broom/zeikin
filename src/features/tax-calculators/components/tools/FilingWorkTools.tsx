import { useId, useMemo, useState } from 'react';
import { Switch, ToggleButton, ToggleButtonGroup } from 'react-aria-components';
import { Briefcase, Check, Coins, FileSignature } from 'lucide-react';
import { calculatePay, MAN } from '@domain/tax';
import { calculateMedicalDeduction, calculateTaxCardPay, FILING_QUESTIONS, judgeFiling, readWithholdingSlip } from '@domain/taxes';
import type { FilingQuestionId } from '@domain/taxes';
import { formatYen as yen } from '@utils';
import { toDigits } from './inputUtils';

/* ───────── 13. 医療費控除シミュレーター ───────── */

export const MedicalTool = () => {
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

export const TaxFilingCheckerTool = () => {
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

/* ───────── 16. 転職・昇給の手取りアップシミュレーター ───────── */

export const TenshokuTool = () => {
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

export const CardPayTool = () => {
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

/* ───────── 18. 源泉徴収票の読み取り ───────── */

const SLIP_FIELDS = [
  { key: 'payment', label: '支払金額', hint: '1年間の額面。上の段の「種別」の右の欄' },
  { key: 'deductions', label: '所得控除の額の合計額', hint: '空欄なら 0 のままにする（年末調整をしていない票）' },
  { key: 'tax', label: '源泉徴収税額', hint: '上の段のいちばん右の欄' },
  { key: 'premiums', label: '社会保険料等の金額', hint: '中ほどの段の左の欄' },
] as const;

export const SlipTool = () => {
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
