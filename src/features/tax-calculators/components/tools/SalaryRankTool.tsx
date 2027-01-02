import { useEffect, useMemo, useState } from 'react';
import { Button } from 'react-aria-components';
import { BarChart3, Check, Share2 } from '@icons';
import { Choice } from '@/components/FormPrimitives';
import { AVERAGE_SALARY, incomeForTop, placeIn100, SALARY_BY_AGE, SALARY_SURVEY, topShare } from '@domain/income-rank';
import { calculatePay, MAN } from '@domain/tax';
import { formatYen as yen } from '@utils';
import { shareResult } from '../../../../platform';
import { ToolAmountField, ToolResultSlip } from './ToolFields';

const AGE_OPTIONS: [string, string][] = [['none', '選ばない'], ...SALARY_BY_AGE.map(([age]) => [age, age] as [string, string])];
const GOALS = [50, 30, 20, 10, 5] as const;
const PAGE = '/kyuyo/heikin-nenshu/';
const MAX_MAN = 9_999;

/** 年収の多い順に並んだ100人。自分の場所だけ色を変える */
const Crowd = ({ place }: { place: number }) => (
  <svg className="crowd" viewBox="0 0 400 236" role="img" aria-label={`年収の多い順に100人を並べると、前から約${place}番目`}>
    <defs>
      <symbol id="crowd-person" viewBox="0 0 12 20">
        <circle cx="6" cy="4" r="3.4" />
        <path d="M0.8 20v-6.2a5.2 5.2 0 0 1 10.4 0V20z" />
      </symbol>
    </defs>
    {Array.from({ length: 100 }, (_, i) => {
      const at = i + 1;
      const kind = at === place ? 'crowd__me' : at < place ? 'crowd__ahead' : 'crowd__behind';
      const [x, y] = [(i % 20) * 20 + 3, Math.floor(i / 20) * 48 + 14];
      return at === place ? (
        <use key={at} href="#crowd-person" className={kind} x={x - 4} y={y - 12} width="22" height="37" />
      ) : (
        <use key={at} href="#crowd-person" className={kind} x={x} y={y} width="14" height="24" />
      );
    })}
  </svg>
);

const ShareButton = ({ text }: { text: string }) => {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  useEffect(() => {
    if (state === 'idle') return;
    const timer = window.setTimeout(() => setState('idle'), 3000);
    return () => window.clearTimeout(timer);
  }, [state]);
  const send = async () => {
    try {
      if ((await shareResult(text, PAGE)) === 'copied') setState('copied');
    } catch (error) {
      // 共有シートを閉じただけなら失敗ではない
      if (!/abort|cancel/i.test(`${(error as Error)?.name} ${(error as Error)?.message}`)) setState('failed');
    }
  };
  return (
    <div className="rank-share">
      <Button className="rank-share__button" onPress={() => void send()}>
        {state === 'copied' ? <Check size={20} aria-hidden="true" /> : <Share2 size={20} aria-hidden="true" />}
        <span>順位を共有する</span>
      </Button>
      <p role="status">{state === 'copied' ? '文とURLをコピーしました' : state === 'failed' ? '共有できませんでした' : '年収の額は入りません'}</p>
    </div>
  );
};

export const SalaryRankTool = () => {
  const [incomeMan, setIncomeMan] = useState('500');
  const [age, setAge] = useState('none');

  // 年収のページから来たとき（#n=500）は、その年収で始める。# より後ろはサーバーに送られない
  useEffect(() => {
    const from = /^#n=(\d{1,4})$/.exec(window.location.hash)?.[1];
    if (from) setIncomeMan(from);
  }, []);

  const man = Math.min(MAX_MAN, Number(incomeMan) || 0);
  const takeHome = useMemo(
    () => (man < 12 ? 0 : calculatePay({ monthlySalary: Math.floor((man * MAN) / 12), annualBonus: 0, prefecture: '東京都', hasSocialInsurance: true, isCareInsured: false }).employee.takeHome.monthly),
    [man],
  );
  const place = placeIn100(man);
  const percent = topShare(man) < 1 ? '1%以内' : `約${place}%`;
  const goal = GOALS.map((p) => ({ p, at: incomeForTop(p) })).find((g) => g.at > man);
  const peer = SALARY_BY_AGE.find(([label]) => label === age);
  const gap = (average: number) => {
    const d = man - average;
    return d === 0 ? '平均と同じ' : `平均より${yen(Math.abs(d))}万円${d > 0 ? '多い' : '少ない'}`;
  };

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="年収の順位の条件">
        <ToolAmountField
          label="年収（額面）"
          value={incomeMan}
          onValue={setIncomeMan}
          unit="万円"
          large
          presetsLabel="年収の候補"
          presets={[300, 400, 500, 600, 800, 1000].map((v) => [String(v), `${v}万`])}
          hint="税金や保険料を引かれる前の額です。賞与も入れます。源泉徴収票では「支払金額」です。"
        />
        <Choice label="年齢（平均と比べるとき）" value={age} options={AGE_OPTIONS} onValue={setAge} small={false} />
      </section>

      <ToolResultSlip
        ariaLabel="年収の順位の結果"
        icon={<BarChart3 size={18} aria-hidden="true" />}
        title="給料をもらって働く人を100人並べると"
        netLabel="年収の多い順で、前から"
        amount={`約${place}`}
        unit="番目"
        rate={<>上位<span className="num">{percent}</span>。毎月の手取りは約<span className="num">{yen(Math.round(takeHome / MAN))}万円</span></>}
        sub={<Crowd place={place} />}
        rows={[
          { label: `全体の平均（${AVERAGE_SALARY.all}万円）`, value: gap(AVERAGE_SALARY.all) },
          ...(peer ? [{ label: `${peer[0]}の平均（${peer[1]}万円）`, value: gap(peer[1]) }] : []),
          ...(goal ? [{ label: `上位${goal.p}%に入る年収（約${yen(goal.at)}万円）まで`, value: `あと約${yen(goal.at - man)}万円`, total: true }] : []),
        ]}
        note={
          <>
            1年を通じて勤めた人（パートを含む）の2025年の分布から計算した目安です。統計は100万円ごとなどの区切りなので、区切りの中は均等とみなしています。出典：
            <a href={SALARY_SURVEY.href} target="_blank" rel="noopener noreferrer">{SALARY_SURVEY.label}</a>
          </>
        }
        foot={<ShareButton text={`わたしの年収は、日本で働く100人のうち前から約${place}番目でした。`} />}
      />
    </div>
  );
};
