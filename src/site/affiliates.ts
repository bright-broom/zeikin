/*
 * アフィリエイト・収益化リンクの一元管理。
 * Cloudflare Pages の環境変数（VITE_AFF_*）に ASP の計測 URL を設定するだけで本番リンクへ切り替わる。
 * 景品表示法（ステマ規制）に従い、表示箇所には必ず「PR」表記と rel="sponsored noopener noreferrer" を付与する。
 */

export type AffiliateContext = 'salary' | 'freelance' | 'furusato' | 'asset' | 'housing' | 'crypto' | 'card' | 'fp' | 'global-en';

export interface AffiliateOffer {
  id: string;
  /** リンク先のサービス（AFF_URLS のキー）。計測の offer_id になる */
  offer: AffKey;
  tag: string;
  title: string;
  summary: string;
  cta: string;
}

export const envAff = (key: string, fallback: string): string => {
  const v = (import.meta.env as Record<string, string | undefined>)[key];
  return v && v.trim() ? v.trim() : fallback;
};

const env = envAff;

/** 比較表ページ・動的おすすめカードからも参照する個別 URL */
export const AFF_URLS = {
  rakutenFurusato: env('VITE_AFF_FURUSATO_URL', 'https://event.rakuten.co.jp/furusato/'),
  satofull: env('VITE_AFF_SATOFULL_URL', 'https://www.satofull.jp/'),
  furunavi: env('VITE_AFF_FURUNAVI_URL', 'https://furunavi.jp/'),
  furusatoChoice: env('VITE_AFF_CHOICE_URL', 'https://www.furusato-tax.jp/'),
  sbiSec: env('VITE_AFF_BROKER_URL', 'https://www.sbisec.co.jp/'),
  rakutenSec: env('VITE_AFF_RAKUTEN_SEC_URL', 'https://www.rakuten-sec.co.jp/'),
  monexSec: env('VITE_AFF_MONEX_SEC_URL', 'https://www.monex.co.jp/'),
  bizreach: env('VITE_AFF_CAREER_URL', 'https://www.bizreach.jp/'),
  recruitDirect: env('VITE_AFF_RECRUIT_DIRECT_URL', 'https://directscout.recruit.co.jp/'),
  doda: env('VITE_AFF_DODA_URL', 'https://doda.jp/'),
  // ドキュメントの VITE_AFF_FP_CONSULT_URL を優先し、以前の名前 VITE_AFF_FP_URL も読む
  fpConsult: env('VITE_AFF_FP_CONSULT_URL', env('VITE_AFF_FP_URL', 'https://www.hokennomadoguchi.com/')),
  sbiShinsei: env('VITE_AFF_SBI_SHINSEI_URL', 'https://www.sbishinseibank.co.jp/retail/housing/'),
  auJibun: env('VITE_AFF_AU_JIBUN_URL', 'https://www.jibunbank.co.jp/products/homeloan/'),
  freee: env('VITE_AFF_FREEE_URL', 'https://www.freee.co.jp/'),
  moneyForward: env('VITE_AFF_MF_URL', 'https://biz.moneyforward.com/tax_return/'),
  yayoi: env('VITE_AFF_YAYOI_URL', 'https://www.yayoi-kk.co.jp/'),
  zeirishi: env('VITE_AFF_ZEIRISHI_URL', 'https://www.zeiri4.com/'),
  inheritance: env('VITE_AFF_INHERITANCE_URL', 'https://www.zeiri4.com/'),
  realEstate: env('VITE_AFF_REALESTATE_URL', 'https://www.home4u.jp/'),
  housingLoan: env('VITE_AFF_HOUSING_LOAN_URL', 'https://mogecheck.jp/'),
  cryptoTax: env('VITE_AFF_CRYPTO_TAX_URL', 'https://www.cryptact.com/'),
  gtax: env('VITE_AFF_GTAX_URL', 'https://crypto-city.net/'),
  cryptoExchange: env('VITE_AFF_CRYPTO_EXCHANGE_URL', 'https://coin.z.com/jp/'),
  carInsurance: env('VITE_AFF_CAR_INSURANCE_URL', 'https://www.insweb.co.jp/'),
  bizCard: env('VITE_AFF_BIZ_CARD_URL', 'https://www.smbc-card.com/hojin/'),
  // ドキュメントの VITE_AFF_HIGH_REWARD_CARD_URL を優先し、以前の名前 VITE_AFF_REWARD_CARD_URL も読む
  highRewardCard: env('VITE_AFF_HIGH_REWARD_CARD_URL', env('VITE_AFF_REWARD_CARD_URL', 'https://www.rakuten-card.co.jp/')),
  wise: env('VITE_AFF_WISE_URL', 'https://wise.com/'),
  japanJobs: env('VITE_AFF_JAPAN_JOBS_URL', 'https://www.tokyodev.com/'),
} as const;


