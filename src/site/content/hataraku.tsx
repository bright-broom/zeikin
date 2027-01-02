/*
 * 働く人が調べるお金。標準報酬月額の表、給与明細の見方、平均年収、残業代と、休んだとき・辞めたときのお金（/kyuyo/ の下）。
 * 金額は src/domain/benefits.ts と手取りの計算の関数から出す。雇用保険の上限額は毎年8月1日に変わる。
 */
import { MAN, salaryIncome, STANDARD_MONTHLY_GRADES, standardMonthly, HEALTH_INSURANCE_RATES, CHILD_SUPPORT_RATE } from '@domain/tax';
import type { TaxToolId } from '@domain/taxes';
import { CHILDCARE_WAGE, childcareBenefit, COMPANY_DAYS, MATERNITY_DAYS, overtimePay, OWN_DAYS, sicknessDaily, unemploymentDailyFromSalary } from '@domain/benefits';
import { kokuho as kokuhoOf } from '@domain/household';
import { AVERAGE_SALARY, incomeForTop, placeIn100, SALARY_BY_AGE, topShare } from '@domain/income-rank';
import { formatYen as yen } from '@utils';
import { LinkList, Section } from '../blocks';
import type { Faq } from '../blocks';
import { Bars } from '../figures';
import { guidePage, NumTable, Steps, TextTable } from '../guide';
import * as P from '../pages';
import type { PageSpec } from './types';
import { Sources, toolAppLd, YEAR } from './shared';

const Y = (n: number) => `${yen(n)}円`;
const pay = (monthly: number, o = {}) => P.calcSalary(monthly, o).employee;
/** 健康保険（支援金を含む）と厚生年金。給料が出なくても払う分 */
const insured = (monthly: number) => {
  const e = pay(monthly);
  return e.healthInsurance.monthly + (e.childSupport?.monthly ?? 0) + (e.pensionInsurance?.monthly ?? 0);
};
const LINKS = {
  kihonHenko: ['https://www.mhlw.go.jp/content/11607000/001729233.pdf', '厚生労働省「雇用保険の基本手当日額の変更」（2026年8月1日から）'],
  kihon: ['https://www.hellowork.mhlw.go.jp/insurance/insurance_basicbenefit.html', 'ハローワーク「基本手当について」'],
  nissu: ['https://www.hellowork.mhlw.go.jp/insurance/insurance_benefitdays.html', 'ハローワーク「基本手当の所定給付日数」'],
  koyoQa: ['https://www.hellowork.mhlw.go.jp/help/question05.html', 'ハローワーク「よくあるご質問（雇用保険について）」'],
  ikukyuGaku: ['https://www.mhlw.go.jp/content/001728499.pdf', '厚生労働省「支給限度額の変更」（2026年8月1日から）'],
  ikukyu: ['https://www.mhlw.go.jp/content/11900000/001599643.pdf', '厚生労働省「育児休業を取得される方へ」'],
  shobyo: ['https://www.kyoukaikenpo.or.jp/benefit/injury_and_sickness_allowance/index.html', '協会けんぽ「傷病手当金」'],
  shussan: ['https://www.kyoukaikenpo.or.jp/benefit/childbirth/001/index.html', '協会けんぽ「出産手当金」'],
  warimashi: ['https://jsite.mhlw.go.jp/kanagawa-roudoukyoku/content/contents/001107232.pdf', '神奈川労働局「割増賃金の計算方法」'],
  over60: ['https://www.mhlw.go.jp/content/000930914.pdf', '厚生労働省「月60時間を超える時間外労働の割増賃金率」'],
  heikin: ['https://www.nta.go.jp/publication/statistics/kokuzeicho/minkan2025/pdf/2025_001.pdf', '国税庁「令和7年分 民間給与実態統計調査」'],
  niniJoken: ['https://www.kyoukaikenpo.or.jp/g6/cat650/r315/', '協会けんぽ「任意継続の加入条件」'],
  niniHoken: ['https://www.kyoukaikenpo.or.jp/faq/voluntary_continuation/005/index.html', '協会けんぽ「任意継続の保険料」'],
  kokuho: ['https://www.mhlw.go.jp/stf/newpage_21517.html', '厚生労働省「国民健康保険の保険料・保険税について」'],
} as const;
const Src = ({ keys }: { keys: (keyof typeof LINKS)[] }) => (
  <p className="doc__note">
    出典：
    {keys.map((k, i) => (
      <span key={k}>{i > 0 && '、'}<a href={LINKS[k][0]} target="_blank" rel="noopener noreferrer">{LINKS[k][1]}</a></span>
    ))}
  </p>
);
const withTool = (page: PageSpec, tool: TaxToolId, name: string): PageSpec => ({ ...page, tool, jsonLd: [...page.jsonLd, toolAppLd(`ZEIKIN ${name}`, page.path, page.description)] });
const COND = '東京都・40歳未満・扶養なしの会社員';

