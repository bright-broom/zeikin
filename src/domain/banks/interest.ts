/*
 * 預金の利息と税金。利息には国税15.315%と地方税5%がかかり、それぞれ1円未満を切り捨てる。
 * 2027年からは国税の内訳が変わる（復興特別所得税が下がり、防衛特別所得税が加わる）が、合計は同じ15.315%。
 */
export const INTEREST_NATIONAL_TAX = 0.15315;
export const INTEREST_LOCAL_TAX = 0.05;

export interface DepositInterest {
  gross: number;
  nationalTax: number;
  localTax: number;
  net: number;
}

const afterTax = (gross: number): DepositInterest => {
  // 0.15315 などの2進数の誤差で1円下がらないよう、整数で計算する
  const nationalTax = Math.floor((gross * 15_315) / 100_000);
  const localTax = Math.floor((gross * 5) / 100);
  return { gross, nationalTax, localTax, net: gross - nationalTax - localTax };
};

/** rate は年利（%）。compound は半年ごとの複利 */
export const depositInterest = (principal: number, rate: number, years: number, compound = false): DepositInterest => {
  if (principal <= 0 || rate <= 0 || years <= 0) return afterTax(0);
  const raw = compound ? principal * ((1 + rate / 200) ** (years * 2) - 1) : (principal * rate * years) / 100;
  return afterTax(Math.floor(raw + 1e-6));
};
