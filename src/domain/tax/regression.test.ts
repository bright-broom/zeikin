import { createHash } from 'node:crypto';
import { expect, it } from 'vitest';
import { calculatePay } from './calculate';
import { PREFECTURES } from './rates';

/**
 * 計算結果が意図せず変わっていないことの見張り。約 9万通りの条件の結果をまとめて 1つの値にしている。
 * 料率を更新したときや計算を直したときは値が変わる。変わった理由を説明できることを確かめてから、下の値を直す。
 * （コードの整理だけなら、この値は変わってはいけない）
 */
// 2026-12-17 更新：健康保険・介護・支援金を協会けんぽの保険料額表どおり合計の率で端数処理するようにした（月 0〜1円の差）。
// 結果に控除の内訳・源泉徴収額などの項目を足したので、まとめた値も変わった
// 2026-12-29 更新：2027年分に切り替え。変わったのは毎月の源泉徴収額だけ（源泉徴収を令和8年分の表に戻すと、前の値と一致することを確かめた）
const EXPECTED = '92064 eb6e8d8b18a02b26bebf6d6f1856ee5d2d4e5b74793162b895368ad6b3a312ce';

it('約 9万通りの条件で、計算結果が前と同じ', () => {
  const hash = createHash('sha256');
  let count = 0;
  const salaries: number[] = [];
  for (let s = 0; s <= 2_000_000; s += 7_000) salaries.push(s);
  // 標準報酬月額の等級の境目の前後
  for (let s = 55_000; s <= 1_400_000; s += 5_000) salaries.push(s, s - 1, s + 1);
  for (const monthlySalary of salaries)
    for (const annualBonus of [0, 10_000, 600_000, 1_234_000, 3_000_000, 6_000_000, 12_000_000])
      for (const [hasSocialInsurance, isCareInsured] of [[true, false], [true, true], [false, false], [false, true]] as const)
        for (const prefecture of [PREFECTURES[12], PREFECTURES[40], PREFECTURES[14]]) {
          hash.update(JSON.stringify(calculatePay({ monthlySalary, annualBonus, hasSocialInsurance, isCareInsured, prefecture })));
          count++;
        }
  for (const prefecture of PREFECTURES)
    hash.update(JSON.stringify(calculatePay({ monthlySalary: 333_333, annualBonus: 777_000, hasSocialInsurance: true, isCareInsured: true, prefecture })));
  expect(`${count} ${hash.digest('hex')}`).toBe(EXPECTED);
});