/* ───────── 失業保険 ───────── */
const shitsugyo = (): PageSpec => {
  const d = (m: number) => unemploymentDailyFromSalary(m, '30to44');
  const faqs: Faq[] = [
    { q: '失業保険は手取りで計算しますか', a: '手取りではなく、税金や保険料を引かれる前の給料で計算します。残業代と通勤手当は入れ、賞与は入れません。' },
    { q: '失業保険に税金はかかりますか', a: 'かかりません。確定申告の所得にも入れないので、税金の扶養に入るかどうかを見るときも数えません。' },
    { q: '自己都合で辞めると、いつから受け取れますか', a: '手続きの日から7日間の待期の後、原則1か月の給付制限があります。辞めた日が2025年4月1日以後の人の決まりです。5年間に正当な理由のない自己都合の退職をくり返していると、3か月になることがあります。' },
    { q: '失業保険を受けながらアルバイトはできますか', a: 'できますが、働いた日と収入を必ず申告します。1日4時間以上働いた日の分は先送りになり、4時間未満でも、収入によって減ることがあります。週20時間以上の仕事に就くと、就職したものとして扱われます。' },
    { q: '受け取っている間、家族の健康保険の扶養に入れますか', a: '1日分が3,612円以上（60歳以上などは5,000円以上）だと、受け取っている間は入れないのが一般的です。家族の会社の健康保険に確かめます。' },
  ];
  return withTool(guidePage({
    path: P.SHITSUGYO_PATH,
    title: `失業保険の計算（${YEAR}）｜月給・手取り別にいくらもらえるか、日数の早見表`,
    h1: '失業保険（基本手当）の計算',
    description: `失業保険は1日いくら、何日もらえるか。月給20万円なら1日${Y(d(200_000))}、30万円なら${Y(d(300_000))}が目安です。手取りからの早見表、自己都合と会社都合の日数、始まる時期も。`,
    lead: `月給30万円だった人（30〜44歳）は、1日${Y(d(300_000))}、28日分で${Y(d(300_000) * 28)}が目安です。給料が低い人ほど、もとの給料に対する割合が高くなります。`,
    faqs,
    body: (
      <>
        <Section title="月給ごとの失業保険の早見表">
          <NumTable
            caption="30〜44歳の人。月給は、辞める前6か月の平均（賞与を除き、引かれる前の額）"
            head={['月給', '1日分', '28日分', '90日で', '120日で']}
            rows={[15, 18, 20, 22, 25, 28, 30, 35, 40, 50].map((m) => { const x = d(m * MAN); return [`${m}万円`, Y(x), Y(x * 28), Y(x * 90), Y(x * 120)]; })}
          />
          <p>1日分には、年齢ごとに上限があります。30歳未満は7,450円、30〜44歳は8,270円、45〜59歳は9,110円、60〜64歳は7,830円です。いちばん低い額は2,562円です。</p>
          <Src keys={['kihonHenko']} />
        </Section>
        <Section title="手取りから探す早見表">
          <NumTable
            caption={`辞める前の手取りから、引かれる前の月給を逆算した目安（${COND}）`}
            head={['手取り', '引かれる前の月給', '1日分', '28日分']}
            rows={[12, 15, 18, 20, 23, 25, 30].map((t) => { const s = P.requiredSalaryFor(t * MAN); const x = d(s); return [`${t}万円`, `約${Y(s)}`, Y(x), Y(x * 28)]; })}
          />
          <p>失業保険には税金がかからず、雇用保険料も引かれません。その代わり、国民健康保険料や国民年金、住民税は自分で払います。</p>
        </Section>
        <Section title="もらえる日数">
          <NumTable caption="自己都合・定年などで辞めた人（年齢は関係ない）" head={['雇用保険に入っていた年数', '日数']} rows={[['1年未満', '原則なし'], ['1〜9年', `${OWN_DAYS[1]}日`], ['10〜19年', `${OWN_DAYS[3]}日`], ['20年以上', `${OWN_DAYS[4]}日`]]} />
          <NumTable caption="倒産・解雇など、会社都合で辞めた人" head={['年齢', '1年未満', '1〜4年', '5〜9年', '10〜19年', '20年以上']} rows={COMPANY_DAYS.map(([label, days]) => [label, ...days.map((n) => (n === null ? '—' : `${n}日`))])} />
          <Src keys={['nissu']} />
        </Section>
        <Section title="1日分の計算の順番">
          <Steps items={[
            { title: '6か月の給料を足す', text: '辞める直前の6か月に、毎月決まって払われた給料の合計。残業代と通勤手当を入れ、賞与は入れません。' },
            { title: '180で割る', text: `賃金日額といいます。月給30万円なら、180万円÷180で${Y(10_000)}です。` },
            { title: '80%から50%をかける', text: '低い給料ほど80%に近く、高いほど50%に近づきます。60〜64歳は45%までです。' },
            { title: '上限と比べる', text: '年齢ごとの上限を超えたら、上限の額になります。上限は毎年8月1日に変わります。' },
          ]} />
        </Section>
        <Section title="受け取れる人の条件">
          <TextTable head={['条件', '内容']} rows={[
            ['働く意思と能力', 'すぐに働ける状態で、仕事を探していること。病気や妊娠ですぐに働けない人は、期間の延長を申し込む'],
            ['加入の期間（自己都合など）', '辞める前の2年間に、合わせて12か月以上'],
            ['加入の期間（会社都合など）', '辞める前の1年間に、合わせて6か月以上'],
            ['受け取れる期限', '原則として、辞めた日の翌日から1年。遅れて手続きすると、日数が残っても受け取れなくなる'],
          ]} />
          <Src keys={['kihon', 'koyoQa']} />
          <LinkList items={[
            { href: P.TAISHOKU_PATH, label: '退職後の健康保険と住民税' },
            { href: P.TAISHOKUKIN_PATH, label: '退職金の手取り' },
            { href: `${P.CHIGAI_PATH}tetsuzuki/`, label: '会社を辞めて独立する手続き' },
          ]} />
        </Section>
      </>
    ),
  }), 'shitsugyo', '失業保険の計算');
};

