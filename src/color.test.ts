import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/** 配色の決まり（docs/design.md「色の根拠」）を、数字で守る */
const css = readFileSync(path.resolve(__dirname, 'styles/base.css'), 'utf8');
const token = (name: string): string => {
  const hex = css.match(new RegExp(`--${name}: (#[0-9a-f]{6})`))?.[1];
  if (!hex) throw new Error(`--${name} がありません`);
  return hex;
};
type Rgb = [number, number, number];
const linear = (hex: string): Rgb => [1, 3, 5].map((i) => {
  const x = parseInt(hex.slice(i, i + 2), 16) / 255;
  return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
}) as Rgb;
const luminance = ([r, g, b]: Rgb) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(linear(token(a))), luminance(linear(token(b)))].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
/** 色の見え方の型ごとの変換（Machado ほか 2009、程度がいちばん強い場合） */
const VISION: Record<string, readonly Rgb[]> = {
  一般: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
  '1型': [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  '2型': [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  '3型': [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
};
const oklab = ([r, g, b]: Rgb): Rgb => {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
const seen = (name: string, type: string): Rgb => {
  const c = linear(token(name));
  return oklab(VISION[type].map((row) => Math.min(1, Math.max(0, row[0] * c[0] + row[1] * c[1] + row[2] * c[2]))) as Rgb);
};

describe('配色', () => {
  it('文字は、置かれる地との明るさの差が4.5以上ある', () => {
    const pairs: [string, string][] = [
      ['ink', 'desk'], ['ink-soft', 'desk'], ['ink-soft', 'band-tint'], ['ink-faint', 'desk'], ['ink-faint', 'paper'], ['ai', 'desk'], ['ai', 'band-tint'], ['ai', 'ai-tint'],
      ['paper', 'ai'], ['paper', 'mat'], ['paper', 'mat-deep'], ['mat-soft', 'mat'], ['mat-soft', 'mat-deep'], ['ink', 'gold'], ['ink', 'gold-deep'], ['ink', 'gold-press'], ['gold', 'mat'], ['ink', 'ai-tint'], ['ink', 'ai-press'], ['hint', 'paper'], ['ink', 'step-2'], ['ink', 'step-3'], ['paper', 'step-4'], ['paper', 'nibi'], ['shu', 'paper'], ['shu', 'desk'], ['shu', 'shu-tint'],
    ];
    for (const [text, ground] of pairs) expect(contrast(text, ground), `${text} / ${ground}`).toBeGreaterThanOrEqual(4.5);
  });
  it('図の色は、白い紙との差が3以上ある', () => {
    for (const name of ['ai', 'tsuchi', 'mizu', 'nibi']) expect(contrast(name, 'paper'), name).toBeGreaterThanOrEqual(3);
  });
  it('入力欄の枠は、地との差が3以上ある', () => {
    for (const ground of ['paper', 'desk']) expect(contrast('field', ground), ground).toBeGreaterThanOrEqual(3);
  });
  it('青の面は、紺・濃い青・青の順に明るく、段がはっきり分かれる', () => {
    const [deep, mat, ai] = ['mat-deep', 'mat', 'ai'].map((name) => oklab(linear(token(name)))[0]);
    expect(mat - deep).toBeGreaterThan(0.07);
    expect(ai - mat).toBeGreaterThan(0.07);
  });
  it('手取り・税金・社会保険は、どの色の見え方でも見分けられ、この順に明るくなる', () => {
    const parts = ['ai', 'tsuchi', 'mizu'];
    for (const type of Object.keys(VISION)) {
      const colors = parts.map((p) => seen(p, type));
      for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) expect(Math.hypot(...colors[i].map((v, k) => v - colors[j][k])), `${type} ${parts[i]}-${parts[j]}`).toBeGreaterThan(0.15);
    }
    const lightness = parts.map((p) => oklab(linear(token(p)))[0]);
    expect(lightness[1] - lightness[0]).toBeGreaterThan(0.06);
    expect(lightness[2] - lightness[1]).toBeGreaterThan(0.06);
  });
  it('税金の色と、入力の誤りの赤を混ぜない', () => {
    expect(token('tsuchi')).not.toBe(token('shu'));
  });
});
