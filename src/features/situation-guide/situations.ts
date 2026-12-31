import { Baby, BriefcaseBusiness, HandHeart, HeartPulse, House, Store } from '@icons';
import type { IconType } from '@icons';
import * as P from '../../site/pages';

/*
 * 状況別ナビの中身。質問と答えは、すべてここに先に書いておく（その場で文を作らない）。
 * 一般的な制度の案内だけを書き、税額や「申告すべきかどうか」の個別の判断はしない。
 * 期限と金額は、リンク先のページか公的機関の案内で確かめたものだけを書く。
 */
export interface Option {
  id: string;
  label: string;
}
export interface Question {
  id: string;
  q: string;
  hint?: string;
  options: Option[];
}
export interface Todo {
  /** いつまでに。期限がないものは、目安を書く */
  when: string;
  title: string;
  text: string;
  href: string;
  link: string;
}
export type Answers = Record<string, string>;
export interface Situation {
  id: string;
  label: string;
  Icon: IconType;
  /** 答えに応じて、聞く質問を順に返す */
  questions: (a: Answers) => Question[];
  todos: (a: Answers) => Todo[];
  /** 人に聞いたほうがよいこと */
  ask: { who: string; text: string };
}

const YES_NO: Option[] = [{ id: 'yes', label: 'はい' }, { id: 'no', label: 'いいえ' }];
const YES_NO_UNSURE: Option[] = [...YES_NO, { id: 'unsure', label: 'まだ分からない' }];

const taishoku: Situation = {
  id: 'taishoku',
  label: '会社を辞めた・辞める',
  Icon: BriefcaseBusiness,
  questions: (a) => [
    {
      id: 'next', q: '次の仕事はどうしますか',
      options: [
        { id: 'job', label: '決まっていて、すぐ入る' },
        { id: 'search', label: 'これから探す' },
        { id: 'own', label: 'フリーランスになる' },
      ],
    },
    ...(a.next === 'search'
      ? [{
          id: 'reason', q: '辞めた理由はどちらに近いですか',
          options: [{ id: 'self', label: '自分の都合' }, { id: 'company', label: '倒産・解雇・契約の終了' }],
        }]
      : []),
    ...(a.next && a.next !== 'own'
      ? [{ id: 'nencho', q: '辞めた年のうちに、次の会社で年末調整を受けますか', options: YES_NO_UNSURE }]
      : []),
  ],
  todos: (a) => {
    const list: Todo[] = [];
    if (a.next === 'job') {
      list.push({
        when: '入社のとき', title: '健康保険と年金は、次の会社が手続きする',
        text: '辞めた日と入社日の間が空くときは、その間の健康保険と年金を自分で切り替えることがあります。',
        href: P.TAISHOKU_PATH, link: '退職後の保険と住民税',
      });
    } else {
      list.push(
        {
          when: '14日以内・20日以内', title: '健康保険を選ぶ',
          text: `国民健康保険は14日以内、前の会社の健康保険を続ける「任意継続」は20日以内です。家族の扶養に入れることもあります。${a.reason === 'company' ? '会社の都合で辞めた人は、届け出ると国民健康保険料が下がります。' : ''}`,
          href: P.TAISHOKU_PATH, link: '保険料を比べる',
        },
        {
          when: '14日以内', title: '国民年金に切り替える',
          text: '20歳から59歳の人は、市区町村で手続きします。収入がなくなったことによる免除も申し込めます。',
          href: P.TAISHOKU_PATH, link: '切り替えの手順',
        },
      );
    }
    if (a.next === 'search') {
      list.push({
        when: '離職票が届いたら', title: '失業保険を申し込む',
        text: a.reason === 'company'
          ? 'ハローワークで求職の申し込みをします。会社の都合で辞めた人は、受け取れる日数が長くなることがあります。'
          : 'ハローワークで求職の申し込みをします。7日間の待期の後、原則1か月は受け取れません。',
        href: P.SHITSUGYO_PATH, link: '失業保険の額を計算',
      });
    }
    if (a.next === 'own') {
      list.push({
        when: '開業から2か月以内', title: '青色申告の申請書を出す',
        text: '1月15日までに開業した人は、3月15日までです。過ぎると、その年は青色申告を使えません。開業届と一緒に出せます。',
        href: `${P.CHIGAI_PATH}tetsuzuki/`, link: '独立の手続きの順番',
      });
    }
    list.push({
      when: '翌年の5月まで', title: '住民税の払い方を確かめる',
      text: '住民税は前の年の所得にかかるので、辞めた後も払います。1月から5月に辞めると、5月までの分がまとめて引かれます。',
      href: `${P.JUMINZEI_PATH}itsukara/`, link: '住民税はいつから、どう納めるか',
    });
    if (a.next === 'own') {
      list.push({
        when: '翌年2月16日〜3月15日', title: '最初の確定申告をする',
        text: '会社からもらった給料と、事業の売上を一緒に申告します。前の会社の源泉徴収票を使います。',
        href: P.KAKUTEI_KOJIN_PATH, link: 'はじめての確定申告',
      });
    } else if (a.nencho === 'yes') {
      list.push({
        when: '年末調整の前', title: '前の会社の源泉徴収票を、次の会社に渡す',
        text: '2社分をまとめて年末調整します。渡せなかったときは、自分で確定申告をします。',
        href: P.GENSEN_PATH, link: '源泉徴収票の見方',
      });
    } else {
      list.push({
        when: '翌年1月1日から5年間', title: '年末調整を受けなければ、還付申告を考える',
        text: '年の途中で辞めた人は、所得税が引かれすぎていることが多く、申告すると戻ります。',
        href: P.KANPU_PATH, link: '戻る額の早見表',
      });
    }
    return list;
  },
  ask: { who: '市区町村・ハローワーク', text: '保険料の見込みは市区町村の窓口、失業保険の日数と額はハローワークで決まります。' },
};