/* ───────── 育休 ───────── */
const ikukyu = (): PageSpec => {
  const at30 = childcareBenefit(300_000);
  const net = (m: number) => pay(m).takeHome.monthly;
  const faqs: Faq[] = [
    { q: '育休手当は手取りの何割ですか', a: `月給30万円なら、最初の180日は30日で${Y(at30.first)}です。ふだんの手取り${Y(net(300_000))}の約${Math.round((at30.first / net(300_000)) * 100)}%にあたります。税金がかからず、社会保険料も免除されるためです。` },
    { q: '手取り10割になるのは、どんなときですか', a: '子が生まれた後の決められた期間に、原則として夫婦とも14日以上の育休を取ると、28日まで13%が上乗せされます。67%と合わせて80%になり、税金と社会保険料がかからない分、ふだんの手取りとほぼ同じになります。' },
    { q: '育休手当に上限はありますか', a: `あります。休む前の賃金は月${Y(CHILDCARE_WAGE.max)}までで計算するので、30日あたり最初の180日は332,454円、その後は248,100円が上限です（2026年8月1日から）。` },
    { q: '育休手当は、いつ振り込まれますか', a: '原則として2か月ごとに、会社を通して申請します。初回は、休み始めてから2〜3か月後になることが多く、その間の生活費の準備が要ります。' },
    { q: '育休中の住民税はどうなりますか', a: '前の年の所得にかかるので、育休中も払います。給料から引けないため、会社に渡すか、自分で納めます。育休手当は所得に入らないので、翌年度の住民税は下がります。' },
    { q: '男性も受け取れますか', a: '受け取れます。計算は同じです。生まれてから8週間以内に28日まで取れる「産後パパ育休」の間は、67%の出生時育児休業給付金が出ます。' },
  ];
  return withTool(guidePage({
    path: P.IKUKYU_PATH,
    title: `育休手当の計算（${YEAR}）｜月給別の早見表と、手取りの何割か・上限額`,
    h1: '育休手当（育児休業給付金）の計算',
    description: `育休手当は、最初の180日が給料の67%、その後は50%。月給30万円なら30日で${Y(at30.first)}と${Y(at30.later)}です。手取りとの比べ、上限額、手取り10割になる条件も。`,
    lead: `最初の180日は給料の67%、その後は50%です。月給30万円なら、30日あたり${Y(at30.first)}、181日目からは${Y(at30.later)}になります。`,
    faqs,
    body: (
      <>
        <Section title="月給ごとの育休手当の早見表">
          <NumTable
            caption={`30日あたりの額。ふだんの手取りは${COND}の例`}
            head={['月給', '最初の180日', '181日目から', 'ふだんの手取り', '最初の180日の割合']}
            rows={[18, 20, 22, 25, 28, 30, 35, 40, 50, 60].map((m) => { const b = childcareBenefit(m * MAN); const n = net(m * MAN); return [`${m}万円`, Y(b.first), Y(b.later), Y(n), `${Math.round((b.first / n) * 100)}%`]; })}
          />
          <p>月給は、休む前6か月の平均で、残業代と通勤手当を含み、賞与を含みません。ふだんの手取りからは住民税も引いています。育休中は、住民税を別に払います。</p>
          <Src keys={['ikukyuGaku']} />
        </Section>
        <Section title="28日までの上乗せ（手取り10割相当）">
          <NumTable caption="28日休んだときの額" head={['月給', '67%の分', '13%の上乗せ', '合計']} rows={[20, 25, 30, 40, 50].map((m) => { const b = childcareBenefit(m * MAN); const base = Math.floor((b.first / 30) * 28); return [`${m}万円`, Y(base), Y(b.extra), Y(base + b.extra)]; })} />
          <p>父は生まれてから8週間以内、母は産後休業の後の8週間以内に、それぞれ14日以上の育休を取ることが条件です。配偶者が専業主婦（夫）のときや、ひとり親のときは、本人だけで受け取れます。</p>
          <Src keys={['ikukyu']} />
        </Section>
        <Section title="税金と保険料の扱い">
          <TextTable head={['引かれるもの', '育休中']} rows={[
            ['所得税', 'かからない'],
            ['住民税', '育休手当にはかからない。前の年の所得の分は払う'],
            ['健康保険・厚生年金', '会社が届けると、本人も会社も免除。将来の年金は、払ったものとして計算する'],
            ['雇用保険', '給料が出なければかからない'],
          ]} />
        </Section>
        <Section title="受け取れる人の条件">
          <ul className="doc__list">
            <li>雇用保険に入っていて、1歳になる前の子を育てるために休む</li>
            <li>休む前の2年間に、11日以上（または80時間以上）働いた月が12か月以上ある</li>
            <li>休んでいる間に働く日が、30日ごとに10日以下（10日を超えるなら80時間以下）</li>
            <li>休んでいる間の給料が、休む前の80%に届かない</li>
          </ul>
          <p>保育所に入れないときなどは、1歳6か月、さらに2歳まで延ばせます。</p>
          <LinkList items={[
            { href: P.SHUSSAN_PATH, label: '育休の前に受け取る出産手当金' },
            { href: `${P.JUMINZEI_PATH}itsukara/`, label: '住民税はいつから、どう納めるか' },
            { href: '/tedori/kazoku/', label: '子どもがいる人の手取り' },
          ]} />
        </Section>
      </>
    ),
  }), 'ikukyu', '育休手当の計算');
};

/* ───────── 傷病手当金 ───────── */
const shobyo = (): PageSpec => {
  const at = (m: number) => sicknessDaily(standardMonthly(m * MAN));
  const faqs: Faq[] = [
    { q: '傷病手当金は、土日も数えますか', a: '数えます。最初の連続した3日は待期といって対象外で、有給休暇や土日、祝日も入ります。4日目からは、給料が出ない休みの日のすべてが対象です。' },
    { q: '傷病手当金に税金はかかりますか', a: 'かかりません。年末調整や確定申告の収入にも入れません。' },
    { q: '退職した後も受け取れますか', a: '辞める日までに健康保険に続けて1年以上入っていて、辞める日に受け取っているか、受け取れる状態なら、続けて受け取れます。辞める日に出勤すると、受け取れなくなります。' },
    { q: '有給休暇とどちらが得ですか', a: '有給休暇は給料の全額が出るので、短い休みなら有給休暇のほうが多くなります。給料が出た日は、傷病手当金は出ません（給料のほうが少なければ、差の額が出ます）。' },
    { q: '国民健康保険でも受け取れますか', a: '市区町村の国民健康保険では、原則として出ません。会社の健康保険に入っている人の給付です。' },
  ];
  return withTool(guidePage({
    path: P.SHOBYO_PATH,
    title: `傷病手当金の計算（${YEAR}）｜月給別の早見表と、保険料を引いて手元に残る額`,
    h1: '傷病手当金の計算',
    description: `病気やけがで会社を休んだときの傷病手当金。月給30万円なら1日${Y(at(30))}、30日で${Y(at(30) * 30)}が目安です。社会保険料を引いて残る額、期間、退職後の扱いも。`,
    lead: `給料のおよそ3分の2が、休んだ4日目から、通算1年6か月まで出ます。月給30万円なら1日${Y(at(30))}です。`,
    faqs,
    body: (
      <>
        <Section title="月給ごとの傷病手当金の早見表">
          <NumTable
            caption={`30日分の額と、休んでいる間も払う社会保険料を引いた額（${COND}）`}
            head={['月給', '1日分', '30日分', '社会保険料', '残る額']}
            rows={[18, 20, 22, 25, 28, 30, 35, 40, 50].map((m) => { const x = at(m); const p = insured(m * MAN); return [`${m}万円`, Y(x), Y(x * 30), Y(p), Y(x * 30 - p)]; })}
          />
          <p>休んでいる間も、健康保険と厚生年金の保険料はかかります。給料から引けないので、会社に払います。前の年の所得にかかる住民税も、別に払います。</p>
        </Section>
        <Section title="1日分の計算の順番">
          <Steps items={[
            { title: '標準報酬月額を平均する', text: '受け取り始める前の、続けて12か月の標準報酬月額を平均します。給与明細に書いていなければ、会社に聞くか、マイナポータルで確かめます。' },
            { title: '30で割る', text: '10円未満を四捨五入します。平均30万円なら10,000円です。' },
            { title: '3分の2をかける', text: `1円未満を四捨五入します。10,000円なら${Y(6_667)}です。` },
          ]} />
          <p>入ってから12か月に満たない人は、自分の平均と、加入者全体の平均（協会けんぽは32万円）の低いほうで計算します。</p>
          <Src keys={['shobyo']} />
        </Section>
        <Section title="受け取れる人の条件">
          <ul className="doc__list">
            <li>仕事とは関係のない病気やけが（仕事が原因なら労災保険）</li>
            <li>治療のために、これまでの仕事ができない</li>
            <li>連続した3日を含めて、4日以上休んだ</li>
            <li>休んだ日に給料が出ていない</li>
          </ul>
          <LinkList items={[
            { href: P.HYOJUN_PATH, label: '標準報酬月額の表' },
            { href: P.KOGAKU_PATH, label: '高額療養費の計算' },
            { href: P.IRYOUHI_PATH, label: '医療費控除で戻る額' },
            { href: P.SHITSUGYO_PATH, label: '辞めたときの失業保険' },
          ]} />
        </Section>
      </>
    ),
  }), 'shobyo', '傷病手当金の計算');
};

