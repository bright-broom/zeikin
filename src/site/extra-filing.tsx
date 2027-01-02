/*
 * 確定申告書の記入例。同じ会社員（年収500万円）で、医療費・住宅ローン・副業・フリマ・退職の5つの場合を示す。
 * 欄の番号は「令和8年分以降用」の第一表・第二表。様式が変わったら（毎年1月ごろ）番号を確かめる。額は src/domain/return-lines.ts で計算する。
 */
import type { ReactNode } from 'react';
import { MAN, monthlyWithholding } from '@domain/tax';
import { medicalDeduction, returnLines } from '@domain/return-lines';
import { formatYen as yen } from '@utils';
import { LinkList, Section } from './blocks';
import { TextTable } from './guide';
import * as P from './pages';

const Y = (n: number) => `${yen(n)}円`;
const NTA = 'https://www.nta.go.jp/taxes/shiraberu/shinkoku';
const FORM = [`${NTA}/yoshiki/01/shinkokusho/pdf/r08/01.pdf`, '国税庁「申告書第一表・第二表（令和8年分以降用）」'] as const;
const GUIDE = [`${NTA}/tebiki/2026/pdf/060.pdf`, '国税庁「令和8年分 確定申告の手引き」'] as const;
const MEDICAL = [`${NTA}/tebiki/2026/pdf/008.pdf`, '国税庁「医療費控除を受けられる方へ」'] as const;
const HOUSING = [`${NTA}/tebiki/2026/pdf/030.pdf`, '国税庁「住宅借入金等特別控除を受けられる方へ」'] as const;

const Src = ({ links }: { links: readonly (readonly [string, string])[] }) => (
  <p className="doc__note">
    出典：
    {links.map(([href, label], i) => <span key={href}>{i > 0 && '、'}<a href={href} target="_blank" rel="noopener noreferrer">{label}</a></span>)}
  </p>
);

type Row = readonly [string, string, ReactNode];
const Form = ({ title, intro, first, second, result, links, children }: {
  title: string; intro: ReactNode; first: readonly Row[]; second: readonly Row[]; result: ReactNode; links: readonly (readonly [string, string])[]; children?: ReactNode;
}) => (
  <Section title={title}>
    <p>{intro}</p>
    <TextTable caption="第一表（1枚目）に書く額" head={['欄', '書く額', 'もとの数字']} rows={first.map(([line, amount, from]) => [line, <span key="a" style={{ whiteSpace: 'nowrap' }}>{amount}</span>, from])} />
    <TextTable caption="第二表（2枚目）に書くこと" head={['欄', '書くこと', '気をつけること']} rows={second} />
    <p>{result}</p>
    <p>作成コーナーで入力すると、合計と税額の欄は自動で計算されます。表は、入力した後の確かめに使えます。</p>
    {children}
    <Src links={links} />
  </Section>
);

/** 記入例の会社員。社会保険料は年収の15% */
const WORKER = { revenue: 500 * MAN, social: 75 * MAN };
const WHO = '年収500万円、社会保険料75万円、扶養なしで、年末調整が済んでいる会社員の例です。';
const SLIP_ROW = (amount: number): Row => ['所得の内訳', `給与、会社の名前、${Y(WORKER.revenue)}、${Y(amount)}`, '源泉徴収票のとおりに写す'];
const salaryRows = (r: ReturnType<typeof returnLines>, revenue = WORKER.revenue, social = WORKER.social): Row[] => [
  ['㋔ 給与（収入）', Y(revenue), '源泉徴収票の「支払金額」'],
  ['⑥ 給与（所得）', Y(r.salary), '源泉徴収票の「給与所得控除後の金額」'],
  ['⑬ 社会保険料', Y(social), '源泉徴収票の「社会保険料等の金額」'],
  ['㉕ 基礎', Y(r.basic), '合計所得489万円以下は104万円'],
];
const taxRows = (r: ReturnType<typeof returnLines>): Row[] => [
  ['㉛ 課税される所得', Y(r.taxable), '⑫から㉚を引き、千円未満を切り捨て'],
  ['㉜ 税額', Y(r.tax), '所得税の税率表で計算'],
];
const endRows = (r: ReturnType<typeof returnLines>, withheld: ReactNode): Row[] => [
  ['㊻ 所得税と復興特別所得税', Y(r.total), '差引所得税額に2.1%を足した額'],
  ['㊾ 源泉徴収税額', Y(r.withheld), withheld],
];
const refundRow = (r: ReturnType<typeof returnLines>): Row => ['還付される税金', Y(r.refund), '㊾から㊻を引いた額'];

