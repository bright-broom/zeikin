import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Building2, ChartArea, ChartNoAxesColumn, Download, House, TrendingUp } from '@icons';
import type { IconType } from '@icons';
import { Tab, TabList, TabPanel, Tabs } from 'react-aria-components';
import { calculatePay, furusatoLimitFor, MAN, TAX_YEAR_LABEL } from '@domain/tax';
import type { TaxCalculationInput, TaxCalculationResult } from '@domain/tax';
import { texts } from '@constants';
import { formatYen as yen } from '@utils';
import { Conditions } from './Conditions';
import type { ConditionInputs } from './Conditions';
import { PaySlip } from './PaySlip';
import type { Period } from './PaySlip';
import { EmployerCost } from './EmployerCost';
import { Basis } from './Basis';
import { Curve } from './Curve';
import { Actions } from './Actions';
import { NextActionCard } from './NextActionCard';
import { ExportPanel } from './ExportPanel';
import { BudgetPanel, RaisePanel, RankPanel } from './LifePanels';
import { FurusatoPanel } from './FurusatoPanel';
import { applyLast, lastLabel, readLast, saveLast, toLast } from '../lastInputs';
import type { LastInputs } from '../lastInputs';
import { AppFooter } from './AppFooter';
import { readInputsFromUrl, sameInputs, useSyncInputsToUrl } from '../hooks/useUrlState';
import { DEFAULT_EXTRA, toBaseInput } from '../inputs';

const MAX_SALARY_MAN = 10_000; // 月1億円。これより上は入力の打ち間違いとみなす
const MAX_BONUS_MAN = 100_000;

const INITIAL: ConditionInputs = {
  salary: '30',
  bonus: '',
  prefecture: '東京都',
  hasSocialInsurance: true,
  isCareInsured: false,
  extra: DEFAULT_EXTRA,
};

interface Calculation {
  input: TaxCalculationInput;
  result: TaxCalculationResult;
}

export interface TaxCalculatorProps {
  /** ページごとの初期値（「月給30万円の手取り」のページなら 30万円）。なければ月給30万円・東京都 */
  initial?: ConditionInputs;
  /** 静的なページに埋め込むときは、ページの側が見出しを持つので、計算機の見出しを出さない */
  embedded?: boolean;
  /** 主役にする結果。省くと給与明細 */
  focus?: 'furusato';
}

