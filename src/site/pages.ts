import { calculatePay, MAN } from '@domain/tax';
import type { Prefecture, TaxCalculationInput, TaxCalculationResult } from '@domain/tax';

/*
 * 検索から来た人のための静的なページの一覧。
 * 「月給30万 手取り」「年収500万 手取り」のように金額で探す人が多いので、金額ごとに 1ページを作る。
 * 中身はビルドのときに calculatePay で計算するので、料率を直せばページの数字もいっしょに変わる。
 */

const range = (from: number, to: number, step: number) =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

/** 新卒1年目のページで並べる月給（万円） */
export const SHINSOTSU_LIST = range(18, 30, 1);

/** 月給（万円）のページ。15〜60万円は 1万円ごと、それより上は 5万円ごと */
export const GEKKYU_LIST = [...range(15, 60, 1), ...range(65, 100, 5)];

/** 年収（万円）のページ。200〜1000万円は 50万円ごと、それより上は 100万円ごと */
export const NENSHU_LIST = [...range(200, 1000, 50), ...range(1100, 2000, 100)];

/** 手取り（万円）から額面を逆算するページ。12〜40万円は 1万円ごと、それより上は 5万円ごと */
export const TEDORI_LIST = [...range(12, 40, 1), ...range(45, 60, 5)];

/** フリーランス年商（万円）のページ */
export const FREELANCE_NENSHO_LIST = [300, 400, 500, 600, 700, 800, 1000, 1200, 1500] as const;

