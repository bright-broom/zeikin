/*
 * 確定申告が必要かの判定（会社員・フリーランス）。
 * 根拠：国税庁 No.1900（給与所得者で確定申告が必要な人）、
 * 東京国税局「ふるさと納税ワンストップ特例の申請書を提出された方」（確定申告をすると特例の申請は無効）。
 */

/** must＝申告義務に関わる、refund＝申告すると戻る、note＝申告のしかたが変わる */
export type FilingKind = 'must' | 'refund' | 'note';

export const FILING_QUESTIONS = [
  { id: 'freelance', label: '個人事業主・フリーランスで所得が基礎控除を超える', kind: 'must' },
  { id: 'sidejob', label: '会社員で、給与以外の副業・暗号資産等の所得が年20万円超', kind: 'must' },
  { id: 'highsalary', label: '給与収入が年2,000万円を超えている', kind: 'must' },
  { id: 'twojobs', label: '2か所以上から給与をもらっている（従たる給与20万円超）', kind: 'must' },
  { id: 'medical', label: '1年間の医療費が10万円（または所得の5%）を超えた', kind: 'refund' },
  { id: 'furusato6', label: 'ふるさと納税を6自治体以上にした（またはワンストップ未申請）', kind: 'refund' },
  { id: 'housing1', label: '住宅ローン控除の1年目である', kind: 'refund' },
  { id: 'retired', label: '年の途中で退職し、年末調整を受けていない', kind: 'refund' },
  { id: 'onestop', label: 'ふるさと納税のワンストップ特例を申請した', kind: 'note' },
  { id: 'side20', label: '副業の所得があるが、年20万円以下', kind: 'note' },
] as const satisfies readonly { id: string; label: string; kind: FilingKind }[];

export type FilingQuestionId = (typeof FILING_QUESTIONS)[number]['id'];

export interface FilingResult {
  verdict: 'required' | 'refund' | 'none';
  mustCount: number;
  refundCount: number;
  /** 申告するとき、またはしないときに見落としやすいこと */
  cautions: string[];
}

export const judgeFiling = (checked: Partial<Record<FilingQuestionId, boolean>>): FilingResult => {
  const count = (kind: FilingKind) => FILING_QUESTIONS.filter((q) => q.kind === kind && checked[q.id]).length;
  const mustCount = count('must');
  const refundCount = count('refund');
  const files = mustCount + refundCount > 0;
  const cautions: string[] = [];
  if (checked.onestop && files) {
    cautions.push('確定申告をするとワンストップ特例の申請は無効になります。申請済みの寄附も、すべて申告書の寄附金控除に入れてください。');
  }
  // 20万円超の項目も選ばれているときは、そちらの判定に任せる
  if (checked.side20 && !checked.sidejob) {
    cautions.push(
      files
        ? '確定申告をするときは、20万円以下の副業の所得も申告書に含めます。'
        : '所得税の確定申告は不要でも、副業の所得について市区町村への住民税の申告が必要です。',
    );
  }
  return { verdict: mustCount > 0 ? 'required' : refundCount > 0 ? 'refund' : 'none', mustCount, refundCount, cautions };
};
