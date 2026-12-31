import { furusatoLimitFor, MAN } from '@domain/tax';
import { monthlyRepayment, calculateTaxCardPay } from '@domain/taxes';
import { formatYen as yen } from '@utils';
import { SITE_NAME } from '../config';
import { RakutenShelf } from '../RakutenShelf';
import { Breadcrumb, FaqList, Intro, Section, CompareCards, LinkList, TopicCards } from '../blocks';
import type { Faq } from '../blocks';
import { isShown } from '../affiliates';
import type { AffKey } from '../affiliates';
import { baseInput, CRYPTO_TAX_PATH, FREELANCE_PATH, FURUSATO_PATH, KAKUTEI_HOUSING_PATH, KAKUTEI_KOJIN_PATH, KAKUTEI_HUB_PATH, furusatoNenshuPath, ONESTOP_PATH, HIKAKU_CARD_PATH, HIKAKU_CRYPTO_PATH, HIKAKU_FUDOSAN_PATH, NAGARE_PATH, SHOHIYO_PATH, URU_PATH, CHINTAI_PATH, HIKAKU_FP_PATH, HIKAKU_FURUSATO_PATH, HIKAKU_HOUSING_PATH, HIKAKU_HUB_PATH, HIKAKU_KAIKEI_PATH, HIKAKU_SHOKEN_PATH, HIKAKU_TENSHOKU_PATH, HOME_BUDGET_PATH, HOUSING_LOAN_PATH, IDECO_PATH, KAKUTEI_PATH, SHINDAN_PATH, TAX_CARD_PAY_PATH, TENSHOKU_PATH, CALC_PATH } from '../pages';
import type { PageSpec } from './types';
import { YEAR, breadcrumbLd, faqLd, toolAppLd, PrOrderNote, AffiliateSection, HOME_BUDGET_RATE, FURUSATO_PORTALS, ONESTOP_FAQ, Sources } from './shared';

export const hikakuHubPage = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '節税・確定申告サービス比較', path: HIKAKU_HUB_PATH },
  ];
  return {
    path: HIKAKU_HUB_PATH,
    title: `節税・確定申告・資産運用サービス比較まとめ（${YEAR}）｜${SITE_NAME}`,
    description: `クラウド会計ソフト・ふるさと納税・iDeCo/新NISAネット証券・住宅ローン・暗号資産損益計算ツールの比較ガイドまとめ（${YEAR}・PR）。`,
    jsonLd: [breadcrumbLd(crumbs)],
    priority: 0.8,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[1].name }]} />
        <Intro title={`節税・確定申告・資産運用サービス比較（${YEAR}・PR）`}>
          <p className="intro__lead">計算結果に合わせて使えるサービスを、分野ごとに比べます。</p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="分野から選ぶ">
          <TopicCards
            items={[
              { href: HIKAKU_FURUSATO_PATH, title: 'ふるさと納税サイト', text: '4サイトの違いと年内の締め切り' },
              { href: HIKAKU_KAIKEI_PATH, title: 'クラウド会計ソフト', text: '青色申告65万円控除に対応する4社' },
              { href: HIKAKU_SHOKEN_PATH, title: 'iDeCo・新NISAの証券会社', text: '手数料と商品で比べる4社' },
              { href: HIKAKU_TENSHOKU_PATH, title: '転職・年収査定', text: 'スカウト型とエージェント型の4社' },
              { href: HIKAKU_HOUSING_PATH, title: '住宅ローン', text: '金利と手数料の見方、比較サービスと銀行' },
              { href: HIKAKU_FUDOSAN_PATH, title: '家探し・査定サイト', text: '買う・建てる・借りる・売る' },
              { href: HIKAKU_FP_PATH, title: '家計・保険の相談', text: '無料の理由と、相談前の確認' },
              { href: HIKAKU_CARD_PATH, title: '税金・経費の支払いカード', text: '納付の手数料と還元を比べる' },
              { href: HIKAKU_CRYPTO_PATH, title: '暗号資産の損益計算', text: '計算の方法と、ツール・取引所' },
            ]}
          />
          <LinkList items={[{ href: SHINDAN_PATH, label: 'どれが自分に合うか、3つの質問で調べる' }]} />
        </Section>
        <AffiliateSection context="salary" />
        <AffiliateSection context="freelance" heading="フリーランス・法人化向け（PR）" />
      </article>
    ),
  };
};

const CARD_TAX_FAQS: Faq[] = [
  {
    q: '税金をクレジットカードで払うとポイントはつきますか',
    a: 'カード会社によって違います。ふだんの買い物と同じ率のカード、税金の支払いだけ率を下げているカード、対象外のカードがあります。楽天カードは2021年6月の利用分から、税金の支払いは500円につき1ポイントです。',
  },
  {
    q: '手数料をかけずに税金を払う方法はありますか',
    a: '国税は、口座から引き落とす振替納税やダイレクト納付なら、決済手数料なしで払えます。',
  },
];

