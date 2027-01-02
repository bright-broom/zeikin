/*
 * 脱退一時金のページ（日本語・英語・中国語・ベトナム語・ポルトガル語）。計算は src/domain/pension-refund.ts。
 * 決まりは日本年金機構の案内（2026年4月1日更新）、税金は国税庁の案内で確かめた。
 * 制度が変わったら、5つの言語の文を一緒に直す。60か月の上限を延ばす改正は、施行日が政令で決まる。
 */
import { calculatePensionRefund, NATIONAL_REFUND_UNIT } from '@domain/pension-refund';
import { moneyFor } from '@features/world-tools';
import type { RefundLang } from '@features/world-tools';
import { formatYen as yen } from '@utils';
import { Breadcrumb, FaqList, Intro, LinkList, Section } from '../blocks';
import type { Faq } from '../blocks';
import { SITE_NAME } from '../config';
import { NumTable, Steps } from '../guide';
import type { StepItem } from '../guide';
import * as P from '../pages';
import type { PageSpec } from './types';
import { breadcrumbLd, faqLd, toolAppLd } from './shared';

const refund = (monthly: number, months: number) => calculatePensionRefund({ plan: 'employee', months, monthly, bonusAnnual: 0, lastYear: 2026 });
const MONTHS = [12, 24, 36, 48, 60] as const;
const SALARIES = [180_000, 200_000, 250_000, 300_000, 400_000] as const;
const EX = refund(250_000, 36);

const dot = moneyFor('vi');

const SOURCES = {
  jps: 'https://www.nenkin.go.jp/service/jukyu/seido/sonota-kyufu/dattai-ichiji/20150406.html',
  national: 'https://www.nenkin.go.jp/service/jukyu/seido/sonota-kyufu/dattai-ichiji/20210401_01.html',
  form: 'https://www.nenkin.go.jp/international/english/japanese-system/benefit/payment.html',
  nta: 'https://www.nta.go.jp/english/taxes/individual/12005.htm',
  law: 'https://www.mhlw.go.jp/content/12401000/001592624.pdf',
} as const;

interface Copy {
  path: string;
  home: { name: string; path: string };
  title: string;
  h1: string;
  description: string;
  lead: string;
  tableTitle: string;
  tableCaption: string;
  salaryHead: string;
  months: (n: number) => string;
  money: (n: number) => string;
  nationalTitle: string;
  nationalCaption: string;
  nationalHead: readonly [string, string];
  nationalRow: (from: number, to: number | null) => string;
  whoTitle: string;
  who: readonly string[];
  stepsTitle: string;
  steps: readonly StepItem[];
  beforeTitle: string;
  before: readonly string[];
  lawTitle: string;
  law: string;
  faqTitle: string;
  faqs: Faq[];
  moreTitle: string;
  more: readonly { href: string; label: string }[];
  source: string;
  sourceLabels: Record<keyof typeof SOURCES, string>;
}

