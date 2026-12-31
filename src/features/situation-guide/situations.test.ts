import { describe, expect, it } from 'vitest';
import { buildPages } from '../../site/content';
import { SITUATIONS } from './situations';
import type { Answers, Situation } from './situations';

/** 質問の答え方を、すべて並べる */
const paths = (s: Situation, a: Answers = {}): Answers[] => {
  const next = s.questions(a).find((q) => !a[q.id]);
  return next ? next.options.flatMap((o) => paths(s, { ...a, [next.id]: o.id })) : [a];
};
const pagePaths = new Set(buildPages({ method: '', policy: '', privacy: '', support: '' }).map((p) => p.path));

describe('状況別ナビ', () => {
  for (const s of SITUATIONS) {
    it(`${s.label}：どう答えても、確かめることが2〜7件出て、リンク先がある`, () => {
      for (const a of paths(s)) {
        const todos = s.todos(a);
        const at = JSON.stringify(a);
        expect(todos.length, at).toBeGreaterThanOrEqual(2);
        expect(todos.length, at).toBeLessThanOrEqual(7);
        expect(new Set(todos.map((t) => t.title)).size, at).toBe(todos.length);
        for (const t of todos) expect(t.href.startsWith('https://') || pagePaths.has(t.href), `${at} ${t.href}`).toBe(true);
      }
    });
  }
});