const medical = () => {
  const paid = 300_000;
  const covered = 50_000;
  const d = medicalDeduction(paid, covered, returnLines(WORKER).income);
  const r = returnLines({ ...WORKER, deduction: d });
  return (
    <Form
      title="医療費控除の申告書の記入例"
      intro={`${WHO}1年の医療費は家族の分を合わせて${Y(paid)}、入院の保険金を${Y(covered)}受け取りました。`}
      first={[
        ...salaryRows(r),
        ['㉘ 医療費', Y(d), `${Y(paid)}−${Y(covered)}−10万円。左の小さい欄は、セルフメディケーション税制を選ぶ人だけが書く`],
        ...taxRows(r), ...endRows(r, '源泉徴収票の「源泉徴収税額」'), refundRow(r),
      ]}
      second={[SLIP_ROW(r.fromSalary), ['社会保険料控除', '源泉徴収票のとおり', '年末調整で受けた控除も、申告書に書き直す']]}
      result={`所得税が${Y(r.refund)}戻り、次の年度の住民税が約${Y(d * 0.1)}下がります。合わせて約${Y(r.refund + d * 0.1)}です。`}
      links={[FORM, GUIDE, MEDICAL]}
    >
      <TextTable caption="一緒に出す「医療費控除の明細書」の書き方" head={['書くこと', '例', '決まり']} rows={[
        ['医療を受けた人と病院', '本人・A病院、配偶者・B歯科', '人と病院ごとに、1年分をまとめて1行でよい'],
        ['支払った医療費', '180,000円、120,000円', '薬局と、通院の電車・バス代も、行を分けて書く'],
        ['補てんされる金額', '50,000円', 'その入院の医療費からだけ引く。余っても、ほかの医療費からは引かない'],
      ]} />
      <p>健康保険の「医療費のお知らせ」を付けると、そこに載っている分は1件ずつ書かずに済みます。領収書は出さず、5年間保管します。</p>
    </Form>
  );
};

const housing = () => {
  const balance = 3_000 * MAN;
  const credit = Math.floor((balance * 0.007) / 100) * 100;
  const r = returnLines({ ...WORKER, credit });
  const resident = Math.min(credit - r.tax, Math.floor(r.taxable * 0.05), 97_500);
  return (
    <Form
      title="住宅ローン控除1年目の申告書の記入例"
      intro={`${WHO}2026年11月1日に新築の長期優良住宅へ入居し、年末のローン残高は${yen(balance / MAN)}万円でした。1人で借りて、家の名義も1人です。`}
      first={[
        ...salaryRows(r), ...taxRows(r),
        ['㉟ 住宅借入金', Y(credit), `計算明細書の控除額を写す。${yen(balance / MAN)}万円×0.7%。税額より多くても、そのまま書く`],
        ['㊷ 差引所得税額', Y(r.afterCredit), '引ききれないときは0円'],
        ...endRows(r, '源泉徴収票の「源泉徴収税額」'), refundRow(r),
      ]}
      second={[SLIP_ROW(r.fromSalary), ['特例適用条文等', '（認）令和8年11月1日 居住開始', '長期優良住宅などの認定住宅は、頭に（認）と書く']]}
      result={`所得税は、天引きされた${Y(r.refund)}が全額戻ります。引ききれなかった分は、次の年度の住民税から${Y(resident)}引かれるので、1年目に減る税金は合わせて${Y(r.refund + resident)}です。住民税の手続きは要りません。`}
      links={[FORM, HOUSING]}
    >
      <TextTable caption="先に作る「住宅借入金等特別控除額の計算明細書」の順番" head={['順番', '書くこと', '見る書類']} rows={[
        ['1', '家と土地の代金、床面積、不動産番号', '売買契約書か工事の契約書、登記事項証明書'],
        ['2', '年末のローン残高', '銀行の残高証明書。調書方式の銀行なら、マイナポータルで届く情報'],
        ['3', '自分の持ち分と、借入れの負担の割合', '登記事項証明書。夫婦で借りた人は、付表も作る'],
        ['4', '控除額を、申告書第一表の㉟に写す', '計算明細書'],
      ]} />
    </Form>
  );
};

const side = () => {
  const s = { sales: 500_000, costs: 120_000, withheld: 51_050 };
  const r = returnLines({ ...WORKER, side: s });
  return (
    <Form
      title="副業がある会社員の申告書の記入例"
      intro={`${WHO}記事を書く副業の売上が${Y(s.sales)}、経費が${Y(s.costs)}で、取引先が所得税${Y(s.withheld)}を天引きしていました。帳簿のない、雑所得の副業として書きます。`}
      first={[
        ...salaryRows(r).slice(0, 2),
        ['㋖ 雑・業務（収入）', Y(s.sales), '天引きされる前の売上。振り込まれた額ではない'],
        ['⑧ 雑・業務（所得）', Y(r.sideIncome), '売上から経費を引いた額'],
        ['⑫ 合計', Y(r.income), '給与の所得と、副業の所得'],
        ...salaryRows(r).slice(2), ...taxRows(r),
        ...endRows(r, `給料の${Y(r.fromSalary)}と、副業の${Y(s.withheld)}`), refundRow(r),
      ]}
      second={[
        SLIP_ROW(r.fromSalary),
        ['所得の内訳（2行目）', `雑（業務）、取引先の名前、${Y(s.sales)}、${Y(s.withheld)}`, '取引先が多ければ、行を分ける'],
        ['住民税の徴収方法', '自分で納付の「2」', '書かないと、副業の分の住民税も会社の給料から引かれることがある'],
      ]}
      result={`副業の所得で所得税は増えますが、天引きのほうが多いので、${Y(r.refund)}戻ります。住民税は次の年度に約${Y(r.sideIncome * 0.1)}増えます。天引きのない副業なら、${Y(Math.floor((r.total - r.fromSalary) / 100) * 100)}を3月15日までに納めます。`}
      links={[FORM, GUIDE]}
    />
  );
};