export const gekkyuPath = (man: number) => `/tedori/gekkyu-${man}man/`;
export const nenshuPath = (man: number) => `/tedori/nenshu-${man}man/`;
export const tedoriPath = (man: number) => `/tedori/tedori-${man}man/`;
export const freelanceNenshoPath = (man: number) => `/freelance/nensho-${man}man/`;
export const SHINSOTSU_PATH = '/tedori/shinsotsu/';
export const BONUS_PATH = '/tedori/bonus/';
/** 賞与 1回の額（万円）ごとのページ。「ボーナス50万 手取り」で探す人向け */
export const BONUS_AMOUNT_LIST = [10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100, 120, 150, 200] as const;
export const bonusAmountPath = (man: number) => `/tedori/bonus/${man}man/`;
/** 時給（円）ごとのページ。「時給1200円 月収 手取り」で探す人向け */
export const JIKYU_LIST = [1000, 1050, 1100, 1150, 1200, 1250, 1300, 1400, 1500, 1600, 1700, 1800, 2000, 2500, 3000] as const;
export const jikyuPath = (yen: number) => `/tedori/jikyu-${yen}yen/`;
export const KABE_PATH = '/tedori/nenshu-no-kabe/';
export const FUKUGYO_PATH = '/tedori/fukugyo/';
export const FREELANCE_PATH = '/freelance/';
export const FUTSUCHOSHU_PATH = '/tedori/juminzei-futsuchoshu/';
export const FURUSATO_PATH = '/tedori/furusato/';
/** 年収別のふるさと納税上限ページ（「年収500万 ふるさと納税 上限」で探す人向け） */
export const furusatoNenshuPath = (man: number) => `/tedori/furusato/nenshu-${man}man/`;
/** ワンストップ特例の期限・書類・間に合わないとき */
export const ONESTOP_PATH = '/tedori/furusato/onestop/';
/** 2027年の手取り・税金の変更 */
export const CHANGE_2027_PATH = '/2027/';
/** 2027年度（令和9年度）の税制改正大綱で変わること（法律の成立前の案） */
export const KAISEI_2027_PATH = '/zeikin/kaisei-2027/';
/** 就業者負担軽減支援金（給付付き税額控除の先行版） */
export const SHIENKIN_PATH = '/shienkin/';
/** 源泉徴収票の見方と検算 */
export const GENSEN_PATH = '/gensen-choshuhyo/';
/** 給与明細の計算機。トップは入口だけにし、計算機はここに置く */
export const CALC_PATH = '/keisan/';
/** 税金の一覧と検索（/zeikin/ は分野の入口） */
export const CATALOG_PATH = '/zeikin/ichiran/';
/** 社会保険料のしくみ */
export const SHAKAIHOKEN_PATH = '/kyuyo/shakaihoken/';
/** 標準報酬月額の表、給与明細の見方、平均年収、残業代 */
export const HYOJUN_PATH = '/kyuyo/hyojun-hoshu/';
export const MEISAI_PATH = '/kyuyo/meisai/';
export const HEIKIN_PATH = '/kyuyo/heikin-nenshu/';
export const ZANGYO_PATH = '/kyuyo/zangyo/';
/** 休んだとき・辞めたときのお金（基本手当、育休、傷病手当金、出産手当金、退職後の保険と住民税） */
export const SHITSUGYO_PATH = '/kyuyo/shitsugyo-hoken/';
export const IKUKYU_PATH = '/kyuyo/ikukyu/';
export const SHOBYO_PATH = '/kyuyo/shobyo-teate/';
export const SHUSSAN_PATH = '/kyuyo/shussan-teate/';
export const TAISHOKU_PATH = '/kyuyo/taishoku/';
/** 申告と控除・年金・医療費・国民健康保険（src/site/content/kurashi.tsx） */
export const KANPU_PATH = '/shinkoku/kanpu/';
export const KIGENGO_PATH = '/shinkoku/kigengo/';
export const HAIGUSHA_PATH = '/shinkoku/haigusha/';
export const GAKUSEI_PATH = '/shinkoku/gakusei/';
export const MODORU_PATH = '/shinkoku/ikura-modoru/';
export const FURIMA_PATH = '/shinkoku/furima/';
export const NENKIN_PATH = '/shinkoku/nenkin/';
export const KOGAKU_PATH = '/kyuyo/kogaku-ryoyohi/';
export const ZAISHOKU_PATH = '/kyuyo/zaishoku-rorei/';
export const INVOICE_PATH = '/jigyo/invoice-tokurei/';
export const KOKUHO_PATH = '/jigyo/kokuho/';
export const HUB_PATH = '/tedori/';
export const TAXES_PATH = '/zeikin/';
export const taxDetailPath = (slug: string) => `/zeikin/${slug}/`;
/** 住民税（道府県民税・市町村民税・森林環境税）のまとめ */
export const JUMINZEI_PATH = '/zeikin/juminzei/';
/** 金利（政策金利・預金・住宅ローン・延滞税） */
export const KINRI_PATH = '/kinri/';
export const KINRI_BANK_PATH = '/kinri/ginko/';
export const KINRI_RISOKU_PATH = '/kinri/risoku/';
export const KINRI_LOAN_PATH = '/kinri/jutaku-loan/';
export const EN_HOME_PATH = '/en/';
export const EN_TAXES_PATH = '/en/taxes/';
export const ZH_HOME_PATH = '/zh/';
export const KO_HOME_PATH = '/ko/';
export const VI_HOME_PATH = '/vi/';
export const PT_HOME_PATH = '/pt/';
/** 脱退一時金（日本を出る外国人が受け取る、年金の払い戻し） */
export const DATTAI_PATH = '/kyuyo/dattai-ichijikin/';
export const EN_REFUND_PATH = '/en/pension-refund/';
export const ZH_REFUND_PATH = '/zh/nenkin/';
export const VI_REFUND_PATH = '/vi/nenkin/';
export const PT_REFUND_PATH = '/pt/nenkin/';
export const EN_SALARY_LIST = [3, 4, 5, 6, 7, 8, 10, 12, 15, 20] as const;
export const enSalaryPath = (million: number) => `/en/salary-${million}m/`;
export const zhSalaryPath = (million: number) => `/zh/salary-${million}m/`;
export const koSalaryPath = (million: number) => `/ko/salary-${million}m/`;
export const FAMILY_NENSHU_LIST = [300, 400, 500, 600, 700, 800, 900, 1000, 1200, 1500] as const;
export const familyNenshuPath = (man: number) => `/tedori/kazoku/nenshu-${man}man/`;
export const HIKAKU_HUB_PATH = '/hikaku/';
export const HIKAKU_KAIKEI_PATH = '/hikaku/kaikei/';
export const HIKAKU_FURUSATO_PATH = '/hikaku/furusato/';
export const HIKAKU_SHOKEN_PATH = '/hikaku/shoken/';
export const HIKAKU_CARD_PATH = '/hikaku/card/';
export const HIKAKU_FP_PATH = '/hikaku/fp/';
export const HIKAKU_TENSHOKU_PATH = '/hikaku/tenshoku/';
export const HIKAKU_HOUSING_PATH = '/hikaku/housing-loan/';
export const HIKAKU_CRYPTO_PATH = '/hikaku/crypto/';
export const HIKAKU_FUDOSAN_PATH = '/hikaku/fudosan/';
export const SHINDAN_PATH = '/shindan/';
/** 状況別ナビ。#taishoku のように状況を付けると、その質問から始まる（situations.ts の id） */
export const NAVI_PATH = '/navi/';
export const TAISHOKUKIN_PATH = '/tedori/taishokukin/';
export const TOUSHI_PATH = '/tedori/toushi-zeikin/';
export const HOUSING_LOAN_PATH = '/tedori/housing-loan/';
/** 年収と手取りから考える住宅ローンの借入額と返済額 */
export const HOME_BUDGET_PATH = '/tedori/jutaku-yosan/';
/** 共働き・同棲の生活費を、手取りの比率で分ける */
export const SEIKATSUHI_PATH = '/tedori/seikatsuhi/';
export const CRYPTO_TAX_PATH = '/tedori/crypto-tax/';
export const IRYOUHI_PATH = '/tedori/iryouhi-koujo/';
export const KAKUTEI_PATH = '/tedori/kakutei-shinkoku/';
export const IDECO_PATH = '/tedori/ideco/';
/** iDeCo の職業別ページ（掛金の上限と年収別の節税額） */
export const IDECO_JOB_SLUGS = ['kaishain', 'kigyo-nenkin', 'koumuin', 'jieigyo', 'shufu'] as const;
export type IdecoJobSlug = (typeof IDECO_JOB_SLUGS)[number];
export const idecoJobPath = (slug: IdecoJobSlug) => `/tedori/ideco/${slug}/`;
export const TENSHOKU_PATH = '/tedori/tenshoku/';
export const TAX_CARD_PAY_PATH = '/tedori/tax-card-pay/';
export const HOUJINKA_PATH = '/freelance/houjinka/';
/** フリーランスと会社員の違い */
export const CHIGAI_PATH = '/jigyo/chigai/';
/** 車の税金と保険 */
export const KURUMA_PATH = '/kuruma/';
export const CAR_TAXES_PATH = '/kuruma/zeikin/';
export const CAR_TAX_PATH = '/kuruma/jidoshazei/';
export const KEI_PATH = '/kuruma/kei/';
export const CAR_BUY_PATH = '/kuruma/kau/';
export const SHAKEN_PATH = '/kuruma/shaken/';
export const FUEL_PATH = '/kuruma/nenryo/';
export const CAR_COST_PATH = '/kuruma/ijihi/';
export const CAR_WORK_PATH = '/kuruma/shigoto/';
export const CAR_2028_PATH = '/kuruma/2028/';
export const CAR_HOKEN_PATH = '/kuruma/hoken/';
/** 家を買う流れ、諸費用、毎年の出費、売るとき、借りるとき */
export const NAGARE_PATH = '/sumai/nagare/';
export const SHOHIYO_PATH = '/sumai/hiyo/';
export const IJI_PATH = '/sumai/iji/';
export const URU_PATH = '/sumai/uru/';
export const CHINTAI_PATH = '/sumai/chintai/';
/** 確定申告のまとめ（期限・必要な人・やり方） */
export const KAKUTEI_HUB_PATH = '/kakutei-shinkoku/';
/** 住宅ローン控除1年目の確定申告 */
export const KAKUTEI_HOUSING_PATH = '/kakutei-shinkoku/jutaku-loan/';
/** 個人事業主・フリーランスのはじめての確定申告 */
export const KAKUTEI_KOJIN_PATH = '/kakutei-shinkoku/kojin-jigyo/';
/** 副業の所得（万円）ごとのページ。「副業 20万 税金」「副業 年100万 確定申告」で探す人向け */
export const FUKUGYO_SHOTOKU_LIST = [5, 10, 20, 30, 50, 80, 100, 150, 200, 300] as const;
export const kakuteiFukugyoPath = (man: number) => `/kakutei-shinkoku/fukugyo-${man}man/`;
/** 年商（万円）ごとの青色申告と白色申告の差のページ */
export const aoiroPath = (man: number) => `/kakutei-shinkoku/aoiro-${man}man/`;
const PREFECTURE_SLUGS: Record<Prefecture, string> = {
  北海道: 'hokkaido', 青森県: 'aomori', 岩手県: 'iwate', 宮城県: 'miyagi', 秋田県: 'akita', 山形県: 'yamagata', 福島県: 'fukushima',
  茨城県: 'ibaraki', 栃木県: 'tochigi', 群馬県: 'gunma', 埼玉県: 'saitama', 千葉県: 'chiba', 東京都: 'tokyo', 神奈川県: 'kanagawa',
  新潟県: 'niigata', 富山県: 'toyama', 石川県: 'ishikawa', 福井県: 'fukui', 山梨県: 'yamanashi', 長野県: 'nagano',
  岐阜県: 'gifu', 静岡県: 'shizuoka', 愛知県: 'aichi', 三重県: 'mie',
  滋賀県: 'shiga', 京都府: 'kyoto', 大阪府: 'osaka', 兵庫県: 'hyogo', 奈良県: 'nara', 和歌山県: 'wakayama',
  鳥取県: 'tottori', 島根県: 'shimane', 岡山県: 'okayama', 広島県: 'hiroshima', 山口県: 'yamaguchi',
  徳島県: 'tokushima', 香川県: 'kagawa', 愛媛県: 'ehime', 高知県: 'kochi',
  福岡県: 'fukuoka', 佐賀県: 'saga', 長崎県: 'nagasaki', 熊本県: 'kumamoto', 大分県: 'oita', 宮崎県: 'miyazaki', 鹿児島県: 'kagoshima', 沖縄県: 'okinawa',
};
export const prefecturePath = (pref: Prefecture) => `/tedori/prefecture/${PREFECTURE_SLUGS[pref]}/`;
/** 制作・開発の相談（受託） */
export const SEISAKU_PATH = '/seisaku/';
/** 計算機を他社サイトに置く月額契約 */
export const EMBED_PATH = '/keisanki-setchi/';
export const METHOD_PATH = '/keisan-houhou/';
/** 運営と編集の方針（数字の確かめ方・更新・訂正・引用） */
export const POLICY_PATH = '/unei/';
/** 税金・手取り・金利の一問一答 */
export const QA_PATH = '/shitsumon/';
export const PRIVACY_PATH = '/privacy/';
export const SUPPORT_PATH = '/support/';