/* ───────── 出産手当金 ───────── */
const shussan = (): PageSpec => {
  const at = (m: number) => sicknessDaily(standardMonthly(m * MAN));
  const days = MATERNITY_DAYS.before + MATERNITY_DAYS.after;
  const later = (m: number) => { const b = childcareBenefit(m * MAN); return Math.round((b.first / 30) * 180 + (b.later / 30) * 120); };
  const faqs: Faq[] = [
    { q: '出産手当金は、いつ振り込まれますか', a: '産後の休みが終わってから、まとめて申請する人が多く、出産から3〜4か月後になることがあります。産前と産後に分けて申請することもできます。' },
    { q: '出産手当金に税金はかかりますか', a: 'かかりません。産休中は、会社が届けると健康保険と厚生年金の保険料も免除されます。住民税は、前の年の所得の分を払います。' },
    { q: '出産育児一時金とは違うものですか', a: '違います。出産育児一時金は出産の費用のためのもので、原則50万円です。出産手当金は、働いている人が休んだ間の給料の代わりです。条件を満たせば、両方を受け取れます。' },
    { q: '退職しても受け取れますか', a: '辞める日までに健康保険に続けて1年以上入っていて、辞める日に受け取っているか、受け取れる状態なら受け取れます。辞める日に出勤すると、辞めた後の分は受け取れません。' },
    { q: '予定日より遅れたときはどうなりますか', a: '遅れた日数の分も受け取れます。3日遅れたら、42日、3日、56日を合わせた101日分です。' },
  ];
  return withTool(guidePage({
    path: P.SHUSSAN_PATH,
    title: `出産手当金の計算（${YEAR}）｜月給別にいくら・いつもらえるかと、育休手当との合計`,
    h1: '出産手当金の計算',
    description: `産休中の出産手当金は、給料のおよそ3分の2が98日分。月給25万円なら合計${Y(at(25) * days)}が目安です。月給別の早見表、育休手当と合わせた額、申請の時期も。`,
    lead: `産前42日と産後56日の合わせて${days}日分、給料のおよそ3分の2が出ます。月給25万円なら、合計${Y(at(25) * days)}が目安です。`,
    faqs,
    body: (
      <>
        <Section title="月給ごとの出産手当金の早見表">
          <NumTable
            caption={`予定日に1人を産み、${days}日休んだとき。育休手当は、その後の10か月（300日）分`}
            head={['月給', '1日分', `${days}日分`, '育休手当', '合計']}
            rows={[18, 20, 22, 25, 28, 30, 35, 40].map((m) => { const x = at(m) * days; return [`${m}万円`, Y(at(m)), Y(x), Y(later(m)), Y(x + later(m))]; })}
          />
          <p>このほかに、出産の費用として出産育児一時金（原則50万円）が出ます。</p>
        </Section>
        <Section title="対象になる日数">
          <TextTable head={['場合', '日数']} rows={[
            ['1人を予定日どおりに出産', '産前42日＋産後56日＝98日'],
            ['双子以上', '産前98日＋産後56日＝154日'],
            ['予定日より遅れた', '遅れた日数を足す'],
            ['予定日より早まった', '産前に実際に休んだ日数だけになる'],
          ]} />
          <p>出産の日は、産前の42日に入ります。休んだ日に給料が出たときは、その分は出ません。給料のほうが少なければ、差の額が出ます。</p>
          <Src keys={['shussan']} />
        </Section>
        <Section title="休む前から復帰までの順番">
          <Steps items={[
            { title: '産前休業', when: '予定日の42日前から', text: '本人が希望すると休めます。社会保険料の免除は、会社が届けます。' },
            { title: '出産', text: '出産育児一時金は、病院に直接払われる方法が一般的です。' },
            { title: '産後休業', when: '出産の翌日から56日', text: '法律で、原則として働けない期間です。終わったら出産手当金を申請します。' },
            { title: '育児休業', when: '産後休業の翌日から、子が1歳になるまで', text: 'ここからは雇用保険の育休手当に変わります。' },
          ]} />
          <LinkList items={[
            { href: P.IKUKYU_PATH, label: '育休手当の計算' },
            { href: P.HYOJUN_PATH, label: '標準報酬月額の表' },
            { href: P.IRYOUHI_PATH, label: '出産の費用と医療費控除' },
          ]} />
        </Section>
      </>
    ),
  }), 'shussan', '出産手当金の計算');
};