const COPY: Record<RefundLang, Copy> = {
  ja: {
    path: P.DATTAI_PATH, home: { name: SITE_NAME, path: '/' },
    title: '脱退一時金の計算（2026年度）｜厚生年金・国民年金でいくら戻るか', h1: '脱退一時金の計算',
    description: `日本を出る外国人が受け取る脱退一時金を、月給と納めた月数から計算。月給25万円で3年なら約${yen(EX.gross)}円。差し引かれる20.42%の所得税と、取り戻す手続きも説明します。`,
    lead: `月給25万円で厚生年金に3年入っていた人は、約${yen(EX.gross)}円です。そこから所得税の${yen(EX.withheld)}円が引かれ、${yen(EX.net)}円が振り込まれます。引かれた税金は、申告すると戻ることがあります。`,
    tableTitle: '厚生年金の早見表', tableCaption: '税金を引く前の額。賞与なし、給料が変わらなかった場合', salaryHead: '月給', months: (n) => `${n / 12}年`, money: (n) => `${yen(n)}円`,
    nationalTitle: '国民年金の早見表', nationalCaption: '最後に納めた月が2026年4月〜2027年3月の人。税金は引かれない', nationalHead: ['納めた月数', '受け取る額'], nationalRow: (a, b) => (b ? `${a}〜${b}か月` : `${a}か月以上`),
    whoTitle: '受け取れる人', who: ['日本国籍がなく、日本に住所がない', '年金を納めた月が、合わせて6か月以上10年未満', '障害年金などを受け取る権利を持ったことがない', '日本に住所がなくなった日から2年以内に請求する'],
    stepsTitle: '受け取るまでの手続き',
    steps: [
      { title: '出国の前に転出届を出す', text: '市区町村に出します。再入国許可を取って出国する人も、転出届を出していれば、出国の後に請求できます。' },
      { title: '税金の手続きを頼む人を決める', text: '「納税管理人」といい、日本に住む人なら資格はいりません。税務署に届け出ておくと、引かれた税金の申告を頼めます。' },
      { title: '請求書を日本年金機構に送る', text: 'パスポートの写し、銀行の口座を証明する書類、基礎年金番号が分かるものを付けます。' },
      { title: '税金の還付を申告する', text: '届いた「脱退一時金支給決定通知書」を納税管理人に送り、退職所得の選択課税の申告をしてもらいます。' },
    ],
    beforeTitle: '請求する前に確かめること', before: [
      '受け取ると、それまで日本で年金に入っていた期間は、すべてなくなります。60か月を超えた分も、額に入らないまま消えます。',
      '日本と協定のある国の人は、両方の国の期間を合わせて年金を受け取れることがあります。アメリカ、ドイツ、ブラジル、インド、フィリピンなどの20か国です。合わせて10年になる人は、請求できません。',
      '支給率は6か月ごとに上がります。あと1〜2か月で次の段になる人は、辞める日で額が変わります。',
    ],
    lawTitle: '決まっている改正', law: '2025年に成立した法律で、計算に使う期間の上限が5年から8年に延びる予定です。再入国許可を受けて出国した人は、その期限が切れるまで請求できなくなります。始まる日は、公布（2025年6月）から4年以内に政令で決まります。',
    faqTitle: 'よくある質問', faqs: [
      { q: '脱退一時金から引かれた税金は戻りますか', a: '厚生年金の分は20.42%の所得税が引かれますが、退職所得の選択課税の申告をすると、全部か一部が戻ることがあります。国民年金の分からは引かれません。' },
      { q: '日本にいるうちに請求できますか', a: '転出届を出した人は、転出の予定日の後に日本年金機構へ届くように送れます。受け付ける日に、日本に住所がないことが条件です。' },
      { q: '会社は何をすればよいですか', a: '請求するのは本人です。退職する人に、基礎年金番号、転出届、納税管理人の3つを伝えておくと、手続きが進めやすくなります。' },
      { q: 'また日本で働いたら、もう一度受け取れますか', a: '受け取れます。出国するたびに、その期間の分を請求できます。' },
    ],
    moreTitle: 'ほかの言語と関連ページ', more: [{ href: P.EN_REFUND_PATH, label: 'English' }, { href: P.ZH_REFUND_PATH, label: '中文' }, { href: P.VI_REFUND_PATH, label: 'Tiếng Việt' }, { href: P.PT_REFUND_PATH, label: 'Português' }, { href: P.TAISHOKU_PATH, label: '退職後の健康保険と住民税' }, { href: P.SHAKAIHOKEN_PATH, label: '社会保険料のしくみ' }],
    source: '出典：', sourceLabels: { jps: '日本年金機構「脱退一時金の制度」', national: '日本年金機構「国民年金の脱退一時金額」', form: '日本年金機構の請求書（各言語）', nta: '国税庁 No.12005', law: '厚生労働省「年金制度改正法の概要」' },
  },
  en: {
    path: P.EN_REFUND_PATH, home: { name: `${SITE_NAME} (EN)`, path: P.EN_HOME_PATH },
    title: 'Japan Pension Refund Calculator (2026) – Lump-Sum Withdrawal', h1: 'Japan Pension Refund Calculator',
    description: `How much pension money can you get back when you leave Japan? 3 years at 250,000 JPY a month is about ${yen(EX.gross)} JPY. See the 20.42% tax and how to claim it back.`,
    lead: `If you earned 250,000 JPY a month and paid Employees' Pension for 3 years, the lump-sum withdrawal payment is about ${yen(EX.gross)} JPY. ${yen(EX.withheld)} JPY is withheld as income tax, so ${yen(EX.net)} JPY reaches your account. You may be able to claim that tax back.`,
    tableTitle: "How much you get: Employees' Pension", tableCaption: 'JPY before tax, no bonuses, same salary throughout', salaryHead: 'Monthly salary', months: (n) => `${n / 12} yr`, money: yen,
    nationalTitle: 'How much you get: National Pension', nationalCaption: 'JPY, last payment between April 2026 and March 2027. No tax is withheld', nationalHead: ['Months paid', 'Amount'], nationalRow: (a, b) => (b ? `${a} to ${b}` : `${a} or more`),
    whoTitle: 'Who can claim', who: ['You are not a Japanese national and no longer have an address in Japan', 'You paid in for at least 6 months, and less than 10 years', 'You have never had the right to a Japanese pension, including a disability pension', 'You claim within 2 years of the day you stopped having an address in Japan'],
    stepsTitle: 'How to claim, step by step',
    steps: [
      { title: 'File a moving-out notice before you leave', text: 'Do this at your city or ward office (転出届). If you file it, you can claim after you leave even with a re-entry permit.' },
      { title: 'Choose a tax agent in Japan', text: 'This is the person who files your tax refund (納税管理人). They must live in Japan, but need no licence. Register them at your tax office before you go if you can.' },
      { title: 'Mail the claim form to the Japan Pension Service', text: 'Attach a copy of your passport, a bank certificate for the account, and proof of your Basic Pension Number.' },
      { title: 'Claim back the 20.42% tax', text: 'Send the payment notice to your tax agent. They file a return that treats the payment as retirement income at your option.' },
    ],
    beforeTitle: 'Check this before you claim', before: [
      'Claiming erases your whole pension record in Japan. Months beyond 60 are erased too, even though they add nothing to the payment.',
      'Japan has agreements with 20 countries that let you add up periods in both, including the US, Canada, Australia, Germany, France, India, Brazil and the Philippines. If the combined total reaches 10 years, you cannot claim, but you may receive a pension later.',
      'The rate rises every 6 months. If you are a month or two short of the next step, your leaving date changes the amount.',
    ],
    lawTitle: 'A change that is already law', law: 'A law passed in 2025 will raise the cap from 5 years to 8 years. It will also stop claims while a re-entry permit is still valid. The start date will be set by Cabinet order within 4 years of June 2025.',
    faqTitle: 'Frequently asked questions', faqs: [
      { q: 'Can I get the 20.42% tax back?', a: "Often all or part of it. The tax is withheld only from the Employees' Pension payment. You claim it by filing a tax return through a tax agent in Japan. Nothing is withheld from the National Pension payment." },
      { q: 'Can I apply before I leave Japan?', a: 'You can mail the form if it reaches the Japan Pension Service on or after your planned moving-out date. You must have no address in Japan on the day it arrives.' },
      { q: 'I paid for more than 5 years. What happens?', a: 'You receive the 60-month amount, and your whole record is erased. If you have 10 years or more, you cannot claim and will receive a pension instead.' },
      { q: 'Can I claim again if I come back to work in Japan?', a: 'Yes. You can claim after each departure for the period you worked that time.' },
    ],
    moreTitle: 'Related calculators', more: [{ href: P.EN_HOME_PATH, label: 'Japan take-home pay calculator' }, { href: P.EN_TAXES_PATH, label: 'All taxes in Japan' }],
    source: 'Sources: ', sourceLabels: { jps: 'Japan Pension Service, payment rates (Japanese)', national: 'Japan Pension Service, National Pension amounts (Japanese)', form: 'Japan Pension Service, claim form', nta: 'National Tax Agency No.12005', law: 'Ministry of Health, Labour and Welfare, 2025 pension reform (Japanese)' },
  },
  'zh-Hans': {
    path: P.ZH_REFUND_PATH, home: { name: `${SITE_NAME} (中文)`, path: P.ZH_HOME_PATH },
    title: '日本年金退还计算器（2026年度）｜脱退一时金能拿多少', h1: '日本年金退还（脱退一时金）计算器',
    description: `离开日本时，缴过的年金能退多少？月薪25万日元、缴纳3年约为${yen(EX.gross)}日元。同时计算预扣的20.42%所得税，并说明如何申请退税。`,
    lead: `月薪25万日元、缴纳厚生年金3年的人，脱退一时金约为${yen(EX.gross)}日元。预扣所得税${yen(EX.withheld)}日元后，汇入账户的是${yen(EX.net)}日元。预扣的税金可以通过申报申请退还。`,
    tableTitle: '厚生年金速查表', tableCaption: '税前金额（日元），无奖金、工资不变的情况', salaryHead: '月薪', months: (n) => `${n / 12}年`, money: yen,
    nationalTitle: '国民年金速查表', nationalCaption: '最后缴纳月份在2026年4月至2027年3月的人（日元）。不预扣税金', nationalHead: ['缴纳月数', '金额'], nationalRow: (a, b) => (b ? `${a}～${b}个月` : `${a}个月以上`),
    whoTitle: '可以申请的人', who: ['没有日本国籍，并且在日本已没有住址', '合计缴纳6个月以上、不满10年', '从未拥有过领取日本年金（包括残障年金）的权利', '自在日本没有住址之日起2年内申请'],
    stepsTitle: '申请步骤',
    steps: [
      { title: '离境前提交迁出申报（转出届）', text: '向市区町村的窗口提交。即使持再入国许可离境，只要提交过迁出申报，离境后也可以申请。' },
      { title: '确定纳税管理人', text: '纳税管理人代您办理退税，只要住在日本即可，不需要资格。最好在离境前向税务署申报。' },
      { title: '把申请书寄给日本年金机构', text: '附上护照复印件、银行账户证明，以及能确认基础年金号码的文件。' },
      { title: '申请退还20.42%的税金', text: '把收到的支付决定通知书寄给纳税管理人，由其按退职所得的选择课税进行申报。' },
    ],
    beforeTitle: '申请前请确认', before: [
      '领取后，在日本的年金缴纳记录会全部清零。超过60个月的部分不计入金额，也会一并消失。',
      '日本与20个国家签有可以合并计算年金期间的协定，包括美国、加拿大、澳大利亚、德国、法国等。两国期间合计满10年的人不能申请，但将来可能领取年金。',
      '支付率每6个月上升一级。如果再过一两个月就到下一级，离职日期会影响金额。',
    ],
    lawTitle: '已经确定的修改', law: '2025年通过的法律规定，计算期间的上限将从5年延长到8年，并且在再入国许可的有效期内不能申请。开始日期将在2025年6月起的4年内由政令决定。',
    faqTitle: '常见问题', faqs: [
      { q: '预扣的20.42%税金能退吗？', a: '厚生年金的部分会预扣税金。通过在日本的纳税管理人申报后，可能退还全部或一部分。国民年金的部分不预扣税金。' },
      { q: '离开日本之前可以申请吗？', a: '可以邮寄，但申请书必须在预定迁出日当天或之后送达日本年金机构。送达时，您在日本必须已没有住址。' },
      { q: '缴纳超过5年会怎样？', a: '只能领取60个月的金额，并且全部缴纳记录都会清零。缴满10年的人不能申请，将来领取年金。' },
      { q: '以后再来日本工作，还能再申请吗？', a: '可以。每次离境后，都可以就那段期间提出申请。' },
    ],
    moreTitle: '相关页面', more: [{ href: P.ZH_HOME_PATH, label: '日本工资税后计算器' }],
    source: '出处：', sourceLabels: { jps: '日本年金机构：支付率（日语）', national: '日本年金机构：国民年金的金额（日语）', form: '日本年金机构：申请书', nta: '国税厅 No.12005（英语）', law: '厚生劳动省：2025年年金制度修改（日语）' },
  },
  vi: {
    path: P.VI_REFUND_PATH, home: { name: `${SITE_NAME} (Tiếng Việt)`, path: P.VI_HOME_PATH },
    title: 'Tính tiền Nenkin khi về nước (2026)｜Nenkin lần 1 và lần 2', h1: 'Tính tiền Nenkin khi về nước',
    description: `Về nước nhận lại bao nhiêu tiền nenkin? Lương 200.000 yên/tháng, đóng 3 năm: khoảng ${dot(refund(200_000, 36).gross)} yên. Tính cả thuế 20,42% và cách xin hoàn thuế lần 2.`,
    lead: `Với lương 200.000 yên mỗi tháng và 3 năm đóng Kosei Nenkin, số tiền nhận lại khoảng ${dot(refund(200_000, 36).gross)} yên. Sau khi trừ thuế ${dot(refund(200_000, 36).withheld)} yên, bạn nhận ${dot(refund(200_000, 36).net)} yên ở lần 1. Phần thuế có thể xin hoàn lại ở lần 2.`,
    tableTitle: 'Bảng tra tiền Kosei Nenkin', tableCaption: 'Số tiền trước thuế (yên), không có thưởng, lương không đổi', salaryHead: 'Lương tháng', months: (n) => `${n / 12} năm`, money: dot,
    nationalTitle: 'Bảng tra tiền Kokumin Nenkin', nationalCaption: 'Tháng đóng cuối từ tháng 4/2026 đến tháng 3/2027 (yên). Không bị trừ thuế', nationalHead: ['Số tháng đã đóng', 'Số tiền'], nationalRow: (a, b) => (b ? `${a}–${b} tháng` : `Từ ${a} tháng`),
    whoTitle: 'Ai được nhận', who: ['Không có quốc tịch Nhật và không còn địa chỉ ở Nhật', 'Đã đóng từ 6 tháng trở lên và chưa đủ 10 năm', 'Chưa từng có quyền nhận lương hưu hoặc trợ cấp khuyết tật của Nhật', 'Nộp đơn trong vòng 2 năm kể từ ngày không còn địa chỉ ở Nhật'],
    stepsTitle: 'Các bước nhận tiền',
    steps: [
      { title: 'Nộp giấy chuyển đi trước khi về nước', text: 'Nộp 転出届 tại văn phòng thành phố hoặc quận. Nếu đã nộp, bạn vẫn có thể xin nhận tiền sau khi rời Nhật, kể cả khi có giấy phép tái nhập cảnh.' },
      { title: 'Chọn người đại diện nộp thuế ở Nhật', text: 'Người này (納税管理人) làm thủ tục hoàn thuế cho bạn. Họ phải sống ở Nhật nhưng không cần bằng cấp. Nên đăng ký với sở thuế trước khi về.' },
      { title: 'Gửi đơn cho Cơ quan Hưu trí Nhật Bản', text: 'Kèm bản sao hộ chiếu, giấy xác nhận tài khoản ngân hàng và giấy tờ có số nenkin cơ bản.' },
      { title: 'Xin hoàn thuế 20,42% (lần 2)', text: 'Gửi giấy thông báo đã nhận cho người đại diện để họ nộp tờ khai hoàn thuế cho bạn.' },
    ],
    beforeTitle: 'Cần biết trước khi nộp đơn', before: [
      'Khi nhận tiền, toàn bộ thời gian đóng nenkin ở Nhật bị xóa. Phần vượt quá 60 tháng cũng mất mà không được tính thêm tiền.',
      'Mức tính tăng mỗi 6 tháng. Nếu chỉ còn thiếu 1–2 tháng để lên mức tiếp theo, ngày nghỉ việc sẽ làm thay đổi số tiền.',
      'Nếu đã đóng từ 10 năm trở lên, bạn không nhận khoản này mà sẽ nhận lương hưu sau này.',
    ],
    lawTitle: 'Thay đổi đã được thông qua', law: 'Luật thông qua năm 2025 sẽ nâng mức tối đa từ 5 năm lên 8 năm. Người rời Nhật với giấy phép tái nhập cảnh sẽ không được nộp đơn khi giấy phép còn hiệu lực. Ngày bắt đầu sẽ được quyết định trong vòng 4 năm kể từ tháng 6/2025.',
    faqTitle: 'Câu hỏi thường gặp', faqs: [
      { q: 'Nenkin lần 2 là gì?', a: 'Là tiền thuế 20,42% đã bị trừ ở lần 1. Người đại diện nộp thuế ở Nhật nộp tờ khai, và bạn có thể được hoàn toàn bộ hoặc một phần.' },
      { q: 'Có thể nộp đơn trước khi rời Nhật không?', a: 'Có thể gửi qua bưu điện nếu đơn đến nơi vào hoặc sau ngày dự định chuyển đi. Vào ngày đơn đến, bạn phải không còn địa chỉ ở Nhật.' },
      { q: 'Đóng quá 5 năm thì sao?', a: 'Bạn chỉ nhận mức của 60 tháng, và toàn bộ thời gian đã đóng bị xóa.' },
      { q: 'Quay lại Nhật làm việc thì có được nhận lần nữa không?', a: 'Có. Mỗi lần rời Nhật, bạn có thể xin nhận tiền cho khoảng thời gian làm việc của lần đó.' },
    ],
    moreTitle: 'Trang liên quan', more: [{ href: P.VI_HOME_PATH, label: 'Tính lương thực nhận tại Nhật' }],
    source: 'Nguồn: ', sourceLabels: { jps: 'Cơ quan Hưu trí Nhật Bản: mức tính (tiếng Nhật)', national: 'Cơ quan Hưu trí Nhật Bản: Kokumin Nenkin (tiếng Nhật)', form: 'Cơ quan Hưu trí Nhật Bản: mẫu đơn', nta: 'Tổng cục Thuế Nhật Bản No.12005 (tiếng Anh)', law: 'Bộ Y tế, Lao động và Phúc lợi: cải cách năm 2025 (tiếng Nhật)' },
  },
  pt: {
    path: P.PT_REFUND_PATH, home: { name: `${SITE_NAME} (Português)`, path: P.PT_HOME_PATH },
    title: 'Calculadora do Nenkin (2026)｜Quanto recebo do Dattai Ichijikin?', h1: 'Calculadora do Nenkin (Dattai Ichijikin)',
    description: `Quanto do Nenkin você recebe ao sair do Japão? Com 250.000 ienes por mês e 3 anos, cerca de ${dot(EX.gross)} ienes. Veja o imposto de 20,42% e como pedir a restituição.`,
    lead: `Com salário de 250.000 ienes por mês e 3 anos de Kosei Nenkin, o valor é de cerca de ${dot(EX.gross)} ienes. Depois do imposto de ${dot(EX.withheld)} ienes, ${dot(EX.net)} ienes caem na conta. É possível pedir a restituição desse imposto.`,
    tableTitle: 'Tabela do Kosei Nenkin', tableCaption: 'Valores em ienes antes do imposto, sem bônus e com o mesmo salário', salaryHead: 'Salário mensal', months: (n) => (n === 12 ? '1 ano' : `${n / 12} anos`), money: dot,
    nationalTitle: 'Tabela do Kokumin Nenkin', nationalCaption: 'Último pagamento entre abril de 2026 e março de 2027 (ienes). Sem imposto retido', nationalHead: ['Meses pagos', 'Valor'], nationalRow: (a, b) => (b ? `${a} a ${b}` : `${a} ou mais`),
    whoTitle: 'Quem pode receber', who: ['Não tem nacionalidade japonesa e não tem mais endereço no Japão', 'Contribuiu por pelo menos 6 meses e por menos de 10 anos', 'Nunca teve direito a uma aposentadoria ou pensão por invalidez do Japão', 'Faz o pedido em até 2 anos depois de deixar de ter endereço no Japão'],
    stepsTitle: 'Como pedir, passo a passo',
    steps: [
      { title: 'Entregue o aviso de mudança antes de sair', text: 'É o 転出届, feito na prefeitura. Com ele, você pode fazer o pedido depois de sair, mesmo com permissão de reentrada.' },
      { title: 'Escolha um representante fiscal no Japão', text: 'O 納税管理人 pede a restituição do imposto por você. Precisa morar no Japão, mas não precisa de licença. Registre-o na Receita antes de viajar, se possível.' },
      { title: 'Envie o formulário ao Serviço de Pensão do Japão', text: 'Junte cópia do passaporte, comprovante da conta bancária e o número básico do Nenkin.' },
      { title: 'Peça de volta o imposto de 20,42%', text: 'Mande o aviso de pagamento ao representante, que entrega a declaração para a restituição.' },
    ],
    beforeTitle: 'Confira antes de pedir', before: [
      'Brasil e Japão têm acordo de previdência. O tempo dos dois países pode ser somado para a aposentadoria. Ao receber o Dattai Ichijikin, o tempo no Japão é apagado e não pode mais ser somado.',
      'Se a soma dos períodos chega a 10 anos, não é possível pedir este pagamento, mas você pode ter aposentadoria no futuro.',
      'A taxa sobe a cada 6 meses e para em 60 meses. Se faltam 1 ou 2 meses para o próximo nível, a data de saída muda o valor.',
    ],
    lawTitle: 'Mudança já aprovada', law: 'Uma lei de 2025 vai aumentar o limite de 5 para 8 anos. Também não será possível pedir enquanto a permissão de reentrada estiver válida. A data de início será definida em até 4 anos a partir de junho de 2025.',
    faqTitle: 'Perguntas frequentes', faqs: [
      { q: 'O imposto de 20,42% pode ser devolvido?', a: 'Muitas vezes, todo ou em parte. Ele é retido só no Kosei Nenkin. O pedido é feito por um representante fiscal no Japão. No Kokumin Nenkin não há imposto retido.' },
      { q: 'Posso pedir antes de sair do Japão?', a: 'Pode enviar pelo correio, desde que o pedido chegue no dia previsto da mudança ou depois. Nesse dia, você não pode mais ter endereço no Japão.' },
      { q: 'Paguei por mais de 5 anos. O que acontece?', a: 'Você recebe o valor de 60 meses, e todo o tempo de contribuição é apagado.' },
      { q: 'Se eu voltar a trabalhar no Japão, posso receber de novo?', a: 'Sim. A cada saída, você pode pedir o valor referente àquele período.' },
    ],
    moreTitle: 'Páginas relacionadas', more: [{ href: P.PT_HOME_PATH, label: 'Calculadora de salário líquido no Japão' }],
    source: 'Fontes: ', sourceLabels: { jps: 'Serviço de Pensão do Japão: taxas (em japonês)', national: 'Serviço de Pensão do Japão: Kokumin Nenkin (em japonês)', form: 'Serviço de Pensão do Japão: formulário', nta: 'Receita do Japão No.12005 (em inglês)', law: 'Ministério da Saúde, Trabalho e Bem-Estar: reforma de 2025 (em japonês)' },
  },
};