/** 金額のページで前提にする人。いちばん多い「東京都・40歳未満・扶養なしの会社員」 */
export const BASE_PREFECTURE: Prefecture = '東京都';

export const baseInput = (monthlySalary: number, annualBonus = 0): TaxCalculationInput => ({
  monthlySalary,
  annualBonus,
  prefecture: BASE_PREFECTURE,
  hasSocialInsurance: true,
  isCareInsured: false,
});

export const calcGekkyu = (man: number, overrides: Partial<TaxCalculationInput> = {}): TaxCalculationResult =>
  calculatePay({ ...baseInput(man * MAN), ...overrides });

/** 月給を円で渡す版（逆算した月給は万円の整数にならないため） */
export const calcSalary = (monthlySalary: number, overrides: Partial<TaxCalculationInput> = {}): TaxCalculationResult =>
  calculatePay({ ...baseInput(monthlySalary), ...overrides });

/** 年収のページの基本の形。賞与なしで、年収を 12で割った額を毎月もらう */
export const calcNenshu = (man: number, overrides: Partial<TaxCalculationInput> = {}): TaxCalculationResult =>
  calculatePay({ ...baseInput(Math.floor((man * MAN) / 12)), ...overrides });

/** 年収のページのもう 1つの形。賞与が月給の 4か月分（年収 ＝ 月給 × 16） */
export const calcNenshuWithBonus = (man: number): TaxCalculationResult => {
  const monthly = Math.floor((man * MAN) / 16);
  return calculatePay(baseInput(monthly, man * MAN - monthly * 12));
};

