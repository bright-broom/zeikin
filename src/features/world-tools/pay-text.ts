import type { WorldLang } from './types';

export interface PayText {
  form: string;
  privacy: string;
  gross: string;
  grossHint: string;
  bonus: string;
  bonusHint: string;
  presets: readonly (readonly [string, string])[];
  prefecture: string;
  care: string;
  careNote: string;
  firstYear: string;
  firstYearNote: string;
  spouse: string;
  spouseNote: string;
  dependents: string;
  result: string;
  net: string;
  yen: string;
  perYear: (annual: string, rate: number) => string;
  rows: { gross: string; income: string; resident: string; health: string; pension: string; employment: string; net: string };
  yearly: string;
  nextYear: (amount: string) => string;
  note: string;
}

const millions = (f: (m: number) => string) => [3, 4, 5, 6, 8, 10].map((m) => [String(m * 1_000_000), f(m)] as const);

export const PAY_TEXT: Record<WorldLang, PayText> = {
  en: {
    form: 'Your salary', privacy: 'The numbers you enter stay in your browser.',
    gross: 'Gross annual salary (before tax)', grossHint: 'Include bonuses and overtime.',
    bonus: 'Bonus included in that amount (per year)', bonusHint: 'Leave it at 0 if you are paid in 12 equal months.',
    presets: millions((m) => `${m}M`),
    prefecture: 'Prefecture of your employer', care: 'Age 40 to 64', careNote: 'Nursing care insurance applies',
    firstYear: 'First year in Japan', firstYearNote: 'No resident tax yet', spouse: 'Spouse with little or no income', spouseNote: 'Spouse deduction applies',
    dependents: 'Other dependents aged 16 or over', result: 'Your pay slip', net: 'Monthly take-home pay', yen: ' JPY',
    perYear: (a, r) => `${a} JPY a year, ${r}% of gross`,
    rows: { gross: 'Gross salary', income: 'Income tax', resident: 'Resident tax', health: 'Health insurance', pension: "Employees' pension", employment: 'Employment insurance', net: 'Take-home pay' },
    yearly: 'Amounts for one year, including bonuses', nextYear: (a) => `From June of your second year, resident tax of about ${a} JPY a year is also deducted.`,
    note: 'An estimate for a company employee covered by Kyokai Kenpo. Your company health plan may use a different rate.',
  },
  'zh-Hans': {
    form: '工资条件', privacy: '输入的数字只在您的浏览器中计算，不会上传。',
    gross: '税前年薪', grossHint: '包含奖金和加班费。',
    bonus: '其中的奖金（全年）', bonusHint: '没有奖金时填 0。',
    presets: millions((m) => `${m * 100}万`),
    prefecture: '公司所在的都道府县', care: '40～64岁', careNote: '需缴纳介护保险',
    firstYear: '来日本第一年', firstYearNote: '还不用缴住民税', spouse: '配偶没有收入或收入很少', spouseNote: '适用配偶扣除',
    dependents: '其他16岁以上的被扶养人', result: '工资明细', net: '每月到手工资', yen: ' 日元',
    perYear: (a, r) => `全年 ${a} 日元，为税前的 ${r}%`,
    rows: { gross: '税前工资', income: '所得税', resident: '住民税', health: '健康保险', pension: '厚生年金', employment: '雇佣保险', net: '到手工资' },
    yearly: '全年金额（含奖金）', nextYear: (a) => `从第二年6月起，还会扣除住民税，每年约 ${a} 日元。`,
    note: '以加入协会健保的公司职员为前提的估算。公司自己的健康保险组合，费率可能不同。',
  },
  ko: {
    form: '급여 조건', privacy: '입력한 금액은 브라우저 안에서만 계산하며 전송하지 않습니다.',
    gross: '세전 연봉', grossHint: '상여금과 잔업수당을 포함합니다.',
    bonus: '그중 상여금(연간)', bonusHint: '상여금이 없으면 0으로 둡니다.',
    presets: millions((m) => `${m * 100}만`),
    prefecture: '회사가 있는 도도부현', care: '40~64세', careNote: '개호보험료가 붙습니다',
    firstYear: '일본 거주 첫해', firstYearNote: '주민세가 아직 없습니다', spouse: '소득이 거의 없는 배우자', spouseNote: '배우자 공제를 적용합니다',
    dependents: '그 밖의 16세 이상 부양가족', result: '급여 명세', net: '월 실수령액', yen: '엔',
    perYear: (a, r) => `연 ${a}엔, 세전의 ${r}%`,
    rows: { gross: '세전 급여', income: '소득세', resident: '주민세', health: '건강보험', pension: '후생연금', employment: '고용보험', net: '실수령액' },
    yearly: '상여금을 포함한 1년 금액', nextYear: (a) => `2년 차 6월부터는 주민세 연 약 ${a}엔도 공제됩니다.`,
    note: '협회켄포에 가입한 회사원을 기준으로 한 추정치입니다. 회사의 건강보험조합은 요율이 다를 수 있습니다.',
  },
  vi: {
    form: 'Mức lương của bạn', privacy: 'Số liệu bạn nhập chỉ được tính trong trình duyệt, không gửi đi đâu.',
    gross: 'Lương năm trước thuế', grossHint: 'Gồm cả thưởng và tiền tăng ca.',
    bonus: 'Trong đó tiền thưởng (cả năm)', bonusHint: 'Không có thưởng thì để 0.',
    presets: [2, 3, 4, 5, 6, 8].map((m) => [String(m * 1_000_000), `${m} triệu`] as const),
    prefecture: 'Tỉnh nơi công ty đặt trụ sở', care: 'Từ 40 đến 64 tuổi', careNote: 'Có bảo hiểm chăm sóc',
    firstYear: 'Năm đầu tiên ở Nhật', firstYearNote: 'Chưa phải đóng thuế thị dân', spouse: 'Vợ/chồng không có hoặc có ít thu nhập', spouseNote: 'Được giảm trừ vợ/chồng',
    dependents: 'Người phụ thuộc khác từ 16 tuổi', result: 'Bảng lương', net: 'Lương thực nhận mỗi tháng', yen: ' yên',
    perYear: (a, r) => `${a} yên mỗi năm, bằng ${r}% lương trước thuế`,
    rows: { gross: 'Lương trước thuế', income: 'Thuế thu nhập', resident: 'Thuế thị dân', health: 'Bảo hiểm y tế', pension: 'Nenkin (hưu trí)', employment: 'Bảo hiểm thất nghiệp', net: 'Lương thực nhận' },
    yearly: 'Số tiền cả năm, gồm cả thưởng', nextYear: (a) => `Từ tháng 6 của năm thứ hai, lương còn bị trừ thuế thị dân khoảng ${a} yên mỗi năm.`,
    note: 'Ước tính cho nhân viên công ty tham gia Kyokai Kenpo. Bảo hiểm y tế riêng của công ty có thể có mức phí khác.',
  },
  pt: {
    form: 'Seu salário', privacy: 'Os valores são calculados no seu navegador e não são enviados.',
    gross: 'Salário bruto anual', grossHint: 'Inclua bônus e horas extras.',
    bonus: 'Bônus incluído nesse valor (por ano)', bonusHint: 'Deixe 0 se não recebe bônus.',
    presets: [2, 3, 4, 5, 6, 8].map((m) => [String(m * 1_000_000), `${m} mi`] as const),
    prefecture: 'Província da empresa', care: 'De 40 a 64 anos', careNote: 'Paga o seguro de cuidados (Kaigo)',
    firstYear: 'Primeiro ano no Japão', firstYearNote: 'Ainda sem imposto residencial', spouse: 'Cônjuge com pouca ou nenhuma renda', spouseNote: 'Aplica a dedução de cônjuge',
    dependents: 'Outros dependentes com 16 anos ou mais', result: 'Seu holerite', net: 'Salário líquido por mês', yen: ' ienes',
    perYear: (a, r) => `${a} ienes por ano, ${r}% do bruto`,
    rows: { gross: 'Salário bruto', income: 'Imposto de renda', resident: 'Imposto residencial', health: 'Seguro de saúde', pension: 'Previdência (Kosei Nenkin)', employment: 'Seguro-desemprego', net: 'Salário líquido' },
    yearly: 'Valores de um ano, com bônus', nextYear: (a) => `A partir de junho do segundo ano, também é descontado o imposto residencial, cerca de ${a} ienes por ano.`,
    note: 'Estimativa para funcionário de empresa inscrito na Kyokai Kenpo. O plano de saúde próprio da empresa pode ter outra taxa.',
  },
};
