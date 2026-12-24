import { describe, expect, it } from 'vitest';
import { calculateCorporateTax } from './corporate';
import { liquorTax, TOBACCO_STAGES, tobaccoPackTax } from './excise';

describe('法人税', () => {
  it('中小法人の所得1,000万円は 120万円＋46.4万円', () => {
    expect(calculateCorporateTax(10_000_000)).toEqual({ corporate: 1_664_000, local: 171_300, defense: 0, total: 1_835_300 });
  });
  it('大きい法人は全額 23.2%', () => expect(calculateCorporateTax(10_000_000, false).corporate).toBe(2_320_000));
  it('防衛特別法人税は、中小法人なら所得が約2,438万円を超えるとかかる', () => {
    expect(calculateCorporateTax(24_370_000).defense).toBe(0);
    expect(calculateCorporateTax(24_500_000).defense).toBeGreaterThan(0);
  });
  it('所得が年10億円を超えると、800万円以下の部分も17%', () => {
    expect(calculateCorporateTax(1_000_001_000).corporate - calculateCorporateTax(1_000_000_000).corporate).toBe(160_200);
  });
  it('赤字なら国税はかからない', () => expect(calculateCorporateTax(-1).total).toBe(0));
});

describe('酒税とたばこ税', () => {
  it('350ml缶のビールは54.25円、缶チューハイは35円', () => {
    expect(liquorTax('beer', 350)).toBe(54.25);
    expect(liquorTax('sparkling', 350, 5)).toBe(35);
  });
  it('焼酎とウイスキーは度数で上がる', () => {
    expect(liquorTax('shochu', 1_800, 25)).toBe(450);
    expect(liquorTax('shochu', 1_800, 20)).toBe(360);
    expect(liquorTax('whisky', 700, 40)).toBe(280);
    expect(liquorTax('whisky', 700, 37)).toBe(259);
    expect(liquorTax('liqueur', 720, 14)).toBe(100.8);
  });
  it('たばこ1箱の税は304.88円から334.88円まで上がる', () => {
    expect(TOBACCO_STAGES.map((s) => tobaccoPackTax(s.national))).toEqual([304.88, 314.88, 324.88, 334.88]);
  });
});