export type AffKey = keyof typeof AFF_URLS;

/** 計測（GA4 の offer_genre）と Looker Studio での集計に使うジャンル */
export type OfferGenre =
  | 'furusato'
  | 'broker'
  | 'career'
  | 'accounting'
  | 'tax-pro'
  | 'fp'
  | 'housing-loan'
  | 'real-estate'
  | 'crypto'
  | 'card'
  | 'insurance'
  | 'transfer'
  | 'jobs';

export const AFF_GENRE: Record<AffKey, OfferGenre> = {
  rakutenFurusato: 'furusato',
  satofull: 'furusato',
  furunavi: 'furusato',
  furusatoChoice: 'furusato',
  sbiSec: 'broker',
  rakutenSec: 'broker',
  monexSec: 'broker',
  bizreach: 'career',
  recruitDirect: 'career',
  doda: 'career',
  fpConsult: 'fp',
  sbiShinsei: 'housing-loan',
  auJibun: 'housing-loan',
  freee: 'accounting',
  moneyForward: 'accounting',
  yayoi: 'accounting',
  zeirishi: 'tax-pro',
  inheritance: 'tax-pro',
  realEstate: 'real-estate',
  housingLoan: 'housing-loan',
  cryptoTax: 'crypto',
  gtax: 'crypto',
  cryptoExchange: 'crypto',
  carInsurance: 'insurance',
  bizCard: 'card',
  highRewardCard: 'card',
  wise: 'transfer',
  japanJobs: 'jobs',
};

/** PR 枠の置き場所（GA4 の placement） */
export type PrPlacement = 'section' | 'next-action' | 'tool' | 'comparison' | 'diagnosis' | 'furusato-table';

/**
 * PR リンクの属性。すべての PR リンクはこれを使う。
 * 景品表示法の rel="sponsored" と、計測用の data-offer・data-genre・data-placement（public/zk.js が GA4 に送る）を必ず付ける。
 * ASP の計測 URL に切り替わるとリンク先のドメインでは案件を見分けられないため、data-offer が案件を表す。
 */
export const prLink = (offer: AffKey, placement: PrPlacement) =>
  ({
    href: AFF_URLS[offer],
    target: '_blank',
    rel: 'sponsored noopener noreferrer',
    'data-offer': offer,
    'data-genre': AFF_GENRE[offer],
    'data-placement': placement,
  }) as const;

