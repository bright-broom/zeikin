/*
 * アフィリエイト・収益化リンクの一元管理。
 * Cloudflare Pages の環境変数（VITE_AFF_*）に ASP の計測 URL（A8.net は広告コード全体）を設定すると本番リンクへ切り替わる。
 * 表示は PrAnchor（PrAnchor.tsx）を使う。
 * 景品表示法（ステマ規制）に従い、表示箇所には必ず「PR」表記と rel="sponsored noopener noreferrer" を付与する。
 */

export type AffiliateContext = 'salary' | 'freelance' | 'furusato' | 'asset' | 'housing' | 'crypto' | 'card' | 'fp' | 'global-en' | 'home-buy' | 'home-build' | 'home-rent' | 'home-sell' | 'independence' | 'car';

export interface AffiliateOffer {
  id: string;
  /** リンク先のサービス（AFF_URLS のキー）。計測の offer_id になる */
  offer: AffKey;
  tag: string;
  title: string;
  summary: string;
  cta: string;
}

/**
 * サービスごとの環境変数と公式 URL。環境変数に ASP の計測 URL が入ると、提携済みとしてリンク先が切り替わる。
 * env が2つあるものは、前がドキュメントの名前、後ろが以前の名前
 */
const AFF_SERVICES = {
  rakutenFurusato: { env: ['VITE_AFF_FURUSATO_URL'], official: 'https://event.rakuten.co.jp/furusato/' },
  satofull: { env: ['VITE_AFF_SATOFULL_URL'], official: 'https://www.satofull.jp/' },
  furunavi: { env: ['VITE_AFF_FURUNAVI_URL'], official: 'https://furunavi.jp/' },
  furusatoChoice: { env: ['VITE_AFF_CHOICE_URL'], official: 'https://www.furusato-tax.jp/' },
  sbiSec: { env: ['VITE_AFF_BROKER_URL'], official: 'https://www.sbisec.co.jp/' },
  rakutenSec: { env: ['VITE_AFF_RAKUTEN_SEC_URL'], official: 'https://www.rakuten-sec.co.jp/' },
  monexSec: { env: ['VITE_AFF_MONEX_SEC_URL'], official: 'https://www.monex.co.jp/' },
  matsuiIdeco: { env: ['VITE_AFF_MATSUI_IDECO_URL'], official: 'https://www.matsui.co.jp/ideco/' },
  bizreach: { env: ['VITE_AFF_CAREER_URL'], official: 'https://www.bizreach.jp/' },
  recruitDirect: { env: ['VITE_AFF_RECRUIT_DIRECT_URL'], official: 'https://directscout.recruit.co.jp/' },
  doda: { env: ['VITE_AFF_DODA_URL'], official: 'https://doda.jp/' },
  adecco: { env: ['VITE_AFF_ADECCO_URL'], official: 'https://www.adecco.com/ja-jp/perm' },
  fpConsult: { env: ['VITE_AFF_FP_CONSULT_URL', 'VITE_AFF_FP_URL'], official: 'https://www.hokennomadoguchi.com/' },
  sbiShinsei: { env: ['VITE_AFF_SBI_SHINSEI_URL'], official: 'https://www.sbishinseibank.co.jp/retail/housing/' },
  auJibun: { env: ['VITE_AFF_AU_JIBUN_URL'], official: 'https://www.jibunbank.co.jp/products/homeloan/' },
  freee: { env: ['VITE_AFF_FREEE_URL'], official: 'https://www.freee.co.jp/' },
  moneyForward: { env: ['VITE_AFF_MF_URL'], official: 'https://biz.moneyforward.com/tax_return/' },
  yayoi: { env: ['VITE_AFF_YAYOI_URL'], official: 'https://www.yayoi-kk.co.jp/' },
  taxnap: { env: ['VITE_AFF_TAXNAP_URL'], official: 'https://taxnap.com/' },
  zeirishi: { env: ['VITE_AFF_ZEIRISHI_URL'], official: 'https://www.zeiri4.com/' },
  inheritance: { env: ['VITE_AFF_INHERITANCE_URL'], official: 'https://www.zeiri4.com/' },
  realEstate: { env: ['VITE_AFF_REALESTATE_URL'], official: 'https://www.home4u.jp/' },
  housingLoan: { env: ['VITE_AFF_HOUSING_LOAN_URL'], official: 'https://mogecheck.jp/' },
  cryptoTax: { env: ['VITE_AFF_CRYPTO_TAX_URL'], official: 'https://www.cryptact.com/' },
  cryptoExchange: { env: ['VITE_AFF_CRYPTO_EXCHANGE_URL'], official: 'https://coin.z.com/jp/' },
  carInsurance: { env: ['VITE_AFF_CAR_INSURANCE_URL'], official: 'https://www.insweb.co.jp/' },
  bizCard: { env: ['VITE_AFF_BIZ_CARD_URL'], official: 'https://www.smbc-card.com/hojin/' },
  highRewardCard: { env: ['VITE_AFF_HIGH_REWARD_CARD_URL', 'VITE_AFF_REWARD_CARD_URL'], official: 'https://www.rakuten-card.co.jp/' },
  // 家探し・家づくり・売却。提携がまだのものは公式サイトへ。公式 URL が '' のものは、提携するまで画面に出さない
  suumo: { env: ['VITE_AFF_SUUMO_URL'], official: 'https://suumo.jp/' },
  lifullHomes: { env: ['VITE_AFF_HOMES_URL'], official: 'https://www.homes.co.jp/' },
  athome: { env: ['VITE_AFF_ATHOME_URL'], official: 'https://www.athome.co.jp/' },
  nomu: { env: ['VITE_AFF_NOMU_URL'], official: 'https://www.nomu.com/' },
  sumaiMado: { env: ['VITE_AFF_SUMAI_MADO_URL'], official: 'https://counter.homes.co.jp/' },
  sumalala: { env: ['VITE_AFF_SUMALALA_URL'], official: 'https://my-home.sumalala.com/' },
  sumalalaSell: { env: ['VITE_AFF_SUMALALA_SELL_URL'], official: '' },
  terassOffer: { env: ['VITE_AFF_TERASS_URL'], official: '' },
  oheyago: { env: ['VITE_AFF_OHEYAGO_URL'], official: 'https://oheyago.jp/' },
  leopalace: { env: ['VITE_AFF_LEOPALACE_URL'], official: 'https://www.leopalace21.com/' },
  villageHouse: { env: ['VITE_AFF_VILLAGE_HOUSE_URL'], official: 'https://www.villagehouse.jp/' },
  suumoSell: { env: ['VITE_AFF_SUUMO_SELL_URL'], official: 'https://suumo.jp/baikyaku/' },
  // 新築を買った人向けのアンケート。A8.net のバナーだけで出すので、公式の行き先は持たない
  suumoSurvey: { env: ['VITE_AFF_SUUMO_SURVEY_URL'], official: '' },
  fireInsurance: { env: ['VITE_AFF_FIRE_INSURANCE_URL'], official: 'https://www.insweb.co.jp/' },
  moving: { env: ['VITE_AFF_MOVING_URL'], official: 'https://www.zubat.net/' },
  // フリーランスの独立
  yayoiKigyo: { env: ['VITE_AFF_YAYOI_KIGYO_URL'], official: 'https://www.yayoi-kk.co.jp/kigyo/' },
  freenance: { env: ['VITE_AFF_FREENANCE_URL'], official: 'https://freenance.net/' },
  fasioCard: { env: ['VITE_AFF_FASIO_CARD_URL'], official: '' },
  gmoAozora: { env: ['VITE_AFF_GMO_AOZORA_URL'], official: 'https://gmo-aozora.com/business/' },
  crowdTech: { env: ['VITE_AFF_CROWDTECH_URL'], official: '' },
  eposCard: { env: ['VITE_AFF_EPOS_URL'], official: 'https://www.eposcard.co.jp/' },
  wise: { env: ['VITE_AFF_WISE_URL'], official: 'https://wise.com/' },
  japanJobs: { env: ['VITE_AFF_JAPAN_JOBS_URL'], official: 'https://www.tokyodev.com/' },
} as const satisfies Record<string, { env: readonly string[]; official: string }>;

