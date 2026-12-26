import { describe, expect, it } from 'vitest';
import {
  calculateCarTax,
  calculateConsumptionTax,
  calculateCryptoTax,
  calculateGiftTax,
  calculateHousingLoanCredit,
  calculateIdecoTaxSaving,
  calculateInheritanceTax,
  calculateInvestmentTax,
  calculateMedicalDeduction,
  calculatePropertyTax,
  calculateRealEstateAcquisitionTax,
  calculateRegistrationTax,
  calculateRetirementTax,
  calculateStampDuty,
  calculateTaxCardPay,
} from './calculators';

describe('各種税金の計算ロジック（calculators.ts）', () => {
  it('消費税：税抜10,000円（10%）と税込11,000円（10%）が整合する', () => {
    const ex = calculateConsumptionTax(10_000, 0.1, 'exclusive');
    expect(ex.taxAmount).toBe(1_000);
    expect(ex.taxIncluded).toBe(11_000);
    expect(ex.nationalTax).toBe(780);
    expect(ex.localTax).toBe(220);
    expect(ex.invoiceSpecialPay).toBe(200);

    const inc = calculateConsumptionTax(11_000, 0.1, 'inclusive');
    expect(inc.taxExcluded).toBe(10_000);
    expect(inc.taxAmount).toBe(1_000);
  });

  it('贈与税：基礎控除110万円以下は0円、500万円（特例・一般）が速算表と一致する', () => {
    expect(calculateGiftTax(1_100_000, 'special').taxAmount).toBe(0);
    // 特例：課税価格390万円 → 390万×15% - 10万 = 485,000円
    expect(calculateGiftTax(5_000_000, 'special').taxAmount).toBe(485_000);
    // 一般：課税価格390万円 → 390万×20% - 25万 = 530,000円
    expect(calculateGiftTax(5_000_000, 'general').taxAmount).toBe(530_000);
  });

  it('相続税：基礎控除以下は0円、配偶者＋子2人で8,000万円の試算が正しい', () => {
    // 法定相続人3人 → 基礎控除 3,000万 + 600万×3 = 4,800万
    expect(calculateInheritanceTax(48_000_000, true, 2).estimatedTotalTax).toBe(0);
    const res = calculateInheritanceTax(80_000_000, true, 2);
    expect(res.basicDeduction).toBe(48_000_000);
    expect(res.taxableEstate).toBe(32_000_000);
    // 配偶者1,600万(190万) + 子800万×2(80万×2=160万) = 350万、配偶者軽減で半額175万
    expect(res.totalTaxBeforeSpouseRelief).toBe(3_500_000);
    expect(res.estimatedTotalTax).toBe(1_750_000);
  });

  it('印紙税：5万円未満の領収書・電子契約は非課税、10万円領収書は200円', () => {
    expect(calculateStampDuty(49_999, 'receipt').stampTax).toBe(0);
    expect(calculateStampDuty(100_000, 'receipt').stampTax).toBe(200);
    expect(calculateStampDuty(50_000_000, 'real-estate').stampTax).toBe(10_000);
    expect(calculateStampDuty(50_000_000, 'real-estate', true).stampTax).toBe(0);
  });

  it('自動車税：1.5L以下（2019年10月以降）は30,500円、EVグリーン化特例は6,500円', () => {
    expect(calculateCarTax('1500', 'new-era').annualTax).toBe(30_500);
    expect(calculateCarTax('1500', 'old-era').annualTax).toBe(34_500);
    expect(calculateCarTax('1000', 'ev-green').annualTax).toBe(6_500);
  });

  it('固定資産税・都市計画税：住宅用地特例と新築軽減が正しく計算される', () => {
    const res = calculatePropertyTax({
      landValue: 18_000_000,
      buildingValue: 10_000_000,
      isResidentialLand: true,
      isNewBuilding: true,
      inUrbanizationArea: true,
    });
    // 土地固定: 300万×1.4% = 42,000円、建物固定: 1,000万×1.4%×1/2 = 70,000円
    expect(res.landFixedTax).toBe(42_000);
    expect(res.buildingFixedTax).toBe(70_000);
    // 都市計画税: 土地600万×0.3%=18,000 + 建物1,000万×0.3%=30,000 = 48,000円
    expect(res.cityPlanningTax).toBe(48_000);
    expect(res.totalAnnualTax).toBe(160_000);
  });

  it('退職金：勤続25年（控除1,150万円）で2,000万円受取時の税額と手取りが正しい', () => {
    const res = calculateRetirementTax(20_000_000, 25);
    expect(res.deduction).toBe(11_500_000);
    expect(res.taxableRetirementIncome).toBe(4_250_000);
    expect(res.totalTax).toBeGreaterThan(0);
    expect(res.takeHome + res.totalTax).toBe(20_000_000);
  });

  it('株式・新NISA：利益100万円の課税口座税額（20.315%）とNISA節税額が正しい', () => {
    const res = calculateInvestmentTax(1_000_000);
    expect(res.taxableAccountTax).toBe(203_150);
    expect(res.nisaTaxSaved).toBe(203_150);
    expect(res.taxableAccountNet).toBe(796_850);
  });

  it('住宅ローン控除：長期優良住宅4,000万円借入の初年度控除と13年合計が正しい', () => {
    const res = calculateHousingLoanCredit(40_000_000, 'long-term', false);
    expect(res.firstYearMaxCredit).toBe(280_000);
    expect(res.estimatedTotalCredit).toBeGreaterThan(2_500_000);
  });

  it('住宅ローン控除：2026年入居の借入限度額と控除期間（子育て世帯等の上乗せを含む）', () => {
    const cap = (type: Parameters<typeof calculateHousingLoanCredit>[1], family = false) => {
      const r = calculateHousingLoanCredit(100_000_000, type, family);
      return [r.capAmount / 10_000, r.years, r.firstYearMaxCredit];
    };
    expect(cap('long-term')).toEqual([4500, 13, 315_000]);
    expect(cap('long-term', true)).toEqual([5000, 13, 350_000]);
    expect(cap('zeh')).toEqual([3500, 13, 245_000]);
    expect(cap('zeh', true)).toEqual([4500, 13, 315_000]);
    expect(cap('energy')).toEqual([2000, 13, 140_000]);
    expect(cap('energy', true)).toEqual([3000, 13, 210_000]);
    expect(cap('existing-certified')).toEqual([3500, 13, 245_000]);
    expect(cap('existing-certified', true)).toEqual([4500, 13, 315_000]);
    expect(cap('existing-energy', true)).toEqual([3000, 13, 210_000]);
    expect(cap('existing')).toEqual([2000, 10, 140_000]);
    expect(cap('existing', true)).toEqual([2000, 10, 140_000]);
  });

  it('不動産取得税・登録免許税：軽減特例が正しく適用される', () => {
    const acq = calculateRealEstateAcquisitionTax(15_000_000, 12_000_000, true);
    expect(acq.buildingTax).toBe(0);
    expect(acq.landTax).toBe(180_000);

    const reg = calculateRegistrationTax(15_000_000, 12_000_000, 35_000_000, true);
    expect(reg.landTransferTax).toBe(225_000);
    expect(reg.buildingPreserveTax).toBe(18_000);
    expect(reg.mortgageTax).toBe(35_000);
    expect(reg.totalTax).toBe(278_000);
  });

  it('暗号資産（仮想通貨）：総合課税の追加税額と手残りが整合する', () => {
    const res = calculateCryptoTax(3_000_000, 2_000_000);
    expect(res.additionalResidentTax).toBe(200_000);
    expect(res.additionalIncomeTax).toBeGreaterThan(300_000);
    expect(res.netCryptoProfit + res.totalAdditionalTax).toBe(2_000_000);
  });

  it('医療費控除：年間医療費30万円（補填5万円）の控除額と還付・減額が正しい', () => {
    const res = calculateMedicalDeduction(3_000_000, 300_000, 50_000);
    expect(res.deductionAmount).toBe(150_000);
    expect(res.residentTaxReduction).toBe(15_000);
    expect(res.totalBenefit).toBe(res.incomeTaxRefund + res.residentTaxReduction);
  });

  it('医療費控除：基準額の5%は課税所得ではなく総所得（基礎控除を足し戻した額）に掛ける', () => {
    // 課税所得80万円 → 総所得 184万円以上 → 基準額 92,000円（課税所得の5% = 40,000円ではない）
    expect(calculateMedicalDeduction(800_000, 150_000).threshold).toBe(92_000);
    expect(calculateMedicalDeduction(800_000, 150_000).deductionAmount).toBe(58_000);
    // 総所得が200万円以上なら10万円
    expect(calculateMedicalDeduction(960_000, 150_000).threshold).toBe(100_000);
  });

  it('iDeCo節税：35歳・課税所得300万円・月2.3万円で25年間の累計節税が正しい', () => {
    const res = calculateIdecoTaxSaving(35, 3_000_000, 23_000);
    expect(res.yearsUntil60).toBe(25);
    expect(res.annualContribution).toBe(276_000);
    expect(res.annualTaxSaving).toBeGreaterThan(50_000);
    expect(res.totalTaxSaving).toBe(res.annualTaxSaving * 25);
  });

  it('税金クレカ納付：10万円を還元率1.5%で払うと手数料990円・ポイント1,500円で+510円お得', () => {
    const res = calculateTaxCardPay(100_000, 1.5);
    expect(res.fee).toBe(990);
    expect(res.pointsEarned).toBe(1_500);
    expect(res.netGain).toBe(510);
    expect(res.isProfitable).toBe(true);
  });

  it('印紙税：工事の請負の軽減は、500万円まで不動産売買と区分が違う（国税庁 No.7108）', () => {
    const tax = (amount: number) => calculateStampDuty(amount, 'contract').stampTax;
    expect([1_000_000, 2_000_000, 3_000_000, 5_000_000, 10_000_000].map(tax)).toEqual([200, 200, 500, 1_000, 5_000]);
    expect(calculateStampDuty(2_000_000, 'real-estate').stampTax).toBe(1_000);
  });

  it('自動車税：13年超の4.5L超〜6.0L以下は101,200円', () => {
    expect(calculateCarTax('6000', 'over-13y').annualTax).toBe(101_200);
  });

  it('退職金：勤続5年以下は、控除後300万円を超える部分を1/2にしない', () => {
    // 1,000万円・5年：控除200万円、残り800万円 → 150万円＋500万円
    expect(calculateRetirementTax(10_000_000, 5).taxableRetirementIncome).toBe(6_500_000);
    expect(calculateRetirementTax(10_000_000, 6).taxableRetirementIncome).toBe(3_800_000);
    expect(calculateRetirementTax(10_000_000, 5, true).taxableRetirementIncome).toBe(8_000_000);
  });

  it('固定資産税・都市計画税：税目ごとに百円未満を切り捨てる', () => {
    const res = calculatePropertyTax({ landValue: 10_000_000, buildingValue: 10_000_000, isResidentialLand: true, isNewBuilding: false, inUrbanizationArea: true });
    expect([res.fixedAssetTax, res.cityPlanningTax, res.totalAnnualTax]).toEqual([163_300, 39_900, 203_200]);
  });
});
