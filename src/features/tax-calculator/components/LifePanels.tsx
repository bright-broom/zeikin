import { memo, useMemo, useState } from 'react';
import { Label, Slider, SliderOutput, SliderThumb, SliderTrack, ToggleButton, ToggleButtonGroup } from 'react-aria-components';
import { ArrowRight, BarChart3, TrendingUp, Wallet } from '@icons';
import type { TaxCalculationInput, TaxCalculationResult } from '@domain/tax';
import { formatYen as yen } from '@utils';
import { AVERAGE_SALARY, classShares, raiseEffect, SALARY_SURVEY, salaryRank, SINGLE_SPENDING, SPENDING_SURVEY, splitBudget } from '../life';

const RAISES = [-50, 50, 100, 200] as const;
const signed = (amount: number) => `${amount < 0 ? '−' : '+'}${yen(Math.abs(amount))}円`;

const PanelLink = ({ href, children }: { href: string; children: string }) => (
  <a href={href} className="panel__link">
    <span>{children}</span>
    <ArrowRight size={14} aria-hidden="true" />
  </a>
);

const PercentSlider = ({ label, value, max, onValue }: { label: string; value: number; max: number; onValue: (v: number) => void }) => (
  <Slider className="ra-slider" minValue={0} maxValue={max} step={5} value={value} onChange={(v) => onValue(v as number)}>
    <div className="budget__control">
      <Label>{label}</Label>
      <SliderOutput className="num">{() => `${value}%`}</SliderOutput>
    </div>
    <SliderTrack className="ra-slider__track">
      {({ state }) => (
        <>
          <div className="ra-slider__fill" style={{ width: `${state.getThumbPercent(0) * 100}%` }} />
          <SliderThumb className="ra-slider__thumb" />
        </>
      )}
    </SliderTrack>
  </Slider>
);

/** 毎月の手取りを家賃・貯金・残りに分ける */
export const BudgetPanel = memo(({ monthly, embedded }: { monthly: number; embedded: boolean }) => {
  const [rentPercent, setRent] = useState(30);
  const [savingPercent, setSaving] = useState(10);
  const { rent, saving, rest } = splitBudget(monthly, rentPercent, savingPercent);
  const usual = SINGLE_SPENDING.total - SINGLE_SPENDING.housing;
  const gap = rest - usual;

  return (
    <section className="panel" aria-labelledby="budget-title">
      <h2 className="panel__title" id="budget-title">
        <Wallet size={18} aria-hidden="true" />
        <span>家賃と貯金の目安</span>
      </h2>
      <p className="panel__lead">毎月の手取り {yen(monthly)}円を分けた場合</p>
      <div className="budget__bar" aria-hidden="true">
        <span className="budget__rent" style={{ width: `${rentPercent}%` }} />
        <span className="budget__saving" style={{ width: `${savingPercent}%` }} />
      </div>
      <dl className="budget__list">
        <div className="budget__item budget__item--rent">
          <dt>家賃</dt>
          <dd className="num">{yen(rent)}円</dd>
        </div>
        <div className="budget__item budget__item--saving">
          <dt>貯金</dt>
          <dd className="num">{yen(saving)}円</dd>
        </div>
        <div className="budget__item">
          <dt>残り</dt>
          <dd className="num">{yen(rest)}円</dd>
        </div>
      </dl>
      <div className="budget__controls">
        <PercentSlider label="家賃の割合" value={rentPercent} max={50} onValue={setRent} />
        <PercentSlider label="貯金の割合" value={savingPercent} max={50} onValue={setSaving} />
      </div>
      <p className="budget__result">
        貯金は1年で<strong className="num">{yen(saving * 12)}円</strong>、5年で
        <strong className="num">{yen(saving * 60)}円</strong>（賞与と利息は除く）。
      </p>
      <p className="panel__note">
        働く単身世帯の平均（住居費を除く）は月{yen(usual)}円。残りは、これより{yen(Math.abs(gap))}円{gap >= 0 ? '多い' : '少ない'}額です。出典：
        <a href={SPENDING_SURVEY.href} target="_blank" rel="noopener noreferrer">
          {SPENDING_SURVEY.label}
        </a>
      </p>
      {embedded && saving > 0 && <PanelLink href="/hikaku/shoken/">積み立てに使う口座を比べる（PR）</PanelLink>}
    </section>
  );
});
BudgetPanel.displayName = 'BudgetPanel';