export type AffKey = keyof typeof AFF_SERVICES;

const AFF_KEYS = Object.keys(AFF_SERVICES) as AffKey[];

/** A8.net の広告。規約で文言の変更とリンク部分だけの使用が禁止されているため、中身を必ず一緒に使う。text か banner のどちらかが入る */
export interface A8Ad {
  href: string;
  text: string;
  banner?: { src: string; width: number; height: number };
  /** 表示回数を数える 1×1 の画像 */
  pixel: string;
}

const A8_CODE =
  /^<a href="(https:\/\/px\.a8\.net\/svt\/ejp\?a8mat=([\w+.-]+))" rel="nofollow">([^<>]+)<\/a>\s*<img border="0" width="1" height="1" src="(https:\/\/www\d+\.a8\.net\/0\.gif\?a8mat=([\w+.-]+))" alt="">$/;

const A8_BANNER =
  /^<a href="(https:\/\/px\.a8\.net\/svt\/ejp\?a8mat=([\w+.-]+))" rel="nofollow">\s*<img border="0" width="(\d+)" height="(\d+)" alt="" src="(https:\/\/www\d+\.a8\.net\/svt\/bgt\?[\w=&;]+)"><\/a>\s*<img border="0" width="1" height="1" src="(https:\/\/www\d+\.a8\.net\/0\.gif\?a8mat=([\w+.-]+))" alt="">$/;

