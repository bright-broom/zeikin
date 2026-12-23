import { memo } from 'react';
import { ArrowRight, FileText, TrendingUp } from 'lucide-react';
import type { TaxCalculationInput, TaxCalculationResult } from '@domain/tax';
import { formatYen as yen } from '@utils';
import { useFurusato2026Closed } from '../../../utils/season';
import { pickOffer } from '../../../site/affiliates';
import { offerImages } from '../../../site/images';
import { TopicPhoto } from '../../../site/TopicPhoto';
import { PrAnchor } from '../../../site/PrAnchor';
import type { AffKey } from '../../../site/affiliates';

interface NextActionCardProps {
  input: TaxCalculationInput;
  result: TaxCalculationResult;
  furusatoLimit: number;
  /** ふるさと納税のページでは、上限額の欄に案内があるので繰り返さない */
  hideFurusato?: boolean;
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
  offer: AffKey;
  compareHref?: string;
  compareLabel?: string;
}

export const NextActionCard = memo(({ input, result, furusatoLimit, hideFurusato = false }: NextActionCardProps) => {
  const isFreelance = input.workStyle === 'freelance';
  const furusatoClosed = useFurusato2026Closed();
  const annualGross = result.employee.grossIncome.annual;
  const taxable = result.basis.taxableIncome;
  const combinedRate = marginalIncomeRate(taxable) + (result.basis.residentTaxableIncome > 0 ? 0.1 : 0);

  // 会社員：iDeCo 月2.3万円（年27.6万円）、フリーランス：iDeCo＋共済等で年60万円拠出時の節税目安
  const idecoBase = isFreelance ? 600_000 : 276_000;
  const idecoSaving = Math.floor((idecoBase * combinedRate) / 1000) * 1000;
  // ふるさと納税の実質お得目安（上限×返礼品価値30% − 自己負担2,000円）
  const furusatoBenefit = !isFreelance && !hideFurusato && furusatoLimit >= 10_000 ? Math.max(0, Math.floor((furusatoLimit * 0.3 - 2000) / 1000) * 1000) : 0;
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
          offer: 'freee' as AffKey,
          compareHref: '/hikaku/kaikei/',
          compareLabel: '会計ソフト4社を比較',
        },
        ...(annualGross >= 7_000_000
          ? [
              {
                id: 'incorporate',
                tag: '法人化・税理士相談',
                metric: `年商 ${Math.round(annualGross / 10_000).toLocaleString('ja-JP')}万円`,
                title: '法人成り・節税に強い税理士を比較',
                cta: '税理士に無料相談',
                offer: 'zeirishi' as AffKey,
              },
            ]
          : [
              {
                id: 'mf',
                tag: 'インボイス・消費税',
                metric: '2割特例・電子帳簿対応',
                title: 'マネーフォワード クラウド確定申告',
                cta: '詳細を見る',
                offer: 'moneyForward' as AffKey,
                compareHref: '/hikaku/kaikei/',
                compareLabel: '会計ソフト比較',
              },
            ]),
        ...(idecoSaving >= 10_000
          ? [
              {
                id: 'ideco-free',
                tag: 'iDeCo',
                metric: `年 約${yen(idecoSaving)}円 節税目安`,
                title: 'iDeCoなどの掛金を年60万円払う場合。iDeCoは原則60歳まで引き出せず、選ぶ商品によっては元本割れもあります',
                cta: 'iDeCoの口座を見る',
                offer: 'matsuiIdeco' as AffKey,
                compareHref: '/hikaku/shoken/',
                compareLabel: '証券会社4社を比較',
              },
            ]
          : []),
      ]
    : [
        ...(furusatoLimit >= 10_000 && !hideFurusato
          ? [
              {
                id: 'furusato',
                tag: 'ふるさと納税',
                metric: `上限目安 ${yen(furusatoLimit)}円`,
                title: `自己負担2,000円で返礼品を受け取れる。${furusatoClosed ? 'いま寄附すると2027年分' : '今年分の対象は、12月31日までに支払いを終えた寄附'}`,
                cta: '返礼品を探す',
                offer: 'rakutenFurusato' as AffKey,
                compareHref: '/hikaku/furusato/',
                compareLabel: 'ふるさと納税4社を比較',
              },
            ]
          : []),
        ...(idecoSaving >= 10_000
          ? [
              {
                id: 'ideco',
                tag: 'iDeCo',
                metric: `年 約${yen(idecoSaving)}円 節税目安`,
                title: 'iDeCoに月2.3万円を払う場合。原則60歳まで引き出せず、選ぶ商品によっては元本割れもあります',
                cta: 'iDeCoの口座を見る',
                offer: 'matsuiIdeco' as AffKey,
                compareHref: '/hikaku/shoken/',
                compareLabel: '証券会社4社を比較',
              },
            ]
          : []),
        {
          id: 'career',
          tag: annualGross >= 5_000_000 ? 'ハイクラス年収査定' : '年収アップ',
          metric: `現在 年収${Math.round(annualGross / 10_000).toLocaleString('ja-JP')}万円`,
          title: '同じ職種の年収相場を確認',
          cta: '年収相場を調べる',
          offer: 'bizreach' as AffKey,
          compareHref: '/hikaku/tenshoku/',
          compareLabel: '転職サービス4社を比較',
        },
      ];

  const shown = items.map((item) => ({
    ...item,
    // 見出しにサービス名が入る項目（mf）は入れ替えない
    ...(item.id === 'mf' ? {} : pickOffer(item.offer, item.cta, items.filter((o) => o !== item).map((o) => o.offer))),
  }));

  const photos = offerImages(shown.map((item) => item.offer));

  return (
    <section className="next-action" aria-labelledby="next-action-title">
      <div className="next-action__head">
        <h2 className="next-action__title" id="next-action-title">
          {isFreelance ? (
            <FileText size={16} strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <TrendingUp size={16} strokeWidth={1.75} aria-hidden="true" />
          )}
          <span>{isFreelance ? 'この売上で使える制度とサービス' : 'この年収で使える制度とサービス'}</span>
        </h2>
        <span className="affiliate__pr">PR</span>
      </div>
      {totalPotential >= 10_000 && (
        <p className="next-action__summary">
          <span>{isFreelance ? 'iDeCoなどと青色申告で減る税金の目安：' : hideFurusato ? 'iDeCoで減る税金の目安：' : 'iDeCoで減る税金と返礼品の価値の目安：'}</span>
          <strong className="num">約{yen(totalPotential)}円 / 年</strong>
          <a href="/hikaku/fp/" className="next-action__fp-link">
            <span>FPに無料相談</span>
            <ArrowRight size={13} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </p>
      )}
      <ul className="next-action__list">
        {shown.map((item, i) => (
          <li key={item.id} className="next-action__item">
            <TopicPhoto name={photos[i]} className="next-action__photo" />
            <div className="next-action__meta">
              <span className="affiliate__tag">{item.tag}</span>
              <strong className="next-action__metric num">{item.metric}</strong>
            </div>
            <p className="next-action__text">{item.title}</p>
            <div className="next-action__actions">
              <PrAnchor offer={item.offer} placement="next-action" cta={item.cta} />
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
