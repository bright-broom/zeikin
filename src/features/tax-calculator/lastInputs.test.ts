import { describe, expect, it } from 'vitest';
import { DEFAULT_EXTRA } from './inputs';
import type { ConditionInputs } from './inputs';
import { applyLast, lastLabel, parseLast, toLast } from './lastInputs';

const inputs: ConditionInputs = {
  salary: '620',
  bonus: '100',
  prefecture: '大阪府',
  hasSocialInsurance: true,
  isCareInsured: true,
  extra: { ...DEFAULT_EXTRA, inputMode: 'annual', age: '40to64', disability: 'special', spouse: true, medical: '300000' },
};

describe('前回の条件', () => {
  it('金額・都道府県・年齢だけを残し、家族や障害者の区分・控除は残さない', () => {
    const last = toLast(inputs);
    expect(last).toEqual({ salary: '620', bonus: '100', mode: 'annual', prefecture: '大阪府', age: '40to64' });
    const back = applyLast(parseLast(JSON.stringify(last))!);
    expect(back).toMatchObject({ salary: '620', bonus: '100', prefecture: '大阪府', isCareInsured: true });
    expect(back.extra).toMatchObject({ inputMode: 'annual', disability: 'none', spouse: false, medical: '' });
    expect(lastLabel(last!)).toBe('年収620万円・大阪府');
  });

  it('壊れた値・おかしな値は使わない', () => {
    for (const raw of [null, '', '{', '{"salary":"0"}', '{"salary":"500","bonus":"","mode":"annual","prefecture":"東京","age":"under40"}']) {
      expect(parseLast(raw)).toBeNull();
    }
  });

  it('フリーランスの条件は残さない', () => {
    expect(toLast({ ...inputs, extra: { ...inputs.extra, workStyle: 'freelance' } })).toBeNull();
  });
});
