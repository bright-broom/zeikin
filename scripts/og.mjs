/*
 * ページ別の OGP 画像（1200×630 の PNG）を作る。scripts/prerender.mjs から呼ぶ。
 * satori で SVG にし、resvg で PNG にする。書体は同梱の BIZ UDPゴシック（@fontsource の woff を字の範囲ごとに読む）。
 * 見た目は public/og.png と同じ帳票の形（1px の罫線、影・グラデーションなし）。
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

const W = 1200;
const H = 630;
const C = {
  bg: '#0b3f35',
  paper: '#ffffff',
  ink: '#14231f',
  muted: '#465650',
  rule: '#14231f',
  takeHome: '#0d6250',
  tax: '#c93a2b',
  insurance: '#dc9a1e',
};

/**
 * 書体は字の範囲（unicode-range）ごとに分かれた woff。画像に出る字を含む範囲だけを読む（全部を読むと 1枚が数百ミリ秒かかる）。
 * satori は同じ名前の書体を 1つにまとめてしまうため、範囲ごとに名前を分けて fontFamily に並べる。
 */
let slicesCache;
const loadSlices = (root) => {
  if (slicesCache) return slicesCache;
  const base = join(root, 'node_modules/@fontsource/biz-udpgothic');
  const css = readFileSync(join(base, '400.css'), 'utf8');
  const slices = [];
  for (const block of css.split('@font-face').slice(1)) {
    const file = block.match(/url\(\.\/files\/(biz-udpgothic-[^)]+?)-400-normal\.woff2\)/)?.[1];
    const range = block.match(/unicode-range:\s*([^;]+);/)?.[1];
    if (!file || !range) continue;
    const ranges = range.split(',').map((r) => {
      const [a, b] = r.trim().replace(/^U\+/i, '').split('-');
      const from = parseInt(a.replace(/\?/g, '0'), 16);
      const to = b ? parseInt(b, 16) : parseInt(a.replace(/\?/g, 'f'), 16);
      return [from, to];
    });
    const read = (w) => readFileSync(join(base, 'files', `${file}-${w}-normal.woff`));
    slices.push({ name: `Z-${file.replace('biz-udpgothic-', '')}`, ranges, data: { 400: read(400), 700: read(700) } });
  }
  // latin を先に置くと英数字は latin の字形になる
  slices.sort((a, b) => (a.name === 'Z-latin' ? -1 : b.name === 'Z-latin' ? 1 : 0));
  slicesCache = slices;
  return slices;
};

const fontsFor = (text, root) => {
  const cps = [...new Set([...text].map((c) => c.codePointAt(0)))];
  const used = loadSlices(root).filter((s) => s.name === 'Z-latin' || cps.some((cp) => s.ranges.some(([a, b]) => cp >= a && cp <= b)));
  return {
    family: used.map((s) => s.name).join(', '),
    fonts: used.flatMap((s) => [400, 700].map((weight) => ({ name: s.name, data: s.data[weight], weight, style: 'normal' }))),
  };
};

const h = (type, style, children) => ({ type, props: { style, children } });

const titleSize = (text) => (text.length <= 12 ? 64 : text.length <= 17 ? 54 : text.length <= 22 ? 46 : 38);

/**
 * @param {{kicker: string, title: string, figure?: string, figureLabel?: string, note?: string,
 *   bar?: {takeHome: number, tax: number, insurance: number}}} og
 */
const tree = (og, family) => {
  const body = [
    h('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', paddingBottom: 18, borderBottom: `3px solid ${C.rule}` }, [
      h('div', { fontSize: 38, fontWeight: 700, color: C.ink, letterSpacing: '0.02em' }, 'ZEIKIN'),
      h('div', { fontSize: 22, color: C.muted }, og.kicker),
    ]),
    h('div', { display: 'flex', flexWrap: 'wrap', fontSize: titleSize(og.title), fontWeight: 700, color: C.ink, marginTop: 30, lineHeight: 1.25 }, og.title),
  ];
  if (og.figure) {
    body.push(
      h('div', { display: 'flex', flexDirection: 'column', marginTop: 20 }, [
        h('div', { fontSize: 24, color: C.muted }, og.figureLabel ?? ''),
        h('div', { fontSize: 72, fontWeight: 700, color: C.takeHome, lineHeight: 1.1 }, og.figure),
      ]),
    );
  }
  if (og.note) body.push(h('div', { display: 'flex', fontSize: 22, color: C.muted, marginTop: og.figure ? 6 : 20 }, og.note));
  if (!og.bar && og.site) {
    body.push(
      h('div', { display: 'flex', marginTop: 'auto', paddingTop: 16, borderTop: `1px solid ${C.rule}`, fontSize: 20, color: C.muted }, og.site),
    );
  }
  if (og.bar) {
    const { takeHome, tax, insurance } = og.bar;
    const total = takeHome + tax + insurance || 1;
    const seg = (v, color) => h('div', { width: `${(v / total) * 100}%`, height: '100%', backgroundColor: color }, '');
    body.push(
      h('div', { display: 'flex', marginTop: 'auto', flexDirection: 'column' }, [
        h('div', { display: 'flex', height: 30, border: `1px solid ${C.rule}` }, [seg(takeHome, C.takeHome), seg(tax, C.tax), seg(insurance, C.insurance)]),
        h('div', { display: 'flex', marginTop: 14, fontSize: 20, color: C.muted }, [
          ['手取り', C.takeHome, takeHome],
          ['税金', C.tax, tax],
          ['社会保険', C.insurance, insurance],
        ].map(([label, color, v]) =>
          h('div', { display: 'flex', alignItems: 'center', marginRight: 34 }, [
            h('div', { width: 18, height: 18, backgroundColor: color, marginRight: 10 }, ''),
            `${label} ${Math.round((v / total) * 100)}%`,
          ]),
        )),
      ]),
    );
  }
  return h('div', { width: W, height: H, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg, fontFamily: family }, [
    h('div', { display: 'flex', flexDirection: 'column', width: W - 140 - 128 - 4, height: H - 120 - 98 - 4, backgroundColor: C.paper, border: `2px solid ${C.rule}`, borderRadius: 4, padding: '52px 64px 46px' }, body),
  ]);
};

export const renderOg = async (og, root) => {
  const text = [og.kicker, og.title, og.figure, og.figureLabel, og.note, og.site, 'ZEIKIN手取り税金社会保険% '].join('');
  const { family, fonts } = fontsFor(text, root);
  const svg = await satori(tree(og, family), { width: W, height: H, fonts });
  // 文字は satori が図形にしているので、resvg にシステムの書体を探させない（探すと 1枚ごとに数百ミリ秒かかる）
  return new Resvg(svg, { fitTo: { mode: 'width', value: W }, font: { loadSystemFonts: false } }).render().asPng();
};