/* ───────── 残業代 ───────── */
const zangyo = (): PageSpec => {
  const ot = (m: number, h: number) => overtimePay({ salary: m * MAN, hours: 160, overtime: h }).total;
  const net = (m: number, h: number) => pay(m * MAN + ot(m, h)).takeHome.monthly - pay(m * MAN).takeHome.monthly;
  const faqs: Faq[] = [
    { q: '残業代は、手取りでいくら増えますか', a: `月給25万円の人が20時間残業すると、残業代は${Y(ot(25, 20))}です。その状態が1年続くと、税金と社会保険料が増えるため、手取りの増え方は月${Y(net(25, 20))}ほどになります。` },
    { q: '固定残業代があると、残業代は出ませんか', a: '決められた時間を超えた分は、別に払われます。求人や契約書で、何時間分でいくらかを確かめます。' },
    { q: '残業時間は、15分単位で切り捨ててもよいですか', a: '1日ごとに切り捨てることは、認められていません。1か月の合計で、30分未満を切り捨て、30分以上を1時間に切り上げる方法は認められています。' },
    { q: 'パートやアルバイトにも残業代は出ますか', a: '出ます。1日8時間か週40時間を超えた分は、時給の1.25倍以上です。契約の時間を超えても、8時間までの分は割増しなしの時給になるのが一般的です。' },
    { q: '管理職に残業代は出ませんか', a: '経営者と一体の立場にある「管理監督者」には、残業と休日の割増しがありません。役職の名前ではなく、権限や待遇で決まります。深夜の割増しは、管理監督者にも必要です。' },
  ];
  return withTool(guidePage({
    path: P.ZANGYO_PATH,
    title: `残業代の計算（${YEAR}）｜月給・残業時間別の早見表と、手取りで増える額`,
    h1: '残業代の計算',
    description: `残業代は「月給÷1か月の平均の労働時間×1.25×残業時間」。月給25万円で20時間なら${Y(ot(25, 20))}が目安です。早見表、手取りで増える額、深夜・休日・60時間超の割増率も。`,
    lead: `月給25万円の人が20時間残業すると、${Y(ot(25, 20))}が目安です（1か月160時間で計算）。1時間あたりの賃金に、25%以上を足して払われます。`,
    faqs,
    body: (
      <>
        <Section title="月給と残業時間ごとの早見表">
          <NumTable caption="引かれる前の残業代。1か月の平均の所定労働時間は160時間、深夜と休日はなし" head={['月給', '10時間', '20時間', '30時間', '45時間', '60時間']} rows={[18, 20, 22, 25, 28, 30, 35, 40].map((m) => [`${m}万円`, ...[10, 20, 30, 45, 60].map((h) => Y(ot(m, h)))])} />
        </Section>
        <Section title="手取りで増える額">
          <NumTable caption={`同じ残業が1年続いたとき、1か月に増える手取り（${COND}）`} head={['月給', '残業代（20時間）', '増える手取り', '残業代（45時間）', '増える手取り']} rows={[20, 25, 30, 35, 40].map((m) => [`${m}万円`, Y(ot(m, 20)), Y(net(m, 20)), Y(ot(m, 45)), Y(net(m, 45))])} />
          <p>ある月だけ残業が増えたときは、社会保険料はすぐには変わらず、手取りはこれより多く増えます。4月から6月に残業が多いと、9月からの社会保険料が上がることがあります。</p>
          <LinkList items={[{ href: P.HYOJUN_PATH, label: '保険料が決まるしくみと等級の表' }]} />
        </Section>
        <Section title="1時間あたりの賃金の出し方">
          <Steps items={[
            { title: '1か月の平均の所定労働時間を出す', text: '（365日−年間休日）×1日の所定労働時間÷12。年間休日125日、1日8時間なら160時間です。' },
            { title: '月給を割る', text: '月給24万円なら、24万円÷160時間で1,500円です。' },
            { title: '割増率をかける', text: '1,500円×1.25で、残業1時間あたり1,875円です。' },
          ]} />
          <p>月給からは、家族手当、通勤手当、別居手当、子女教育手当、住宅手当、臨時の賃金、1か月を超える期間ごとの賃金を除きます。人数や距離、家賃と関係なく全員に同じ額を払う手当は、名前がこれと同じでも除けません。</p>
          <Src keys={['warimashi']} />
        </Section>
        <Section title="割増率の一覧">
          <TextTable head={['働いた時間', '割増率（最低）']} rows={[
            ['1日8時間・週40時間を超えた', '25%'],
            ['1か月に60時間を超えた分', '50%（会社の大きさに関係なく）'],
            ['夜10時から朝5時', '25%を上乗せ。残業と重なれば50%'],
            ['法定休日', '35%。深夜と重なれば60%'],
          ]} />
          <Src keys={['over60']} />
        </Section>
      </>
    ),
  }), 'zangyo', '残業代の計算');
};

/* ───────── 退職後の保険と住民税 ───────── */
const taishoku = (): PageSpec => {
  const rate = HEALTH_INSURANCE_RATES['東京都'] + CHILD_SUPPORT_RATE;
  const nini = (man: number) => Math.floor(Math.min(320_000, standardMonthly((man * MAN) / 12)) * rate);
  const kokuho = (man: number, laidOff = false) => kokuhoOf({ income: salaryIncome(man * MAN), members: 1, care: 0, earnerCare: false, laidOff }).monthly;
  const faqs: Faq[] = [
    { q: '任意継続と国民健康保険は、どちらが安いですか', a: `前の年の年収400万円で東京23区に住む人の目安は、任意継続が月${Y(nini(400))}、国民健康保険が月${Y(kokuho(400))}です。会社都合で辞めた人は、国民健康保険が月${Y(kokuho(400, true))}ほどに下がります。扶養する家族が多い人は、家族の分の保険料が増えない任意継続が安くなりやすくなります。` },
    { q: '任意継続は途中でやめられますか', a: 'やめられます。申し出ると、受け付けられた月の翌月1日に抜けます。1年目は任意継続、前の年の収入が下がった2年目は国民健康保険、という選び方ができます。' },
    { q: '届け出が14日を過ぎたら、どうなりますか', a: '国民健康保険には、過ぎても入れます。保険料は、会社の健康保険が切れた日までさかのぼってかかります。届け出までにかかった医療費は、いったん全額を払うことがあります。' },
    { q: '最後の給料が少ないのは、なぜですか', a: '1月から5月に辞めると、5月までの住民税がまとめて引かれるためです。月末に辞めると、その月の社会保険料もかかり、2か月分が引かれることがあります。' },
  ];
  return guidePage({
    path: P.TAISHOKU_PATH,
    title: `退職後の健康保険と住民税（${YEAR}）｜任意継続と国民健康保険はどちらが安いか`,
    h1: '退職後の健康保険と住民税',
    description: `会社を辞めた後の健康保険は、任意継続・国民健康保険・家族の扶養の3つ。年収別の保険料の比べ、期限（20日・14日）、退職した月ごとの住民税の払い方、国民年金をまとめました。`,
    lead: '次の会社にすぐ入らない人は、健康保険と年金を自分で切り替えます。任意継続は20日以内、国民健康保険と国民年金は14日以内です。',
    faqs,
    body: (
      <>
        <Section title="3つの選び方の比較">
          <TextTable head={['選び方', '保険料', '期限', '向いている人']} rows={[
            ['家族の扶養', '0円', '早めに（目安は5日以内）', 'これからの年収の見込みが130万円に届かない人（60歳以上は180万円）'],
            ['任意継続', '会社が払っていた分も自分で払う。上限あり', '辞めた日の翌日から20日以内', '扶養する家族がいる人、給料が高かった人'],
            ['国民健康保険', '前の年の所得と人数で決まる', '14日以内', '会社都合で辞めた人、前の年の収入が少ない人'],
          ]} />
          <p>任意継続に入れるのは、辞めるまで健康保険に続けて2か月以上入っていた人で、期間は2年までです。</p>
          <Src keys={['niniJoken', 'kokuho']} />
        </Section>
        <Section title="年収別の保険料の比較">
          <NumTable caption="1か月あたりの目安。東京23区・協会けんぽ・40歳未満・1人・賞与なし" head={['前の年の年収', '任意継続', '国民健康保険', '国民健康保険（会社都合）']} rows={[250, 300, 350, 400, 500, 600, 800].map((m) => [`${m}万円`, Y(nini(m)), Y(kokuho(m)), Y(kokuho(m, true))])} />
          <p>任意継続は、標準報酬月額32万円（2026年度、協会けんぽ）が上限なので、それより給料が高くても増えません。国民健康保険は市区町村で大きく違います。所得が低い世帯の軽減（7割・5割・2割）を入れて計算しています。</p>
          <p>倒産、解雇、契約の更新がなかったときなどは、前の年の給与所得を30%とみなして国民健康保険料を計算します。辞めた翌年度の末まで続きます。市区町村への届け出が要ります。</p>
          <Src keys={['niniHoken']} />
          <Sources keys={['niniJogen']} />
        </Section>
        <Section title="退職した月ごとの住民税">
          <TextTable head={['辞めた月', '住民税の払い方']} rows={[
            ['1月から5月', '5月までの残りを、最後の給料や退職金からまとめて引く'],
            ['6月から12月', '翌月からの分を自分で納める。申し出れば、まとめて引いてもらえる'],
            ['次の会社が決まっている', '前の会社が届けを出すと、新しい会社で天引きを続けられる'],
          ]} />
          <p>住民税は前の年の所得にかかります。辞めて収入がなくなっても、翌年の5月までは、働いていた年の分を払います。</p>
          <LinkList items={[{ href: `${P.JUMINZEI_PATH}itsukara/`, label: '住民税はいつから、どう納めるか' }, { href: P.KOKUHO_PATH, label: '国民健康保険料の計算（家族の人数ごと）' }]} />
        </Section>
        <Section title="辞めた後の手続きの順番">
          <Steps items={[
            { title: '健康保険を選ぶ', when: '14日以内か20日以内', text: '市区町村の窓口で国民健康保険料の見込みを聞き、任意継続の額と比べます。' },
            { title: '国民年金に切り替える', when: '14日以内', text: '20歳から59歳の人は、市区町村で手続きします。収入がなくなったことによる免除も申し込めます。扶養されている配偶者の分も変わります。' },
            { title: '失業保険を申し込む', when: '離職票が届いたら', text: 'ハローワークで求職の申し込みをします。' },
            { title: '確定申告をする', when: '翌年', text: '年内に再就職しなかった人は、年末調整がありません。申告すると、引かれすぎた所得税が戻ることが多くあります。' },
          ]} />
          <LinkList items={[
            { href: P.SHITSUGYO_PATH, label: '失業保険の計算' },
            { href: P.TAISHOKUKIN_PATH, label: '退職金の手取り' },
            { href: P.KANPU_PATH, label: '年の途中で辞めた人の還付申告' },
          ]} />
        </Section>
      </>
    ),
  });
};

