import { describe, expect, it } from 'vitest';
import { getCategorySummaries, getTaxCatalogStats, JAPAN_TAXES } from './catalog';

describe('日本のすべての税金目録（catalog.ts）', () => {
  it('slug が重複していない', () => {
    const slugs = JAPAN_TAXES.map((t) => t.slug);
    expect(new Set(slugs).size).toBe(JAPAN_TAXES.length);
  });

  it('すべての税目に必須情報が入っている', () => {
    for (const tax of JAPAN_TAXES) {
      expect(tax.name.length).toBeGreaterThan(0);
      expect(tax.kana.length).toBeGreaterThan(0);
      expect(tax.summary.length).toBeGreaterThan(0);
      expect(tax.rateSummary.length).toBeGreaterThan(0);
      expect(tax.scenes.length).toBeGreaterThan(0);
    }
  });

  it('集計の合計が全税目数と一致する', () => {
    const stats = getTaxCatalogStats();
    expect(stats.active + stats.suspended).toBe(stats.total);
    expect(stats.byAuthority.national + stats.byAuthority.prefectural + stats.byAuthority.municipal).toBe(stats.total);
    expect(
      stats.byCategory.income + stats.byCategory.asset + stats.byCategory.consumption + stats.byCategory.other,
    ).toBe(stats.total);
  });

  it('区分別サマリーの件数合計が全税目数と一致し、代表税目が含まれる', () => {
    const summaries = getCategorySummaries();
    expect(summaries).toHaveLength(4);
    expect(summaries.reduce((sum, s) => sum + s.count, 0)).toBe(JAPAN_TAXES.length);
    for (const row of summaries) {
      expect(row.featured.length).toBeGreaterThan(0);
    }
  });
});
