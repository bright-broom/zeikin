import type { ReactNode } from 'react';
import type { TaxToolId } from '@domain/taxes';
import type { ConditionInputs } from '@features/tax-calculator';
import type { WorldTool } from '@features/world-tools';

/** ページ別の OGP 画像（scripts/og.mjs が 1200×630 の PNG にする） */
export interface OgSpec {
  /** 右上の小さな見出し */
  kicker: string;
  title: string;
  figure?: string;
  figureLabel?: string;
  note?: string;
  /** 手取り・税金・社会保険の割合の帯 */
  bar?: { takeHome: number; tax: number; insurance: number };
}

export interface PageSpec {
  path: string;
  /** OGP 画像の中身。省くとタイトルから作る（日本語・英語・ポルトガル語のページ） */
  og?: OgSpec;
  lang?: 'ja' | 'en' | 'zh-Hans' | 'ko' | 'vi' | 'pt';
  alternates?: { ja: string; en: string; 'zh-Hans'?: string; ko?: string; vi?: string; pt?: string };
  title: string;
  description: string;
  /** 構造化データ（JSON-LD） */
  jsonLd: object[];
  top: ReactNode;
  bottom: ReactNode;
  /** 計算機を置くページは、その初期値 */
  app?: ConditionInputs;
  /** 計算機で主役にする結果。省くと給与明細 */
  focus?: 'furusato';
  /** 日本のすべての税金一覧（インタラクティブ絞り込み）を置くページ */
  catalog?: boolean;
  /** 個別の税金計算機を置くページ */
  tool?: TaxToolId;
  /** 条件別の節税診断を置くページ */
  diagnosis?: boolean;
  /** 状況別ナビ（質問に答えて、することを確かめる）を置くページ */
  navi?: boolean;
  /** 日本語以外の計算機と、脱退一時金の計算機を置くページ */
  world?: WorldTool;
  /** サイトマップでの重み */
  priority: number;
}

export interface TextSources {
  method: string;
  policy: string;
  privacy: string;
  support: string;
}
