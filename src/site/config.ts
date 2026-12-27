/*
 * サイト全体の設定。独自ドメインに移ったら、Cloudflare Pages の環境変数 VITE_SITE_URL を変えるだけでよい
 * （canonical・OGP・サイトマップ・構造化データ・アプリから共有するリンクがすべてこれを使う）。
 */
export const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://zeikin.brightbroom.dpdns.org').replace(/\/$/, '');

export const SITE_NAME = 'ZEIKIN';

/** 問い合わせ先。App Store の審査ではサポートページに連絡先が要る。空のあいだはサポートページに出さない */
export const CONTACT_EMAIL: string = import.meta.env.VITE_CONTACT_EMAIL || '';

/** App Store のアプリのページ。公開されたら環境変数 VITE_APP_STORE_URL に入れると、各ページに案内が出る */
export const APP_STORE_URL: string = import.meta.env.VITE_APP_STORE_URL || '';

/** App Store の App ID（数字）。入れると Safari でアプリの案内の帯（スマートバナー）が出る */
export const APP_STORE_ID: string = import.meta.env.VITE_APP_STORE_ID || '';

/** Google AdSense のパブリッシャー ID（例: ca-pub-xxxxxxxxxxxxxxxx）。空のあいだは外部スクリプトを読み込まない */
export const ADSENSE_CLIENT: string = import.meta.env.VITE_ADSENSE_CLIENT || '';

/** Cloudflare Web Analytics トークン（Cookie不要の無料アクセス解析）。空のあいだは読み込まない */
export const CF_ANALYTICS_TOKEN: string = import.meta.env.VITE_CF_ANALYTICS_TOKEN || '';

/** Google Analytics 4 測定 ID（例: G-XXXXXXXXXX）。空のあいだは読み込まない */
export const GA4_ID: string = import.meta.env.VITE_GA4_ID || '';

/** Google AdSense のディスプレイ広告スロット ID（任意）。未設定時は枠を出さない */
export const ADSENSE_SLOT: string = import.meta.env.VITE_ADSENSE_SLOT || '';

/** Google Search Console 所有権確認メタタグの値（任意） */
export const GSC_VERIFICATION: string = import.meta.env.VITE_GSC_VERIFICATION || '';

/** Bing Webmaster Tools 所有権確認メタタグの値（任意） */
export const BING_VERIFICATION: string = import.meta.env.VITE_BING_VERIFICATION || '';

export const absoluteUrl = (path: string) => `${SITE_URL}${path}`;