/** 管理画面の「通常広告用」のコード（テキストかバナー）を読む。形が違うもの、リンクと画像の番号が合わないものは使わない */
export const parseA8Code = (code: string): A8Ad | undefined => {
  const m = A8_CODE.exec(code.trim());
  if (m) return m[2] === m[5] ? { href: m[1], text: m[3], pixel: m[4] } : undefined;
  const b = A8_BANNER.exec(code.trim());
  return b && b[2] === b[7] ? { href: b[1], text: '', banner: { src: b[5], width: Number(b[3]), height: Number(b[4]) }, pixel: b[6] } : undefined;
};

/**
 * 楽天アフィリエイトの「URLからリンクを作成」（テキストのみ）で発行した URL。行き先ごとに1本ずつ発行したものを、
 * 空白か改行で区切って環境変数に並べる。ガイドラインでリンク先（pc=）の書き換えと a タグの属性の変更が禁止されているため、
 * ここで URL を組み立てず、表示は PrAnchor の RakutenLink だけで行う。
 */
const RAKUTEN_URL = /^https:\/\/hb\.afl\.rakuten\.co\.jp\/hgc\/[\w.]+\/\?pc=([^&\s]+)&\S+$/;

export const isRakutenUrl = (url: string): boolean => RAKUTEN_URL.test(url);

/** 計測 URL。A8.net は URL だけの使用が禁止されているので、URL だけなら受け付けない */
const isTrackingUrl = (v: string): boolean => /^https:\/\/\S+$/.test(v) && !/^https:\/\/([\w-]+\.)*a8\.net\//.test(v);

const envValues = (key: AffKey): string[] =>
  AFF_SERVICES[key].env
    .map((name) => (import.meta.env as Record<string, string | undefined>)[name]?.trim())
    .filter((v): v is string => Boolean(v))
    .flatMap((v) => (v.startsWith('https://hb.afl.rakuten.co.jp/') ? v.split(/\s+/) : [v]));

/** 環境変数に A8.net の広告コードが入っているサービス */
const A8_ADS: Partial<Record<AffKey, A8Ad>> = Object.fromEntries(
  AFF_KEYS.flatMap((k) => {
    const ad = envValues(k).map(parseA8Code).find(Boolean);
    return ad ? [[k, ad]] : [];
  }),
);

export const a8Ad = (key: AffKey): A8Ad | undefined => A8_ADS[key];

/** 環境変数に入った計測 URL（A8.net は広告コードのリンク先）。どちらでもなければ未提携とみなす */
const partnerUrl = (key: AffKey): string | undefined => A8_ADS[key]?.href ?? envValues(key).find(isTrackingUrl);

/** リンク先の URL（提携済みなら計測 URL、まだなら公式 URL） */
export const AFF_URLS = Object.fromEntries(AFF_KEYS.map((k) => [k, partnerUrl(k) ?? AFF_SERVICES[k].official])) as Record<AffKey, string>;

