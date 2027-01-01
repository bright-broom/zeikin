/*
 * 「税金・手取り・金利のよくある質問」（/shitsumon/）と llms-full.txt の中身。
 * 答えは、結論→条件の順に2〜3文で書く。金額は計算の関数から出し、手で書かない。
 */
import { BANKS_CHECKED, bankStats, depositInterest, FLAT35, JGB_RETAIL, POLICY_RATES, TAX_INTEREST } from '@domain/banks';
import { bonusPayment, furusatoLimitFor, MAN } from '@domain/tax';
import { calculateChange2027, calculateRetirementTax, getTaxCatalogStats, TAX_DETAILS } from '@domain/taxes';
import {
  baseInput, bonusAmountPath, calcGekkyu, calcNenshu, CHANGE_2027_PATH, FUKUGYO_PATH, furusatoNenshuPath, gekkyuPath,
  IRYOUHI_PATH, JUMINZEI_PATH, KABE_PATH, KAKUTEI_HUB_PATH, KINRI_BANK_PATH, KINRI_LOAN_PATH, KINRI_PATH, KINRI_RISOKU_PATH, nenshuPath,
  ONESTOP_PATH, requiredSalaryFor, SHINSOTSU_PATH, TAISHOKUKIN_PATH, taxDetailPath, TAXES_PATH, tedoriPath, TOUSHI_PATH, CAR_HOKEN_PATH, CAR_TAX_PATH, SHAKEN_PATH } from './pages';

export interface QaItem {
  q: string;
  a: string;
  href: string;
  /** リンクの文字 */
  more: string;
}
export interface QaGroup {
  id: string;
  title: string;
  items: QaItem[];
}

const yen = (n: number) => n.toLocaleString('ja-JP');
const WHO = '東京都・40歳未満・扶養なし・賞与なしの会社員';

const nenshu = (man: number): QaItem => {
  const e = calcNenshu(man).employee;
  const tax = e.incomeTax.annual + e.residentTax.annual;
  return {
    q: `年収${yen(man)}万円の手取りはいくらですか`,
    a: `2027年の制度では、年${yen(e.takeHome.annual)}円、月にすると${yen(e.takeHome.monthly)}円です。税金が年${yen(tax)}円、社会保険料が年${yen(e.totalTax.annual - tax)}円引かれます。${WHO}の場合です。`,
    href: nenshuPath(man),
    more: `年収${yen(man)}万円の内訳`,
  };
};

const gekkyu = (man: number): QaItem => {
  const e = calcGekkyu(man).employee;
  return {
    q: `月給${man}万円の手取りはいくらですか`,
    a: `2027年の制度では、${yen(e.takeHome.monthly)}円です。引かれるのは、所得税${yen(e.incomeTax.monthly)}円、住民税${yen(e.residentTax.monthly)}円、社会保険料${yen(e.totalTax.monthly - e.incomeTax.monthly - e.residentTax.monthly)}円です。${WHO}の場合です。`,
    href: gekkyuPath(man),
    more: `月給${man}万円の内訳`,
  };
};

const tedori = (man: number): QaItem => {
  const salary = requiredSalaryFor(man * MAN);
  return {
    q: `手取り${man}万円をもらうには、額面でいくら必要ですか`,
    a: `月給で約${yen(salary)}円です。賞与がなければ、年収は約${yen(Math.round((salary * 12) / MAN))}万円になります。${WHO}で、2027年の制度で計算しています。`,
    href: tedoriPath(man),
    more: `手取り${man}万円の額面`,
  };
};

const tax = (slug: string, q: string, more: string): QaItem => ({ q, a: TAX_DETAILS[slug].lead, href: taxDetailPath(slug), more });

