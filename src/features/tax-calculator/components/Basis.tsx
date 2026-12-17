import { memo } from 'react';
import type { DeductionBreakdown, TaxCalculationInput, TaxCalculationResult } from '@domain/tax';
import { TAX_YEAR_LABEL } from '@domain/tax';
import { texts } from '@constants';
import { formatYen as yen } from '@utils';

interface BasisProps {
  result: TaxCalculationResult;
  input: TaxCalculationInput;
}

const sum = (d: DeductionBreakdown) => d.spouse + d.dependents + d.self + d.ideco + d.lifeInsurance + d.earthquake;

/** 控除の内訳を短く（配偶者 38万円・扶養 63万円 …） */
const breakdown = (d: DeductionBreakdown) =>
  (
    [
      ['配偶者', d.spouse],
      ['扶養', d.dependents],
      ['本人の区分', d.self],
      ['iDeCo', d.ideco],
      ['生命保険', d.lifeInsurance],
      ['地震保険', d.earthquake],
    ] as const
  )
    .filter(([, v]) => v > 0)
    .map(([k, v]) => `${k} ${yen(v)}円`)
    .join('・');

const pct = (rate: number) => `${(rate * 100).toFixed(2).replace(/0$/, '')}%`;

// 数字の根拠をすべて見せる。税理士や経理の人がこの欄だけで検算できるようにする
export const Basis = memo(({ result, input }: BasisProps) => {
  const b = result.basis;
  const kumiai = input.healthPlan?.kind === 'kumiai';
  const withDetail = (d: DeductionBreakdown) => (sum(d) > 0 ? `${yen(sum(d))}円（${breakdown(d)}）` : '0円');
  const rows: [string, string][] = [
    [texts.basis.healthRate, kumiai ? `${pct(b.healthRate)}（健康保険組合・本人と会社の合計）` : `${pct(b.healthRate)}（協会けんぽ ${input.prefecture}）`],
    [texts.basis.standardMonthly, b.standardMonthly ? `${yen(b.standardMonthly)}円` : '—'],
    [texts.basis.pensionStandardMonthly, b.pensionStandardMonthly ? `${yen(b.pensionStandardMonthly)}円` : '—'],
    [texts.basis.salaryIncome, `${yen(b.salaryIncome)}円`],
    [texts.basis.socialInsuranceDeduction, `${yen(b.socialInsuranceDeduction)}円`],
    [texts.basis.basicDeduction, `${yen(b.basicDeduction)}円`],
    ...(b.incomeAdjustment > 0 ? [[texts.basis.incomeAdjustment, `${yen(b.incomeAdjustment)}円`] as [string, string]] : []),
    [texts.basis.otherDeductionsIncomeTax, withDetail(b.incomeTaxDeductions)],
    [texts.basis.taxableIncome, `${yen(b.taxableIncome)}円`],
    [texts.basis.residentBasicDeduction, `${yen(b.residentBasicDeduction)}円`],
    [texts.basis.otherDeductionsResidentTax, withDetail(b.residentTaxDeductions)],
    [texts.basis.residentTaxableIncome, `${yen(b.residentTaxableIncome)}円`],
    [texts.basis.withholding, `${yen(b.monthlyWithholding)}円`],
  ];

  return (
    <details className="basis">
      <summary>{texts.basis.title}</summary>
      <div className="basis__body">
        <dl className="ledger__rows">
          {rows.map(([label, value]) => (
            <div className="row" key={label}>
              <dt>{label}</dt>
              <dd className="num">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="basis__note">{texts.basis.withholdingNote}</p>

        <h3 className="basis__heading">料率と制度（{TAX_YEAR_LABEL}）</h3>
        <ul className="basis__list">
          <li>所得税：給与所得控除の最低額 74万円、基礎控除は合計所得 489万円以下で 104万円（令和8年分）。配偶者・扶養・障害者・寡婦・ひとり親・勤労学生・iDeCo・生命保険・地震保険の控除を引き、速算表で計算して復興特別所得税 2.1% を加え、百円未満を切り捨て。年末調整後の年税額を、給与と賞与の割合で月に配っています</li>
          <li>住民税：所得割 10%（市6%・県4%）、調整控除（人的控除額の差による）、均等割と森林環境税で 5,000円。非課税の判定は 1級地の基準。前年も同じ年収だった場合の額です</li>
          <li>健康保険・介護保険（1.62%）・子ども・子育て支援金（0.23%）：標準報酬月額に合計の率を掛け、協会けんぽの保険料額表と同じく合計で端数を処理。厚生年金（18.3%）も労使で折半。本人分は 50銭以下切り捨て</li>
          <li>年齢：介護保険は40〜64歳だけ、厚生年金は70歳未満、健康保険は75歳未満が給与から引かれます</li>
          <li>通勤手当：社会保険料・雇用保険料の対象に入り、所得税は月15万円まで非課税</li>
          <li>賞与：2回に等分。標準賞与額は千円未満切り捨て、厚生年金は 1回 150万円、健康保険は年 573万円が上限</li>
          <li>雇用保険（令和8年度）：本人 0.5%・会社 0.85%（一般）、本人 0.6%・会社 0.95%（農林水産・清酒製造）、本人 0.6%・会社 1.05%（建設）。労災保険 0.3%（その他の各種事業）、子ども・子育て拠出金 0.36% は会社のみ</li>
        </ul>

        <h3 className="basis__heading">含めていないもの</h3>
        <ul className="basis__list">
          <li>ふるさと納税・住宅ローン控除・医療費控除など、確定申告で受ける控除</li>
          <li>家族の障害者控除、収入のある19〜22歳の家族（特定親族特別控除）、旧制度の生命保険料</li>
          <li>住民税の自治体ごとの超過課税、2級地・3級地の非課税の基準、賞与の源泉徴収（年末調整で精算）</li>
        </ul>

        <h3 className="basis__heading">出典</h3>
        <ul className="basis__list basis__list--sources">
          <li>
            <a href="https://www.mof.go.jp/tax_policy/publication/brochure/zeisei2026_pdf/zeisei26_01.pdf" rel="noopener noreferrer" target="_blank">
              財務省「令和8年度税制改正」
            </a>
          </li>
          <li>
            <a href="https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2260.htm" rel="noopener noreferrer" target="_blank">
              国税庁「所得税の税率」
            </a>
          </li>
          <li>
            <a href="https://www.kyoukaikenpo.or.jp/about/business/insurance_rate/rate_prefectures/r08" rel="noopener noreferrer" target="_blank">
              全国健康保険協会「令和8年度 都道府県単位保険料率」
            </a>
          </li>
          <li>
            <a href="https://www.mhlw.go.jp/content/001672589.pdf" rel="noopener noreferrer" target="_blank">
              厚生労働省「令和8年度 雇用保険料率のご案内」
            </a>
          </li>
          <li>
            <a href="https://www.nenkin.go.jp/service/kounen/hokenryo/ryogaku/ryogakuhyo/20200825.html" rel="noopener noreferrer" target="_blank">
              日本年金機構「厚生年金保険料額表」
            </a>
          </li>
        </ul>
      </div>
    </details>
  );
});
Basis.displayName = 'Basis';