/** 発行済みの楽天ふるさと納税のリンク（行き先のページ → 発行された URL） */
const RAKUTEN_LINKS: ReadonlyMap<string, string> = new Map(
  envValues('rakutenFurusato').flatMap((url) => {
    const m = RAKUTEN_URL.exec(url);
    return m ? [[decodeURIComponent(m[1]), url] as const] : [];
  }),
);

export interface RakutenPick {
  label: string;
  url: string;
}

const RAKUTEN_SEARCH = 'https://search.rakuten.co.jp/search/event/%E3%81%B5%E3%82%8B%E3%81%95%E3%81%A8%E7%B4%8D%E7%A8%8E/?ev=40';

/** 寄附額の帯。楽天ふるさと納税のトップにある「寄附金額から探す」と同じ区切り */
const RAKUTEN_BANDS = [
  { max: 5_000, label: '5,000円まで', page: `${RAKUTEN_SEARCH}&max=5000` },
  { max: 10_000, label: '5,001〜10,000円', page: `${RAKUTEN_SEARCH}&max=10000&min=5001` },
  { max: 20_000, label: '10,001〜20,000円', page: `${RAKUTEN_SEARCH}&max=20000&min=10001` },
  { max: 30_000, label: '20,001〜30,000円', page: `${RAKUTEN_SEARCH}&max=30000&min=20001` },
  { max: 50_000, label: '30,001〜50,000円', page: `${RAKUTEN_SEARCH}&max=50000&min=30001` },
];

const RAKUTEN_GENRES = [
  { label: '米・雑穀ランキング', page: 'https://event.rakuten.co.jp/furusato/ranking/rice/' },
  { label: '精肉・肉加工品ランキング', page: 'https://event.rakuten.co.jp/furusato/ranking/meat/' },
  { label: '魚介類・水産加工品ランキング', page: 'https://event.rakuten.co.jp/furusato/ranking/seafood/' },
  { label: '日用品雑貨ランキング', page: 'https://event.rakuten.co.jp/furusato/ranking/sundries/' },
];

/** リンクを発行していない行き先は出さない */
const issued = (items: readonly { label: string; page: string }[]): RakutenPick[] =>
  items.flatMap(({ label, page }) => {
    const url = RAKUTEN_LINKS.get(page);
    return url ? [{ label, url }] : [];
  });

export const rakutenGenres = (): RakutenPick[] => issued(RAKUTEN_GENRES);

/** 残りの額に収まる寄附額の帯を2つまで。返礼品の多い1万円までの帯と、収まるうちでいちばん上の帯 */
export const rakutenBands = (left: number): RakutenPick[] => {
  const fits = RAKUTEN_BANDS.filter((b) => b.max <= left);
  const top = fits[fits.length - 1];
  return issued(fits.filter((b) => b === top || b.max === (top?.max === 10_000 ? 5_000 : 10_000)));
};

const PARTNERED: ReadonlySet<AffKey> = new Set(AFF_KEYS.filter((k) => partnerUrl(k)));

export const isPartnered = (key: AffKey): boolean => PARTNERED.has(key);
/** 行き先があるもの。公式 URL を決めていないサービスは、提携するまで出さない */
export const isShown = (key: AffKey): boolean => AFF_URLS[key] !== '';
export const hasPartners = PARTNERED.size > 0;

/** 提携済みのサービスを先に並べる。同じ区分の中では元の順のまま */
export const partneredFirst = <T extends { offer: AffKey }>(items: readonly T[]): T[] => [
  ...items.filter((i) => isPartnered(i.offer)),
  ...items.filter((i) => !isPartnered(i.offer)),
];

