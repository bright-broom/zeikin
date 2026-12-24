import { describe, expect, it } from 'vitest';
import { embedHeaders, parseEmbedClients } from './embeds';

const base = { id: 'abc12345', hosts: ['https://example.co.jp'], tools: ['housing-loan'] };
const parse = (...clients: object[]) => parseEmbedClients(JSON.stringify(clients), '2026-12-24');

describe('計算機を置く契約先の設定', () => {
  it('空なら契約先なし', () => expect(parseEmbedClients(undefined, '2026-12-24')).toEqual([]));
  it('正しい設定を読み、期限が過ぎたものを外す', () => {
    expect(parse(base, { ...base, id: 'trial0001', until: '2026-12-24' }, { ...base, id: 'trial0002', until: '2026-12-23' }).map((c) => c.id)).toEqual(['abc12345', 'trial0001']);
  });
  it.each([
    ['短い id', { ...base, id: 'abc' }],
    ['demo は使えない', { ...base, id: 'demo' }],
    ['hosts なし', { ...base, hosts: [] }],
    ['http', { ...base, hosts: ['http://example.co.jp'] }],
    ['パス付き', { ...base, hosts: ['https://example.co.jp/a'] }],
    ['配信の設定を壊す文字', { ...base, hosts: ["https://example.co.jp; script-src *"] }],
    ['PR の入る計算機', { ...base, tools: ['toushi'] }],
    ['色の形', { ...base, color: 'red}' }],
    ['ボタンの行き先', { ...base, cta: { label: '相談', href: 'javascript:alert(1)' } }],
    ['ロゴの行き先', { ...base, logo: { src: 'http://example.co.jp/logo.png', alt: '例' } }],
    ['ロゴの名前なし', { ...base, logo: { src: 'https://example.co.jp/logo.png', alt: '' } }],
  ])('止める：%s', (_, c) => expect(() => parse(c)).toThrow('EMBED_CLIENTS'));
  it('同じ id は止める', () => expect(() => parse(base, base)).toThrow('重なっている'));
  it('ロゴの画像は、置いてあるサイトからだけ読む', () => {
    const headers = embedHeaders({ id: 'abc12345', hosts: ['https://example.co.jp'], tools: ['housing-loan'], logo: { src: 'https://img.example.co.jp/a/logo.png', alt: '例' } });
    expect(headers).toContain("img-src 'self' data: https://img.example.co.jp;");
  });
  it('契約先のサイトにだけ表示を許す', () => {
    expect(embedHeaders({ id: 'abc12345', hosts: ['https://example.co.jp'], tools: ['housing-loan'] })).toContain("frame-ancestors 'self' https://example.co.jp;");
  });
});
