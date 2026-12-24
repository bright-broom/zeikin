/** 全角数字のまま打たれても受け付ける。整数だけを通す */
export const toDigits = (raw: string) => {
  const value = raw.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
  return /^\d*$/.test(value) ? value : null;
};

/** 料率（%）は小数を受け付ける（例 4.75） */
export const toDecimal = (raw: string) => {
  const value = raw.replace(/[０-９．]/g, (c) => (c === '．' ? '.' : String.fromCharCode(c.charCodeAt(0) - 0xfee0)));
  return /^\d{0,2}(\.\d{0,3})?$/.test(value) ? value : null;
};