export const hikakuCardPage = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: 'サービス比較まとめ', path: HIKAKU_HUB_PATH },
    { name: '税金のカード払いとカードの選び方', path: HIKAKU_CARD_PATH },
  ];
  return {
    path: HIKAKU_CARD_PATH,
    title: `税金をクレジットカードで払うと得か損か（${YEAR}）｜手数料と還元率・カードの選び方｜${SITE_NAME}`,
    description: `国税のカード払いは1万円ごとに99円の手数料がかかる。税金の支払いだけ還元率が下がるカードの例、納税額別の損得、事業用とふだん用のカードの選び方を解説（${YEAR}・PR）。`,
    jsonLd: [breadcrumbLd(crumbs), faqLd(CARD_TAX_FAQS)],
    priority: 0.8,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`税金をカードで払うと得か損か（${YEAR}・PR）`}>
          <p className="intro__lead">国税のカード払いは手数料が約0.99%。還元率がこれより低いカードでは損になります。</p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="納税額と還元率ごとの損得">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>ポイントから手数料を引いた額（1ポイント1円）</caption>
              <thead>
                <tr>
                  <th scope="col">納税額</th>
                  <th scope="col">手数料</th>
                  <th scope="col">還元0.2%</th>
                  <th scope="col">還元1.0%</th>
                </tr>
              </thead>
              <tbody>
                {[5, 10, 30, 50, 100].map((m) => (
                  <tr key={m}>
                    <th scope="row">{m}万円</th>
                    <td className="num">{yen(calculateTaxCardPay(m * MAN, 0.2).fee)}円</td>
                    {[0.2, 1].map((r) => {
                      const { netGain } = calculateTaxCardPay(m * MAN, r);
                      return (
                        <td key={r} className="num">
                          {netGain > 0 ? '+' : ''}
                          {yen(netGain)}円
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            還元率1.0%でも、手元に残るのは10万円の納税で10円ほどです。手数料は1万円ごとに上がるため、10万1円のような半端な額では損になることもあります。
          </p>
          <LinkList items={[{ href: TAX_CARD_PAY_PATH, label: '自分の納税額と還元率で計算する' }]} />
        </Section>
        <Section title="払う前に確かめること">
          <ul>
            <li>税金の支払いでの還元率：ふだんの買い物より低いカードがある。たとえば楽天カードは、ふだんは100円につき1ポイント、税金の支払いは500円につき1ポイント。</li>
            <li>利用できる枠：手数料を含めた額が、カードの利用可能枠に収まるか。</li>
            <li>分割やリボの手数料：分けて払うと、決済手数料とは別に、カード会社の手数料がかかる。</li>
            <li>手数料のかからない方法：口座振替（振替納税）やダイレクト納付なら、手数料は0円。</li>
          </ul>
          <Sources keys={['kokuzeiCard', 'rakutenCardTax']} />
        </Section>
        <Section title="カード払いが向く人・向かない人">
          <ul>
            <li>向く人：税金の支払いでも1.0%以上の還元があるカードを持っている人、支払いを引き落とし日まで延ばしたい人。</li>
            <li>向かない人：ポイント目当てで新しくカードを作る人。税金の支払いで還元率が下がるカードでは、手数料のほうが大きくなる。</li>
          </ul>
        </Section>
        <AffiliateSection context="card" heading="事業用・ふだん用のカード（PR）" />
        <Section title="よくある質問">
          <FaqList faqs={CARD_TAX_FAQS} />
        </Section>
      </article>
    ),
  };
};

export const hikakuFpPage = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: 'サービス比較まとめ', path: HIKAKU_HUB_PATH },
    { name: '無料FP相談比較', path: HIKAKU_FP_PATH },
  ];
  return {
    path: HIKAKU_FP_PATH,
    title: `節税・老後資金・住宅ローン・保険の無料FP相談比較（${YEAR}）｜${SITE_NAME}`,
    description: `iDeCo・新NISA・ふるさと納税・住宅ローン・生命保険の見直しをファイナンシャルプランナー（FP）に無料相談できるサービスを比較（${YEAR}・PR）。`,
    jsonLd: [breadcrumbLd(crumbs)],
    priority: 0.8,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`節税・資産形成の無料FP相談比較（${YEAR}・PR）`}>
          <p className="intro__lead">家計・保険・老後・住宅ローンを、FPに無料で相談できます。無料の理由と、先に確かめることをまとめました。</p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="相談が無料の理由">
          <p>
            無料のFP相談の多くは、保険の契約などがあったときに保険会社から支払われる手数料で運営されています。そのため、相談の中で保険や金融商品を案内されることがあります。案内された商品を契約する必要はありません。
          </p>
        </Section>
        <Section title="FPに相談できること・できないこと">
          <ul>
            <li>相談できること：家計の見直し、必要な保障の考え方、教育資金や老後資金の準備、住宅ローンの返済計画</li>
            <li>税理士に相談すること：自分の税額の計算、申告書の作成、個別の税務相談（税理士の資格が必要です）</li>
            <li>自分で確かめられること：手取り、ふるさと納税の上限、iDeCo で減る税金の目安（このサイトの計算機で試算できます）</li>
          </ul>
        </Section>
        <Section title="相談の前に確かめておくこと">
          <ul>
            <li>手元に用意するもの：源泉徴収票、加入中の保険証券、ローンの返済予定表、毎月の支出のメモ</li>
            <li>担当者に聞くこと：扱っている保険会社の数、手数料の受け取り方、相談後の連絡の方法</li>
            <li>その場で契約せず、提案書を持ち帰って比べる</li>
            <li>見直しで保険料が下がるとは限らない。いまの保険を解約する前に、新しい契約の保障が始まる日を確かめる</li>
          </ul>
          <p className="doc__note">
            先に数字を出しておくと、相談で話すことがはっきりします。<a href={CALC_PATH}>手取り計算機</a>と<a href={FURUSATO_PATH}>ふるさと納税の上限</a>をご利用ください。
          </p>
        </Section>
        <AffiliateSection context="fp" heading="無料FP相談・資産形成サービス（PR）" />
      </article>
    ),
  };
};

