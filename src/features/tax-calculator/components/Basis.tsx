import { memo } from 'react';
import type { DeductionBreakdown, TaxCalculationInput, TaxCalculationResult } from '@domain/tax';
import { TAX_YEAR_LABEL } from '@domain/tax';
import { texts } from '@constants';
import { formatYen as yen } from '@utils';

interface BasisProps {
  result: TaxCalculationResult;
  input: TaxCalculationInput;
  furusatoLimit?: number;
}

const sum = (d: DeductionBreakdown) =>
  d.spouse +
  d.dependents +
  d.self +
  d.ideco +
  d.lifeInsurance +
  d.earthquake +
  (d.smallBusiness ?? 0) +
  (d.medical ?? 0) +
  (d.furusato ?? 0);

/** 控除の内訳を短く（配偶者 38万円・扶養 63万円 …） */
const breakdown = (d: DeductionBreakdown) =>
  (
    [
      ['配偶者', d.spouse],
      ['扶養', d.dependents],
      ['本人の区分', d.self],
      ['iDeCo', d.ideco],
      ['小規模企業共済', d.smallBusiness ?? 0],
      ['生命保険', d.lifeInsurance],
      ['地震保険', d.earthquake],
      ['医療費', d.medical ?? 0],
      ['ふるさと納税', d.furusato ?? 0],
    ] as const
  )
    .filter(([, v]) => v > 0)
    .map(([k, v]) => `${k} ${yen(v)}円`)
    .join('・');

const pct = (rate: number) => `${(rate * 100).toFixed(2).replace(/0$/, '')}%`;

// 数字の根拠をすべて見せる。税理士や経理の人がこの欄だけで検算できるようにする
export const Basis = memo(({ result, input, furusatoLimit = 0 }: BasisProps) => {
  const b = result.basis;
  const isFreelance = input.workStyle === 'freelance';
  const kumiai = input.healthPlan?.kind === 'kumiai';
  const withDetail = (d: DeductionBreakdown) => (sum(d) > 0 ? `${yen(sum(d))}円（${breakdown(d)}）` : '0円');
  const housingTotal = (b.housingLoanIncomeCredit ?? 0) + (b.housingLoanResidentCredit ?? 0);

  const rows: [string, string][] = [
    ...(isFreelance
      ? [
          ...(b.blueReturnDeduction !== undefined
            ? [[texts.basis.blueReturnDeduction, `${yen(b.blueReturnDeduction)}円`] as [string, string]]
            : []),
          [texts.basis.businessIncome, `${yen(b.salaryIncome)}円`] as [string, string],
        ]
      : [
          [
            texts.basis.healthRate,
            kumiai
              ? `${pct(b.healthRate)}（健康保険組合・本人と会社の合計）`
              : `${pct(b.healthRate)}（協会けんぽ ${input.prefecture}）`,
          ] as [string, string],
          [texts.basis.standardMonthly, b.standardMonthly ? `${yen(b.standardMonthly)}円` : '—'] as [string, string],
          [texts.basis.pensionStandardMonthly, b.pensionStandardMonthly ? `${yen(b.pensionStandardMonthly)}円` : '—'] as [string, string],
          [texts.basis.salaryIncome, `${yen(b.salaryIncome)}円`] as [string, string],
        ]),
    [texts.basis.socialInsuranceDeduction, `${yen(b.socialInsuranceDeduction)}円`],
    [texts.basis.basicDeduction, `${yen(b.basicDeduction)}円`],
    ...(b.incomeAdjustment > 0 ? [[texts.basis.incomeAdjustment, `${yen(b.incomeAdjustment)}円`] as [string, string]] : []),
    [texts.basis.otherDeductionsIncomeTax, withDetail(b.incomeTaxDeductions)],
    [texts.basis.taxableIncome, `${yen(b.taxableIncome)}円`],
    [texts.basis.residentBasicDeduction, `${yen(b.residentBasicDeduction)}円`],
    [texts.basis.otherDeductionsResidentTax, withDetail(b.residentTaxDeductions)],
    [texts.basis.residentTaxableIncome, `${yen(b.residentTaxableIncome)}円`],
    ...(housingTotal > 0
      ? [
          [
            texts.basis.housingLoanCredit,
            `${yen(housingTotal)}円（所得税 ${yen(b.housingLoanIncomeCredit ?? 0)}円・住民税 ${yen(b.housingLoanResidentCredit ?? 0)}円）`,
          ] as [string, string],
        ]
      : []),
    ...(b.furusatoResidentCredit
      ? [[texts.basis.furusatoResidentCredit, `${yen(b.furusatoResidentCredit)}円`] as [string, string]]
      : []),
    [texts.basis.furusatoLimit, `${yen(furusatoLimit)}円`],
    ...(!isFreelance ? [[texts.basis.withholding, `${yen(b.monthlyWithholding)}円`] as [string, string]] : []),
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
        {!isFreelance && <p className="basis__note">{texts.basis.withholdingNote}</p>}

        <h3 className="basis__heading">料率と制度（{TAX_YEAR_LABEL}）</h3>
        <ul className="basis__list">
          <li>所得税：給与所得控除の最低額 74万円、基礎控除は合計所得 489万円以下で 104万円（令和8年分）。配偶者・扶養・障害者・寡婦・ひとり親・勤労学生・iDeCo・小規模企業共済・生命保険・地震保険・医療費・ふるさと納税の控除を引き、速算表で計算し、住宅ローン控除を引いたあと復興特別所得税 2.1% を加え、百円未満を切り捨て</li>
          <li>住民税：所得割 10%（市6%・県4%）、調整控除、住宅ローン控除（所得税から引ききれない分・上限 97,500円）、ふるさと納税の税額控除（基本＋特例）、均等割と森林環境税で 5,000円。普通徴収を選んだ場合は給与天引きには含めず、別途納付額として分けて表示します</li>
          {isFreelance ? (
            <>
              <li>国民健康保険：東京23区の令和8年度標準料率（医療 7.51%・支援 2.80%・介護 2.43%・子ども支援 0.27% と各均等割、合計上限 113万円）を目安として計算。実際の料率は市区町村ごとに異なります</li>
              <li>国民年金：令和8年度 月額 17,920円（60歳未満が対象）。個人事業税は青色申告特別控除前の所得から 290万円を引いた額に業種別の税率（3%〜5%）を掛けます</li>
            </>
          ) : (
            <>
              <li>健康保険・介護保険（1.62%）・子ども・子育て支援金（0.23%）：標準報酬月額に合計の率を掛け、協会けんぽの保険料額表と同じく合計で端数を処理。厚生年金（18.3%）も労使で折半。本人分は 50銭以下切り捨て</li>
              <li>年齢：介護保険は40〜64歳だけ、厚生年金は70歳未満、健康保険は75歳未満が給与から引かれます</li>
              <li>通勤手当：社会保険料・雇用保険料の対象に入り、所得税は月15万円まで非課税</li>
              <li>賞与：2回に等分。標準賞与額は千円未満切り捨て、厚生年金は 1回 150万円、健康保険は年 573万円が上限</li>
              <li>雇用保険（令和8年度）：本人 0.5%・会社 0.85%（一般）、本人 0.6%・会社 0.95%（農林水産・清酒製造）、本人 0.6%・会社 1.05%（建設）。労災保険 0.3%（その他の各種事業）、子ども・子育て拠出金 0.36% は会社のみ</li>
            </>
          )}
        </ul>

        <h3 className="basis__heading">含めていないもの</h3>
        <ul className="basis__list">
          <li>フリーランスの消費税（インボイス制度の納税額）および翌年経費になる個人事業税の繰越効果</li>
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