/* ───────── 標準報酬月額 ───────── */
const hyojun = (): PageSpec => {
  const e30 = pay(300_000);
  const faqs: Faq[] = [
    { q: '標準報酬月額は、どこを見れば分かりますか', a: '給与明細に書いてあれば、その額です。なければ、健康保険料か厚生年金保険料の額を、このページの表から探します。ねんきんネットやマイナポータルでも確かめられます。' },
    { q: '通勤手当も入りますか', a: '入ります。基本給、残業代、役職手当、通勤手当、住宅手当など、働いた対価として受け取るものを足します。通勤手当は税金がかからなくても、社会保険料の計算には入ります。年3回以下の賞与は入りません。' },
    { q: '4月から6月に残業すると、損をしますか', a: '毎年4月から6月に払われた給料の平均で、9月からの保険料を決めます。その3か月に残業代が多いと等級が上がり、手取りは減ります。そのぶん、傷病手当金や出産手当金、将来の厚生年金は増えます。' },
    { q: '昇給したら、すぐに変わりますか', a: '基本給などの固定の給料が変わり、3か月の平均が今の等級と2等級以上違うと、4か月目から変わります。' },
  ];
  const next = STANDARD_MONTHLY_GRADES;
  return guidePage({
    path: P.HYOJUN_PATH,
    title: '標準報酬月額の表（2026年度・令和8年度）｜等級ごとの健康保険料と厚生年金保険料',
    h1: '標準報酬月額の表と保険料',
    description: `2026年度（令和8年度）の標準報酬月額の等級表。1〜50等級の範囲と、本人が払う健康保険料・厚生年金保険料の早見表です。月給30万円なら標準報酬月額は30万円、保険料は合わせて月${Y(insured(300_000))}。`,
    lead: `社会保険料は、給料を50の等級に区切った「標準報酬月額」に料率をかけて決めます。月給30万円なら標準報酬月額も30万円で、健康保険と厚生年金を合わせて月${Y(insured(300_000))}です。`,
    faqs,
    body: (
      <>
        <Section title="等級と保険料の一覧">
          <NumTable
            caption="本人が払う1か月の額。東京都・協会けんぽ。左の数字が等級"
            head={['標準報酬月額', '給料', '健康保険', '40〜64歳', '厚生年金']}
            rows={next.map(([lower, std], i) => {
              const a = pay(std);
              const b = pay(std, { isCareInsured: true });
              return [`${i + 1}：${yen(std)}円`, i === 0 ? `${yen(next[1][0])}円未満` : `${yen(lower)}円〜`, Y(a.healthInsurance.monthly + (a.childSupport?.monthly ?? 0)), Y(b.healthInsurance.monthly + (b.childSupport?.monthly ?? 0) + (b.careInsurance?.monthly ?? 0)), Y(a.pensionInsurance?.monthly ?? 0)];
            })}
          />
          <p>給料は、その等級になる下限の額です。通勤手当も足して見ます。健康保険には子ども・子育て支援金を、40〜64歳の額には介護保険も含めています。健康保険は50等級、厚生年金は32等級です。厚生年金は、標準報酬月額88,000円より低い人は88,000円、65万円より高い人は65万円で計算します。健康保険料率は都道府県で違います。</p>
          <Sources keys={['pensionCap', 'shienkin']} />
          <LinkList items={[{ href: '/tedori/prefecture/', label: '都道府県ごとの健康保険料率' }]} />
        </Section>
        <Section title="決まる時期と変わる時期">
          <TextTable head={['時期', '決め方']} rows={[
            ['会社に入ったとき', '雇用契約の給料と通勤手当、残業代の見込みで決める'],
            ['毎年9月', '4月から6月に払われた給料の平均で決め直す（定時決定）'],
            ['給料が大きく変わったとき', '固定の給料が変わり、3か月の平均が2等級以上違えば、4か月目から変わる（随時改定）'],
            ['産休・育休から戻ったとき', '1等級の差でも、申し出れば変えられる'],
          ]} />
        </Section>
        <Section title="月給30万円の計算例">
          <Bars caption="標準報酬月額30万円の人が払う額（東京都・40歳未満）" rows={[
            { label: '厚生年金', value: e30.pensionInsurance?.monthly ?? 0, show: Y(e30.pensionInsurance?.monthly ?? 0) },
            { label: '健康保険', value: e30.healthInsurance.monthly + (e30.childSupport?.monthly ?? 0), show: Y(e30.healthInsurance.monthly + (e30.childSupport?.monthly ?? 0)) },
          ]} />
          <p>会社も、ほぼ同じ額を払っています。雇用保険料は標準報酬月額を使わず、その月の給料に0.5%をかけます。</p>
          <LinkList items={[
            { href: P.SHAKAIHOKEN_PATH, label: '社会保険料のしくみと料率' },
            { href: P.SHOBYO_PATH, label: '傷病手当金の計算' },
            { href: P.MEISAI_PATH, label: '給与明細の見方' },
          ]} />
        </Section>
      </>
    ),
  });
};

