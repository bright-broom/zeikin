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
    expect(m.partneredFirst(m.AFFILIATE_OFFERS.freelance).map((o) => o.offer)).toEqual(['moneyForward', 'yayoi', 'zeirishi']);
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

  it('バナーのコードは、画像の大きさと行き先を変えずに出す', async () => {
    const banner = (pixel = 'AAA+BBB') =>
      `<a href="https://px.a8.net/svt/ejp?a8mat=AAA+BBB" rel="nofollow">\n<img border="0" width="300" height="250" alt="" src="https://www24.a8.net/svt/bgt?aid=1&wid=001&eno=01&mid=s001&mc=1"></a>\n<img border="0" width="1" height="1" src="https://www19.a8.net/0.gif?a8mat=${pixel}" alt="">`;
    const m = await load({ VITE_AFF_SUUMO_SURVEY_URL: banner() });
    const { PrAnchor } = await import('./PrAnchor');
    const html = renderToStaticMarkup(<PrAnchor offer="suumoSurvey" placement="section" cta="アンケート（PR）" />);
    expect(html).toContain('href="https://px.a8.net/svt/ejp?a8mat=AAA+BBB"');
    expect(html).toContain('rel="nofollow sponsored noopener noreferrer"');
    expect(html).toContain('aria-label="アンケート（PR）"');
    expect(html).toContain('width="300" height="250" alt="" src="https://www24.a8.net/svt/bgt?aid=1&amp;wid=001&amp;eno=01&amp;mid=s001&amp;mc=1"');
    expect(html).toContain('src="https://www19.a8.net/0.gif?a8mat=AAA+BBB"');
    expect(m.parseA8Code(banner('CCC'))).toBeUndefined();
    expect((await load()).isShown('suumoSurvey')).toBe(false);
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

describe('楽天アフィリエイトのリンク', () => {
  const SEARCH = 'https://search.rakuten.co.jp/search/event/%E3%81%B5%E3%82%8B%E3%81%95%E3%81%A8%E7%B4%8D%E7%A8%8E/?ev=40';
  const issued = (page: string) => `https://hb.afl.rakuten.co.jp/hgc/test.test/?pc=${encodeURIComponent(page)}&link_type=text&ut=TEST`;
  const TOP = issued('https://event.rakuten.co.jp/furusato/');
  const env = {
    VITE_AFF_FURUSATO_URL: [
      TOP,
      issued('https://event.rakuten.co.jp/furusato/ranking/rice/'),
      issued(`${SEARCH}&max=5000`),
      issued(`${SEARCH}&max=10000&min=5001`),
      issued(`${SEARCH}&max=20000&min=10001`),
    ].join(' '),
  };

  it('a タグは発行された形のままにし、見た目と計測の属性は外側に付ける', async () => {
    const m = await load(env);
    const { PrAnchor } = await import('./PrAnchor');
    expect(m.AFF_URLS.rakutenFurusato).toBe(TOP);
    const html = renderToStaticMarkup(<PrAnchor offer="rakutenFurusato" placement="section" cta="公式サイトを見る" />);
    expect(html).toContain(
      `<a href="${TOP.replace(/&/g, '&amp;')}" target="_blank" rel="nofollow sponsored noopener" style="word-wrap:break-word">楽天ふるさと納税を見る</a>`,
    );
    expect(html).toMatch(/^<span class="affiliate__cta rakuten-link" data-offer="rakutenFurusato"/);
  });

  it('残りの額に収まる帯だけを出し、発行していない行き先は出さない', async () => {
    const m = await load(env);
    const labels = (left: number) => m.rakutenBands(left).map((b) => b.label);
    expect(labels(4_000)).toEqual([]);
    expect(labels(12_000)).toEqual(['5,000円まで', '5,001〜10,000円']);
    expect(labels(29_999)).toEqual(['5,001〜10,000円', '10,001〜20,000円']);
    expect(labels(80_000)).toEqual(['5,001〜10,000円']);
    expect(m.rakutenGenres().map((g) => g.label)).toEqual(['米・雑穀ランキング']);
  });

  it('楽天カードも、案件の名前と計測の属性を取り違えずに出す', async () => {
    await load({ VITE_AFF_HIGH_REWARD_CARD_URL: issued('https://www.rakuten-card.co.jp/') });
    const { PrAnchor } = await import('./PrAnchor');
    const html = renderToStaticMarkup(<PrAnchor offer="highRewardCard" placement="section" cta="公式サイトを見る" />);
    expect(html).toContain('>楽天カードを見る</a>');
    expect(html).toContain('data-offer="highRewardCard" data-genre="card"');
  });

  it('リンクが1本だけでも、これまでどおり動く', async () => {
    const m = await load({ VITE_AFF_FURUSATO_URL: TOP });
    expect(m.isPartnered('rakutenFurusato')).toBe(true);
    expect(m.rakutenGenres()).toEqual([]);
  });
});
