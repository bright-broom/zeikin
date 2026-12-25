import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * 保守性を維持するためのアーキテクチャ・品質ガードレール。
 * レイヤー境界・循環依存・CSS マニフェスト整合性・モノリス再発・型回避を機械的に防ぐ。
 */
const srcRoot = path.resolve(__dirname);

const ALIASES: [string, string][] = [
  ['@features/', path.join(srcRoot, 'features') + path.sep],
  ['@domain/', path.join(srcRoot, 'domain') + path.sep],
  ['@utils', path.join(srcRoot, 'utils')],
  ['@constants', path.join(srcRoot, 'constants')],
  ['@icons', path.join(srcRoot, 'icons')],
  ['@/', srcRoot + path.sep],
];

function walk(dir: string, predicate: (name: string) => boolean): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) return walk(p, predicate);
    return predicate(name) ? [p] : [];
  });
}

const sourceFiles = walk(srcRoot, (n) => /\.(ts|tsx)$/.test(n) && !/\.test\.(ts|tsx)$/.test(n));
const rel = (p: string) => path.relative(srcRoot, p).replace(/\\/g, '/');

function extractSpecifiers(code: string): string[] {
  const specs: string[] = [];
  const re = /(?:import|export)\s+(?:type\s+)?(?:[\s\S]*?\s+from\s+)?['"]([^'"]+)['"]/g;
  for (const m of code.matchAll(re)) specs.push(m[1]);
  return specs;
}

function resolveLocal(fromFile: string, spec: string): string | null {
  let base: string | null = null;
  if (spec.startsWith('.')) {
    base = path.resolve(path.dirname(fromFile), spec);
  } else {
    for (const [prefix, target] of ALIASES) {
      if (spec === prefix) {
        base = target;
        break;
      }
      if (spec.startsWith(prefix)) {
        base = target + spec.slice(prefix.length);
        break;
      }
    }
  }
  if (!base) return null;
  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    path.join(base, 'index.ts'),
    path.join(base, 'index.tsx'),
  ];
  for (const c of candidates) {
    if (existsSync(c) && statSync(c).isFile()) return c;
  }
  return null;
}

describe('保守性・アーキテクチャのガードレール', () => {
  it('domain 層は React・UI・features・site 層に依存しない', () => {
    const domainFiles = sourceFiles.filter((f) => rel(f).startsWith('domain/'));
    const violations: string[] = [];
    for (const file of domainFiles) {
      const code = readFileSync(file, 'utf8');
      for (const spec of extractSpecifiers(code)) {
        if (
          spec === 'react' ||
          spec.startsWith('react-') ||
          spec === '@icons' ||
          spec.startsWith('@features') ||
          spec.includes('/features/') ||
          spec.includes('/site/')
        ) {
          violations.push(`${rel(file)} -> ${spec}`);
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it('site/content 配下のドメインページモジュール同士は横に依存しない', () => {
    const sharedBases = new Set(['./types', './shared', './layout']);
    const contentDir = path.join(srcRoot, 'site', 'content');
    const domainPages = readdirSync(contentDir)
      .filter((n) => n.endsWith('.tsx') && !['shared.tsx', 'layout.tsx'].includes(n))
      .map((n) => path.join(contentDir, n));

    const violations: string[] = [];
    for (const file of domainPages) {
      const code = readFileSync(file, 'utf8');
      for (const spec of extractSpecifiers(code)) {
        if (spec.startsWith('./') && !sharedBases.has(spec)) {
          violations.push(`${rel(file)} -> ${spec}`);
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it('src 配下のモジュールに循環依存がない', () => {
    const graph = new Map<string, string[]>();
    for (const file of sourceFiles) {
      const code = readFileSync(file, 'utf8');
      const deps: string[] = [];
      for (const spec of extractSpecifiers(code)) {
        const target = resolveLocal(file, spec);
        if (target && sourceFiles.includes(target)) deps.push(target);
      }
      graph.set(file, deps);
    }

    const state = new Map<string, 'visiting' | 'done'>();
    const cycles: string[] = [];
    const stack: string[] = [];

    function dfs(node: string) {
      state.set(node, 'visiting');
      stack.push(node);
      for (const next of graph.get(node) ?? []) {
        const st = state.get(next);
        if (st === 'visiting') {
          const idx = stack.indexOf(next);
          cycles.push([...stack.slice(idx), next].map(rel).join(' -> '));
        } else if (!st) {
          dfs(next);
        }
      }
      stack.pop();
      state.set(node, 'done');
    }

    for (const file of sourceFiles) {
      if (!state.has(file)) dfs(file);
    }
    expect(cycles).toEqual([]);
  });

  it('src/styles 配下のパーシャル CSS はすべて app.css から読み込まれている', () => {
    const stylesDir = path.join(srcRoot, 'styles');
    const appCss = readFileSync(path.join(stylesDir, 'app.css'), 'utf8');
    const imported = new Set([...appCss.matchAll(/@import\s+['"]\.\/([^'"]+)['"]/g)].map((m) => m[1]));
    const partials = readdirSync(stylesDir).filter((n) => n.endsWith('.css') && n !== 'app.css' && n !== 'fonts.css');
    const orphans = partials.filter((n) => !imported.has(n));
    expect(orphans).toEqual([]);
  });

  it('1ファイルが 1,800 行を超えない（モノリス再発防止）', () => {
    const allFiles = walk(srcRoot, (n) => /\.(ts|tsx|css)$/.test(n) && !/\.test\.(ts|tsx)$/.test(n));
    const oversized = allFiles
      .map((f) => ({ file: rel(f), lines: readFileSync(f, 'utf8').split('\n').length }))
      .filter(({ lines }) => lines > 1800);
    expect(oversized).toEqual([]);
  });

  it('型チェックの回避（as any / @ts-ignore / @ts-expect-error）を使っていない', () => {
    const violations: string[] = [];
    for (const file of sourceFiles) {
      const code = readFileSync(file, 'utf8');
      if (/\bas\s+any\b|@ts-ignore|@ts-expect-error/.test(code)) {
        violations.push(rel(file));
      }
    }
    expect(violations).toEqual([]);
  });
});
