import { memo } from 'react';
import { Button, Disclosure, DisclosurePanel, Heading } from 'react-aria-components';
import { Calculator, ChevronDown, ExternalLink } from 'lucide-react';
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

  const sources = [
    { href: 'https://www.mof.go.jp/tax_policy/publication/brochure/zeisei2026_pdf/zeisei26_01.pdf', label: '財務省「令和8年度税制改正」' },
    { href: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2260.htm', label: '国税庁「所得税の税率」' },
    { href: 'https://www.kyoukaikenpo.or.jp/about/business/insurance_rate/rate_prefectures/r08', label: '全国健康保険協会「令和8年度 都道府県単位保険料率」' },
    { href: 'https://www.mhlw.go.jp/content/001672589.pdf', label: '厚生労働省「令和8年度 雇用保険料率のご案内」' },
    { href: 'https://www.nenkin.go.jp/service/kounen/hokenryo/ryogaku/ryogakuhyo/20200825.html', label: '日本年金機構「厚生年金保険料額表」' },
  ];

  return (
    <Disclosure className="basis">
      <Heading className="basis__trigger-wrap">
        <Button slot="trigger" className="basis__trigger">
          <span className="basis__trigger-title">
            <Calculator size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>{texts.basis.title}</span>
          </span>
          <ChevronDown size={16} strokeWidth={1.75} className="disclosure__chevron" aria-hidden="true" />
        </Button>
      </Heading>
      <DisclosurePanel className="basis__body">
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
          <li>所得税：給与所得控除の最低額 74万円、基礎控除は合計所得 489万円以下で 104万円（令和8年分）。各種控除を引き速算表で計算し、住宅ローン控除後に復興特別所得税 2.1% を加算、百円未満切り捨て</li>
          <li>住民税：所得割 10%（市6%・県4%）、調整控除、住宅ローン控除（上限 97,500円）、ふるさと納税控除、均等割＋森林環境税 5,000円。普通徴収は給与天引きから分けて表示</li>
          {isFreelance ? (
            <>
              <li>国民健康保険：東京23区の令和8年度標準料率（上限 113万円）を目安計算。実際は市区町村により異なります</li>
              <li>国民年金：令和8年度 月額 17,920円（60歳未満）。個人事業税は青色控除前所得から 290万円控除後に 3%〜5%</li>
            </>
          ) : (
            <>
              <li>健康保険・介護保険（1.62%）・子ども・子育て支援金（0.23%）・厚生年金（18.3%）：標準報酬月額に基づき労使折半（本人分 50銭以下切り捨て）</li>
              <li>年齢：介護保険 40〜64歳、厚生年金 70歳未満、健康保険 75歳未満が対象。通勤手当は月15万円まで所得税非課税</li>
              <li>賞与：年2回等分。標準賞与額の上限は厚生年金 150万円/回、健康保険 年573万円</li>
              <li>雇用保険（令和8年度）：一般 本人 0.5%・会社 0.85%（農林水産・建設は別率）。労災 0.3%・子ども拠出金 0.36% は会社のみ</li>
            </>
          )}
        </ul>

        <h3 className="basis__heading">含めていないもの</h3>
        <ul className="basis__list">
          <li>フリーランスの消費税（インボイス）および個人事業税の翌年経費化</li>
          <li>家族の障害者控除、特定親族特別控除、旧制度の生命保険料</li>
          <li>住民税の超過課税、2・3級地の非課税基準、賞与の源泉徴収</li>
        </ul>

        <h3 className="basis__heading">出典</h3>
        <ul className="basis__list basis__list--sources">
          {sources.map((s) => (
            <li key={s.href}>
              <a href={s.href} rel="noopener noreferrer" target="_blank" className="external-link">
                <span>{s.label}</span>
                <ExternalLink size={12} strokeWidth={1.75} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </DisclosurePanel>
    </Disclosure>
  );
});
Basis.displayName = 'Basis';
