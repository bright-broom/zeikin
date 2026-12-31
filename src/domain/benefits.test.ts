import { describe, expect, it } from 'vitest';
import { benefitDays, childcareBenefit, overtimePay, sicknessDaily, unemploymentDaily } from './benefits';

describe('基本手当（厚生労働省 令和8年8月1日からの表）', () => {
  it('資料にある例と、年齢ごとの最高額・最低額に一致する', () => {
    expect(unemploymentDaily(6_000, '30to44')).toBe(4_683);
    expect(unemploymentDaily(9_000, '30to44')).toBe(6_013);
    expect(unemploymentDaily(30_000, 'under30')).toBe(7_450);
    expect(unemploymentDaily(30_000, '30to44')).toBe(8_270);
    expect(unemploymentDaily(30_000, '45to59')).toBe(9_110);
    expect(unemploymentDaily(30_000, '60to64')).toBe(7_830);
    expect(unemploymentDaily(1_000, '30to44')).toBe(2_562);
    expect(unemploymentDaily(0, '30to44')).toBe(0);
  });
  it('賃金が上がっても、1日分が下がらない', () => {
    for (const age of ['under30', '30to44', '45to59', '60to64'] as const) {
      let last = 0;
      for (let w = 3_000; w <= 19_000; w += 10) {
        const d = unemploymentDaily(w, age);
        expect(d, `${age} ${w}`).toBeGreaterThanOrEqual(last - 1);
        last = d;
      }
    }
  });
  it('日数', () => {
    expect(benefitDays('own', 1, '10to19')).toBe(120);
    expect(benefitDays('own', 1, 'under1')).toBeNull();
    expect(benefitDays('company', 3, '20plus')).toBe(330);
  });
});

it('育児休業給付の上限（厚生労働省 令和8年8月1日から）', () => {
  expect(childcareBenefit(1_000_000)).toEqual({ first: 332_454, later: 248_100, extra: 60_205 });
  expect(childcareBenefit(300_000)).toEqual({ first: 201_000, later: 150_000, extra: 36_400 });
});

it('傷病手当金・出産手当金の1日分（協会けんぽの例。平均17万円で3,780円）', () => {
  expect(sicknessDaily(170_000)).toBe(3_780);
  expect(sicknessDaily(300_000)).toBe(6_667);
});

it('残業代（神奈川労働局の例。月給24万円・160時間で1時間1,500円）', () => {
  expect(overtimePay({ salary: 240_000, hours: 160, overtime: 1, night: 1 })).toMatchObject({ hourly: 1_500, total: 2_250 });
  expect(overtimePay({ salary: 240_000, hours: 160, overtime: 70 }).total).toBe(1_875 * 60 + 2_250 * 10);
});