export const TaxCalculator = ({ initial = INITIAL, embedded = false, focus }: TaxCalculatorProps) => {
  // 共有されたリンクから開いたときは、その条件で始める
  const [inputs, setInputs] = useState<ConditionInputs>(() => readInputsFromUrl(initial));
  useSyncInputsToUrl(inputs, initial);
  // 前に入れた条件は、読む人が選んだときだけ入れ直す（ページの本文と違う金額を勝手に出さない）
  const [last, setLast] = useState<LastInputs | null>(null);
  useEffect(() => setLast(readLast()), []);
  const touched = !sameInputs(inputs, initial);
  useEffect(() => {
    if (touched) saveLast(inputs);
  }, [inputs, touched]);
  const canRestore = last !== null && !touched && JSON.stringify(toLast(inputs)) !== JSON.stringify(last);
  const [period, setPeriod] = useState<Period>(inputs.extra.inputMode === 'annual' ? 'annual' : 'monthly');
  // 入力の途中（空欄など）のあいだは、直前の結果を出したままにして画面が跳ねないようにする。
  // 書き出しで条件と結果が食い違わないよう、計算に使った条件と結果は必ず 1 組で持つ
  const lastCalc = useRef<Calculation | null>(null);

  const computed = useMemo((): { calc: Calculation | null; error: string | null } => {
    const raw = Number(inputs.salary);
    const maxInput = inputs.extra.inputMode === 'annual' ? MAX_SALARY_MAN * 12 : MAX_SALARY_MAN;
    if (!inputs.salary || !Number.isInteger(raw) || raw < 1) return { calc: null, error: texts.errors.salary };
    if (raw > maxInput) return { calc: null, error: texts.errors.salaryTooLarge(maxInput) };
    const isFreelance = inputs.extra.workStyle === 'freelance';
    const bonusMan = isFreelance ? 0 : Math.min(Number(inputs.bonus) || 0, MAX_BONUS_MAN);
    const monthlySalary =
      inputs.extra.inputMode === 'annual'
        ? Math.max(0, Math.floor(((raw - bonusMan) * MAN) / 12))
        : raw * MAN;
    const input: TaxCalculationInput = { ...toBaseInput(inputs, bonusMan * MAN), monthlySalary };
    return { calc: { input, result: calculatePay(input) }, error: null };
  }, [inputs]);

  if (computed.calc) lastCalc.current = computed.calc;
  // 空欄は打ち直しの途中なので、エラーとして責めない
  const salaryError = inputs.salary === '' ? null : computed.error;
  // エラーを出しているあいだは、入れた額と合わない前の結果を見せない
  const calc = computed.calc ?? (salaryError ? null : lastCalc.current);
  const result = calc?.result ?? null;

  const handleChange = useCallback(<K extends keyof ConditionInputs>(key: K, value: ConditionInputs[K]) => {
    setInputs((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleSelectSalary = useCallback((salaryMan: number) => {
    setInputs((prev) => {
      if (prev.extra.inputMode === 'annual') {
        const bonus = prev.extra.workStyle === 'freelance' ? 0 : Number(prev.bonus) || 0;
        return { ...prev, salary: String(salaryMan * 12 + bonus) };
      }
      return { ...prev, salary: String(salaryMan) };
    });
  }, []);

  const handleExtra = useCallback((extra: ConditionInputs['extra']) => setInputs((prev) => ({ ...prev, extra })), []);

  const isFreelance = inputs.extra.workStyle === 'freelance';
  const isFurusato = focus === 'furusato';
  const furusatoLimit = useMemo(() => (calc ? furusatoLimitFor(calc.input) : 0), [calc]);

  const dockAmount = result?.employee.takeHome[period] ?? 0;
  // 図は、明細に出ている結果と同じ月給・賞与で描く（入力の途中でも食い違わないように）
  const salaryMan = Math.round((result?.employee.salary.monthly ?? 0) / MAN);
  const bonusMan = Math.round((result?.employee.bonus.annual ?? 0) / MAN);
  // 図は明細と同じ条件で描く。条件が変わったときだけ作り直す
  const curveBase = useMemo(() => toBaseInput(inputs, bonusMan * MAN), [inputs, bonusMan]);

  // 明細の次に読む区画。縦に積まず、見たいものを選ぶ
  const tabs: { id: string; label: string; Icon: IconType; panel: ReactNode }[] =
    calc && result
      ? [
          ...(isFurusato ? [] : [{ id: 'budget', label: '家計', Icon: House, panel: <BudgetPanel monthly={result.employee.takeHome.monthly} embedded={embedded} /> }]),
          ...(isFreelance || isFurusato
            ? []
            : [
                { id: 'raise', label: '昇給', Icon: TrendingUp, panel: <RaisePanel input={calc.input} embedded={embedded} /> },
                { id: 'rank', label: '順位', Icon: ChartNoAxesColumn, panel: <RankPanel result={result} embedded={embedded} /> },
              ]),
          ...(isFurusato ? [] : [{ id: 'curve', label: 'グラフ', Icon: ChartArea, panel: <Curve salary={salaryMan} base={curveBase} onSelect={handleSelectSalary} /> }]),
          ...(isFreelance || isFurusato ? [] : [{ id: 'employer', label: '会社負担', Icon: Building2, panel: <EmployerCost result={result} period={period} /> }]),
          { id: 'export', label: '保存', Icon: Download, panel: <ExportPanel input={calc.input} result={result} /> },
        ]
      : [];

  return (
    <div className={embedded ? 'page page--embedded' : 'page'}>
      {!embedded && (
        <header className="masthead">
          <h1 className="masthead__name">{texts.app.title}</h1>
          <p className="masthead__lead">{texts.app.lead}</p>
          <p className="masthead__year">{TAX_YEAR_LABEL}の税率・保険料率</p>
        </header>
      )}

      {result && (
        <p className="print-conditions">
          {texts.print.conditions(
            yen(result.employee.salary.monthly),
            yen(result.employee.bonus.annual),
            inputs.prefecture,
            inputs.hasSocialInsurance,
            texts.form.age.options[inputs.extra.age],
            inputs.extra.workStyle === 'freelance',
          )}
        </p>
      )}

      <div className="layout">
        <Conditions
          inputs={inputs}
          salaryError={salaryError}
          furusatoLimit={furusatoLimit}
          onChange={handleChange}
          compact={isFurusato}
          restoreLabel={canRestore ? lastLabel(last) : undefined}
          onRestore={() => last && setInputs(applyLast(last))}
        />

        <main className="results">
          {calc && result && (
            <>
              {isFurusato && <FurusatoPanel limit={furusatoLimit} extra={inputs.extra} onExtra={handleExtra} />}
              <PaySlip result={result} input={calc.input} period={period} onPeriodChange={setPeriod} />
              {/* 画面の下の区画は Suspense で分け、1つずつ動かす。まとめて動かすと、スマホで操作を受け付けるまでが長くなる */}
              <Actions />
              {tabs.length === 1 && tabs[0].panel}
              {tabs.length > 1 && (
                <Tabs className="tabs">
                  <TabList aria-label="結果をくわしく見る" className="tabs__list">
                    {tabs.map(({ id, label, Icon }) => (
                      <Tab key={id} id={id} className="tabs__tab">
                        <Icon size={28} aria-hidden="true" />
                        <span>{label}</span>
                      </Tab>
                    ))}
                  </TabList>
                  {/* 閉じているタブの中身も HTML に残し、検索エンジンと印刷から読めるようにする */}
                  {tabs.map(({ id, panel }) => (
                    <TabPanel key={id} id={id} shouldForceMount className="tabs__panel">
                      <Suspense fallback={null}>{panel}</Suspense>
                    </TabPanel>
                  ))}
                </Tabs>
              )}
              <Suspense fallback={null}>{embedded && <NextActionCard input={calc.input} result={result} furusatoLimit={furusatoLimit} hideFurusato={isFurusato} />}</Suspense>
              <Suspense fallback={null}><Basis result={result} input={calc.input} furusatoLimit={furusatoLimit} /></Suspense>
            </>
          )}
        </main>
      </div>

      {!embedded && <AppFooter />}

      {result && (
        <div className="dock" aria-hidden="true">
          <span>
            {isFurusato ? '寄附の上限' : `${texts.dock.label}（${texts.slip.period[period]}）`}{' '}
            <span className="dock__amount">{yen(isFurusato ? furusatoLimit : dockAmount)}</span>円
          </span>
          <a href={isFurusato ? '#furusato-limit' : '#slip'} tabIndex={-1}>
            {isFurusato ? '内訳へ' : texts.dock.jump}
          </a>
        </div>
      )}
    </div>
  );
};
