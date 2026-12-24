/*
 * 預金のほかの、くらしと税金にかかわる金利。すべて年利（%）。値を直すときは、出典と日付もいっしょに直す。
 */

/** 日本銀行の政策金利（無担保コールレート・オーバーナイト物の誘導目標）を決めた月 */
export const POLICY_RATES = [
  { month: '2024年3月', rate: '0〜0.1%' },
  { month: '2024年7月', rate: '0.25%' },
  { month: '2025年1月', rate: '0.50%' },
  { month: '2025年12月', rate: '0.75%' },
  { month: '2026年6月', rate: '1.00%' },
  { month: '2026年9月', rate: '1.25%' },
  { month: '2026年12月', rate: '1.50%' },
] as const;

/** 日本銀行「預金種類別店頭表示金利の平均年利率等」 */
export const DEPOSIT_AVERAGE = { month: '2026年12月', ordinary: 0.393, fixed1y: 0.603 } as const;

/** 日本銀行「長・短期プライムレート（主要行）」。短期は最頻値 */
export const PRIME_RATES = { short: 2.625, shortFrom: '2026年11月9日', long: 3.4, longFrom: '2026年12月10日' } as const;

/** 財務省。募集中の個人向け国債 */
export const JGB_RETAIL = { floating10: 1.83, fixed5: 2.16, fixed3: 1.92, period: '2026年12月7日〜30日', issue: '2027年1月15日' } as const;

/** 住宅金融支援機構。2026年12月に資金を受け取る場合の、いちばん多い金利（融資率9割以下・団信つき） */
export const FLAT35 = { month: '2026年12月', to20: 3.53, to35: 3.85, to50: 4.18 } as const;

/** 国税庁。延滞税などの割合 */
export const TAX_INTEREST = [
  { name: '延滞税（納期限の翌日から2か月まで）', y2026: 2.8, y2027: 3.2 },
  { name: '延滞税（2か月を過ぎた後）', y2026: 9.1, y2027: 9.5 },
  { name: '利子税（主なもの）', y2026: 1.3, y2027: 1.7 },
  { name: '還付加算金（国が返すときに付く利息）', y2026: 1.3, y2027: 1.7 },
] as const;

/** 新しく借りる人の変動金利（2026年12月、各行の公式ページ） */
export const MORTGAGE_VARIABLE = [
  { name: '三菱UFJ銀行', rate: '1.445%', note: '店頭表示金利3.625%から年2.18%を引く', url: 'https://www.bk.mufg.jp/kariru/jutaku/yuuguu/index.html' },
  { name: '三井住友銀行', rate: '1.775%から', note: 'WEB申込専用。固定と組み合わせるバランスパックは1.575%から', url: 'https://www.smbc.co.jp/kojin/special/jutaku-loan-kinri/shinki/' },
  { name: 'みずほ銀行', rate: '1.275%から', note: '2027年3月までに借りた場合、7月の返済分から1.525%以上になる', url: 'https://www.mizuhobank.co.jp/loan_housing/index.html' },
  { name: 'ドコモSMTBネット銀行', rate: '1.60%から', note: '物件価格の80%以下を借りる場合。80%を超えると1.70%から。2027年1月から引き下げ幅が変わる', url: 'https://www.netbk.co.jp/contents/lineup/home-loan/neobank/kinri/' },
  { name: 'auじぶん銀行', rate: '1.680%', note: '一般団信の場合。がん50%保障つきは1.734%', url: 'https://www.jibunbank.co.jp/products/homeloan/' },
  { name: 'ソニー銀行', rate: '1.847%', note: '変動セレクト。基準金利3.257%から年1.41%を引いて計算。2027年1月は基準金利が3.507%になる', url: 'https://sonybank.jp/rate/hl03.html' },
] as const;