const fukugyo: Situation = {
  id: 'fukugyo',
  label: '副業を始めた',
  Icon: Store,
  questions: (a) => [
    {
      id: 'kind', q: 'どんな副業ですか', hint: '会社員の人への案内です',
      options: [
        { id: 'own', label: '業務委託・自分で売る' },
        { id: 'pay', label: 'アルバイト（給料をもらう）' },
        { id: 'used', label: '家の不用品を売っている' },
      ],
    },
    ...(a.kind === 'own'
      ? [{
          id: 'over', q: '1年の「売上 − 経費」は20万円を超えますか',
          options: YES_NO_UNSURE,
        }]
      : a.kind === 'pay'
        ? [{ id: 'over', q: '副業の給料は、1年で20万円を超えますか', hint: '年末調整を受けないほうの給料です', options: YES_NO_UNSURE }]
        : []),
  ],
  todos: (a) => {
    if (a.kind === 'used') {
      return [
        {
          when: '手続きなし', title: '生活で使っていた物なら、申告は要らない',
          text: '服や家具などの不用品は、いくらで売れても税金がかかりません。1つ30万円を超える貴金属や美術品などは、対象になることがあります。',
          href: P.FURIMA_PATH, link: '申告が要る物、要らない物',
        },
        {
          when: '売る前から', title: '仕入れて売る物は、分けて記録する',
          text: '売るために仕入れた物や手作りの物は、利益が年20万円を超えると申告が必要です。',
          href: P.FURIMA_PATH, link: '記録しておくもの',
        },
      ];
    }
    const list: Todo[] = [];
    if (a.over !== 'no') {
      list.push({
        when: '翌年2月16日〜3月15日',
        title: a.over === 'yes' ? '所得税の確定申告をする' : '20万円を超えたら、確定申告をする',
        text: '本業の源泉徴収票と、副業の記録を使います。確定申告をすれば、住民税の申告は要りません。',
        href: P.KAKUTEI_HUB_PATH, link: '確定申告のやり方',
      });
    }
    if (a.over !== 'yes') {
      list.push({
        when: '翌年3月15日ごろまで',
        title: a.over === 'no' ? '住民税の申告をする' : '20万円以下でも、住民税は申告する',
        text: '20万円以下で申告が要らないのは所得税だけです。住民税は市区町村に申告します。医療費控除などで確定申告をするときは、副業の分も書きます。',
        href: P.FUKUGYO_PATH, link: '20万円ルールの注意',
      });
    }
    if (a.kind === 'own') {
      list.push({
        when: 'いまから', title: '売上と経費を記録する',
        text: '売上の明細と領収書を残します。20万円を超えるかは、売上ではなく、経費を引いた額で見ます。',
        href: P.HIKAKU_KAIKEI_PATH, link: '会計ソフトの比べ方（PR）',
      });
    }
    list.push({
      when: '始める前・早めに', title: '会社の決まりを確かめる',
      text: a.kind === 'own'
        ? '就業規則で、届け出や許可が要るかを見ます。副業の分の住民税は、申告書で「自分で納付」を選べます。'
        : '就業規則で、届け出や許可が要るかを見ます。副業が給料のときは、住民税を分けて納められないことがあります。',
      href: P.FUKUGYO_PATH, link: '副業は会社に分かるか',
    });
    return list;
  },
  ask: { who: '税務署・税理士', text: '経費にできるか迷うものや、事業になるかどうかの判断は、税務署か税理士に確かめてください。' },
};