export const hikakuKaikeiPage = (): PageSpec => {
  const rows = [
    {
      name: 'freee会計',
      blue65: '対応（スマホe-Tax可）',
      invoice: '対応',
      strength: '簿記知識がなくても質問形式で確定申告書を作成しやすい。',
      offer: 'freee' as AffKey,
    },
    {
      name: 'マネーフォワード クラウド確定申告',
      blue65: '対応（e-Tax連携）',
      invoice: '対応',
      strength: '銀行・カード・決済サービスとの自動連携数が豊富。',
      offer: 'moneyForward' as AffKey,
    },
    {
      name: 'やよいの青色申告 オンライン',
      blue65: '対応（e-Tax連携）',
      invoice: '対応',
      strength: '初年度無料のキャンペーンがある（2027年3月15日の申し込みまで。決済情報の登録が必要で、2年目からは有料）。',
      offer: 'yayoi' as AffKey,
    },
    {
      name: 'タックスナップ',
      blue65: '対応（有料プラン・アプリから e-Tax）',
      invoice: '消費税の申告に対応（有料プラン）',
      strength:
        'スマホで明細を振り分けて記帳するアプリ。副業を雑所得で申告する人は無料。事業の申告は年払い12,936円から（税込、2026年12月時点の公式サイトの料金）。14日間の無料期間のあとは、解約しないと有料になる。アプリを消すだけでは解約にならない。法人は対象外。',
      offer: 'taxnap' as AffKey,
    },
  ];
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: 'フリーランス計算', path: FREELANCE_PATH },
    { name: 'クラウド会計ソフト比較', path: HIKAKU_KAIKEI_PATH },
  ];
  return {
    path: HIKAKU_KAIKEI_PATH,
    title: `フリーランス・個人事業主向けクラウド会計ソフト比較（${YEAR}）｜青色申告65万円控除対応｜${SITE_NAME}`,
    description: `freee・マネーフォワード・弥生・タックスナップを比較（${YEAR}）。青色申告特別控除65万円・インボイス・電子帳簿保存法への対応と選び方を整理。`,
    jsonLd: [breadcrumbLd(crumbs)],
    priority: 0.8,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`クラウド会計ソフト比較（${YEAR}・PR）`}>
          <p className="intro__lead">65万円控除には、複式簿記と、e-Taxか電子帳簿保存が必要です。4社の向き・不向きを比べます。</p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="会計ソフト4社の比較（PR）">
          <CompareCards rows={rows} specs={[{ label: '青色65万円控除', key: 'blue65' }, { label: 'インボイス', key: 'invoice' }]} />
          <PrOrderNote />
          <p className="doc__note">
            先に節税額を確かめたい場合は<a href={FREELANCE_PATH}>フリーランス手取り計算機</a>で青色65万円控除と白色申告の差を試算できます。
          </p>
        </Section>
        <Section title="申し込む前に確かめること">
          <ul>
            <li>使っている銀行・カード・決済サービスの明細を取り込めるか。手入力の量がいちばん変わるところです。</li>
            <li>無料で使える範囲と期間、期間が終わったあとの料金。申告書の作成や e-Tax の送信に有料プランが必要な場合があります。</li>
            <li>無料期間が終わると自動で有料になるか、解約はどこでするか。アプリの削除や退会とは別に、解約の手続きがいるものがあります。</li>
            <li>電話やチャットで質問できるプランか。はじめての申告では、2〜3月に問い合わせが混み合うことも考えておきます。</li>
            <li>スマホだけで進めるか、パソコンも使うか。提出にはマイナンバーカードも必要です。</li>
          </ul>
          <p>
            取り込みを試すなら、申告が始まる前の1月が向いています。申告の順番と必要書類は
            <a href={KAKUTEI_KOJIN_PATH}>個人事業主のはじめての確定申告</a>にまとめています。
          </p>
        </Section>
        <Section title="会計ソフトがなくてもよい人">
          <p>
            取引が少ない白色申告の人や、副業の所得を雑所得として申告する会社員は、表計算ソフトの記録と国税庁の確定申告書等作成コーナー（無料）で足りることがあります。青色申告の65万円控除を受ける人は複式簿記の帳簿が必要なので、会計ソフトを使う利点が大きくなります。
          </p>
          <Sources keys={['aoiroKoujo']} />
        </Section>
        <Section title="あわせて読む">
          <TopicCards
            items={[
              { href: KAKUTEI_KOJIN_PATH, title: 'はじめての確定申告', text: '書類と流れを順番に確かめる', image: 'papers' },
              { href: FREELANCE_PATH, title: 'フリーランスの手取り', text: '青色と白色の差を計算する', image: 'salary' },
              { href: IDECO_PATH, title: 'iDeCo', text: '掛金で減る税金を計算する' },
              { href: FURUSATO_PATH, title: 'ふるさと納税', text: '上限額を計算する' },
            ]}
          />
        </Section>
      </article>
    ),
  };
};

const FURUSATO_SITE_FAQS: Faq[] = [
  {
    q: 'どのサイトから寄附しても控除額は同じですか',
    a: '同じです。控除額は年収や家族構成と寄附額で決まり、サイトによる差はありません。複数のサイトを使った場合は、寄附額を合計して上限額と比べます。',
  },
  {
    q: '返礼品が届くのが来年でも、2026年分になりますか',
    a: 'なります。返礼品が届く日ではなく、支払いが終わった日で決まります。2026年12月31日までに支払いが終わっていれば2026年分です。',
  },
  {
    q: '家族のカードで支払ってもよいですか',
    a: '控除を受ける本人の名義で申し込み、本人の名義のカードで支払います。名義が違うと、控除を受けられないことがあります。',
  },
  ONESTOP_FAQ,
];

