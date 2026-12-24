import { describe, expect, it } from 'vitest';
import { formatYen, toDecimal, toDigits, toRateDecimal } from './index';

describe('utils', () => {
  it('formatYen は四捨五入して3桁区切りにする', () => {
    expect(formatYen(0)).toBe('0');
    expect(formatYen(123456.6)).toBe('123,457');
    expect(formatYen(-5000)).toBe('-5,000');
  });

  it('toDigits は全角数字を半角に変換し、数字以外を拒否する', () => {
    expect(toDigits('１２３４')).toBe('1234');
    expect(toDigits('')).toBe('');
    expect(toDigits('12.3')).toBeNull();
    expect(toDigits('12a')).toBeNull();
  });

  it('toDecimal は全角数字と全角ピリオドを受け付け、小数点2つ以上を拒否する', () => {
    expect(toDecimal('１．２５')).toBe('1.25');
    expect(toDecimal('0.5')).toBe('0.5');
    expect(toDecimal('1.2.3')).toBeNull();
  });

  it('toRateDecimal は料率（整数2桁・小数3桁まで）を受け付ける', () => {
    expect(toRateDecimal('４．７５')).toBe('4.75');
    expect(toRateDecimal('10.125')).toBe('10.125');
    expect(toRateDecimal('100')).toBeNull();
    expect(toRateDecimal('4.1234')).toBeNull();
  });
});
