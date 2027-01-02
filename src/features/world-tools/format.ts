import { formatYen } from '@utils';

/** 金額の桁区切り。ベトナム語とポルトガル語では「.」を使う */
export const moneyFor = (lang: string) => (n: number): string => (lang === 'vi' || lang === 'pt' ? formatYen(n).replace(/,/g, '.') : formatYen(n));
