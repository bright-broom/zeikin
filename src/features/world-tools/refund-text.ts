import type { RefundLang } from './types';

export interface RefundText {
  form: string;
  privacy: string;
  plan: string;
  plans: { employee: string; national: string };
  planHint: string;
  months: string;
  monthUnit: string;
  monthPresets: readonly (readonly [string, string])[];
  monthly: string;
  monthlyHint: string;
  bonus: string;
  lastYear: string;
  yearLabel: (y: number) => string;
  result: string;
  net: string;
  yen: string;
  short: string;
  pension: string;
  none: string;
  rows: { gross: string; withheld: string; net: string; after: string };
  next: (months: number, gain: string) => string;
  over: string;
  note: string;
  noteNational: string;
}

const presets = (f: (y: number) => string) => [12, 24, 36, 48, 60].map((m) => [String(m), f(m / 12)] as const);

export const REFUND_TEXT: Record<RefundLang, RefundText> = {
  ja: {
    form: '年金に入っていた期間と給料', privacy: '入れた数字は、この端末の外に送りません。',
    plan: '入っていた年金', plans: { employee: '厚生年金（会社員）', national: '国民年金' }, planHint: '給料から「厚生年金」が引かれていた人は、厚生年金です。両方に入っていた人は、別々に計算して足します。',
    months: '納めた月数', monthUnit: 'か月', monthPresets: presets((y) => `${y}年`),
    monthly: '月給の平均（税金を引く前）', monthlyHint: '残業代と通勤手当も入れます。', bonus: '賞与の合計（1年分）',
    lastYear: '最後に納めた月の年度（4月〜翌年3月）', yearLabel: (y) => `${y}年度`,
    result: '脱退一時金の目安', net: '口座に振り込まれる額', yen: '円',
    short: '納めた月数が6か月になると、受け取れます', pension: '10年以上納めた人は、脱退一時金ではなく、将来の年金を受け取ります', none: '—',
    rows: { gross: '脱退一時金', withheld: '差し引かれる所得税（20.42%）', net: '振り込まれる額', after: '申告で戻る税金（最大）' },
    next: (m, g) => `あと${m}か月納めると、税金を引く前の額が約${g}円増えます。`,
    over: '60か月を超えて納めても、額は増えません。受け取ると、納めた期間はすべてなくなります。',
    note: '給料と賞与が、加入の期間ずっと同じだったとした目安です。', noteNational: '国民年金の脱退一時金からは、所得税は引かれません。全額を免除された月や、納めていない月は数えません。',
  },
  en: {
    form: 'Your pension record', privacy: 'The numbers you enter stay in your browser.',
    plan: 'Pension plan', plans: { employee: "Employees' (Kosei Nenkin)", national: 'National (Kokumin Nenkin)' }, planHint: "If your pay slip shows 厚生年金, choose Employees'. If you paid into both, calculate each and add them.",
    months: 'Months you paid in', monthUnit: 'months', monthPresets: presets((y) => `${y} yr`),
    monthly: 'Average monthly salary before tax', monthlyHint: 'Include overtime and commuting allowance.', bonus: 'Total bonuses per year',
    lastYear: 'Fiscal year of your last payment (April to March)', yearLabel: (y) => `FY${y}`,
    result: 'Estimated lump-sum withdrawal', net: 'Paid to your bank account', yen: ' JPY',
    short: 'You can claim once you have paid for 6 months', pension: 'With 10 years or more, you receive a pension later instead of this payment', none: '—',
    rows: { gross: 'Lump-sum withdrawal payment', withheld: 'Income tax withheld (20.42%)', net: 'Paid to your account', after: 'Tax you can claim back (up to)' },
    next: (m, g) => `Pay for ${m} more month${m === 1 ? '' : 's'} and the amount before tax goes up by about ${g} JPY.`,
    over: 'The amount stops growing at 60 months. Claiming also erases your whole pension record in Japan.',
    note: 'An estimate that assumes the same salary and bonuses for the whole period.', noteNational: 'No income tax is withheld from the National Pension payment. Months you did not pay, or that were fully exempted, do not count.',
  },
  'zh-Hans': {
    form: '年金缴纳情况', privacy: '输入的数字只在您的浏览器中计算，不会上传。',
    plan: '加入的年金', plans: { employee: '厚生年金（公司职员）', national: '国民年金' }, planHint: '工资单上有“厚生年金”的人选厚生年金。两种都缴过的人，请分别计算后相加。',
    months: '缴纳月数', monthUnit: '个月', monthPresets: presets((y) => `${y}年`),
    monthly: '平均月薪（税前）', monthlyHint: '包含加班费和交通补贴。', bonus: '全年奖金合计',
    lastYear: '最后缴纳月份所在的年度（4月至次年3月）', yearLabel: (y) => `${y}年度`,
    result: '脱退一时金估算', net: '汇入账户的金额', yen: ' 日元',
    short: '缴满6个月后才能申请', pension: '缴满10年以上的人将来领取年金，不能申请脱退一时金', none: '—',
    rows: { gross: '脱退一时金', withheld: '预扣所得税（20.42%）', net: '汇入账户的金额', after: '可申请退还的税金（最多）' },
    next: (m, g) => `再缴 ${m} 个月，税前金额约增加 ${g} 日元。`,
    over: '超过60个月后金额不再增加。领取后，在日本的年金缴纳记录会全部清零。',
    note: '假设整个期间的工资和奖金不变的估算。', noteNational: '国民年金的脱退一时金不预扣所得税。未缴纳或全额免除的月份不计入。',
  },
  vi: {
    form: 'Quá trình đóng nenkin', privacy: 'Số liệu bạn nhập chỉ được tính trong trình duyệt, không gửi đi đâu.',
    plan: 'Loại nenkin', plans: { employee: 'Kosei Nenkin', national: 'Kokumin Nenkin' }, planHint: 'Nếu bảng lương có mục 厚生年金, hãy chọn Kosei Nenkin. Nếu đã đóng cả hai loại, hãy tính riêng rồi cộng lại.',
    months: 'Số tháng đã đóng', monthUnit: 'tháng', monthPresets: presets((y) => `${y} năm`),
    monthly: 'Lương tháng trung bình trước thuế', monthlyHint: 'Gồm cả tiền tăng ca và phụ cấp đi lại.', bonus: 'Tổng tiền thưởng mỗi năm',
    lastYear: 'Năm tài chính của tháng đóng cuối (tháng 4 đến tháng 3)', yearLabel: (y) => `Năm ${y}`,
    result: 'Ước tính tiền nenkin nhận lại', net: 'Số tiền chuyển vào tài khoản (lần 1)', yen: ' yên',
    short: 'Cần đóng đủ 6 tháng mới được nhận', pension: 'Đóng từ 10 năm trở lên thì sau này nhận lương hưu, không nhận khoản này', none: '—',
    rows: { gross: 'Tổng tiền nenkin nhận lại', withheld: 'Thuế thu nhập bị trừ (20,42%)', net: 'Nhận lần 1', after: 'Thuế có thể xin hoàn, lần 2 (tối đa)' },
    next: (m, g) => `Nếu đóng thêm ${m} tháng, số tiền trước thuế tăng khoảng ${g} yên.`,
    over: 'Quá 60 tháng thì số tiền không tăng nữa. Khi nhận tiền, toàn bộ thời gian đóng nenkin ở Nhật sẽ bị xóa.',
    note: 'Ước tính với giả định lương và thưởng không đổi trong suốt thời gian đóng.', noteNational: 'Kokumin Nenkin không bị trừ thuế thu nhập. Tháng chưa đóng hoặc được miễn toàn bộ không được tính.',
  },
  pt: {
    form: 'Sua contribuição ao Nenkin', privacy: 'Os valores são calculados no seu navegador e não são enviados.',
    plan: 'Tipo de Nenkin', plans: { employee: 'Kosei Nenkin', national: 'Kokumin Nenkin' }, planHint: 'Se o holerite mostra 厚生年金, escolha Kosei Nenkin. Se pagou os dois, calcule cada um e some.',
    months: 'Meses de contribuição', monthUnit: 'meses', monthPresets: presets((y) => (y === 1 ? '1 ano' : `${y} anos`)),
    monthly: 'Salário mensal médio antes dos impostos', monthlyHint: 'Inclua horas extras e auxílio-transporte.', bonus: 'Total de bônus por ano',
    lastYear: 'Ano fiscal do último pagamento (abril a março)', yearLabel: (y) => `Ano ${y}`,
    result: 'Estimativa do Dattai Ichijikin', net: 'Depositado na sua conta', yen: ' ienes',
    short: 'É preciso ter pelo menos 6 meses de contribuição', pension: 'Com 10 anos ou mais, você recebe a aposentadoria no futuro, e não este pagamento', none: '—',
    rows: { gross: 'Dattai Ichijikin', withheld: 'Imposto de renda retido (20,42%)', net: 'Depositado na conta', after: 'Imposto que pode ser restituído (até)' },
    next: (m, g) => `Com mais ${m} ${m === 1 ? 'mês' : 'meses'} de contribuição, o valor antes do imposto aumenta cerca de ${g} ienes.`,
    over: 'O valor para de crescer em 60 meses. Ao receber, todo o seu tempo de contribuição no Japão é apagado.',
    note: 'Estimativa com o mesmo salário e bônus durante todo o período.', noteNational: 'Não há imposto retido no Kokumin Nenkin. Meses não pagos ou com isenção total não contam.',
  },
};