const ALTERNATES = { ja: P.DATTAI_PATH, en: P.EN_REFUND_PATH, 'zh-Hans': P.ZH_REFUND_PATH, vi: P.VI_REFUND_PATH, pt: P.PT_REFUND_PATH };
const List = ({ items }: { items: readonly string[] }) => <ul>{items.map((t) => <li key={t}>{t}</li>)}</ul>;

const refundPage = (lang: RefundLang): PageSpec => {
  const c = COPY[lang];
  const crumbs = [c.home, { name: c.h1, path: c.path }];
  return {
    path: c.path,
    lang,
    alternates: ALTERNATES,
    title: `${c.title}｜${SITE_NAME}`,
    description: c.description,
    jsonLd: [...(lang === 'ja' ? [] : [breadcrumbLd(crumbs)]), toolAppLd(`${SITE_NAME} ${c.h1}`, c.path, c.description, lang), faqLd(c.faqs)],
    priority: 0.9,
    world: { tool: 'pension-refund', lang },
    top: (
      <>
        <Breadcrumb items={lang === 'ja' ? [{ name: c.h1 }] : [c.home, { name: c.h1 }]} />
        <Intro title={c.h1}><p className="intro__lead">{c.lead}</p></Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title={c.tableTitle}>
          <NumTable caption={c.tableCaption} head={[c.salaryHead, ...MONTHS.map(c.months)]} rows={SALARIES.map((s) => [c.money(s), ...MONTHS.map((m) => c.money(refund(s, m).gross))])} />
        </Section>
        <Section title={c.nationalTitle}>
          <NumTable caption={c.nationalCaption} head={c.nationalHead} rows={Array.from({ length: 10 }, (_, i) => [c.nationalRow((i + 1) * 6, i === 9 ? null : (i + 1) * 6 + 5), c.money(NATIONAL_REFUND_UNIT[2026] * (i + 1))])} />
        </Section>
        <Section title={c.whoTitle}><List items={c.who} /></Section>
        <Section title={c.stepsTitle}><Steps items={c.steps} /></Section>
        <Section title={c.beforeTitle}><List items={c.before} /></Section>
        <Section title={c.lawTitle}><p>{c.law}</p></Section>
        <Section title={c.faqTitle}><FaqList faqs={c.faqs} /></Section>
        <Section title={c.moreTitle}><LinkList items={[...c.more]} /></Section>
        <p className="doc__note">
          {c.source}
          {(Object.keys(SOURCES) as (keyof typeof SOURCES)[]).map((k, i) => (
            <span key={k}>{i > 0 && (lang === 'ja' || lang === 'zh-Hans' ? '、' : ', ')}<a href={SOURCES[k]} target="_blank" rel="noopener noreferrer">{c.sourceLabels[k]}</a></span>
          ))}
        </p>
      </article>
    ),
  };
};

export const refundPages = (): PageSpec[] => (['ja', 'en', 'zh-Hans', 'vi', 'pt'] as const).map(refundPage);