export const hikakuFurusatoPage = (): PageSpec => {
  const rows = FURUSATO_PORTALS;
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: 'ふるさと納税上限計算', path: FURUSATO_PATH },
    { name: 'ふるさと納税サイト比較', path: HIKAKU_FURUSATO_PATH },
  ];
  return {
    path: HIKAKU_FURUSATO_PATH,
    title: `ふるさと納税サイト4社の比較と年末の締め切り（${YEAR}）｜支払い方法・手順｜${SITE_NAME}`,
    description: `楽天ふるさと納税・さとふる・ふるなび・ふるさとチョイスを比較。${YEAR}分に間に合う支払い方法と締め切り、年収別の上限額、ワンストップ特例と確定申告の選び方。`,
    jsonLd: [breadcrumbLd(crumbs), faqLd(FURUSATO_SITE_FAQS)],
    priority: 0.8,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`ふるさと納税サイト比較（${YEAR}・PR）`}>
          <p className="intro__lead">控除額はどのサイトでも同じです。返礼品の探しやすさと、ワンストップ特例の手軽さで選べます。</p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="主要4サイトの比較（PR）">
          <CompareCards rows={rows} specs={[{ label: 'ワンストップ特例', key: 'onestop' }]} />
          <PrOrderNote />
          <p className="doc__note">
            2025年10月から、寄附に対するポータルサイト独自のポイント付与は原則禁止されています。サイトはポイントではなく、返礼品と支払い方法で選びます。
          </p>
          <RakutenShelf />
        </Section>
        <Section title={`${YEAR}分に間に合わせる支払い方法`}>
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <caption>申し込んだ日ではなく、支払いが終わった日で決まる。早く締め切る自治体もある</caption>
              <thead>
                <tr>
                  <th scope="col">支払い方法</th>
                  <th scope="col">{YEAR}分になる条件</th>
                  <th scope="col">年末の注意</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">クレジットカード・スマホ決済</th>
                  <td>12月31日（木）中に決済が終わる</td>
                  <td>31日の夜は混み合う。カードの承認が下りないと、申し込みが無効になることがある</td>
                </tr>
                <tr>
                  <th scope="row">コンビニ・ATM</th>
                  <td>12月31日中に入金が終わる</td>
                  <td>申し込みだけでは間に合わない</td>
                </tr>
                <tr>
                  <th scope="row">銀行振込・郵便振替</th>
                  <td>12月31日までに自治体の口座へ入金される</td>
                  <td>金融機関の年末の休みに注意。楽天ふるさと納税は12月15日〜2027年1月8日は銀行振込を使えない</td>
                </tr>
              </tbody>
            </table>
          </div>
          <Sources keys={['rakutenYearend', 'choiceDue']} />
        </Section>
        <Section title="年収別の上限額の目安">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>会社員・東京都・40歳未満・賞与なし。ほかの控除なし</caption>
              <thead>
                <tr>
                  <th scope="col">年収</th>
                  <th scope="col">独身・共働き</th>
                  <th scope="col">配偶者を扶養</th>
                </tr>
              </thead>
              <tbody>
                {[300, 400, 500, 600, 700, 800, 1000].map((m) => {
                  const base = baseInput(Math.floor((m * MAN) / 12));
                  return (
                    <tr key={m}>
                      <th scope="row">
                        <a href={furusatoNenshuPath(m)}>{m.toLocaleString('ja-JP')}万円</a>
                      </th>
                      <td className="num">{yen(furusatoLimitFor(base))}円</td>
                      <td className="num">{yen(furusatoLimitFor({ ...base, spouse: { income: 0, elderly: false } }))}円</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <LinkList items={[{ href: FURUSATO_PATH, label: '自分の年収と家族で上限額を計算する' }]} />
        </Section>
        <Section title="はじめて寄附する人の手順">
          <ol className="doc__steps">
            <li>源泉徴収票か給与明細で今年の年収を見積もり、上限額を計算する</li>
            <li>返礼品を選び、自分の名義で寄附する。支払いのカードも本人の名義にする</li>
            <li>確定申告をしない会社員は、申し込みのときにワンストップ特例の申請を希望する</li>
            <li>
              <a href={ONESTOP_PATH}>ワンストップ特例の申請</a>を2027年1月10日（日）までに届くように出す
            </li>
            <li>翌年の6月ごろに届く住民税の通知書で、引かれているか確かめる</li>
          </ol>
        </Section>
        <Section title="ワンストップ特例と確定申告のどちらを使うか">
          <ul>
            <li>ワンストップ特例：寄附先が5自治体以内で、もともと確定申告をしない会社員。</li>
            <li>
              確定申告：6自治体以上に寄附した人、医療費控除や<a href={KAKUTEI_HOUSING_PATH}>住宅ローン控除1年目</a>で申告する人、
              <a href={KAKUTEI_KOJIN_PATH}>個人事業主</a>。申告すると特例の申請は無効になるため、すべての寄附を申告書に書きます。
            </li>
          </ul>
          <Sources keys={['onestop']} />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={FURUSATO_SITE_FAQS} />
        </Section>
      </article>
    ),
  };
};

export const hikakuShokenPage = (): PageSpec => {
  const rows = [
    {
      name: 'SBI証券',
      ideco: '運営管理手数料 0円',
      nisa: '売買手数料 0円（対象条件）',
      strength: '投資信託・米国株・iDeCoの商品をまとめて扱い、選べる数が多い。',
      offer: 'sbiSec' as AffKey,
    },
    {
      name: '楽天証券',
      ideco: '運営管理手数料 0円',
      nisa: '売買手数料 0円（対象条件）',
      strength: '楽天カード・楽天キャッシュ積立や見やすい管理画面が人気。',
      offer: 'rakutenSec' as AffKey,
    },
    {
      name: 'マネックス証券',
      ideco: '運営管理手数料 0円',
      nisa: '売買手数料 0円（対象条件）',
      strength: 'dカード積立や銘柄分析ツール・米国株の取扱いに強み。',
      offer: 'monexSec' as AffKey,
    },
    {
      name: '松井証券',
      ideco: '運営管理手数料 0円',
      nisa: '売買手数料 0円（日本株・米国株・投資信託）',
      strength: 'iDeCo は低コストの投資信託が中心で、eMAXIS Slim シリーズを13本扱う。元本確保型も選べる。平日8時30分〜17時に電話で相談できる（2026年12月時点、同社サイトより）。',
      offer: 'matsuiIdeco' as AffKey,
    },
  ];
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '手取り計算', path: '/' },
    { name: 'iDeCo・新NISA 証券会社比較', path: HIKAKU_SHOKEN_PATH },
  ];
  return {
    path: HIKAKU_SHOKEN_PATH,
    title: `iDeCo・新NISAおすすめネット証券比較（${YEAR}）｜節税メリットと手数料｜${SITE_NAME}`,
    description: `SBI証券・楽天証券・マネックス証券・松井証券の4社を比較（${YEAR}）。iDeCoの全額所得控除と新NISAの非課税運用を始めるための選び方を整理。`,
    jsonLd: [breadcrumbLd(crumbs)],
    priority: 0.8,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[2].name }]} />
        <Intro title={`iDeCo・新NISA ネット証券比較（${YEAR}・PR）`}>
          <p className="intro__lead">ネット証券4社の手数料と特徴です。iDeCoは掛金の全額が所得控除になります。どちらの制度も、商品によっては元本割れの可能性があります。</p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="ネット証券4社の比較（PR）">
          <CompareCards rows={rows} specs={[{ label: 'iDeCo手数料', key: 'ideco' }, { label: '新NISA', key: 'nisa' }]} />
          <PrOrderNote />
          <p className="doc__note">
            <a href={CALC_PATH}>手取り計算機</a>の「控除」欄に iDeCo 掛金を入れると、減る税金の目安を確認できます。
          </p>
        </Section>
        <Section title="口座を開く前に知っておくこと">
          <ul>
            <li>投資信託や株式は値動きがあり、受け取る額が払い込んだ額を下回ることがあります。</li>
            <li>iDeCo は原則60歳まで引き出せません。生活費や数年以内に使うお金は入れないのが基本です。</li>
            <li>
              iDeCo の運営管理手数料が0円でも、加入時に2,829円、掛金を払う間は毎月の手数料がかかります。国民年金基金連合会に払う分は、2027年1月26日の引き落としから月105円が120円に上がり、信託銀行の66円と合わせて月186円が目安です。
            </li>
            <li>投資信託には、売買手数料が0円でも、持っている間ずっとかかる信託報酬があります。</li>
            <li>新NISAの損失は、ほかの口座の利益と相殺（損益通算）できません。</li>
            <li>iDeCo は受け取るときに課税の対象になります。退職金と受け取る時期が近いと、税金が増えることがあります。</li>
          </ul>
          <p className="doc__note">手数料とサービスの内容は変わることがあります。申し込む前に各社の公式サイトで確認してください。</p>
          <Sources keys={['idecoFee']} />
        </Section>
      </article>
    ),
  };
};