const ie: Situation = {
  id: 'ie',
  label: '家を買った',
  Icon: House,
  questions: (a) => [
    { id: 'loan', q: '住宅ローンを組みましたか', options: YES_NO },
    ...(a.loan === 'yes'
      ? [{
          id: 'stage', q: '入居と、控除の申告はどこまで進みましたか',
          options: [
            { id: 'before', label: 'まだ入居していない' },
            { id: 'first', label: '入居した。申告はまだ' },
            { id: 'done', label: '1年目の申告は済んだ' },
          ],
        }]
      : []),
    ...(a.loan && (a.loan === 'no' || a.stage)
      ? [{ id: 'gift', q: '親や祖父母から、お金の援助を受けましたか', options: YES_NO }]
      : []),
  ],
  todos: (a) => {
    const list: Todo[] = [];
    if (a.stage === 'before') {
      list.push({
        when: '入居までに', title: '控除の準備をする',
        text: '省エネの区分が分かる証明書を、売主か建築会社からもらいます。控除を受けるには、12月31日にその家に住んでいることが必要です。',
        href: `${P.KAKUTEI_HOUSING_PATH}joken/`, link: '条件と借入額の上限',
      });
    }
    if (a.stage === 'before' || a.stage === 'first') {
      list.push({
        when: '入居した翌年1月1日から', title: '住宅ローン控除の、1年目の申告をする',
        text: '会社員も、1年目は確定申告が必要です。ふるさと納税のワンストップ特例は無効になるので、寄附も申告書に書きます。',
        href: `${P.KAKUTEI_HOUSING_PATH}shorui/`, link: '必要書類と申告の流れ',
      });
    }
    if (a.stage === 'done') {
      list.push({
        when: '毎年の年末調整', title: '2年目からは、会社に書類を出す',
        text: '税務署から届く控除証明書などを勤務先に出します。会社員でない人は、毎年の確定申告で受けます。',
        href: P.HOUSING_LOAN_PATH, link: '13年間で減る額',
      });
    }
    if (a.gift === 'yes') {
      list.push({
        when: '翌年2月1日〜3月15日', title: '贈与税の申告を確かめる',
        text: '1年に110万円を超えてもらうと、申告が必要です。住宅資金の非課税の特例を使うときは、税金が0円でも申告します。',
        href: P.taxDetailPath('zoyozei'), link: '贈与税のしくみと計算',
      });
    }
    list.push(
      {
        when: '買った後に1回', title: '不動産取得税に備える',
        text: '都道府県から通知が届きます。新築や中古の軽減は、申告が必要なことがあります。',
        href: P.taxDetailPath('fudosan-shutokuzei'), link: '不動産取得税を計算',
      },
      {
        when: '毎年', title: '固定資産税に備える',
        text: '1月1日の持ち主に、その年の分がかかります。',
        href: P.taxDetailPath('koteishisanzei'), link: '固定資産税を計算',
      },
    );
    return list;
  },
  ask: { who: '税務署・税理士', text: '夫婦で借りたとき、店舗を兼ねるとき、前の家を売ったときは扱いが変わります。税務署か税理士に確かめてください。' },
};

