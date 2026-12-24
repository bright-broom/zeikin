/** 全角数字のまま打たれても受け付ける。整数だけを通す */
export const toDigits = (raw: string): string | null => {
  const value = raw.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
  return /^\d*$/.test(value) ? value : null;
};

/** 小数点を1つまで許す（金利・還元率など） */
export const toDecimal = (raw: string): string | null => {
  const value = raw.replace(/[０-９．]/g, (c) => (c === '．' ? '.' : String.fromCharCode(c.charCodeAt(0) - 0xfee0)));
  return /^\d*\.?\d*$/.test(value) ? value : null;
};

/** 料率（%）向け：整数部2桁・小数部3桁まで（例: 4.75） */
export const toRateDecimal = (raw: string): string | null => {
  const value = raw.replace(/[０-９．]/g, (c) => (c === '．' ? '.' : String.fromCharCode(c.charCodeAt(0) - 0xfee0)));
  return /^\d{0,2}(\.\d{0,3})?$/.test(value) ? value : null;
};