export const shindanPage = (): PageSpec => {
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: '節税・手取りの条件診断', path: SHINDAN_PATH },
  ];
  const faqs: Faq[] = [
    {
      q: 'この診断で個人情報の入力や登録は必要ですか',
      a: '不要です。働き方・年収帯・気になる項目の3点を選ぶだけで、ブラウザ上で優先度の高い手続きと節税の目安を表示します。',
    },
    {
      q: '診断後に具体的な金額をシミュレーションできますか',
      a: 'はい。各項目に紐づく詳細シミュレーター（手取り計算・ふるさと納税上限・iDeCo・法人化・住宅ローン控除など）や比較表へそのまま移動できます。',
    },
  ];
  return {
    path: SHINDAN_PATH,
    title: `節税・手取りの条件診断（${YEAR}）｜働き方・年収別の優先手続き｜${SITE_NAME}`,
    description: `働き方（会社員・副業・フリーランス・法人役員）・年収帯・目的の3点を選ぶだけで、優先度の高い節税手続きと関連シミュレーターを整理（${YEAR}）。`,
    jsonLd: [
      breadcrumbLd(crumbs),
      toolAppLd('ZEIKIN 節税・手取りの条件診断', SHINDAN_PATH, '働き方・年収帯・目的に合わせて優先すべき節税手続きと計算ツールを案内します。'),
      faqLd(faqs),
    ],
    priority: 0.9,
    diagnosis: true,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], { name: crumbs[1].name }]} />
        <Intro title={`節税・手取りの条件診断（${YEAR}）`}>
          <p className="intro__lead">3つ選ぶだけで、影響の大きい手続きから順に出ます。</p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
        <Section title="関連シミュレーター・比較ガイド">
          <LinkList
            items={[
              { href: CALC_PATH, label: '給与・手取り計算機（トップ）' },
              { href: HIKAKU_HUB_PATH, label: '節税・確定申告サービス比較まとめ' },
              { href: KAKUTEI_PATH, label: '確定申告が必要か30秒判定' },
              { href: IDECO_PATH, label: 'iDeCo 60歳までの累計節税シミュレーター' },
              { href: TENSHOKU_PATH, label: '転職で年収が上がると手取りはいくら増えるか' },
            ]}
          />
        </Section>
      </article>
    ),
  };
};

export const hikakuTenshokuPage = (): PageSpec => {
  const rows = [
    {
      name: 'ビズリーチ',
      type: 'ハイクラススカウト型',
      target: '年収500万円以上・管理職・専門職',
      strength: '企業やヘッドハンターから直接スカウトが届き、自分の市場価値・適正年収を把握しやすい。',
      offer: 'bizreach' as AffKey,
    },
    {
      name: 'リクルートダイレクトスカウト',
      type: 'ハイクラススカウト型',
      target: '年収600万〜2,000万円クラス',
      strength: 'リクルート運営の大型データベース。非公開の高年収求人やAIレコメンドが充実。',
      offer: 'recruitDirect' as AffKey,
    },
    {
      name: 'doda（デューダ）',
      type: '総合転職エージェント',
      target: '20代〜40代の幅広い職種・年収帯',
      strength: '求人数が豊富で、エージェント相談とスカウトの両方を無料で併用できる。',
      offer: 'doda' as AffKey,
    },
    {
      name: 'アデコ転職エージェント',
      type: '総合転職エージェント',
      target: '第二新卒から管理職まで。はじめての転職や、未経験の職種を考える人',
      strength: '1人の担当者が、企業と転職する人の両方を受け持つ。平日の夜も相談でき、応募書類と面接の準備も手伝う。登録に履歴書はいらない。',
      offer: 'adecco' as AffKey,
    },
  ];
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: 'サービス比較まとめ', path: HIKAKU_HUB_PATH },
    { name: '転職・年収査定サービス比較', path: HIKAKU_TENSHOKU_PATH },
  ];
  return {
    path: HIKAKU_TENSHOKU_PATH,
    title: `年収アップ・手取り増におすすめの転職サービス4社比較（${YEAR}）｜${SITE_NAME}`,
    description: `ビズリーチ・リクルートダイレクトスカウト・doda・アデコの4社を比較（${YEAR}・PR）。税金が増える累進課税下でも手取りを伸ばす年収査定・転職サービスの選び方を整理。`,
    jsonLd: [breadcrumbLd(crumbs)],
    priority: 0.8,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`転職・年収査定サービス4社比較（${YEAR}・PR）`}>
          <p className="intro__lead">年収を上げる方法として、スカウト型とエージェント型の4社を比べます。</p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="転職サービス4社の比較（PR）">
          <CompareCards rows={rows} specs={[{ label: '形式', key: 'type' }, { label: '主な対象', key: 'target' }]} />
          <PrOrderNote />
          <p className="doc__note">
            年収が50万・100万円上がったときの手取り増額と10年累計差額は<a href={TENSHOKU_PATH}>転職手取りアップシミュレーター</a>で確認できます。
          </p>
        </Section>
        <Section title="スカウト型とエージェント型の選び方">
          <ul>
            <li>すぐに転職する気はなく、自分に付く年収を知りたい：経歴を登録して連絡を待つスカウト型</li>
            <li>書類の書き方や面接から相談したい：担当者が付くエージェント型</li>
            <li>決めきれない：両方に1つずつ登録し、提示される年収の幅を見る</li>
          </ul>
          <p className="doc__note">
            どの会社も登録は無料です。スカウト型には、使える機能が増える有料プランを用意している会社もあります。経歴や希望の条件によっては、紹介できる求人がないと言われることもあります。
          </p>
        </Section>
      </article>
    ),
  };
};