const kodomo: Situation = {
  id: 'kodomo',
  label: '子どもが生まれた・生まれる',
  Icon: Baby,
  questions: (a) => [
    {
      id: 'work', q: 'あなたの働き方は',
      options: [
        { id: 'employee', label: '会社員など' },
        { id: 'freelance', label: 'フリーランス' },
        { id: 'none', label: '働いていない' },
      ],
    },
    ...(a.work === 'employee'
      ? [{
          id: 'who', q: 'あなたはどちらですか',
          options: [{ id: 'self', label: '出産する本人' }, { id: 'partner', label: '配偶者・パートナー' }],
        }]
      : []),
  ],
  todos: (a) => {
    const list: Todo[] = [
      {
        when: '生まれた翌日から15日以内', title: '児童手当を申請する',
        text: '住んでいる市区町村に申請します（公務員は勤務先）。遅れると、遅れた月の分は原則もらえません。',
        href: 'https://www.cfa.go.jp/policies/kokoseido/jidouteate/annai', link: 'こども家庭庁の案内',
      },
    ];
    if (a.work === 'employee' && a.who === 'self') {
      list.push({
        when: '産後の休みの後', title: '出産手当金を申請する',
        text: '産前42日と産後56日について、給料のおよそ3分の2が健康保険から出ます。',
        href: P.SHUSSAN_PATH, link: '出産手当金を計算',
      });
    }
    if (a.work === 'employee') {
      list.push({
        when: '休み始める前に会社へ', title: '育休手当の準備をする',
        text: a.who === 'partner'
          ? '生まれてから8週間以内に、28日まで休める「産後パパ育休」もあります。手当は給料の67%からです。'
          : '最初の180日は給料の67%、その後は50%です。会社を通して申請します。',
        href: P.IKUKYU_PATH, link: '育休手当を計算',
      });
    }
    if (a.work === 'freelance') {
      list.push({
        when: '出産の前後', title: '保険料の免除を確かめる',
        text: '出産手当金と育休手当は、原則としてありません。国民年金などの保険料には、免除のしくみがあります。',
        href: `${P.CHIGAI_PATH}kyufu/`, link: 'フリーランスが休んだとき',
      });
    }
    list.push(
      {
        when: '出産のとき', title: '出産育児一時金を使う',
        text: '原則50万円です。加入している健康保険から、病院に直接払われる方法が一般的です。',
        href: P.SHUSSAN_PATH, link: '産前から育休までの流れ',
      },
      {
        when: '翌年1月1日から5年間', title: '医療費控除を確かめる',
        text: '検診と出産の費用も入ります。一時金を引いた額と、家族の医療費の合計が10万円を超えると、対象になることがあります。',
        href: P.IRYOUHI_PATH, link: '医療費控除を計算',
      },
      {
        when: '年末調整・確定申告', title: '子どもの名前を書類に書く',
        text: '16歳未満は所得税の扶養控除がありませんが、住民税がかからないかを決める人数に入ります。',
        href: `${P.JUMINZEI_PATH}hikazei/`, link: '住民税がかからない基準',
      },
    );
    return list;
  },
  ask: { who: '会社・加入している健康保険', text: '手当の額と申請の時期は、会社の担当か、健康保険証や資格確認書にある窓口に確かめてください。' },
};

