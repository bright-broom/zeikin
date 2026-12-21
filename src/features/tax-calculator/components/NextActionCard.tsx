import { memo } from 'react';
import { ArrowRight, ExternalLink, Sparkles, TrendingUp } from 'lucide-react';
import type { TaxCalculationInput, TaxCalculationResult } from '@domain/tax';
import { formatYen as yen } from '@utils';
import { AFF_URLS } from '../../../site/affiliates';

interface NextActionCardProps {
  input: TaxCalculationInput;
  result: TaxCalculationResult;
  furusatoLimit: number;
}

/** 課税所得から所得税の限界税率（%）を概算 */
const marginalIncomeRate = (taxableIncome: number): number => {
  if (taxableIncome <= 0) return 0;
  if (taxableIncome <= 1_950_000) return 0.05;
  if (taxableIncome <= 3_300_000) return 0.1;
  if (taxableIncome <= 6_950_000) return 0.2;
  if (taxableIncome <= 9_000_000) return 0.23;
  if (taxableIncome <= 18_000_000) return 0.33;
  if (taxableIncome <= 40_000_000) return 0.4;
  return 0.45;
};

interface ActionItem {
  id: string;
  tag: string;
  metric: string;
  title: string;
  cta: string;
  href: string;
  compareHref?: string;
  compareLabel?: string;
}