export const hikakuHousingPage = (): PageSpec => {
  const rows = [
    {
      name: 'モゲチェック',
      type: '比較サービス',
      fee: '利用は無料。融資の手数料は銀行ごと',
      rule: '銀行ごとに違う',
      strength: 'これから家を買う人が、条件を入れて銀行ごとの金利を比べられる。株式会社MFSが運営。',
      offer: 'housingLoan' as AffKey,
    },
    {
      name: 'SBI新生銀行 住宅ローン',
      type: '銀行',
      fee: '借入額の2.2%（税込）',
      rule: '5年ルール・125%ルールなし',
      strength: '一部繰上返済の手数料は無料。変動金利の新規購入なら、返済期間を50年まで選べる。',
      offer: 'sbiShinsei' as AffKey,
    },
    {
      name: 'auじぶん銀行 住宅ローン',
      type: 'ネット銀行',
      fee: '借入額の2.2%（税込）',
      rule: '5年ルール・125%ルールあり（元利均等返済）',
      strength: 'auの携帯や電気などと組み合わせると、条件に応じて金利が下がる。団信の種類でも金利が変わる。',
      offer: 'auJibun' as AffKey,
    },
  ];
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: 'サービス比較まとめ', path: HIKAKU_HUB_PATH },
    { name: '住宅ローンの選び方', path: HIKAKU_HOUSING_PATH },
  ];
  const total = (rate: number) => monthlyRepayment(4000 * MAN, rate, 35) * 420;
  const step = Math.round((total(HOME_BUDGET_RATE + 0.1) - total(HOME_BUDGET_RATE)) / MAN);
  const faqs: Faq[] = [
    {
      q: '金利が低い銀行を選べばよいですか',
      a: `金利だけでは決まりません。4,000万円を35年で借りる場合、金利0.1%の差は総返済額で約${step}万円、2.2%の事務手数料は88万円です。手数料の型が違う銀行を比べるときは、両方を足した額で比べます。`,
    },
    {
      q: '表示されている金利で必ず借りられますか',
      a: '借りられるとは限りません。最も低い金利には、物件価格に対する借入額の割合、年齢、団信の種類、ほかのサービスの利用などの条件が付いていることがあります。また、多くの銀行では申し込んだ月ではなく、借りた月の金利が使われます。',
    },
    {
      q: '借り換えはどんなときに検討しますか',
      a: '借り換え先の事務手数料、登記の費用、いまのローンの全額繰上返済の手数料を足した額より、減る利息のほうが大きいときです。残りの期間と残高が少ないほど、減る利息も小さくなります。',
    },
  ];
  return {
    path: HIKAKU_HOUSING_PATH,
    title: `住宅ローンの選び方（${YEAR}）｜金利と事務手数料を合わせた総額の比べ方・3社の違い｜${SITE_NAME}`,
    description: `金利0.1%の差と2.2%の事務手数料は、どちらが大きいか。借入額別の総額、5年ルール・125%ルールの有無、団信の見方と、モゲチェック・SBI新生銀行・auじぶん銀行の違いを整理（${YEAR}・PR）。`,
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.8,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`住宅ローンの選び方と3社の違い（${YEAR}・PR）`}>
          <p className="intro__lead">金利・手数料・団信の総額で比べます。先に、手取りで返せる額を決めておくと安心です。</p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="金利の差と手数料、どちらが大きいか">
          <div className="doc__scroll">
            <table className="doc__table">
              <caption>35年で増える総返済額と、手数料</caption>
              <thead>
                <tr>
                  <th scope="col">借入額</th>
                  <th scope="col">金利+0.1%</th>
                  <th scope="col">金利+0.3%</th>
                  <th scope="col">手数料2.2%</th>
                </tr>
              </thead>
              <tbody>
                {[3000, 4000, 5000, 6000].map((m) => {
                  const sum = (rate: number) => monthlyRepayment(m * MAN, rate, 35) * 420;
                  const diff = (d: number) => Math.round((sum(HOME_BUDGET_RATE + d) - sum(HOME_BUDGET_RATE)) / MAN);
                  return (
                    <tr key={m}>
                      <th scope="row">{m.toLocaleString('ja-JP')}万円</th>
                      <td className="num">約{yen(diff(0.1))}万円</td>
                      <td className="num">約{yen(diff(0.3))}万円</td>
                      <td className="num">{yen(m * 0.022)}万円</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p>
            金利{HOME_BUDGET_RATE}%と比べた場合の差です。2.2%の手数料は、金利にすると約0.1%分です。手数料の少ない銀行と比べるときは、この分を金利に足して考えます。手数料は借りるときに払い、早く返し終えても戻りません。
          </p>
        </Section>
        <Section title="申し込む前に比べるところ">
          <ul>
            <li>事務手数料と保証料：借入額に対する割合か、決まった額か。</li>
            <li>金利の条件：頭金の割合、年齢、団信の種類、携帯や電気の契約で変わらないか。</li>
            <li>変動金利の見直し：返済額が5年ごとに変わるのか、金利が変わるたびに変わるのか。</li>
            <li>団信：がんや病気の保障を付けると、金利がいくら上がるか。</li>
            <li>繰上返済：一部と全額で、手数料がかかるか。</li>
          </ul>
          <LinkList
            items={[
              { href: HOME_BUDGET_PATH, label: '手取りから、返せる借入額を計算する' },
              { href: HOUSING_LOAN_PATH, label: '住宅ローン控除で減る税金を計算する' },
              { href: KAKUTEI_HOUSING_PATH, label: '住宅ローン控除1年目の確定申告' },
            ]}
          />
        </Section>
        <Section title="比較サービスと銀行の違い（PR）">
          <CompareCards rows={rows} specs={[{ label: '区分', key: 'type' }, { label: '事務手数料', key: 'fee' }, { label: '変動金利の返済額の見直し', key: 'rule' }]} />
          <PrOrderNote />
          <p className="doc__note">各社の公式サイトの内容です（2026年12月24日に確認）。金利は毎月変わるため、ここには載せていません。</p>
          <Sources keys={['mogecheck', 'shinseiLoan', 'shinseiRule', 'auLoan']} />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
      </article>
    ),
  };
};

/** 総平均法と移動平均法の計算例。1月に1枚を100万円で買い、3月に0.5枚を90万円で売り、6月に0.5枚を100万円で買う */
const CRYPTO_EXAMPLE = {
  moving: 900_000 - 1_000_000 * 0.5,
  average: Math.round(900_000 - (2_000_000 / 1.5) * 0.5),
};

export const hikakuCryptoPage = (): PageSpec => {
  const rows = [
    {
      name: 'クリプタクト',
      type: '損益計算ツール',
      support: '198の取引所・ブロックチェーン（DeFi・NFTを含む）',
      cost: '無料プランあり（結果の表示は年50取引まで）。有料は年6,600円からで、1年ごとに自動更新',
      strength: '取引履歴を取り込み、総平均法と移動平均法のどちらでも損益を計算する。Gtaxは2026年10月に統合された。',
      offer: 'cryptoTax' as AffKey,
    },
    {
      name: 'GMOコイン',
      type: '暗号資産取引所',
      support: '現物、積立、ステーキング、暗号資産FX',
      cost: '取引の方法で変わる。公式サイトの手数料のページで確認',
      strength: '関東財務局に登録された国内の交換業者。積立は500円から。',
      offer: 'cryptoExchange' as AffKey,
    },
  ];
  const crumbs = [
    { name: SITE_NAME, path: '/' },
    { name: 'サービス比較まとめ', path: HIKAKU_HUB_PATH },
    { name: '暗号資産の損益計算とツール', path: HIKAKU_CRYPTO_PATH },
  ];
  const faqs: Faq[] = [
    {
      q: '損益計算ツールを使わなくても申告できますか',
      a: '国内の取引所だけで売買していて取引が少なければ、取引所から届く年間取引報告書と、国税庁の「暗号資産の計算書」で計算できます。複数の取引所や海外の取引所、DeFi を使っている場合は、すべての取引を合わせて計算するため、手作業では難しくなります。',
    },
    {
      q: 'Gtaxはまだ使えますか',
      a: 'Gtaxは2026年10月にクリプタクトへ統合されました。取引データと契約中のプランは引き継がれ、Gtaxのメールアドレスとパスワードでクリプタクトにログインできます。',
    },
    {
      q: '暗号資産どうしの交換でも税金がかかりますか',
      a: 'かかります。日本円に換えていなくても、別の暗号資産に交換したときや、買い物の支払いに使ったときに、その時点の時価で利益を計算します。',
    },
  ];
  return {
    path: HIKAKU_CRYPTO_PATH,
    title: `暗号資産（仮想通貨）の損益計算のやり方とツールの選び方（${YEAR}）｜総平均法・移動平均法｜${SITE_NAME}`,
    description: `総平均法と移動平均法で利益がどう変わるかを例で計算。ツールが必要な人・要らない人、クリプタクトの料金と対応範囲、約20%の分離課税が始まる時期も整理（${YEAR}・PR）。`,
    jsonLd: [breadcrumbLd(crumbs), faqLd(faqs)],
    priority: 0.8,
    top: (
      <>
        <Breadcrumb items={[crumbs[0], crumbs[1], { name: crumbs[2].name }]} />
        <Intro title={`暗号資産の損益計算のやり方とツールの選び方（${YEAR}・PR）`}>
          <p className="intro__lead">1年分の取引をすべて集めて計算します。ツールが必要かは、取引と取引所の数で決まります。</p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="総平均法と移動平均法の違い">
          <p>例：1月に1枚を100万円で買い、3月に0.5枚を90万円で売り、6月に0.5枚を100万円で買い足した場合</p>
          <div className="doc__scroll">
            <table className="doc__table tax-nonstat">
              <caption>同じ取引でも、計算の方法でその年の利益が変わる</caption>
              <thead>
                <tr>
                  <th scope="col">方法</th>
                  <th scope="col">買った値段の出し方</th>
                  <th scope="col">この例の利益</th>
                </tr>
              </thead>
              <tbody>
                <tr><th scope="row">総平均法</th><td>1年間に買った額の合計を、買った数量で割る（200万円 ÷ 1.5枚）</td><td className="num">{yen(CRYPTO_EXAMPLE.average)}円</td></tr>
                <tr><th scope="row">移動平均法</th><td>買うたびに平均を出し直す。3月の時点では1枚100万円</td><td className="num">{yen(CRYPTO_EXAMPLE.moving)}円</td></tr>
              </tbody>
            </table>
          </div>
          <p>
            届け出をしていない個人は、総平均法で計算します。移動平均法を使うには、初めて暗号資産を手に入れた年の確定申告の期限までに、税務署へ届け出ます。毎年好きなほうを選ぶことはできません。
          </p>
          <Sources keys={['cryptoFaq']} />
        </Section>
        <Section title="ツールが必要な人・要らない人">
          <ul>
            <li>要らないことが多い人：国内の取引所を1つだけ使い、売買が年に数回。年間取引報告書の数字で計算できる。</li>
            <li>あると助かる人：取引所が複数ある、海外の取引所や DeFi・NFT を使っている、暗号資産どうしの交換が多い。</li>
            <li>どちらでも必要なこと：取引履歴を毎年ダウンロードして残す。サービスが終わると、後から取れなくなることがある。</li>
          </ul>
          <LinkList
            items={[
              { href: CRYPTO_TAX_PATH, label: '利益にかかる税金と、分離課税になった場合の差を計算する' },
              { href: KAKUTEI_PATH, label: '確定申告が必要かを30秒で判定する' },
              { href: KAKUTEI_HUB_PATH, label: '確定申告の期限とやり方' },
            ]}
          />
        </Section>
        <Section title="損益計算ツールと取引所（PR）">
          <CompareCards rows={rows} specs={[{ label: '区分', key: 'type' }, { label: '対応範囲', key: 'support' }, { label: '費用', key: 'cost' }]} />
          <PrOrderNote />
          <p className="doc__note">各社の公式サイトの内容です（クリプタクトは2026年12月31日、GMOコインは2026年12月24日に確認）。暗号資産は価格が変動し、損をすることがあります。</p>
          <Sources keys={['cryptact', 'gtaxMerged', 'gmoCoin']} />
        </Section>
        <Section title="約20%の分離課税はいつからか">
          <p>
            金融商品取引法の改正法が施行された年の、翌年1月1日以後の売却からです。2027年中に施行されれば、2028年1月からになります。それまでの売却は、給与などと合わせる総合課税で申告します。
          </p>
          <Sources keys={['housingReform', 'cryptoLaw']} />
        </Section>
        <Section title="よくある質問">
          <FaqList faqs={faqs} />
        </Section>
      </article>
    ),
  };
};

export const hikakuFudosanPage = (): PageSpec => {
  type Row = { name: string; type: string; fee: string; strength: string; offer: AffKey };
  const buy: Row[] = [
    { name: 'SUUMO', type: '物件の検索サイト', fee: '無料', strength: '新築・中古のマンションと戸建て、土地、注文住宅、賃貸を1つで探せる。リクルートが運営。', offer: 'suumo' },
    { name: 'LIFULL HOME\'S', type: '物件の検索サイト', fee: '無料', strength: '売買と賃貸の両方を探せる。家づくりを相談できる窓口も、同じ会社が開いている。', offer: 'lifullHomes' },
    { name: 'アットホーム', type: '物件の検索サイト', fee: '無料', strength: '街の不動産会社が載せた物件を、売買と賃貸で探せる。家の値段や修繕の調査も公開している。', offer: 'athome' },
    { name: 'ノムコム', type: '仲介会社のサイト', fee: '検索は無料。買うと仲介手数料', strength: '野村不動産ソリューションズの物件を探せる。見学の予約から契約まで、同じ会社に頼みたい人向け。', offer: 'nomu' },
    { name: 'Terass Offer', type: '担当者から提案を受けるサイト', fee: '登録は無料。買うと仲介手数料', strength: '希望の条件を登録すると、不動産の担当者から提案が届く。担当者を選んでから家を探したい人向け。', offer: 'terassOffer' },
  ];
  const build: Row[] = [
    { name: 'LIFULL HOME\'S 住まいの窓口', type: '相談の窓口', fee: '無料', strength: '予算や会社選びを、店舗かビデオ通話で相談できる。何から始めるか決まっていない人向け。', offer: 'sumaiMado' },
    { name: 'スマララ マイホーム（旧 持ち家計画）', type: 'カタログの一括請求', fee: '無料', strength: '建てたい地域などを入れ、合う会社のカタログをまとめて取り寄せる。電話番号の入力が要り、会社から連絡が来る。', offer: 'sumalala' },
  ];
  const rent: Row[] = [
    { name: 'OHEYAGO（オヘヤゴー）', type: 'スマホで完結する賃貸サイト', fee: '仲介手数料は部屋ごと', strength: '担当者なしで部屋を見て、申し込みから契約までオンラインで進める。イタンジが運営。その場で質問したい人には向かない。', offer: 'oheyago' },
    { name: 'レオパレス21', type: '貸主の会社のサイト', fee: '仲介手数料なし（直接の契約）', strength: '家具・家電つきの単身向けの部屋が中心。荷物を減らして早く入りたい人向け。', offer: 'leopalace' },
    { name: 'ビレッジハウス', type: '貸主の会社のサイト', fee: '敷金・礼金・手数料・更新料なし', strength: '全国にある団地型の部屋。審査の結果で敷金を預けることや、早く出ると違約金がかかることがある。', offer: 'villageHouse' },
  ];
  const sell: Row[] = [
    { name: 'HOME4U', type: '一括査定', fee: '無料', strength: '最大6社にまとめて査定を頼める。マンション、戸建て、土地のほか、店舗なども対象。NTTデータ・ウィズが運営。', offer: 'realEstate' },
    { name: 'SUUMO 売却査定', type: '一括査定', fee: '無料', strength: '売りたい地域の会社を見て選び、まとめて査定を頼める。売り出し中の家の値段も同じサイトで調べられる。', offer: 'suumoSell' },
    { name: 'スマララ 不動産売却（旧 持ち家売却）', type: '一括査定', fee: '無料', strength: '家の場所や広さを入れて、複数の会社に査定を頼める。', offer: 'sumalalaSell' },
  ];
  const specs: { label: string; key: 'type' | 'fee' }[] = [{ label: '区分', key: 'type' }, { label: '費用', key: 'fee' }];
  const shown = (rows: Row[]) => rows.filter((r) => isShown(r.offer));
  const faqs: Faq[] = [
    { q: 'どのサイトにも同じ物件が載っているのはなぜですか', a: '不動産会社が、同じ物件を複数のサイトに載せるためです。値段は同じでも、載せている会社が違うことがあります。会社によって、仲介手数料や説明のくわしさが変わります。' },
    { q: '登録すると電話が来ますか', a: '検索するだけなら来ません。資料請求、見学の予約、査定を申し込むと、会社から電話かメールが来ます。連絡の方法と時間の希望を書き、断るときははっきり伝えます。' },
    { q: '無料で使えるのはなぜですか', a: '物件を載せる会社や、紹介を受ける会社がお金を払っているためです。相談の窓口では、紹介できる会社が提携先に限られることがあります。' },
  ];
  return {
    path: HIKAKU_FUDOSAN_PATH,
    title: `家探し・部屋探し・査定サイトの選び方（${YEAR}）｜買う・建てる・借りる・売る｜${SITE_NAME}`,
    description: `SUUMO、LIFULL HOME'S、アットホーム、OHEYAGO、HOME4Uなどを、買う・建てる・借りる・売るの目的ごとに比べます。無料で使える理由、申し込むと来る連絡、使う順番も（${YEAR}・PR）。`,
    jsonLd: [faqLd(faqs)],
    priority: 0.8,
    top: (
      <>
        <Breadcrumb items={[{ name: '家探し・査定サイト' }]} />
        <Intro title={`家探し・査定サイトの選び方（${YEAR}・PR）`}>
          <p className="intro__lead">検索サイトは2つ見れば足ります。大事なのは、申し込む前に予算を決めておくことです。</p>
        </Intro>
      </>
    ),
    bottom: (
      <article className="doc">
        <Section title="使う順番">
          <ul>
            <li>買う：<a href={HOME_BUDGET_PATH}>手取りから予算を決め</a>、検索サイトで値段の相場を見てから、見学を申し込む</li>
            <li>建てる：土地の相場を調べ、相談の窓口かカタログで会社を2〜3社に絞る</li>
            <li>借りる：<a href={CHINTAI_PATH}>初期費用の合計</a>を出し、同じ部屋を載せている会社の見積もりを比べる</li>
            <li>売る：近くの取引の値段を調べてから、2〜3社に査定を頼む</li>
          </ul>
        </Section>
        <Section title="買う人向けのサイト（PR）"><CompareCards rows={shown(buy)} specs={specs} /></Section>
        <Section title="建てる人向けの相談と資料請求（PR）"><CompareCards rows={shown(build)} specs={specs} /></Section>
        <Section title="借りる人向けのサイト（PR）"><CompareCards rows={shown(rent)} specs={specs} /></Section>
        <Section title="売る人向けの査定サイト（PR）">
          <CompareCards rows={shown(sell)} specs={specs} />
          <PrOrderNote />
          <p className="doc__note">2026年12月25日に、各社のサイトや発表などで確かめた内容です。費用と条件は変わることがあるため、申し込む前に公式サイトで確かめてください。提携していないサービスも載せています。</p>
        </Section>
        <Section title="申し込む前に確かめること">
          <ul>
            <li>広告の値段に含まれないもの：管理費、積立金、外まわりの工事、税金</li>
            <li>載せた日：古い広告は、もう売れていることがある</li>
            <li>取引の形：売主、貸主なら仲介手数料がかからない。媒介や仲介ならかかる</li>
            <li>写真：家具を合成した画像や、別の部屋の写真ではないか</li>
          </ul>
          <LinkList items={[{ href: NAGARE_PATH, label: '家を買う流れ' }, { href: SHOHIYO_PATH, label: '買うときの諸費用' }, { href: URU_PATH, label: '家を売るとき' }]} />
        </Section>
        <Section title="よくある質問"><FaqList faqs={faqs} /></Section>
      </article>
    ),
  };
};
