import type { TaxToolId } from '@domain/taxes';

/*
 * 計算機を契約先のサイトに置くための設定。
 * リポジトリは公開しているので、契約先の名前やドメインはここに書かない。
 * Cloudflare Pages の本番の環境変数 EMBED_CLIENTS（JSON の配列）から、ビルドのときに読む。
 */

/** 置ける計算機。広告（PR）が中に入るもの（株・新NISA など）は含めない */
export const EMBED_TOOLS = {
  shienkin: '就業者負担軽減支援金',
  'change-2027': '2027年の手取りの変化',
  tenshoku: '転職後の手取り',
  gensen: '源泉徴収票の読み取り',
  'home-budget': '手取りから考える住宅ローン',
  'deposit-interest': '預金の利息',
  'housing-loan': '住宅ローン控除',
  'fudosan-shutokuzei': '不動産取得税',
  'toroku-menkyozei': '登録免許税',
  koteishisanzei: '固定資産税',
  'filing-check': '確定申告が必要かの判定',
  medical: '医療費控除',
  ideco: 'iDeCoの節税額',
  taishokukin: '退職金の税金',
  sozokuzei: '相続税',
  zoyozei: '贈与税',
  shohizei: '消費税',
  inshizei: '印紙税',
} as const satisfies Partial<Record<TaxToolId, string>>;

export type EmbedToolId = keyof typeof EMBED_TOOLS;

export interface EmbedClient {
  /** URL に入る番号。推測されにくい英数字にする */
  id: string;
  /** 表示を許すサイト（https://example.co.jp の形）。ほかのサイトに貼られても表示されない */
  hosts: string[];
  tools: EmbedToolId[];
  /** ボタンや数字の色（#rrggbb）。省くと ZEIKIN の色 */
  color?: string;
  /** 計算機の上に出す契約先のロゴ。契約先のサイトにある画像の URL と、読み上げ用の名前 */
  logo?: { src: string; alt: string };
  /** 計算機の下に置く、契約先への相談ボタン */
  cta?: { label: string; href: string };
  /** 「提供：ZEIKIN」を出すか。省くと出す */
  credit?: boolean;
  /** 最後に表示する日（日本時間の YYYY-MM-DD）。翌日から自動で消える（public/embed-frame.js）。試用で使う */
  until?: string;
}

/** ZEIKIN の中で見本を見せるための設定。ZEIKIN 以外のサイトには表示されない */
export const DEMO_CLIENT: EmbedClient = { id: 'demo', hosts: [], tools: ['housing-loan', 'tenshoku', 'filing-check'] };

const fail = (id: unknown, why: string): never => {
  throw new Error(`EMBED_CLIENTS の ${String(id)}：${why}`);
};

const isHttps = (value: unknown): value is string => typeof value === 'string' && /^https:\/\/[^\s"'<>;,]+$/.test(value);

/** 環境変数の中身を確かめて返す。HTML と配信の設定に入るので、形が違うものは止める */
export const parseEmbedClients = (raw: string | undefined, today: string): EmbedClient[] => {
  if (!raw?.trim()) return [];
  const list: unknown = JSON.parse(raw);
  if (!Array.isArray(list)) throw new Error('EMBED_CLIENTS は配列で書く');
  const seen = new Set<string>([DEMO_CLIENT.id]);
  return (list as EmbedClient[])
    .map((c) => {
      if (typeof c.id !== 'string' || !/^[a-z0-9]{8,32}$/.test(c.id)) fail(c.id, 'id は小文字の英数字8〜32文字');
      if (seen.has(c.id)) fail(c.id, 'id が重なっている');
      seen.add(c.id);
      if (!Array.isArray(c.hosts) || c.hosts.length === 0 || !c.hosts.every((h) => isHttps(h) && new URL(h).origin === h)) fail(c.id, 'hosts は https://example.co.jp の形で1つ以上');
      if (!Array.isArray(c.tools) || c.tools.length === 0 || !c.tools.every((t) => Object.keys(EMBED_TOOLS).includes(t))) fail(c.id, 'tools に置けない計算機がある');
      if (c.color !== undefined && !/^#[0-9a-fA-F]{6}$/.test(c.color)) fail(c.id, 'color は #rrggbb');
      if (c.cta !== undefined && (typeof c.cta.label !== 'string' || !c.cta.label || !isHttps(c.cta.href))) fail(c.id, 'cta は label と https の href');
      if (c.logo !== undefined && (typeof c.logo.alt !== 'string' || !c.logo.alt || !isHttps(c.logo.src))) fail(c.id, 'logo は https の src と alt');
      if (c.until !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(c.until)) fail(c.id, 'until は YYYY-MM-DD');
      return c;
    })
    .filter((c) => !c.until || c.until >= today);
};

export const embedPath = (id: string, tool: EmbedToolId) => `/embed/${id}/${tool}/`;

/** 契約先ごとの配信の設定（_headers）。表示してよいサイトだけを frame-ancestors に入れる */
export const embedHeaders = (client: EmbedClient): string =>
  [
    `/embed/${client.id}/*`,
    '  ! X-Frame-Options',
    '  ! Content-Security-Policy',
    '  Cross-Origin-Resource-Policy: cross-origin',
    `  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:${client.logo ? ` ${new URL(client.logo.src).origin}` : ''}; font-src 'self'; connect-src 'self'; frame-ancestors ${["'self'", ...client.hosts].join(' ')}; base-uri 'self'; object-src 'none'; form-action 'none'; upgrade-insecure-requests`,
    '  X-Robots-Tag: noindex',
    '',
  ].join('\n');