export const qaGroups = (): QaGroup[] => {
  const s = getTaxCatalogStats();
  const bank = bankStats();
  const bonus = bonusPayment(baseInput(30 * MAN), 50 * MAN);
  const next = calculateChange2027({ monthlySalary: 30 * MAN, spouse: false, dependents: 0, food: 5 * MAN });
  const retire = calculateRetirementTax(1500 * MAN, 20);
  const policy = POLICY_RATES[POLICY_RATES.length - 1];
  const million = 100 * MAN;
  return [
    {
      id: 'tedori',
      title: '手取り',
      items: [
        nenshu(300), nenshu(400), nenshu(500), nenshu(600), nenshu(800), nenshu(1000),
        gekkyu(20), gekkyu(25), gekkyu(30), tedori(20), tedori(30),
        {
          q: 'ボーナス50万円の手取りはいくらですか',
          a: `約${yen(bonus.takeHome)}円です。社会保険料${yen(bonus.socialTotal)}円と所得税${yen(bonus.incomeTax)}円が引かれ、住民税は引かれません。月給30万円・東京都・40歳未満・扶養なしの会社員の場合です。`,
          href: bonusAmountPath(50),
          more: 'ボーナス50万円の内訳',
        },
        {
          q: '新卒1年目の手取りが、2年目より多いのはなぜですか',
          a: '1年目は住民税が引かれないためです。住民税は前の年の所得で決まり、働き始めた人は2年目の6月から引かれます。',
          href: SHINSOTSU_PATH,
          more: '新卒1年目の手取り',
        },
      ],
    },
    {
      id: 'kabe',
      title: '年収の壁と2027年の変更',
      items: [
        {
          q: '所得税は、年収いくらからかかりますか',
          a: '給与だけの人は、2027年分は年収178万円を超えるとかかります。給与所得控除の最低額74万円と、基礎控除104万円を足した額です。2026年分も同じです。',
          href: KABE_PATH,
          more: '年収の壁の一覧',
        },
        {
          q: '106万円の壁は、なくなったのですか',
          a: 'はい。月8.8万円以上という賃金の条件は、2026年10月1日に撤廃されました。いまは、従業員51人以上の会社などで週20時間以上働くと、年収に関係なく社会保険に入ります（学生などを除く）。',
          href: KABE_PATH,
          more: '年収の壁の一覧',
        },
        {
          q: '住民税は、年収いくらからかかりますか',
          a: '扶養する家族がいない給与だけの人は、2026年の年収が119万円を超えると、2027年度の住民税がかかります。東京23区などの場合で、地域によっては約112万円からかかります。',
          href: JUMINZEI_PATH,
          more: '住民税の計算と非課税の年収',
        },
        {
          q: '2027年に、給料の手取りは増えますか',
          a: `1月から、天引きの所得税が少し減ります。扶養なしの会社員で月給30万円なら、${yen(next.withheld2026)}円から${yen(next.withheld2027)}円になります。1年分の所得税は変わらないので、その分、年末調整で戻る額が少なくなります。`,
          href: CHANGE_2027_PATH,
          more: '2027年に変わる手取りと税金',
        },
        {
          q: '食料品の消費税は、いつから1%になりますか',
          a: '2027年4月1日から2029年3月31日までの2年間です。いま8%の食料品と飲み物が対象で、外食とお酒は10%のままです。',
          href: CHANGE_2027_PATH,
          more: '食費でいくら変わるかの計算',
        },
      ],
    },
    {
      id: 'zeikin',
      title: '税金の種類と税率',
      items: [
        {
          q: '日本には、税金が何種類ありますか',
          a: `法律に定められた税目は、国税${s.byAuthority.national}種、地方税${s.byAuthority.prefectural + s.byAuthority.municipal}種の計${s.total}種です。課税が止まっている${s.suspended}種と、2026年3月末に廃止された環境性能割${s.abolished}種を含む数で、除くと${s.active}種です。`,
          href: TAXES_PATH,
          more: '日本の税金の一覧',
        },
        {
          q: '所得税の税率は何%ですか',
          a: '5%から45%までの7段階です。年収ではなく、控除を引いた後の「課税所得」に対する率で、高い率は超えた部分だけにかかります。2027年分からは、所得税額の1%の防衛特別所得税と、1.1%の復興特別所得税も加わります。',
          href: taxDetailPath('shotokuzei'),
          more: '所得税の税率と計算',
        },
        {
          q: '住民税の税率は何%ですか',
          a: '前の年の課税所得の10%に、年5,000円を足した額が標準です。5,000円のうち1,000円は、国の森林環境税です。',
          href: JUMINZEI_PATH,
          more: '住民税の計算',
        },
        tax('sozokuzei', '相続税は、いくらまでかかりませんか', '相続税の計算'),
        tax('zoyozei', '贈与税は、いくらまでかかりませんか', '贈与税の計算'),
        tax('koteishisanzei', '固定資産税は、どう計算しますか', '固定資産税の計算'),
        tax('jidoshazei-shubetsuwari', '自動車税は、いくらですか', '排気量別の自動車税'),
        {
          q: '車検の税金と保険料は、いくらかかりますか',
          a: '1トン超1.5トン以下の普通車なら、2年分の重量税24,600円、自賠責保険18,560円、手数料2,100円で45,260円です（2026年11月から、指定工場、13年まで）。整備の費用は別です。',
          href: SHAKEN_PATH,
          more: '車検で払うお金の早見表',
        },
        {
          q: '13年を過ぎた車の税金は、いくら上がりますか',
          a: 'ガソリン車の自動車税は約15%上がります。1.5リットル超2リットル以下なら、年39,500円から45,400円です。ハイブリッド車と電気自動車は上がりません。車検の重量税も、13年と18年で上がります。',
          href: `${CAR_TAX_PATH}juka/`,
          more: '13年を過ぎた車の税額',
        },
        {
          q: '自動車保険料は、年末調整で控除できますか',
          a: 'できません。損害保険料控除は2007年分から廃止され、いま対象になるのは地震保険料です。個人事業主が仕事で使う車の保険料は、使う割合の分を経費にできます。',
          href: `${CAR_HOKEN_PATH}zeikin/`,
          more: '自動車保険と税金',
        },
        tax('jidoshazei-kankyoseinowari', '車を買うときの環境性能割は、いまもありますか', '環境性能割の廃止'),
        tax('kihatsuyuzei', 'ガソリン税は、1リットルいくらですか', '揮発油税'),
        tax('kokusai-kanko-ryokakuzei', '出国税（国際観光旅客税）は、いくらですか', '国際観光旅客税'),
        {
          q: '退職金に、税金はいくらかかりますか',
          a: `勤続20年までは「40万円×勤続年数」が控除されるので、20年なら800万円までかかりません。20年で1,500万円を受け取ると、所得税と住民税は合わせて約${yen(retire.totalTax)}円です。`,
          href: TAISHOKUKIN_PATH,
          more: '退職金の手取りの計算',
        },
        {
          q: '株の利益に、税金はいくらかかりますか',
          a: '利益の20.315%です。10万円の利益なら、20,315円です。NISAの口座で買った分の利益には、かかりません。',
          href: TOUSHI_PATH,
          more: '株と投資信託の税金',
        },
      ],
    },
    {
      id: 'shinkoku',
      title: '確定申告と控除',
      items: [
        {
          q: '2026年分の確定申告は、いつからいつまでですか',
          a: '所得税は、2027年2月16日（火）から3月15日（月）までです。税金が戻る申告は、2027年1月1日から出せます。',
          href: KAKUTEI_HUB_PATH,
          more: '確定申告の期限と必要な人',
        },
        {
          q: '副業は、いくらから確定申告が必要ですか',
          a: '会社員は、副業の所得が年20万円を超えると、所得税の確定申告が必要です。所得は、売上から経費を引いた額です。20万円以下でも、住民税の申告は必要です。',
          href: FUKUGYO_PATH,
          more: '副業の税金の計算',
        },
        {
          q: '医療費控除は、いくらから受けられますか',
          a: '1年に払った家族の医療費が10万円を超えた分です。総所得金額等が200万円未満の人は、その5%を超えた分になります。保険金などで補われた額は引きます。',
          href: IRYOUHI_PATH,
          more: '医療費控除で戻る額の計算',
        },
        {
          q: '年収500万円の人のふるさと納税は、いくらまでですか',
          a: `自己負担が2,000円で済むのは、約${yen(furusatoLimitFor(baseInput(Math.floor((500 * MAN) / 12))))}円までです。${WHO}の目安で、住宅ローン控除や医療費控除があると下がります。`,
          href: furusatoNenshuPath(500),
          more: '年収500万円の上限額と家族構成別の表',
        },
        {
          q: 'ワンストップ特例の期限は、いつですか',
          a: '2026年に寄附した分は、2027年1月10日（日）までに申請書が寄附先に届く必要があります。間に合わなくても、確定申告をすれば控除を受けられます。',
          href: ONESTOP_PATH,
          more: 'ワンストップ特例の期限と書類',
        },
      ],
    },
    {
      id: 'kinri',
      title: '金利',
      items: [
        {
          q: '日本銀行の政策金利は、いま何%ですか',
          a: `${Number.parseFloat(policy.rate)}%程度です。${policy.month}18日の会合で、1.25%程度からの引き上げが決まりました。`,
          href: KINRI_PATH,
          more: '政策金利の推移と金利の一覧',
        },
        {
          q: '普通預金の金利は、いま何%ですか',
          a: `多くの銀行で年0.50%です。${BANKS_CHECKED.replace(/^(\d+)-(\d+)-(\d+)$/, '$1年$2月$3日')}に公式ページで確かめられた${bank.withOrdinary}行のうち、${bank.atHalf}行が0.50%でした。2027年1月から2月に、0.60%へ上げる銀行が増えます。`,
          href: KINRI_BANK_PATH,
          more: '全国の銀行の預金金利',
        },
        {
          q: '100万円を1年預けると、利息はいくらですか',
          a: `金利0.50%なら、税金20.315%を引いて${yen(depositInterest(million, 0.5, 1).net)}円です。金利1%なら${yen(depositInterest(million, 1, 1).net)}円です。`,
          href: KINRI_RISOKU_PATH,
          more: '利息の計算',
        },
        {
          q: 'フラット35の金利は、いま何%ですか',
          a: `${FLAT35.month}は、借入期間21〜35年で年${FLAT35.to35}%、20年以下で年${FLAT35.to20}%です。融資率9割以下で団体信用生命保険が付く場合の、いちばん多い金利です。`,
          href: KINRI_LOAN_PATH,
          more: '住宅ローンの金利',
        },
        {
          q: '個人向け国債の金利は、いま何%ですか',
          a: `${JGB_RETAIL.period}に募集する分は、変動10年が年${JGB_RETAIL.floating10}%、固定5年が年${JGB_RETAIL.fixed5}%、固定3年が年${JGB_RETAIL.fixed3}%です。税引前で、変動10年は最初の半年の率です。`,
          href: KINRI_PATH,
          more: '国債と預金の金利の一覧',
        },
        {
          q: '税金の納付が遅れると、延滞税は何%ですか',
          a: `納期限の翌日から2か月までは年${TAX_INTEREST[0].y2027}%、その後は年${TAX_INTEREST[1].y2027}%です。2026年の${TAX_INTEREST[0].y2026}%と${TAX_INTEREST[1].y2026}%から上がりました。`,
          href: KINRI_PATH,
          more: '延滞税と利子税の割合',
        },
      ],
    },
  ];
};