const furima = () => {
  const s = { sales: 600_000, costs: 380_000 };
  const r = returnLines({ ...WORKER, side: s });
  return (
    <Form
      title="フリマの利益を申告するときの記入例"
      intro={`${WHO}上の計算例と同じく、仕入れた物を${Y(s.sales)}売り、手数料・送料・仕入れの代金が${Y(s.costs)}かかりました。`}
      first={[
        ...salaryRows(r).slice(0, 2),
        ['㋖ 雑・業務（収入）', Y(s.sales), '手数料と送料を引く前の、売れた値段の合計'],
        ['⑧ 雑・業務（所得）', Y(r.sideIncome), '売上から費用を引いた額'],
        ['⑫ 合計', Y(r.income), '給与の所得と、フリマの利益'],
        ...salaryRows(r).slice(2), ...taxRows(r), ...endRows(r, '源泉徴収票の「源泉徴収税額」'),
        ['納める税金', Y(r.pay), '㊻から㊾を引き、100円未満を切り捨て'],
      ]}
      second={[
        SLIP_ROW(r.fromSalary),
        ['所得の内訳（2行目）', `雑（業務）、アプリの運営会社の名前、${Y(s.sales)}`, '天引きがないので、源泉徴収税額は空欄'],
        ['住民税の徴収方法', '自分で納付の「2」', '会社の給料から引かれるのを避けたいとき'],
      ]}
      result={`所得税${Y(r.pay)}を3月15日までに納めます。次の年度の住民税は、約${Y(r.sideIncome * 0.1)}増えます。家の不用品を売った分は、この表に入れません。`}
      links={[FORM, GUIDE]}
    />
  );
};

const quit = () => {
  const months = 6;
  const e = P.calcGekkyu(25).employee;
  const social = e.healthInsurance.monthly + (e.childSupport?.monthly ?? 0) + (e.pensionInsurance?.monthly ?? 0) + e.employmentInsurance.monthly;
  const revenue = 25 * MAN * months;
  const r = returnLines({ revenue, social: social * months, salaryWithheld: monthlyWithholding(25 * MAN - social, false, 0, 2026) * months });
  return (
    <Form
      title="年の途中で辞めた人の申告書の記入例"
      intro={`月給25万円で6か月働いて辞め、その年は再就職しなかった人の例です。年末調整を受けていないので、天引きが多いままになっています。`}
      first={[...salaryRows(r, revenue, social * months).map((row): Row => (row[0].startsWith('⑥') ? [row[0], row[1], '年末調整を受けていない源泉徴収票には書かれていない。作成コーナーの計算を使う'] : row)), ...taxRows(r), ...endRows(r, '辞めた会社の源泉徴収票の「源泉徴収税額」'), refundRow(r)]}
      second={[
        ['所得の内訳', `給与、辞めた会社の名前、${Y(revenue)}、${Y(r.withheld)}`, '2社で働いた人は、2行に分けて書く'],
        ['社会保険料控除', '会社の分と、辞めた後に払った分', '国民年金は、秋に届く控除証明書を見て書く'],
      ]}
      result={`天引きされた${Y(r.withheld)}のうち、${Y(r.refund)}が戻ります。`}
      links={[FORM, GUIDE]}
    >
      <LinkList items={[{ href: P.IRYOUHI_PATH, label: '医療費控除の記入例' }, { href: `${P.KAKUTEI_HOUSING_PATH}shorui/`, label: '住宅ローン控除1年目の記入例' }, { href: `${P.KAKUTEI_HUB_PATH}fukugyo/`, label: '副業の記入例' }, { href: P.FURIMA_PATH, label: 'フリマの記入例' }]} />
    </Form>
  );
};

export const FILING_EXTRA: Record<string, () => ReactNode> = {
  [P.IRYOUHI_PATH]: medical,
  [`${P.KAKUTEI_HOUSING_PATH}shorui/`]: housing,
  [`${P.KAKUTEI_HUB_PATH}fukugyo/`]: side,
  [P.FURIMA_PATH]: furima,
  [P.KANPU_PATH]: quit,
};
