import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PREFECTURES } from '@domain/tax';
import { calcNenshu } from '../../site/pages';
import { prefectureOptions } from './prefectures';
import { moneyFor, WorldTools } from '.';

const WORLD = ['en', 'zh-Hans', 'ko', 'vi', 'pt'] as const;
/** ひらがなとカタカナ。日本語が残っていないかを見る */
const KANA = /[\u3041-\u309f\u30a1-\u30fa]/;
const withoutIds = (html: string) => html.replace(/<option[\s\S]*?<\/option>/g, '').replace(/<[^>]+>/g, ' ');

describe('日本語以外の計算機', () => {
  it('都道府県の名前が47個あり、並びが合っている', () => {
    for (const lang of WORLD) {
      const options = prefectureOptions(lang);
      expect(options.map(([p]) => p)).toEqual(PREFECTURES);
      expect(new Set(options.map(([, name]) => name)).size, lang).toBe(47);
    }
    const en = Object.fromEntries(prefectureOptions('en'));
    expect([en['東京都'], en['大阪府'], en['愛知県'], en['福岡県'], en['沖縄県']]).toEqual(['Tokyo', 'Osaka', 'Aichi', 'Fukuoka', 'Okinawa']);
    expect(Object.fromEntries(prefectureOptions('ko'))['兵庫県']).toBe('효고');
    expect(Object.fromEntries(prefectureOptions('zh-Hans'))['広島県']).toBe('广岛');
  });
  it('手取りは、ページの早見表と同じ額で、画面に日本語の文が残らない', () => {
    for (const lang of WORLD) {
      const text = withoutIds(renderToStaticMarkup(<WorldTools tool="pay" lang={lang} annual={5_000_000} />));
      expect(text, lang).toContain(moneyFor(lang)(calcNenshu(500).employee.takeHome.annual));
      expect(text, lang).not.toMatch(KANA);
    }
  });
  it('脱退一時金：はじめの例（月給25万円・36か月）を、どの言語でも同じ額で出す', () => {
    for (const lang of ['ja', 'en', 'zh-Hans', 'vi', 'pt'] as const) {
      const text = withoutIds(renderToStaticMarkup(<WorldTools tool="pension-refund" lang={lang} />));
      expect(text, lang).toContain(moneyFor(lang)(858_000));
      if (lang !== 'ja') expect(text, lang).not.toMatch(KANA);
    }
  });
});
