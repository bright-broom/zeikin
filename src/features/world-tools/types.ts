/** 日本語以外の計算機の言語 */
export type WorldLang = 'en' | 'zh-Hans' | 'ko' | 'vi' | 'pt';
/** 脱退一時金の計算機の言語。韓国語のページはまだない */
export type RefundLang = 'ja' | 'en' | 'zh-Hans' | 'vi' | 'pt';
/** ページに置く計算機と、その初期値 */
export type WorldTool = { tool: 'pay'; lang: WorldLang; annual: number } | { tool: 'pension-refund'; lang: RefundLang };
