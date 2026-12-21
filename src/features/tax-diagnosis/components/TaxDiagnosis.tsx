import { useMemo, useState } from 'react';
import { ToggleButton, ToggleButtonGroup } from 'react-aria-components';
import { ArrowRight, Briefcase, Coins, ExternalLink, Home, Laptop, ShieldCheck, Sparkles, TrendingUp } from 'lucide-react';
import { AFF_URLS } from '../../../site/affiliates';

type WorkType = 'employee' | 'sidejob' | 'freelance' | 'executive';
type IncomeBand = 'under400' | '400to700' | '700to1000' | 'over1000';
type GoalType = 'takehome' | 'taxsaving' | 'housing' | 'invest' | 'asset';

interface Recommendation {
  priority: number;
  tag: string;
  title: string;
  impact: string;
  reason: string;
  cta: string;
  href: string;
  toolHref: string;
  toolLabel: string;
}

const buildRecommendations = (work: WorkType, income: IncomeBand, goal: GoalType): Recommendation[] => {
  const list: Recommendation[] = [];

  if (work === 'freelance' || work === 'executive') {
    list.push({
      priority: 1,
      tag: '青色申告・インボイス',
      title: 'クラウド会計で青色申告65万円控除とe-Taxを自動化',
      impact: income === 'over1000' ? '年 約20〜30万円の節税目安' : '年 約10〜20万円の節税目安',
      reason: '複式簿記とe-Taxで最大65万円の所得控除。銀行・カード連携で記帳時間を大幅削減。',
      cta: 'freee会計を無料で試す',
      href: AFF_URLS.freee,
      toolHref: '/hikaku/kaikei/',
      toolLabel: '会計ソフト3社を比較',
    });
    if (income === '700to1000' || income === 'over1000') {
      list.push({
        priority: 2,
        tag: '法人化・税理士相談',
        title: '法人成り・役員報酬設計に強い税理士を無料比較',
        impact: '年 50〜150万円規模の節税余地',
        reason: '課税所得800万円超は個人の累進課税が重くなるため、法人化・税理士活用の投資対効果が非常に高い帯域です。',
        cta: '税理士に無料相談',
        href: AFF_URLS.zeirishi,
        toolHref: '/freelance/houjinka/',
        toolLabel: '法人化シミュレーション',
      });
    } else {
      list.push({
        priority: 2,
        tag: 'ビジネスカード',
        title: '経費決済・税金納付を専用カードに集約',
        impact: '還元率1.0〜1.5%でポイント還元',
        reason: '事業用と私用を分けるだけで確定申告の仕訳が自動化し、税金納付でもポイントを獲得できます。',
        cta: 'ビジネスカードを見る',
        href: AFF_URLS.bizCard,
        toolHref: '/tedori/tax-card-pay/',
        toolLabel: 'クレカ納付損益を計算',
      });
    }
  } else {
    if (goal === 'takehome' || income === '400to700' || income === '700to1000' || income === 'over1000') {
      list.push({
        priority: 1,
        tag: '年収アップ・転職査定',
        title: '適正年収の相場を調べて手取りの土台を引き上げる',
        impact: '年収+100万円で10年手取り 約+700万円',
        reason: '節税と並行して額面を上げるのが最も手取りインパクトが大きい施策です。',
        cta: 'ビズリーチで相場確認',
        href: AFF_URLS.bizreach,
        toolHref: '/hikaku/tenshoku/',
        toolLabel: '転職サービス3社を比較',
      });
    }
    list.push({
      priority: list.length + 1,
      tag: 'ふるさと納税',
      title: '上限額の範囲で自己負担2,000円の返礼品を受け取る',
      impact:
        income === 'over1000'
          ? '上限 約17万円〜（返礼価値 約5万円）'
          : income === '700to1000'
            ? '上限 約11万円〜（返礼価値 約3.3万円）'
            : '上限 約4〜6万円（返礼価値 約1.5万円）',
      reason: '住民税・所得税の前払いで日用品や食料品を受け取れる、もっとも手軽な実質手取りアップ策です。',
      cta: '楽天ふるさと納税を見る',
      href: AFF_URLS.rakutenFurusato,
      toolHref: '/hikaku/furusato/',
      toolLabel: 'ふるさと納税4社を比較',
    });
  }

  if (goal === 'housing') {
    list.unshift({
      priority: 1,
      tag: '住宅ローン比較',
      title: '低金利住宅ローンの一括診断と13年間控除の最大化',
      impact: '金利0.2%差＋控除で数百万円差',
      reason: '住宅ローン控除（最大13年間・0.7%）と低金利選びを組み合わせるのが最大の節約ポイントです。',
      cta: 'モゲチェックで無料診断',
      href: AFF_URLS.housingLoan,
      toolHref: '/hikaku/housing-loan/',
      toolLabel: '住宅ローン3社を比較',
    });
  } else if (goal === 'invest') {
    list.unshift({
      priority: 1,
      tag: 'iDeCo・新NISA',
      title: '掛金全額控除（iDeCo）＋利益非課税（新NISA）を併用',
      impact: '25年累計で100〜200万円超の節税',
      reason: '運用益20.315%非課税と毎年の所得税・住民税軽減を同時に受けられます。',
      cta: 'SBI証券で口座を見る',
      href: AFF_URLS.sbiSec,
      toolHref: '/hikaku/shoken/',
      toolLabel: 'ネット証券3社を比較',
    });
  } else if (goal === 'asset') {
    list.unshift({
      priority: 1,
      tag: '相続・不動産対策',
      title: '相続専門の税理士相談・所有不動産の相場確認',
      impact: '土地評価・特例で数百万円単位の差',
      reason: '小規模宅地等の特例や生前贈与は事前設計で税額が大きく変わります。',
      cta: '相続税理士を無料比較',
      href: AFF_URLS.inheritance,
      toolHref: '/zeikin/sozokuzei/',
      toolLabel: '相続税シミュレーター',
    });
  } else if (work === 'sidejob') {
    list.push({
      priority: list.length + 1,
      tag: '副業の確定申告',
      title: '副業所得20万円超の確定申告・住民税普通徴収を自動化',
      impact: '経費計上＋青色控除で手残りを最大化',
      reason: '経費と控除を漏れなく計上し、普通徴収で本業と分けて納付できます。',
      cta: 'freee会計を無料で試す',
      href: AFF_URLS.freee,
      toolHref: '/tedori/fukugyo/',
      toolLabel: '副業の税金ガイド',
    });
  } else {
    list.push({
      priority: list.length + 1,
      tag: '無料FP相談',
      title: '節税・保険・老後資金をFPにまとめて無料シミュレーション',
      impact: '固定費＋税金の見直しで年10〜30万円',
      reason: 'iDeCo・新NISA・生命保険料控除・住宅ローンを家計全体で最適化できます。',
      cta: '無料FP相談を見る',
      href: AFF_URLS.fpConsult,
      toolHref: '/hikaku/fp/',
      toolLabel: '無料FP相談を比較',
    });
  }

  return list.slice(0, 3).map((item, idx) => ({ ...item, priority: idx + 1 }));
};