export const AFFILIATE_OFFERS: Record<AffiliateContext, AffiliateOffer[]> = {
  salary: [
    {
      id: 'furusato-portal',
      tag: 'ふるさと納税',
      title: '上限額の範囲で返礼品を受け取る',
      summary: '自己負担2,000円で所得税還付・住民税控除を受けられるふるさと納税ポータル。',
      cta: 'ポータルを見る',
      offer: 'rakutenFurusato',
    },
    {
      id: 'nisa-ideco',
      tag: 'iDeCo・NISA',
      title: '所得控除と非課税運用で手取りを増やす',
      summary: 'iDeCo（掛金全額所得控除）や新NISAに対応した主要ネット証券。',
      cta: '口座の詳細を見る',
      offer: 'sbiSec',
    },
    {
      id: 'career-salary',
      tag: '年収査定・転職',
      title: '適正年収の相場を調べる',
      summary: '現在のスキル・職種での市場価値と年収レンジを無料で確認。',
      cta: '年収相場を確認',
      offer: 'bizreach',
    },
  ],
  freelance: [
    {
      id: 'cloud-accounting-freee',
      tag: 'クラウド会計',
      title: '青色申告65万円控除・e-Taxを自動化',
      summary: '銀行・カード連携で日々の記帳から確定申告書作成まで完結するクラウド会計ソフト。',
      cta: '無料で試す',
      offer: 'freee',
    },
    {
      id: 'cloud-accounting-mf',
      tag: '確定申告・インボイス',
      title: 'マネーフォワード クラウド確定申告',
      summary: 'インボイス・消費税申告・電子帳簿保存法に対応した個人事業主向け会計ソフト。',
      cta: '詳細を見る',
      offer: 'moneyForward',
    },
    {
      id: 'tax-accountant-match',
      tag: '税理士紹介',
      title: '法人化・節税に強い税理士を無料で比較',
      summary: '年商・業種に合った顧問税理士やスポット確定申告の相談先を紹介。',
      cta: '無料相談を見る',
      offer: 'zeirishi',
    },
  ],
  furusato: [
    {
      id: 'furusato-rakuten',
      tag: 'ふるさと納税',
      title: '楽天ふるさと納税',
      summary: '上限額に合わせて日用品・食品・旅行クーポンなど幅広い返礼品を検索可能。',
      cta: '返礼品を探す',
      offer: 'rakutenFurusato',
    },
    {
      id: 'furusato-satofull',
      tag: 'ふるさと納税',
      title: 'さとふる',
      summary: 'ワンストップ特例申請のオンライン手続きに対応したふるさと納税サイト。',
      cta: '詳細を見る',
      offer: 'satofull',
    },
  ],
  asset: [
    {
      id: 'inheritance-pro',
      tag: '相続・贈与',
      title: '相続専門の税理士に無料で相談する',
      summary: '土地評価や小規模宅地等の特例・生前贈与の節税設計を専門家に相談。',
      cta: '相談先を探す',
      offer: 'inheritance',
    },
    {
      id: 'real-estate-appraisal',
      tag: '不動産査定',
      title: '土地・建物の売却相場を一括査定',
      summary: '固定資産税・相続した不動産の活用や売却価格を複数社で比較。',
      cta: '相場を調べる',
      offer: 'realEstate',
    },
  ],
  housing: [
    {
      id: 'housing-loan-compare',
      tag: '住宅ローン比較',
      title: '住宅ローンの低金利ランキングを一括診断',
      summary: '主要銀行の変動・固定金利と審査通過確率を無料で比較できる住宅ローン診断。',
      cta: '金利を比較する',
      offer: 'housingLoan',
    },
    {
      id: 'housing-real-estate',
      tag: '不動産査定・売却',
      title: '住み替え・所有物件の査定相場を一括比較',
      summary: '複数社の査定額と諸費用（不動産取得税・登録免許税）を事前に把握。',
      cta: '無料で一括査定',
      offer: 'realEstate',
    },
  ],
  crypto: [
    {
      id: 'crypto-tax-tool',
      tag: '損益計算・確定申告',
      title: '暗号資産の損益・確定申告を自動計算',
      summary: '国内外の取引所・DeFi履歴を取り込み、総平均法・移動平均法で損益を自動算出。',
      cta: '無料で試す',
      offer: 'cryptoTax',
    },
    {
      id: 'crypto-exchange',
      tag: '暗号資産取引所',
      title: '各種手数料無料の国内暗号資産取引所',
      summary: '入出金・送金手数料を抑えて取引できる金融庁登録済みの主要取引所。',
      cta: '口座の詳細を見る',
      offer: 'cryptoExchange',
    },
  ],
  card: [
    {
      id: 'biz-card-smbc',
      tag: 'ビジネスカード',
      title: '個人事業主・法人向け 年会費永年無料カード',
      summary: '税金納付・経費決済を分けて管理し、会計ソフト連携とポイント還元を両立。',
      cta: '詳細を見る',
      offer: 'bizCard',
    },
    {
      id: 'high-reward-card',
      tag: '高還元カード',
      title: '税金・固定費の支払いでポイントが貯まるカード',
      summary: '毎月の生活費・国税・住民税の支払いで還元率を高める定番カード。',
      cta: '還元率を確認',
      offer: 'highRewardCard',
    },
  ],
  fp: [
    {
      id: 'fp-free-consult',
      tag: '無料FP相談',
      title: '節税・保険・老後資金をFPに何度でも無料相談',
      summary: 'iDeCo・新NISA・住宅ローン・生命保険の見直しをプロのFPが個別に試算。',
      cta: '無料相談を予約',
      offer: 'fpConsult',
    },
    {
      id: 'fp-broker',
      tag: 'iDeCo・新NISA',
      title: 'ネット証券で非課税枠を最大限に活用',
      summary: '手数料無料の主要ネット証券で掛金全額控除と非課税運用を開始。',
      cta: 'SBI証券を見る',
      offer: 'sbiSec',
    },
  ],
  'global-en': [
    {
      id: 'wise-transfer',
      tag: 'Money Transfer',
      title: 'Wise — Low-cost JPY international transfers',
      summary: 'Send salary from Japan overseas or convert JPY at the mid-market exchange rate with transparent fees.',
      cta: 'Check Wise rates',
      offer: 'wise',
    },
    {
      id: 'japan-accounting-en',
      tag: 'Tax Filing',
      title: 'freee — Cloud accounting for freelancers in Japan',
      summary: 'Automate bookkeeping, Blue Return (650,000 JPY deduction), and Japanese consumption tax filing.',
      cta: 'Learn more',
      offer: 'freee',
    },
    {
      id: 'japan-jobs-en',
      tag: 'Careers in Japan',
      title: 'TokyoDev — International tech jobs in Japan',
      summary: 'Browse English-friendly software engineering roles in Japan with transparent salary ranges.',
      cta: 'Explore roles',
      offer: 'japanJobs',
    },
  ],
};