const iryohi: Situation = {
  id: 'iryohi',
  label: '医療費が多くかかった',
  Icon: HeartPulse,
  questions: (a) => [
    { id: 'month', q: '1か月の窓口での支払いが、大きくふくらみましたか', hint: '入院や手術をしたときなど。上限の額は、年収と年齢で変わります', options: YES_NO_UNSURE },
    ...(a.month ? [{ id: 'year', q: '1年の家族の合計は、10万円を超えそうですか', hint: '保険金などで戻った額を引いて考えます', options: YES_NO_UNSURE }] : []),
    ...(a.year ? [{ id: 'rest', q: '会社の健康保険に入っていて、続けて4日以上仕事を休みましたか', options: YES_NO }] : []),
  ],
  todos: (a) => {
    const list: Todo[] = [];
    if (a.month !== 'no') {
      list.push({
        when: '診療の翌月1日から2年以内', title: '高額療養費を確かめる',
        text: '1か月の負担には上限があり、超えた分は戻ります。マイナ保険証を使うと、窓口での支払いが上限までになります。',
        href: P.KOGAKU_PATH, link: '上限と戻る額を計算',
      });
    }
    if (a.rest === 'yes') {
      list.push({
        when: '休んだ後に', title: '傷病手当金を確かめる',
        text: '仕事と関係のない病気やけがなら、4日目から給料のおよそ3分の2が出ます。仕事が原因なら、労災保険です。',
        href: P.SHOBYO_PATH, link: '傷病手当金を計算',
      });
    }
    if (a.year !== 'no') {
      list.push({
        when: '翌年1月1日から5年間', title: '医療費控除を申告する',
        text: '年末調整ではできません。領収書は出さず、明細書を付けて5年間保管します。高額療養費で戻った額は引きます。',
        href: P.IRYOUHI_PATH, link: '戻る額を計算',
      });
    }
    if (a.year !== 'yes') {
      list.push({
        when: '翌年1月1日から5年間', title: '10万円に届かなくても、確かめる',
        text: '総所得が200万円未満の人は、所得の5%を超えると対象です。市販薬を多く買った人には、セルフメディケーション税制もあります。',
        href: P.IRYOUHI_PATH, link: '10万円に届かないとき',
      });
    }
    list.push({
      when: '申告する前に', title: 'ふるさと納税も申告書に書く',
      text: '申告をすると、出してあったワンストップ特例は無効になります。',
      href: P.ONESTOP_PATH, link: 'ワンストップ特例の注意',
    });
    return list;
  },
  ask: { who: '加入している健康保険・税務署', text: '高額療養費は加入している健康保険に、対象になる医療費かどうかは税務署に確かめてください。' },
};

const sozoku: Situation = {
  id: 'sozoku',
  label: '家族が亡くなった',
  Icon: HandHeart,
  questions: (a) => [
    { id: 'debt', q: '亡くなった人に、借金がありそうですか', options: YES_NO_UNSURE },
    ...(a.debt ? [{ id: 'house', q: '家や土地を持っていましたか', options: YES_NO_UNSURE }] : []),
    ...(a.house ? [{
      id: 'over', q: '財産の合計は「3,000万円＋600万円×相続人の数」を超えそうですか',
      hint: '配偶者と子ども2人なら4,800万円です', options: YES_NO_UNSURE,
    }] : []),
  ],
  todos: (a) => {
    const list: Todo[] = [];
    if (a.debt !== 'no') {
      list.push({
        when: '知ったときから3か月以内', title: '相続するか、放棄するかを決める',
        text: '借金が多いときは、家庭裁判所で相続放棄ができます。先に財産を使うと、放棄できなくなることがあります。',
        href: 'https://www.courts.go.jp/saiban/syurui/syurui_kazi/kazi_06_13/index.html', link: '裁判所の案内',
      });
    }
    list.push({
      when: '知った翌日から4か月以内', title: '亡くなった人の確定申告を確かめる',
      text: '事業や不動産の収入などで申告が必要だった人の分は、相続人が代わりに申告します（準確定申告）。',
      href: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2022.htm', link: '国税庁の案内',
    });
    list.push({
      when: '知った翌日から10か月以内',
      title: a.over === 'no' ? '相続税は、かからない見込み' : '相続税の申告と納付を確かめる',
      text: a.over === 'no'
        ? '基準の額を超えなければ、申告は要りません。生命保険金や、亡くなる前の贈与を数え忘れていないかを見ます。'
        : '基準の額を超えると、申告が必要です。配偶者の軽減などで0円になるときも、申告します。',
      href: P.taxDetailPath('sozokuzei'), link: '相続税を計算',
    });
    if (a.house !== 'no') {
      list.push({
        when: '知った日から3年以内', title: '家や土地の名義を変える',
        text: '相続の登記は義務です。正当な理由がないまま過ぎると、10万円以下の過料の対象になります。2024年3月までの相続は、原則2027年3月31日までです。',
        href: P.taxDetailPath('toroku-menkyozei'), link: '登録免許税を計算',
      });
    }
    return list;
  },
  ask: { who: '税理士・司法書士・弁護士', text: '相続税は税理士、登記は司法書士、相続人の間の争いや借金は弁護士が相談先です。期限の短いものから早めに確かめてください。' },
};

export const SITUATIONS: Situation[] = [taishoku, fukugyo, ie, kodomo, iryohi, sozoku];