export const TaxDiagnosis = () => {
  const [work, setWork] = useState<WorkType>('employee');
  const [income, setIncome] = useState<IncomeBand>('400to700');
  const [goal, setGoal] = useState<GoalType>('takehome');

  const recs = useMemo(() => buildRecommendations(work, income, goal), [work, income, goal]);

  return (
    <div className="diagnosis">
      <section className="diagnosis__form" aria-label="30秒節税診断の質問">
        <div className="diagnosis__step">
          <span className="catalog__label">Q1. 現在の働き方</span>
          <ToggleButtonGroup
            className="catalog__pills"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={new Set([work])}
            onSelectionChange={(k) => { const v = [...k][0]; if (v) setWork(String(v) as WorkType); }}
          >
            <ToggleButton id="employee" className="catalog__pill"><Briefcase size={14} strokeWidth={1.75} aria-hidden="true" /><span>会社員</span></ToggleButton>
            <ToggleButton id="sidejob" className="catalog__pill"><Sparkles size={14} strokeWidth={1.75} aria-hidden="true" /><span>会社員＋副業</span></ToggleButton>
            <ToggleButton id="freelance" className="catalog__pill"><Laptop size={14} strokeWidth={1.75} aria-hidden="true" /><span>フリーランス</span></ToggleButton>
            <ToggleButton id="executive" className="catalog__pill"><ShieldCheck size={14} strokeWidth={1.75} aria-hidden="true" /><span>法人役員・経営者</span></ToggleButton>
          </ToggleButtonGroup>
        </div>

        <div className="diagnosis__step">
          <span className="catalog__label">Q2. 年収・年商の目安</span>
          <ToggleButtonGroup
            className="catalog__pills"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={new Set([income])}
            onSelectionChange={(k) => { const v = [...k][0]; if (v) setIncome(String(v) as IncomeBand); }}
          >
            <ToggleButton id="under400" className="catalog__pill">400万円未満</ToggleButton>
            <ToggleButton id="400to700" className="catalog__pill">400〜700万円</ToggleButton>
            <ToggleButton id="700to1000" className="catalog__pill">700〜1,000万円</ToggleButton>
            <ToggleButton id="over1000" className="catalog__pill">1,000万円超</ToggleButton>
          </ToggleButtonGroup>
        </div>

        <div className="diagnosis__step">
          <span className="catalog__label">Q3. いま一番気になるテーマ</span>
          <ToggleButtonGroup
            className="catalog__pills"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={new Set([goal])}
            onSelectionChange={(k) => { const v = [...k][0]; if (v) setGoal(String(v) as GoalType); }}
          >
            <ToggleButton id="takehome" className="catalog__pill"><TrendingUp size={14} strokeWidth={1.75} aria-hidden="true" /><span>手取りを増やす</span></ToggleButton>
            <ToggleButton id="taxsaving" className="catalog__pill"><Coins size={14} strokeWidth={1.75} aria-hidden="true" /><span>節税・確定申告</span></ToggleButton>
            <ToggleButton id="housing" className="catalog__pill"><Home size={14} strokeWidth={1.75} aria-hidden="true" /><span>住宅ローン・家</span></ToggleButton>
            <ToggleButton id="invest" className="catalog__pill"><TrendingUp size={14} strokeWidth={1.75} aria-hidden="true" /><span>新NISA・iDeCo</span></ToggleButton>
            <ToggleButton id="asset" className="catalog__pill"><ShieldCheck size={14} strokeWidth={1.75} aria-hidden="true" /><span>相続・贈与</span></ToggleButton>
          </ToggleButtonGroup>
        </div>
      </section>

      <section className="diagnosis__result" aria-live="polite" aria-label="診断結果">
        <div className="next-action__head">
          <h2 className="next-action__title">
            <Sparkles size={17} strokeWidth={1.75} aria-hidden="true" />
            <span>あなたにおすすめの優先アクション TOP3</span>
          </h2>
          <span className="affiliate__pr">PR</span>
        </div>
        <ol className="diagnosis__list">
          {recs.map((rec) => (
            <li key={rec.title} className="diagnosis__card">
              <div className="next-action__meta">
                <span className="diagnosis__rank">優先 {rec.priority}</span>
                <span className="affiliate__tag">{rec.tag}</span>
                <strong className="next-action__metric">{rec.impact}</strong>
              </div>
              <h3 className="diagnosis__card-title">{rec.title}</h3>
              <p className="diagnosis__reason">{rec.reason}</p>
              <div className="diagnosis__cta-row">
                <a
                  href={rec.href}
                  className="affiliate__cta"
                  target="_blank"
                  rel="sponsored noopener noreferrer"
                >
                  <span>{rec.cta}</span>
                  <ExternalLink size={13} strokeWidth={1.75} aria-hidden="true" />
                </a>
                <a href={rec.toolHref} className="next-action__compare">
                  <span>{rec.toolLabel}</span>
                  <ArrowRight size={13} strokeWidth={1.75} aria-hidden="true" />
                </a>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
};