/* ───────── 給与明細の見方 ───────── */
const meisai = (): PageSpec => {
  const e = pay(300_000);
  const health = e.healthInsurance.monthly + (e.childSupport?.monthly ?? 0);
  const social = health + (e.pensionInsurance?.monthly ?? 0) + e.employmentInsurance.monthly;
  const faqs: Faq[] = [
    { q: '給与明細の控除が間違っていたら、どうすればよいですか', a: 'まず給与の担当の人に、項目の名前と、計算した額を伝えて聞きます。所得税は、引かれすぎていても年末調整か確定申告で戻ります。社会保険料の間違いは、会社が年金事務所などに届けを出し直し、後の給料で精算します。' },
    { q: '健康保険料だけ合わないのは、なぜですか', a: 'いちばん多いのは、会社の健康保険組合に入っている場合です。組合ごとに率が違います。協会けんぽの人なら、住んでいる県ではなく、会社のある都道府県の率で計算されているかを見ます。' },
    { q: '課税対象額とは何ですか', a: '総支給額から、税金のかからない通勤手当などと、社会保険料を引いた額です。この額と扶養の人数を表にあてはめて、その月の所得税を決めます。' },
    { q: '先月と手取りが違うのは、なぜですか', a: '残業代のほかに、3月か4月は健康保険と雇用保険の料率、6月は住民税、9月か10月は標準報酬月額が変わる時期です。40歳になった月からは介護保険料も引かれます。' },
    { q: '給与明細は、いつまで取っておきますか', a: '残業代などの請求は、いまは3年までさかのぼれます。年金の記録を確かめるのにも使えるので、少なくとも3年、できれば長く残します。' },
    { q: 'パートの給与明細で、引かれるものが少ないのは、なぜですか', a: '社会保険に入っていなければ、健康保険と厚生年金は引かれません。前の年の収入が少なければ、住民税もかかりません。' },
  ];
  return withTool(guidePage({
    path: P.MEISAI_PATH,
    title: `給与明細の見方と答え合わせ（${YEAR}）｜引かれすぎていないかを、金額を入れて確認`,
    h1: '給与明細の答え合わせと見方',
    description: '給与明細の金額を入れると、健康保険、厚生年金、雇用保険、所得税が正しい額かを項目ごとに確かめられます。合わないときは、都道府県や扶養の人数の違いなど、考えられる理由も。控除の項目の意味と、金額が変わる時期も説明します。',
    lead: '明細の金額を入れると、引かれている額が正しいかを項目ごとに確かめます。合わないときは、考えられる理由も出ます。',
    faqs,
    body: (
      <>
        <Section title="控除（引かれるもの）の見方">
          <TextTable head={['項目', '月給30万円の例', '何の金額か']} rows={[
            ['健康保険料', Y(health), '標準報酬月額に料率をかけ、会社と半分ずつ。支援金を含めて書く会社と、分けて書く会社がある'],
            ['介護保険料', '0円', '40歳から64歳の人だけ'],
            ['厚生年金保険料', Y(e.pensionInsurance?.monthly ?? 0), '標準報酬月額の9.15%'],
            ['雇用保険料', Y(e.employmentInsurance.monthly), '総支給額の0.5%（一般の事業）。通勤手当も入れて計算する'],
            ['所得税', Y(e.incomeTax.monthly), '1年分をならした目安。毎月の天引きは仮の額で、年末調整で精算する'],
            ['住民税', Y(e.residentTax.monthly), '前の年の所得にかかる。6月から翌年5月まで同じ額が続く'],
            ['手取り（差引支給額）', Y(e.takeHome.monthly), '支給の合計−控除の合計'],
          ]} />
          <p>{COND}で、去年も同じ給料だったときの額です。</p>
        </Section>
        <Section title="支給（払われるもの）の見方">
          <TextTable head={['項目', '確かめること']} rows={[
            ['基本給', '契約書や昇給の通知と同じか'],
            ['残業手当', '勤怠の残業時間と合っているか。1時間あたりの額に1.25倍以上がかかっているか'],
            ['固定残業代', '何時間分か。超えた分が別に払われているか'],
            ['通勤手当', '電車やバスは月15万円まで、所得税と住民税がかからない'],
            ['総支給額', '税金の計算の出発点。「額面」と呼ばれる額'],
          ]} />
        </Section>
        <Section title="答え合わせのしくみ">
          <TextTable head={['項目', '確かめ方']} rows={[
            ['厚生年金', '標準報酬月額の9.15%。額から等級を逆に求め、いまの総支給額と比べる'],
            ['健康保険', '厚生年金と同じ標準報酬月額に、都道府県の率をかける。支援金と介護保険を含めた合計で比べる'],
            ['雇用保険', 'その月の総支給額の0.5%（農林水産業・建設業などは0.6%）'],
            ['所得税', `総支給額から、税金のかからない通勤手当と社会保険料を引いた額を、国税庁の表にあてはめる。月給30万円の例では${Y(300_000 - social)}`],
            ['住民税', '前の年の所得で決まるので、明細だけでは確かめられない。6月に届く決定通知書と比べる'],
          ]} />
          <p className="doc__note">保険料率は2026年度（2026年4月分から）の数字です。それより前の明細には使えません。会社の端数の決まりで、1〜2円ずれることがあります。</p>
          <LinkList items={[
            { href: P.CALC_PATH, label: '給与明細の計算機' },
            { href: P.HYOJUN_PATH, label: '標準報酬月額の表' },
            { href: P.ZANGYO_PATH, label: '残業代の計算' },
            { href: P.GENSEN_PATH, label: '源泉徴収票の見方' },
          ]} />
          <Sources keys={['gensen2027', 'kenpoRates']} />
        </Section>
        <Section title="金額が変わる時期">
          <TextTable head={['月', '変わるもの']} rows={[
            ['3月分か4月分', '健康保険と介護保険の料率、雇用保険料率'],
            ['6月', '住民税が新しい年度の額になる'],
            ['9月分（10月に払う給料が多い）', '標準報酬月額の決め直し'],
            ['12月', '年末調整。払いすぎた所得税が戻る'],
          ]} />
        </Section>
      </>
    ),
  }), 'meisai', '給与明細の答え合わせ');
};