/** 紹介文を変えずに入れ替えられる、同じ種類のサービス。ボタンの文言には name を使う */
const SUBSTITUTES: readonly (readonly { key: AffKey; name: string }[])[] = [
  [
    { key: 'freee', name: 'freee会計' },
    { key: 'moneyForward', name: 'マネーフォワード' },
    { key: 'yayoi', name: '弥生' },
  ],
  [
    { key: 'sbiSec', name: 'SBI証券' },
    { key: 'rakutenSec', name: '楽天証券' },
    { key: 'monexSec', name: 'マネックス証券' },
  ],
  // iDeCo だけを紹介する枠。松井証券の提携は iDeCo 専用なので、新NISAの枠（上の組）には出さない
  [
    { key: 'matsuiIdeco', name: '松井証券 iDeCo' },
    { key: 'sbiSec', name: 'SBI証券' },
    { key: 'rakutenSec', name: '楽天証券' },
    { key: 'monexSec', name: 'マネックス証券' },
  ],
  [
    { key: 'rakutenFurusato', name: '楽天ふるさと納税' },
    { key: 'satofull', name: 'さとふる' },
    { key: 'furunavi', name: 'ふるなび' },
    { key: 'furusatoChoice', name: 'ふるさとチョイス' },
  ],
  [
    { key: 'bizreach', name: 'ビズリーチ' },
    { key: 'adecco', name: 'アデコ転職エージェント' },
    { key: 'recruitDirect', name: 'リクルートダイレクトスカウト' },
    { key: 'doda', name: 'doda' },
  ],
];

/**
 * 1件だけ紹介する枠のリンク先。元のサービスが未提携で、同じ種類に提携済みのものがあれば入れ替える。
 * exclude には、同じ枠にすでに出ているサービスを渡す
 */
export const pickOffer = (offer: AffKey, cta: string, exclude: readonly AffKey[] = []): { offer: AffKey; cta: string } => {
  if (isPartnered(offer)) return { offer, cta };
  const substitute = SUBSTITUTES.find((g) => g.some((s) => s.key === offer))?.find((s) => isPartnered(s.key) && !exclude.includes(s.key));
  return substitute ? { offer: substitute.key, cta: `${substitute.name}を見る` } : { offer, cta };
};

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
  | 'car'
  | 'transfer'
  | 'moving'
  | 'jobs';

export const AFF_GENRE: Record<AffKey, OfferGenre> = {
  rakutenFurusato: 'furusato',
  satofull: 'furusato',
  furunavi: 'furusato',
  furusatoChoice: 'furusato',
  sbiSec: 'broker',
  rakutenSec: 'broker',
  monexSec: 'broker',
  matsuiIdeco: 'broker',
  bizreach: 'career',
  recruitDirect: 'career',
  doda: 'career',
  adecco: 'career',
  fpConsult: 'fp',
  sbiShinsei: 'housing-loan',
  auJibun: 'housing-loan',
  freee: 'accounting',
  moneyForward: 'accounting',
  taxnap: 'accounting',
  yayoi: 'accounting',
  zeirishi: 'tax-pro',
  inheritance: 'tax-pro',
  realEstate: 'real-estate',
  housingLoan: 'housing-loan',
  cryptoTax: 'crypto',
  cryptoExchange: 'crypto',
  carInsurance: 'car',
  bizCard: 'card',
  highRewardCard: 'card',
  suumo: 'real-estate',
  lifullHomes: 'real-estate',
  athome: 'real-estate',
  nomu: 'real-estate',
  sumaiMado: 'real-estate',
  sumalala: 'real-estate',
  sumalalaSell: 'real-estate',
  terassOffer: 'real-estate',
  oheyago: 'real-estate',
  leopalace: 'real-estate',
  villageHouse: 'real-estate',
  suumoSell: 'real-estate',
  suumoSurvey: 'real-estate',
  fireInsurance: 'insurance',
  moving: 'moving',
  yayoiKigyo: 'accounting',
  freenance: 'insurance',
  fasioCard: 'card',
  gmoAozora: 'card',
  crowdTech: 'career',
  eposCard: 'card',
  wise: 'transfer',
  japanJobs: 'jobs',
};

/** PR 枠の置き場所（GA4 の placement） */
export type PrPlacement = 'section' | 'next-action' | 'tool' | 'comparison' | 'diagnosis' | 'furusato-table' | 'furusato-result' | 'furusato-shelf';

