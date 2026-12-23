import { describe, expect, it } from 'vitest';
import { judgeFiling } from './filing';

describe('確定申告の判定', () => {
  it('何も当てはまらなければ不要', () => {
    expect(judgeFiling({})).toEqual({ verdict: 'none', mustCount: 0, refundCount: 0, cautions: [] });
  });
  it('義務の項目があれば、還付の項目より優先する', () => {
    expect(judgeFiling({ sidejob: true, medical: true }).verdict).toBe('required');
    expect(judgeFiling({ medical: true }).verdict).toBe('refund');
  });
  it('ワンストップ特例は、申告するときだけ無効になると伝える', () => {
    expect(judgeFiling({ onestop: true })).toMatchObject({ verdict: 'none', cautions: [] });
    expect(judgeFiling({ onestop: true, medical: true }).cautions[0]).toContain('無効');
    expect(judgeFiling({ onestop: true, sidejob: true }).cautions[0]).toContain('無効');
  });
  it('20万円以下の副業は、申告しないなら住民税の申告、申告するなら所得に含める', () => {
    expect(judgeFiling({ side20: true })).toMatchObject({ verdict: 'none' });
    expect(judgeFiling({ side20: true }).cautions[0]).toContain('住民税の申告');
    expect(judgeFiling({ side20: true, medical: true }).cautions[0]).toContain('申告書に含めます');
    expect(judgeFiling({ side20: true, sidejob: true }).cautions).toEqual([]);
  });
});
