import { describe, expect, it } from 'vitest';
import { renderPages } from '../entry-server';
import { AFF_GENRE, AFF_URLS } from './affiliates';

const pages = renderPages({ method: '<p>m</p>', policy: '<p>u</p>', privacy: '<p>p</p>', support: '<p>{{CONTACT}}</p>' });
const sponsoredLinks = (html: string) => html.match(/<a\b[^>]*rel="(?:nofollow )?sponsored[^"]*"[^>]*>/g) ?? [];
const attr = (tag: string, name: string) => tag.match(new RegExp(`${name}="([^"]*)"`))?.[1];

describe('PR リンクの計測（GA4 affiliate_click → Looker Studio）', () => {
  it('すべての PR リンクに data-offer・data-genre・data-placement が付き、案件と遷移先が一致する', () => {
    let count = 0;
    for (const page of pages) {
      for (const tag of sponsoredLinks(page.body)) {
        count += 1;
        const offer = attr(tag, 'data-offer') as keyof typeof AFF_URLS | undefined;
        expect(offer, `${page.path}: ${tag}`).toBeDefined();
        expect(Object.keys(AFF_URLS)).toContain(offer);
        expect(attr(tag, 'data-genre')).toBe(AFF_GENRE[offer!]);
        expect(attr(tag, 'data-placement')).toBeTruthy();
        expect(attr(tag, 'href')?.replace(/&amp;/g, '&')).toBe(AFF_URLS[offer!]);
        expect(tag).toContain('target="_blank"');
      }
    }
    expect(count).toBeGreaterThan(500);
  });
});