export const NextActionCard = memo(({ input, result, furusatoLimit }: NextActionCardProps) => {
  const isFreelance = input.workStyle === 'freelance';
  const annualGross = result.employee.grossIncome.annual;
  const taxable = result.basis.taxableIncome;
  const combinedRate = marginalIncomeRate(taxable) + (result.basis.residentTaxableIncome > 0 ? 0.1 : 0);

  // 会社員：iDeCo 月2.3万円（年27.6万円）、フリーランス：iDeCo＋共済等で年60万円拠出時の節税目安
  const idecoBase = isFreelance ? 600_000 : 276_000;
  const idecoSaving = Math.floor((idecoBase * combinedRate) / 1000) * 1000;
  // ふるさと納税の実質お得目安（上限×返礼品価値30% − 自己負担2,000円）
  const furusatoBenefit = !isFreelance && furusatoLimit >= 10_000 ? Math.max(0, Math.floor((furusatoLimit * 0.3 - 2000) / 1000) * 1000) : 0;
  // フリーランス青色65万円控除の節税目安
  const blue65Saving = isFreelance ? Math.floor((650_000 * combinedRate) / 1000) * 1000 : 0;
  const totalPotential = idecoSaving + (isFreelance ? blue65Saving : furusatoBenefit);

  const items: ActionItem[] = isFreelance
    ? [
        {
          id: 'accounting',
          tag: '確定申告・青色65万',
          metric: '青色特別控除 最大65万円',
          title: 'クラウド会計で記帳・e-Taxを自動化',
          cta: 'freee会計を無料で試す',
          href: AFF_URLS.freee,
          compareHref: '/hikaku/kaikei/',
          compareLabel: '会計ソフト3社を比較',
        },
        ...(annualGross >= 7_000_000
          ? [
              {
                id: 'incorporate',
                tag: '法人化・税理士相談',
                metric: `年商 ${Math.round(annualGross / 10_000).toLocaleString('ja-JP')}万円`,
                title: '法人成り・節税に強い税理士を比較',
                cta: '税理士に無料相談',
                href: AFF_URLS.zeirishi,
              },
            ]
          : [
              {
                id: 'mf',
                tag: 'インボイス・消費税',
                metric: '2割特例・電子帳簿対応',
                title: 'マネーフォワード クラウド確定申告',
                cta: '詳細を見る',
                href: AFF_URLS.moneyForward,
                compareHref: '/hikaku/kaikei/',
                compareLabel: '会計ソフト比較',
              },
            ]),
        ...(idecoSaving >= 10_000
          ? [
              {
                id: 'ideco-free',
                tag: 'iDeCo・NISA',
                metric: `年 約${yen(idecoSaving)}円 節税目安`,
                title: '掛金全額控除＋非課税運用を始める',
                cta: 'ネット証券を見る',
                href: AFF_URLS.sbiSec,
                compareHref: '/hikaku/shoken/',
                compareLabel: '証券会社3社を比較',
              },
            ]
          : []),
      ]
    : [
        ...(furusatoLimit >= 10_000
          ? [
              {
                id: 'furusato',
                tag: 'ふるさと納税',
                metric: `上限目安 ${yen(furusatoLimit)}円`,
                title: '自己負担2,000円で返礼品を受け取る',
                cta: '返礼品を探す',
                href: AFF_URLS.rakutenFurusato,
                compareHref: '/hikaku/furusato/',
                compareLabel: 'ふるさと納税4社を比較',
              },
            ]
          : []),
        ...(idecoSaving >= 10_000
          ? [
              {
                id: 'ideco',
                tag: 'iDeCo・新NISA',
                metric: `年 約${yen(idecoSaving)}円 節税目安`,
                title: '月2.3万円の積立で所得税・住民税を軽減',
                cta: 'ネット証券を見る',
                href: AFF_URLS.sbiSec,
                compareHref: '/hikaku/shoken/',
                compareLabel: '証券会社3社を比較',
              },
            ]
          : []),
        {
          id: 'career',
          tag: annualGross >= 5_000_000 ? 'ハイクラス年収査定' : '年収アップ',
          metric: `現在 年収${Math.round(annualGross / 10_000).toLocaleString('ja-JP')}万円`,
          title: '同職種の適正年収・スカウト相場を確認',
          cta: '年収相場を調べる',
          href: AFF_URLS.bizreach,
          compareHref: '/hikaku/tenshoku/',
          compareLabel: '転職サービス3社を比較',
        },
      ];

  return (
    <section className="next-action" aria-labelledby="next-action-title">
      <div className="next-action__head">
        <h2 className="next-action__title" id="next-action-title">
          {isFreelance ? (
            <Sparkles size={17} strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <TrendingUp size={17} strokeWidth={1.75} aria-hidden="true" />
          )}
          <span>この試算結果からできる節税・手取りアップ</span>
        </h2>
        <span className="affiliate__pr">PR</span>
      </div>
      {totalPotential >= 10_000 && (
        <p className="next-action__banner">
          <span>今の条件で見込める年間節税・お得ポテンシャル：</span>
          <strong className="num">最大 約{yen(totalPotential)}円 / 年</strong>
          <a href="/hikaku/fp/" className="next-action__banner-link">
            無料FPにまとめて相談
          </a>
        </p>
      )}
      {totalPotential >= 10_000 && (
        <p className="next-action__potential">
          今の条件で見込める年間節税・お得ポテンシャル：
          <strong className="num">最大 約{yen(totalPotential)}円 / 年</strong>
          <a href="/hikaku/fp/" className="next-action__fp-link">無料FP相談で最適化</a>
        </p>
      )}
      {totalPotential >= 10_000 && (
        <div className="next-action__banner">
          <span>いまの条件で見込める年間節税・お得目安</span>
          <strong className="num">最大 約 {yen(totalPotential)}円 / 年</strong>
          <a href="/hikaku/fp/" className="next-action__fp-link">
            <span>FPに無料で節税相談</span>
            <ArrowRight size={13} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
      )}
      <ul className="next-action__list">
        {items.map((item) => (
          <li key={item.id} className="next-action__item">
            <div className="next-action__meta">
              <span className="affiliate__tag">{item.tag}</span>
              <strong className="next-action__metric num">{item.metric}</strong>
            </div>
            <p className="next-action__text">{item.title}</p>
            <div className="next-action__actions">
              <a
                href={item.href}
                data-offer={`next-${item.id}`}
                className="affiliate__cta"
                target="_blank"
                rel="sponsored noopener noreferrer"
              >
                <span>{item.cta}</span>
                <ExternalLink size={13} strokeWidth={1.75} aria-hidden="true" />
              </a>
              {item.compareHref && item.compareLabel && (
                <a href={item.compareHref} className="next-action__compare">
                  <span>{item.compareLabel}</span>
                  <ArrowRight size={13} strokeWidth={1.75} aria-hidden="true" />
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
});
NextActionCard.displayName = 'NextActionCard';
