/*
 * 各種税金の純粋な計算ロジック（2026年・令和8年時点の法定税率ベース）。
 * カテゴリ別のサブモジュールから再エクスポートする。
 */

/** 休んだとき・辞めたときのお金、残業代、年収の順位の計算機。困っている人や給料に悩む人が使うので、PR を出さない */
export type BenefitToolId = 'shitsugyo' | 'ikukyu' | 'shobyo' | 'shussan' | 'zangyo' | 'kogaku' | 'kokuho' | 'nenkin' | 'zaishoku' | 'nenshu-rank' | 'meisai';

export type TaxToolId =
  | BenefitToolId
  | 'invoice'
  | 'shohizei'
  | 'zoyozei'
  | 'sozokuzei'
  | 'inshizei'
  | 'jidoshazei-shubetsuwari'
  | 'koteishisanzei'
  | 'taishokukin'
  | 'toushi'
  | 'housing-loan'
  | 'home-budget'
  | 'deposit-interest'
  | 'fudosan-shutokuzei'
  | 'toroku-menkyozei'
  | 'crypto'
  | 'medical'
  | 'filing-check'
  | 'ideco'
  | 'tenshoku'
  | 'card-pay'
  | 'gensen'
  | 'change-2027'
  | 'shienkin';

export {
  calculateConsumptionTax,
  calculateGiftTax,
  calculateInheritanceTax,
} from './consumption-gift';
export type {
  ConsumptionMode,
  ConsumptionRate,
  ConsumptionTaxResult,
  GiftTaxResult,
  GiftTaxType,
  InheritanceTaxResult,
} from './consumption-gift';

export {
  calculateCarTax,
  calculateHousingLoanCredit,
  calculatePropertyTax,
  calculateRealEstateAcquisitionTax,
  calculateRegistrationTax,
  calculateStampDuty,
  ENGINE_BAND_LABELS,
} from './property-car';
export type {
  CarTaxCondition,
  CarTaxResult,
  EngineBand,
  HousingLoanCreditResult,
  HousingType,
  PropertyTaxInput,
  PropertyTaxResult,
  RealEstateAcquisitionTaxResult,
  RegistrationTaxResult,
  StampDocType,
  StampDutyResult,
} from './property-car';

export {
  calculateCryptoTax,
  calculateIdecoTaxSaving,
  calculateInvestmentTax,
  calculateMedicalDeduction,
  calculateRetirementTax,
  calculateTaxCardPay,
  IDECO_MAX_MONTHLY,
} from './income-asset';
export type {
  CryptoTaxResult,
  IdecoOccupation,
  IdecoSavingResult,
  InvestmentTaxResult,
  MedicalDeductionResult,
  RetirementTaxResult,
  TaxCardPayResult,
} from './income-asset';
