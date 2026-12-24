import { describe, expect, it } from 'vitest';
import { getCategorySummaries, getTaxCatalogStats, JAPAN_TAXES } from './catalog';
import { TAX_DETAILS } from './details';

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
    expect(stats.active + stats.suspended + stats.abolished).toBe(stats.total);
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

  it('2026年の改正が反映されている', () => {
    const rate = (slug: string) => JAPAN_TAXES.find((t) => t.slug === slug)!.rateSummary;
    expect(rate('kokusai-kanko-ryokakuzei')).toContain('3,000円');
    expect(rate('kokuki-nenryozei')).toContain('15,000円');
    expect(rate('shuryozei')).toContain('5,500円〜16,500円');
    expect(JAPAN_TAXES.filter((t) => t.status === 'abolished').map((t) => t.slug)).toEqual(['jidoshazei-kankyoseinowari', 'keijidoshazei-kankyoseinowari']);
  });

  it('すべての税目に、公式の出典と短い答えがある', () => {
    expect(Object.keys(TAX_DETAILS).sort()).toEqual(JAPAN_TAXES.map((t) => t.slug).sort());
    for (const [slug, d] of Object.entries(TAX_DETAILS)) {
      expect(d.source.length, slug).toBeGreaterThan(0);
      for (const { href } of d.source) expect(href, slug).toMatch(/^https:\/\/www\.(soumu|mof|nta|mlit)\.go\.jp|^https:\/\/www\.tax\.metro\.tokyo\.lg\.jp/);
      if (!['shotokuzei', 'hojinzei', 'shuzei', 'tabakozei'].includes(slug)) expect(d.lead.length, slug).toBeGreaterThan(30);
    }
  });
});