/** フリーランス（個人事業主）の標準計算（青色65万円控除・個人事業税5%・国保/国民年金あり） */
export const calcFreelanceNensho = (
  nenshoMan: number,
  annualExpensesMan = 0,
  overrides: Partial<TaxCalculationInput> = {},
): TaxCalculationResult =>
  calculatePay({
    ...baseInput(Math.floor((nenshoMan * MAN) / 12)),
    workStyle: 'freelance',
    freelance: {
      annualExpenses: annualExpensesMan * MAN,
      blueReturnDeduction: 650_000,
      businessTaxRate: 0.05,
      hasNationalHealth: true,
      hasNationalPension: true,
      nhiMembers: 1,
      ...overrides.freelance,
    },
    ...overrides,
  });

/** 金額のページの近くの金額（前後 3つずつ） */
export const neighbors = (list: number[], man: number, count = 3) => {
  const i = list.indexOf(man);
  return list.slice(Math.max(0, i - count), i).concat(list.slice(i + 1, i + 1 + count));
};

/**
 * 賞与のない月の手取りが target 円以上になる、いちばん低い月給（千円単位）。
 * 社会保険料は標準報酬月額の等級で段になって増えるので、月給を上げると手取りがわずかに下がる所がある。
 * そのため「手取りが target 以上になる最初の月給」を、千円ずつ上げて探す
 */
export const requiredSalaryFor = (targetTakeHome: number, overrides: Partial<TaxCalculationInput> = {}): number => {
  for (let salary = 50_000; salary <= 3_000_000; salary += 1_000) {
    if (calculatePay({ ...baseInput(salary), ...overrides }).employee.takeHome.monthly >= targetTakeHome) return salary;
  }
  throw new Error(`手取り ${targetTakeHome} 円に届く月給が見つかりません`);
};

/** 金利のページに出す月。毎月の金利の更新で直す */
export const KINRI_MONTH = '2026年12月';
