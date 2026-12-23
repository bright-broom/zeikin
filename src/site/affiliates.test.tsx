import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

const load = async (env: Record<string, string> = {}) => {
  vi.resetModules();
  // 実行する環境に本物の計測 URL が入っていても、結果が変わらないようにする
  for (const k of Object.keys(import.meta.env)) if (k.startsWith('VITE_AFF_')) vi.stubEnv(k, '');
  for (const [k, v] of Object.entries(env)) vi.stubEnv(k, v);
  return import('./affiliates');
};

afterEach(() => vi.unstubAllEnvs());

const TRACKED = 'https://asp.example/click?id=TEST';

const A8_TEXT = '自動化でカンタンに書類作成';
const a8Code = (link = 'AAA+BBB+CCC', pixel = link) =>
  `<a href="https://px.a8.net/svt/ejp?a8mat=${link}" rel="nofollow">${A8_TEXT}</a>\n<img border="0" width="1" height="1" src="https://www10.a8.net/0.gif?a8mat=${pixel}" alt="">`;

describe('提携済みの案件を優先する PR 枠', () => {
  it('提携がないときは、元の順番と公式 URL のまま', async () => {
    const m = await load();
    expect(m.hasPartners).toBe(false);
    expect(m.partneredFirst(m.AFFILIATE_OFFERS.freelance)).toEqual(m.AFFILIATE_OFFERS.freelance);
    expect(m.pickOffer('freee', '無料で試す')).toEqual({ offer: 'freee', cta: '無料で試す' });
    expect(m.AFF_URLS.freee).toBe('https://www.freee.co.jp/');
  });

  it('提携済みを先に並べ、残りは元の順のまま', async () => {
    const m = await load({ VITE_AFF_MF_URL: TRACKED });
    expect(m.partneredFirst(m.AFFILIATE_OFFERS.freelance).map((o) => o.offer)).toEqual(['moneyForward', 'freee', 'zeirishi']);
    expect(m.prLink('moneyForward', 'section').href).toBe(TRACKED);
  });

  it('1件だけの枠は、同じ種類の提携済みサービスに入れ替える', async () => {
    const m = await load({ VITE_AFF_MF_URL: TRACKED });
    expect(m.pickOffer('freee', 'freee会計を見る')).toEqual({ offer: 'moneyForward', cta: 'マネーフォワードを見る' });
    // すでに同じ枠に出ているもの、種類の違うものには入れ替えない
    expect(m.pickOffer('freee', 'freee会計を見る', ['moneyForward']).offer).toBe('freee');
    expect(m.pickOffer('zeirishi', '相談').offer).toBe('zeirishi');
  });

  it('https の URL でない値は未提携として扱う。以前の環境変数の名前も読む', async () => {
    const m = await load({ VITE_AFF_FREEE_URL: '後で入れる', VITE_AFF_FP_URL: TRACKED });
    expect(m.isPartnered('freee')).toBe(false);
    expect(m.AFF_URLS.freee).toBe('https://www.freee.co.jp/');
    expect(m.AFF_URLS.fpConsult).toBe(TRACKED);
  });
});

describe('A8.net の広告コード', () => {
  it('文言・リンク先・計測用の画像をコードのまま出し、PR の属性を足す', async () => {
    const m = await load({ VITE_AFF_MF_URL: a8Code() });
    const { PrAnchor } = await import('./PrAnchor');
    const html = renderToStaticMarkup(<PrAnchor offer="moneyForward" placement="section" cta="詳細を見る" />);
    expect(m.isPartnered('moneyForward')).toBe(true);
    expect(html).toContain('href="https://px.a8.net/svt/ejp?a8mat=AAA+BBB+CCC"');
    expect(html).toContain(`>${A8_TEXT}</a>`);
    expect(html).not.toContain('詳細を見る');
    expect(html).toContain('rel="nofollow sponsored noopener noreferrer"');
    expect(html).toContain('data-offer="moneyForward"');
    expect(html).toMatch(/<img border="0" width="1" height="1" alt="" src="https:\/\/www10\.a8\.net\/0\.gif\?a8mat=AAA\+BBB\+CCC"/);
  });

  it('改行のない1行のコードも読める', async () => {
    const m = await load();
    expect(m.parseA8Code(a8Code().replace('\n', ''))?.text).toBe(A8_TEXT);
  });

  it('URL だけ、番号の食い違い、別サイトへのリンクは使わず、公式 URL のままにする', async () => {
    for (const bad of [
      'https://px.a8.net/svt/ejp?a8mat=AAA',
      a8Code('AAA', 'BBB'),
      a8Code().replace('px.a8.net', 'example.com'),
      a8Code().replace('<img', '<script>x</script><img'),
    ]) {
      const m = await load({ VITE_AFF_MF_URL: bad });
      expect(m.isPartnered('moneyForward')).toBe(false);
      expect(m.AFF_URLS.moneyForward).toBe('https://biz.moneyforward.com/tax_return/');
    }
  });
});
