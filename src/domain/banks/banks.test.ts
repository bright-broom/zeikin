import { describe, expect, it } from 'vitest';
import { applyNext, BANKS, BANKS_CHECKED, BANKS_NAME_ONLY, bankStats, depositInterest } from '.';
import type { Bank } from '.';

describe('銀行の一覧', () => {
  it('金融庁の免許一覧と同じ数（都市4・信託13・その他19・地銀61・第二地銀34・埼玉りそな）', () => {
    expect(BANKS.length + BANKS_NAME_ONLY.length).toBe(4 + 13 + 19 + 61 + 34 + 1);
    const names = [...BANKS.map((b) => b.name), ...BANKS_NAME_ONLY];
    expect(new Set(names).size).toBe(names.length);
  });

  it('金利は現実的な範囲で、日付は確認日より後にならない', () => {
    for (const b of BANKS) {
      for (const r of [b.ordinary, b.fixed1y]) if (r !== null) expect(r).toBeGreaterThan(0.3);
      for (const r of [b.ordinary, b.fixed1y]) if (r !== null) expect(r).toBeLessThan(3);
      if (b.asOf) expect(b.asOf).toMatch(/^20\d\d-\d\d-\d\d$/);
      expect(b.url).toMatch(/^https:\/\//);
      if (b.next) {
        expect(b.next.from > BANKS_CHECKED).toBe(true);
        expect(b.next.ordinary).toBeGreaterThan(b.ordinary ?? 0);
      }
    }
    expect(bankStats().withOrdinary).toBeGreaterThan(80);
  });
});

describe('発表済みの次の金利', () => {
  const bank: Bank = { name: '例', group: 'net', pref: '東京都', url: 'https://example.com', ordinary: 0.5, fixed1y: 0.7, asOf: '2026-12-01', next: { from: '2027-02-01', ordinary: 0.6, url: 'https://example.com' } };
  it('始まる日の前は予定のまま、当日から新しい金利になる', () => {
    expect(applyNext(bank, '2027-01-31')).toBe(bank);
    expect(applyNext(bank, '2027-02-01')).toMatchObject({ ordinary: 0.6, asOf: '2027-02-01', next: undefined });
  });
});

describe('預金の利息', () => {
  it('公表されている計算例と合う', () => {
    // 楽天銀行の例：100万円・年0.5%・1年 → 5,000円、税引後の利率0.398%
    expect(depositInterest(1_000_000, 0.5, 1)).toEqual({ gross: 5000, nationalTax: 765, localTax: 250, net: 3985 });
    // ドコモSMTBネット銀行の例：100万円・年1.2%・1年 → 税引前12,000円、税2,437円、税引後9,563円
    expect(depositInterest(1_000_000, 1.2, 1).net).toBe(9563);
  });

  it('半年複利は単利より多く、0円や0%では0になる', () => {
    expect(depositInterest(1_000_000, 1, 5, true).gross).toBe(51_140);
    expect(depositInterest(1_000_000, 1, 5).gross).toBe(50_000);
    expect(depositInterest(0, 1, 5).net).toBe(0);
  });
});