/* ───────── 平均年収 ───────── */
const BY_AGE = SALARY_BY_AGE;
const AVERAGE = AVERAGE_SALARY.all;
/** 同じ調査の第16表（男女計・%） */
const CLASSES = [
  ['100万円以下', 7.2], ['100万円超〜200万円', 11.3], ['200万円超〜300万円', 13.1], ['300万円超〜400万円', 15.5], ['400万円超〜500万円', 15.3],
  ['500万円超〜600万円', 11.9], ['600万円超〜700万円', 7.8], ['700万円超〜800万円', 5.4], ['800万円超〜900万円', 3.6], ['900万円超〜1,000万円', 2.5], ['1,000万円超', 6.6],
] as const;
const heikin = (): PageSpec => {
  const net = (man: number, care = false) => P.calcNenshu(man, { isCareInsured: care }).employee.takeHome.annual;
  const man = (n: number) => `約${Math.round(n / MAN)}万円`;
  const below400 = CLASSES.slice(0, 4).reduce((s, [, p]) => s + p, 0);
  const faqs: Faq[] = [
    { q: '平均年収と中央値は、どちらを見ればよいですか', a: `まん中の人を知りたいなら中央値です。平均は、年収の高い人に引き上げられます。この調査に中央値はのっていませんが、400万円以下の人が${below400.toFixed(1)}%なので、まん中の人の年収は400万円台の前半と読めます。` },
    { q: '平均年収の手取りはいくらですか', a: `年収${AVERAGE}万円の手取りは、1年で${man(net(AVERAGE))}、12で割ると月${man(net(AVERAGE) / 12)}です（${COND}、賞与なしで計算）。` },
    { q: '正社員だけの平均年収はいくらですか', a: '559万円です。正社員以外は210万円です。どちらも、1年を通じて勤めた人の2025年の平均です。' },
    { q: '年収1,000万円を超える人は何%ですか', a: '6.6%です。およそ15人に1人にあたります。' },
    { q: '年収600万円は上位何%ですか', a: `約${Math.round(topShare(600))}%です。1年を通じて勤めた人を年収の多い順に100人並べると、前から${placeIn100(600)}番目くらいになります。` },
    { q: '上位10%に入る年収はいくらですか', a: `約${yen(incomeForTop(10))}万円です。上位20%は約${yen(incomeForTop(20))}万円、上位5%は約${yen(incomeForTop(5))}万円が目安です。` },
  ];
  return withTool(guidePage({
    path: P.HEIKIN_PATH,
    title: `年収は上位何%？順位の計算と平均年収（2026年発表の統計）｜20代〜50代の男女別`,
    h1: '年収の順位と平均年収',
    description: `年収を入れると、日本で働く100人のうち前から何番目かが分かります。平均年収は${AVERAGE}万円（2025年分）、上位10%は約${yen(incomeForTop(10))}万円から。20代から60代の年代別・男女別の平均と手取り、年収ごとの人の割合も、国税庁の統計で。`,
    lead: `年収を入れると、働く人100人の中での順位が出ます。平均は${AVERAGE}万円です。手取りにすると、1年で${man(net(AVERAGE))}、月${man(net(AVERAGE) / 12)}になります。`,
    faqs,
    body: (
      <>
        <Section title="年収ごとの順位の早見表">
          <NumTable caption="1年を通じて勤めた人の中での位置の目安（2025年分）" head={['年収', '上位', '100人の中で']} rows={[300, 400, 500, 600, 700, 800, 900, 1000, 1200, 1500, 2000].map((m) => [<a key="n" href={P.nenshuPath(m)}>{yen(m)}万円</a>, `約${topShare(m) < 10 ? topShare(m).toFixed(1) : Math.round(topShare(m))}%`, `前から${placeIn100(m)}番目`])} />
          <p>上位10%に入るのは約{yen(incomeForTop(10))}万円、上位20%は約{yen(incomeForTop(20))}万円、上位30%は約{yen(incomeForTop(30))}万円からです。</p>
          <p className="doc__note">統計は100万円ごとなどの区切りで人数が出ています。区切りの中は均等に散らばっているとみなして計算しました。</p>
        </Section>
        <Section title="年代別の平均年収と手取り">
          <NumTable caption="2025年分。手取りは男女計の平均から計算した目安（東京都・扶養なし・賞与なし。40歳からは介護保険を含む）" head={['年齢', '平均年収', '手取り（1年）', '手取り（月）', '男性', '女性']} rows={BY_AGE.map(([age, all, m, w], i) => { const n = net(all, i >= 4); return [age, `${all}万円`, man(n), man(n / 12), `${m}万円`, `${w}万円`]; })} />
          <p>男性は55〜59歳の734万円がいちばん高く、女性は25〜29歳の383万円がいちばん高くなっています。女性は、年齢による差があまりありません。</p>
          <Src keys={['heikin']} />
        </Section>
        <Section title="年収ごとの人の割合">
          <Bars caption="1年を通じて勤めた5,163万人の割合（2025年分）" rows={CLASSES.map(([label, p]) => ({ label, value: p, show: `${p}%` }))} />
          <p>いちばん多いのは300万円超〜400万円の人です。平均の{AVERAGE}万円より年収が低い人のほうが、多くなっています。</p>
        </Section>
        <Section title="働き方と業種ごとの平均年収">
          <TextTable head={['区分', '平均年収']} rows={[
            ['正社員', '559万円'], ['正社員以外', '210万円'],
            ['電気・ガス・熱供給・水道業', '854万円'], ['金融業・保険業', '726万円'], ['情報通信業', '682万円'], ['建設業', '590万円'], ['製造業', '573万円'],
            ['医療・福祉', '424万円'], ['卸売業・小売業', '413万円'], ['宿泊業・飲食サービス業', '276万円'],
          ]} />
          <LinkList items={[
            { href: '/tedori/nenshu/', label: '自分の年収の手取りを探す' },
            { href: P.TENSHOKU_PATH, label: '転職で年収が上がったときの手取り' },
            { href: P.HOME_BUDGET_PATH, label: '年収から考える住宅ローン' },
          ]} />
        </Section>
      </>
    ),
  }), 'nenshu-rank', '年収の順位チェック');
};

export const hatarakuPages = (): PageSpec[] => [zangyo(), shitsugyo(), ikukyu(), shobyo(), shussan(), taishoku(), hyojun(), meisai(), heikin()];
