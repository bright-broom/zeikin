import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * セキュリティ設定・ブラウザ防御・サプライチェーン設定の自動回帰テスト。
 */
const root = path.resolve(__dirname, '..');
const srcRoot = path.resolve(__dirname);

function walk(dir: string, predicate: (name: string) => boolean): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) return walk(p, predicate);
    return predicate(name) ? [p] : [];
  });
}

const sourceFiles = walk(srcRoot, (n) => /\.(ts|tsx)$/.test(n) && !/\.test\.(ts|tsx)$/.test(n));
const publicScripts = walk(path.join(root, 'public'), (n) => n.endsWith('.js'));
const rel = (p: string) => path.relative(root, p).replace(/\\/g, '/');

describe('セキュリティ設定とコード防御', () => {
  it('public/_headers に必須セキュリティヘッダーと AdSense/Embed 互換設定が揃っている', () => {
    const headers = readFileSync(path.join(root, 'public', '_headers'), 'utf8');
    const required = [
      'X-Content-Type-Options: nosniff',
      'X-Frame-Options: DENY',
      'Referrer-Policy: strict-origin-when-cross-origin',
      'Cross-Origin-Opener-Policy: same-origin-allow-popups',
      'Cross-Origin-Resource-Policy: same-origin',
      'Permissions-Policy:',
      'Strict-Transport-Security: max-age=63072000; includeSubDomains',
      "frame-ancestors 'none'",
      "object-src 'none'",
      "base-uri 'self'",
      'upgrade-insecure-requests',
      // AdSense / A8.net 必須許可ドメインの退行防止
      'https://pagead2.googlesyndication.com',
      'https://ep1.adtrafficquality.google',
      'https://ep2.adtrafficquality.google',
      'https://*.a8.net',
      // 契約先埋め込みスクリプト・OGP 画像のクロスオリジン読み込み許可
      '/embed.js\n  Cross-Origin-Resource-Policy: cross-origin',
    ];
    for (const token of required) {
      expect(headers, token).toContain(token);
    }
  });

  it('src と public/*.js に危険な動的実行・DOM 書き込み・javascript: URL がない', () => {
    const forbidden = /\b(?:eval|Function)\s*\(|document\.write\s*\(|\.(?:innerHTML|outerHTML)\s*=|javascript:/;
    const violations: string[] = [];
    for (const file of [...sourceFiles, ...publicScripts]) {
      const code = readFileSync(file, 'utf8');
      if (forbidden.test(code)) violations.push(rel(file));
    }
    expect(violations).toEqual([]);
  });

  it('src 内のすべての target="_blank" リンクに noopener が付いている', () => {
    const violations: string[] = [];
    for (const file of sourceFiles) {
      const lines = readFileSync(file, 'utf8').split('\n');
      lines.forEach((line, idx) => {
        if (line.includes('target="_blank"') && !line.includes('noopener')) {
          violations.push(`${rel(file)}:${idx + 1}`);
        }
      });
    }
    expect(violations).toEqual([]);
  });

  it('entry-server.tsx の JSON-LD は </script> ブレイクアウトを防ぐため < をエスケープする', () => {
    const entry = readFileSync(path.join(srcRoot, 'entry-server.tsx'), 'utf8');
    expect(entry).toContain("replace(/</g, '\\\\u003c')");
  });

  it('public/embed.js は calc 形式検証・origin 検証・iframe sandbox を備えている', () => {
    const embedJs = readFileSync(path.join(root, 'public', 'embed.js'), 'utf8');
    expect(embedJs).toContain("frame.setAttribute('sandbox',");
    expect(embedJs).toContain('e.origin !== origin');
    expect(embedJs).toContain("parsed.protocol !== 'https:'");
  });

  it('GitHub Actions ワークフローに最小権限（permissions）が明示されている', () => {
    const workflowsDir = path.join(root, '.github', 'workflows');
    const files = readdirSync(workflowsDir).filter((n) => /\.ya?ml$/.test(n));
    expect(files.length).toBeGreaterThan(0);
    for (const name of files) {
      const yml = readFileSync(path.join(workflowsDir, name), 'utf8');
      expect(yml, name).toMatch(/^permissions:/m);
    }
  });
});
