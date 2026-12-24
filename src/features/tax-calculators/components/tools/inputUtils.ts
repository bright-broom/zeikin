
export const toDigits = (raw: string) => {
  const value = raw.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
  return /^\d*$/.test(value) ? value : null;
};

/** 小数点を1つまで許す（金利など） */
export const toDecimal = (raw: string) => {
  const value = raw.replace(/[０-９．]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
  return /^\d*\.?\d*$/.test(value) ? value : null;
};