/**
 * PR リンクの属性。画面では PrAnchor を通して使う。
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
      title: 'iDeCo・新NISAの口座を選ぶ',
      summary: 'iDeCo は掛金が所得控除、新NISAは運用益が非課税。どちらも元本割れの可能性があり、iDeCo は原則60歳まで引き出せません。',
      cta: '口座の詳細を見る',
      offer: 'sbiSec',
    },
    {
      id: 'career-salary',
      tag: '年収査定・転職',
      title: '適正年収の相場を調べる',
      summary: '現在のスキル・職種での市場価値と年収レンジを無料で確認。',
      cta: '年収相場を確認',
      offer: pickOffer('bizreach', '').offer,
    },
  ],
  freelance: [
    {
      id: 'cloud-accounting-yayoi',
      tag: 'クラウド会計',
      title: 'やよいの青色申告 オンライン',
      summary: '銀行・カードの明細の取り込みから、青色申告の決算書・申告書の作成、e-Tax まで対応した会計ソフト。',
      cta: '詳細を見る',
      offer: 'yayoi',
    },
    // 提携しているほうを出す。両方とも提携していれば、マネーフォワードを残す
    isPartnered('taxnap') && !isPartnered('moneyForward')
      ? {
          id: 'tax-app-taxnap',
          tag: 'スマホで確定申告',
          title: 'タックスナップ',
          summary: '明細をスマホで振り分けて、確定申告書まで作るアプリ。14日間の無料期間のあとは、解約しないと有料になります。',
          cta: '詳細を見る',
          offer: 'taxnap',
        }
      : {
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
      title: '住宅ローンの金利を銀行ごとに比べる',
      summary: 'これから家を買う人が、条件に合う銀行を無料で比べられるサービス。金利は毎月変わり、適用される金利は審査で決まります。',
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
      title: '国内の暗号資産取引所（GMOコイン）',
      summary: '関東財務局に登録された暗号資産交換業者。価格の変動で損をすることがあります。',
      cta: '口座の詳細を見る',
      offer: 'cryptoExchange',
    },
  ],
  card: [
    {
      id: 'biz-card-smbc',
      tag: 'ビジネスカード',
      title: '個人事業主・法人向け 年会費永年無料カード',
      summary: '事業の支払いを私用と分ける。明細が事業の分だけになり、会計ソフトに取り込みやすい。',
      cta: '詳細を見る',
      offer: 'bizCard',
    },
    {
      id: 'high-reward-card',
      tag: 'ふだんの買い物',
      title: '楽天カード（年会費 永年無料）',
      summary: 'ふだんの買い物は100円につき1ポイント。税金の支払いは500円につき1ポイントに下がるので、国税の納付には向かない（2026年12月時点、同社サイトより）。',
      cta: '楽天カードを見る',
      offer: 'highRewardCard',
    },
  ],
  fp: [
    {
      id: 'fp-free-consult',
      tag: '無料FP相談',
      title: '保険・老後資金・住宅ローンをFPに無料で相談',
      summary: '家計全体を見ながら考えたい人向け。相談の中で保険などの商品を案内されることがあります。',
      cta: '無料相談を予約',
      offer: 'fpConsult',
    },
    {
      id: 'fp-broker',
      tag: 'iDeCo・新NISA',
      title: 'ネット証券でiDeCo・新NISAの口座を選ぶ',
      summary: 'iDeCo は掛金が所得控除、新NISAは運用益が非課税。どちらも元本割れの可能性があります。',
      cta: 'SBI証券を見る',
      offer: 'sbiSec',
    },
  ],
  'home-buy': [
    {
      id: 'home-buy-loan',
      tag: '住宅ローン比較',
      title: '住宅ローンの金利を銀行ごとに比べる',
      summary: 'これから家を買う人が、条件に合う銀行を無料で比べられるサービス。金利は毎月変わり、適用される金利は審査で決まります。',
      cta: '金利を比較する',
      offer: 'housingLoan',
    },
    {
      id: 'home-buy-fire',
      tag: '火災保険',
      title: '火災保険の見積もりを複数の会社から取る',
      summary: '同じ家でも、補償の選び方と会社で保険料が変わります。引き渡しの日から補償が始まるように、早めに比べておくと慌てません。',
      cta: '見積もりを取る',
      offer: 'fireInsurance',
    },
    {
      id: 'home-buy-nomu',
      tag: '家探し',
      title: 'ノムコム（野村不動産ソリューションズ）',
      summary: '中古マンション、戸建て、土地を探せる仲介会社のサイト。資料請求と見学の予約ができます。',
      cta: '物件を探す',
      offer: 'nomu',
    },
  ],
  'home-build': [
    {
      id: 'home-build-counter',
      tag: '家づくりの相談',
      title: 'LIFULL HOME\'S 住まいの窓口',
      summary: '会社選びや予算の相談ができる無料の窓口。紹介先の会社から受け取る費用で運営されています。',
      cta: '相談の内容を見る',
      offer: 'sumaiMado',
    },
    {
      id: 'home-build-catalog',
      tag: '資料請求',
      title: 'スマララ マイホーム（旧 持ち家計画）',
      summary: '建てたい地域などを入れて、ハウスメーカーや工務店のカタログをまとめて取り寄せるサイト。申し込んだ会社から連絡が来ます。',
      cta: 'カタログを請求する',
      offer: 'sumalala',
    },
    {
      id: 'home-build-loan',
      tag: '住宅ローン比較',
      title: '住宅ローンの金利を銀行ごとに比べる',
      summary: 'これから家を買う人が、条件に合う銀行を無料で比べられるサービス。適用される金利は審査で決まります。',
      cta: '金利を比較する',
      offer: 'housingLoan',
    },
  ],
  car: [
    {
      id: 'car-insurance',
      tag: '自動車保険の比較',
      title: 'インズウェブ',
      summary: '同じ条件で、複数の保険会社の見積もりを取り寄せられます。補償の内容をそろえて比べます。',
      cta: '見積もりを比べる',
      offer: 'carInsurance',
    },
  ],
  'home-rent': [
    {
      id: 'rent-leopalace',
      tag: '家具・家電つき',
      title: 'レオパレス21',
      summary: '家具と家電がついた単身向けの部屋が中心。買いそろえる費用と、引っ越しの荷物を減らしたい人向け。',
      cta: '部屋を探す',
      offer: 'leopalace',
    },
    {
      id: 'rent-village',
      tag: '初期費用を抑える',
      title: 'ビレッジハウス',
      summary: '敷金・礼金・手数料・更新料がかからない賃貸。契約の内容や審査の結果によっては、敷金を預ける場合があります。',
      cta: '部屋を探す',
      offer: 'villageHouse',
    },
    {
      id: 'rent-moving',
      tag: '引っ越し',
      title: '引っ越しの見積もりをまとめて取る',
      summary: '同じ荷物でも、日にちと会社で料金が変わります。申し込むと、複数の会社から電話やメールが来ます。',
      cta: '見積もりを取る',
      offer: 'moving',
    },
  ],
  'home-sell': [
    {
      id: 'sell-home4u',
      tag: '一括査定',
      title: 'HOME4U（ホームフォーユー）',
      summary: '最大6社に、無料でまとめて査定を頼めるサイト。NTTデータ・ウィズが運営。依頼した会社から連絡が来ます。',
      cta: '査定を頼む',
      offer: 'realEstate',
    },
    {
      id: 'sell-suumo',
      tag: '一括査定',
      title: 'SUUMO 売却査定',
      summary: '家を売りたい地域から不動産会社を選び、まとめて査定を頼めます。リクルートが運営。',
      cta: '会社を探す',
      offer: 'suumoSell',
    },
  ],
  independence: [
    {
      id: 'indep-yayoi',
      tag: '開業届',
      title: '弥生の起業・開業ナビ',
      summary: '質問に答えて開業届を作れる無料のサービス。会社の設立や、税理士探しの入口もあります。',
      cta: '詳細を見る',
      offer: 'yayoiKigyo',
    },
    {
      id: 'indep-card',
      tag: '事業用のカード',
      title: '個人事業主・法人向け 年会費永年無料カード',
      summary: '事業の支払いを私用と分ける。明細が事業の分だけになり、会計ソフトに取り込みやすい。',
      cta: '詳細を見る',
      offer: 'bizCard',
    },
    {
      id: 'indep-freenance',
      tag: '仕事の賠償保険',
      title: 'FREENANCE（フリーナンス）',
      summary: '仕事中の事故や、納品した物の欠陥による損害賠償に備える補償がついたサービス。請求書を早く現金にする機能は、手数料がかかります。',
      cta: '補償の内容を見る',
      offer: 'freenance',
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