/** 年収が変わったとき、手取りがいくら変わるか */
export const RaisePanel = memo(({ input, embedded }: { input: TaxCalculationInput; embedded: boolean }) => {
  const [diff, setDiff] = useState<number>(100);
  const effect = useMemo(() => raiseEffect(input, diff), [input, diff]);

  return (
    <section className="panel" aria-labelledby="raise-title">
      <h2 className="panel__title" id="raise-title">
        <TrendingUp size={18} aria-hidden="true" />
        <span>年収が変わると</span>
      </h2>
      <p className="panel__lead">賞与はそのまま、月給の分だけ変わった場合</p>
      <ToggleButtonGroup
        className="period period--full"
        selectionMode="single"
        disallowEmptySelection
        selectedKeys={new Set([String(diff)])}
        onSelectionChange={(keys) => setDiff(Number([...keys][0]))}
        aria-label="年収の変化"
      >
        {RAISES.map((r) => (
          <ToggleButton key={r} id={String(r)}>
            {r > 0 ? `+${r}` : `−${-r}`}万
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      {effect ? (
        <>
          <dl className="raise__list">
            <div>
              <dt>毎月の手取り</dt>
              <dd className="num">{signed(effect.monthlyDiff)}</dd>
            </div>
            <div>
              <dt>年間の手取り</dt>
              <dd className="num">{signed(effect.takeHomeDiff)}</dd>
            </div>
          </dl>
          <p className="budget__result">
            変わった後の手取りは年{yen(effect.annualTakeHome)}円。変化の約{effect.keep}%が手取りになります。
          </p>
        </>
      ) : (
        <p className="budget__result">この条件では計算できません。月給か変化の額を変えてください。</p>
      )}
      {embedded && (
        <div className="panel__links">
          <PanelLink href="/tedori/tenshoku/">10年間の差を計算する</PanelLink>
          <PanelLink href="/hikaku/tenshoku/">転職サービスを比べる（PR）</PanelLink>
        </div>
      )}
    </section>
  );
});
RaisePanel.displayName = 'RaisePanel';

const MAX_SHARE = Math.max(...classShares.map((c) => c.share));

/** 給与の分布の中で、いまの年収がどこにあるか */
export const RankPanel = memo(({ result, embedded }: { result: TaxCalculationResult; embedded: boolean }) => {
  const annual = result.employee.grossIncome.annual;
  const rank = salaryRank(annual);
  const diff = Math.round(annual / 10_000) - AVERAGE_SALARY.all;

  return (
    <section className="panel" aria-labelledby="rank-title">
      <h2 className="panel__title" id="rank-title">
        <BarChart3 size={18} aria-hidden="true" />
        <span>年収の位置</span>
      </h2>
      <p className="panel__lead">
        年収{Math.round(annual / 10_000).toLocaleString('ja-JP')}万円は「{rank.label}」の階級で、これより上の階級の人は
        <strong className="num">全体の{rank.above}%</strong>です。平均の{AVERAGE_SALARY.all}万円
        {diff === 0 ? 'と同じです。' : `より${Math.abs(diff).toLocaleString('ja-JP')}万円${diff > 0 ? '多い' : '少ない'}額です。`}
      </p>
      <ol className="rank">
        {classShares.map((c, i) => (
          <li key={c.label} className={i === rank.index ? 'rank__row rank__row--now' : 'rank__row'} aria-current={i === rank.index ? 'true' : undefined}>
            <span className="rank__label">{c.label}</span>
            <span className="rank__track" aria-hidden="true">
              <span className="rank__bar" style={{ width: `${(c.share / MAX_SHARE) * 100}%` }} />
            </span>
            <span className="rank__value num">{c.share}%</span>
          </li>
        ))}
      </ol>
      {embedded && (
        <div className="panel__links">
          <PanelLink href={`/kyuyo/heikin-nenshu/#n=${Math.round(annual / 10_000)}`}>100人の中での順位を見る</PanelLink>
        </div>
      )}
      <p className="panel__note">
        1年を通じて勤務した給与所得者（パートなどを含む）の分布。正社員の平均は{AVERAGE_SALARY.regular}万円。出典：
        <a href={SALARY_SURVEY.href} target="_blank" rel="noopener noreferrer">
          {SALARY_SURVEY.label}
        </a>
      </p>
    </section>
  );
});
RankPanel.displayName = 'RankPanel';
