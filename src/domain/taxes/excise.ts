/*
 * 酒税とたばこ税。どちらも値段ではなく、量や本数で決まる。
 * 酒税：国税庁「酒税率一覧表（令和8年10月1日〜）」。たばこ税：国税庁「たばこ税の手持品課税の概要」。
 */

export type LiquorKind = 'beer' | 'sparkling' | 'brewed' | 'shochu' | 'whisky' | 'liqueur' | 'mirin';

/**
 * 1キロリットルあたりの酒税（円）。abv はアルコール分（度）。
 * sparkling はビール・発泡酒以外で発泡性のある 11度未満の酒（缶チューハイなど）。shochu などは 13度以上の酒を前提にする
 */
export const liquorTaxPerKl = (kind: LiquorKind, abv = 0): number => {
  switch (kind) {
    case 'beer':
      return 155_000;
    case 'sparkling':
    case 'brewed':
      return 100_000;
    case 'shochu':
      return 200_000 + (abv >= 21 ? (Math.floor(abv) - 20) * 10_000 : 0);
    case 'whisky':
      return 370_000 + (abv >= 38 ? (Math.floor(abv) - 37) * 10_000 : 0);
    case 'liqueur':
      return 120_000 + (abv >= 13 ? (Math.floor(abv) - 12) * 10_000 : 0);
    case 'mirin':
      return 20_000;
  }
};

/** 容器1本分の酒税（円。小数第2位まで） */
export const liquorTax = (kind: LiquorKind, ml: number, abv = 0): number => Math.round((liquorTaxPerKl(kind, abv) * ml) / 10_000) / 100;

/** たばこにかかる4つの税（1,000本あたり） */
export const TOBACCO_LOCAL = { special: 820, prefectural: 1_070, municipal: 6_552 } as const;

export const TOBACCO_STAGES = [
  { from: '2027年3月まで', national: 6_802 },
  { from: '2027年4月から', national: 7_302 },
  { from: '2028年4月から', national: 7_802 },
  { from: '2029年4月から', national: 8_302 },
] as const;

/** 20本入り1箱のたばこ税の合計（消費税を除く。円） */
export const tobaccoPackTax = (national: number): number =>
  ((national + TOBACCO_LOCAL.special + TOBACCO_LOCAL.prefectural + TOBACCO_LOCAL.municipal) * 20) / 1_000;
