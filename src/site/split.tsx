/* eslint-disable react-refresh/only-export-components -- ビルドのときだけ使う */
/*
 * 長いページを、テーマごとのページに分ける。
 * content.tsx の1ページの中から、見出しの言葉で区画を選んで新しい URL に移し、元のページには入口だけを残す。
 * 分けたページの名前とアイコンは tree.ts の CHAPTERS、文章はここに書く。
 */
import { Children, cloneElement, Fragment, isValidElement } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { BANK_GROUPS, BANKS } from '@domain/banks';
import type { BankGroup } from '@domain/banks';
import { Breadcrumb, ChapterNav, Fold, headingIcon, Intro, RowLinks, Section } from './blocks';
import type { PageSpec } from './content';
import { SITE_NAME } from './config';
import { LEAD_FIGURES } from './areas';
import { Bars, HundredCoins, Remainder, TaxStairs, Timeline, WallFigure } from './figures';
import { qaGroups } from './qa';
import * as P from './pages';
import { AREAS, chaptersOf, trailFor } from './tree';
import { absoluteUrl } from './config';
import { BadgePercent, CalendarClock, ClipboardCheck, FilePen, Laptop, Mailbox, ReceiptText, Send, Wallet, FolderOpen, Calculator, HandCoins } from 'lucide-react';

const yen = (n: number) => n.toLocaleString('ja-JP');

interface Split {
  path: string;
  from: string;
  title: string;
  h1: string;
  description: string;
  lead: ReactNode;
  sections: RegExp;
  figure?: () => ReactNode;
}

const n500 = () => P.calcNenshu(500).employee.takeHome;
const bankSplit = (id: BankGroup): Split => {
  const label = BANK_GROUPS.find((g) => g.id === id)!.label;
  const banks = BANKS.filter((b) => b.group === id);
  const known = banks.filter((b) => b.fixed1y !== null).sort((a, b) => b.fixed1y! - a.fixed1y!);
  const top = known[0];
  return {
    path: `${P.KINRI_BANK_PATH}${id}/`,
    from: P.KINRI_BANK_PATH,
    title: `${label}の預金金利（${P.KINRI_MONTH}）｜普通預金と定期1年`,
    h1: `${label}の預金金利`,
    description: `${label}の${banks.length}行の普通預金と1年定期の金利を、各行の公式ページで確かめて一覧にしました。いつの金利か、これから変わる金利、公式ページへのリンク付き。`,
    lead: top ? `${banks.length}行を載せています。1年定期で、確かめられた中でいちばん高いのは${top.name}の${top.fixed1y!.toFixed(3).replace(/0$/, '')}%です${top.note ? '（条件あり）' : ''}。` : `${banks.length}行を載せています。`,
    sections: new RegExp(`^${label}の金利一覧$`),
    figure: known.length >= 3 ? () => <Bars caption="1年定期の金利が高い順（税引前の年利。条件のある金利を含む）" rows={known.slice(0, 5).map((b) => ({ label: b.name, value: b.fixed1y!, show: `${b.fixed1y!.toFixed(3).replace(/0$/, '')}%` }))} /> : undefined,
  };
};

const SPLITS = (): Split[] => [
  {
    path: '/tedori/nenshu/', from: P.HUB_PATH, title: '年収別の手取り早見表（2026年）｜200万〜2,000万円', h1: '年収から手取りを探す',
    description: '年収200万〜2,000万円の、1年と1か月の手取り。税金と社会保険料、手取り率も並べています。年収を押すと、内訳とくわしい計算に進めます（2026年・東京都・40歳未満・扶養なし）。',
    lead: <>年収500万円なら、手取りは年{yen(n500().annual)}円、月にすると{yen(n500().monthly)}円です。年収を押すと、内訳が見られます。</>,
    sections: /^年収別の手取り/,
    figure: () => <Bars caption="年間の手取り（東京都・40歳未満・扶養なし・賞与なし）" rows={[300, 400, 500, 600, 800, 1000].map((m) => { const v = P.calcNenshu(m).employee.takeHome.annual; return { label: `年収${yen(m)}万円`, value: v, show: `${yen(Math.round(v / 10_000))}万円`, href: P.nenshuPath(m) }; })} />,
  },
  {
    path: '/tedori/gekkyu/', from: P.HUB_PATH, title: '月給別の手取り早見表（2026年）｜15万〜100万円', h1: '月給から手取りを探す',
    description: '月給15万〜100万円の手取りを、1万円ごとに一覧にしました。税金と社会保険料、手取り率も並べています（2026年・東京都・40歳未満・扶養なし・賞与のない月）。',
    lead: <>月給30万円なら、振り込まれるのは{yen(P.calcGekkyu(30).employee.takeHome.monthly)}円です。月給を押すと、内訳が見られます。</>,
    sections: /^月給別の手取り/,
  },
  {
    path: '/tedori/gyakusan/', from: P.HUB_PATH, title: '手取りから額面を逆算（2026年）｜手取り12万〜60万円に必要な月給', h1: 'ほしい手取りから月給を逆算する',
    description: '毎月の手取り12万〜60万円に必要な、額面の月給と年収の一覧です。転職の希望額や、必要な収入を決めるときに使えます（2026年・東京都・40歳未満・扶養なし）。',
    lead: <>手取り25万円がほしいなら、額面の月給は約{yen(P.requiredSalaryFor(250_000))}円が必要です。</>,
    sections: /^手取りから額面/,
  },
  ...BANK_GROUPS.map((g) => bankSplit(g.id)),
  {
    path: `${P.KINRI_PATH}seisaku/`, from: P.KINRI_PATH, title: '日本銀行の政策金利の推移（2024年〜2026年12月）', h1: '政策金利の推移',
    description: '日本銀行の政策金利が、2024年3月のマイナス金利の解除から2026年12月の1.5%程度まで、いつ、どこまで上がったかを図と表で示します。',
    lead: '2026年12月18日に、1.5%程度へ上がりました。上がると、預金の利息と、変動金利の住宅ローンの返済の両方が増えます。', sections: /^政策金利の推移/,
  },
  {
    path: `${P.KINRI_PATH}yotei/`, from: P.KINRI_PATH, title: '普通預金の金利が上がる日（2027年1月・2月）｜銀行別', h1: '普通預金が上がる日',
    description: '2027年1月から2月にかけて普通預金の金利を上げる銀行と、適用が始まる日、新しい金利の一覧です。各行の発表で確かめています。',
    lead: '多くの銀行が、0.50%から0.60%へ上げます。何もしなくても、その日から新しい金利で利息が付きます。', sections: /^いつ、どの銀行/,
  },
  {
    path: `${P.KINRI_PATH}nozei/`, from: P.KINRI_PATH, title: '延滞税・利子税の割合（2026年・2027年）', h1: '税金の延滞にかかる金利',
    description: '税金の納付が遅れたときの延滞税と、利子税、還付加算金の割合。2026年と、2027年に上がる後の数字を並べています。',
    lead: '納める日から2か月を過ぎると、割合が大きく上がります。遅れそうなときは、早めに税務署へ相談できます。', sections: /^税金にかかわる金利/,
  },
  {
    path: `${P.CHANGE_2027_PATH}tenbiki/`, from: P.CHANGE_2027_PATH, title: '2027年1月からの天引き額の早見表｜月給別', h1: '1月からの天引き',
    description: '2027年1月の給料から、天引きされる所得税がいくら減るかを月給別に一覧にしました。1年分の所得税は変わらないため、年末調整で戻る額は少なくなります。',
    lead: '1月から、毎月引かれる所得税が少し減ります。1年分の税金は同じなので、年末に戻る額がその分だけ少なくなります。', sections: /^月給別の、1月から/,
  },
  {
    path: `${P.CHANGE_2027_PATH}shokuhi/`, from: P.CHANGE_2027_PATH, title: '食料品の消費税1%で食費はいくら減るか｜早見表', h1: '食費と消費税1%',
    description: '2027年4月1日から2年間、食料品の消費税が8%から1%に下がります。毎月の食費ごとに、減る額の目安を一覧にしました。',
    lead: '2027年4月1日から2029年3月31日まで、食料品と飲み物の消費税が1%になります。外食とお酒は10%のままです。', sections: /^食費別/,
  },
  {
    path: `${P.CHANGE_2027_PATH}heru/`, from: P.CHANGE_2027_PATH, title: '2027年に手取りが減る可能性がある人', h1: '手取りが減るかもしれない人',
    description: '2027年に、社会保険の対象が広がることや、厚生年金の上限が上がることで、手取りが減る可能性がある人と、その時期をまとめました。',
    lead: '全体では負担が軽くなる変更が多い一方で、働き方や給料によっては、社会保険料が増える人もいます。', sections: /^手取りが減る/,
  },
  {
    path: `${P.SHIENKIN_PATH}hayamihyo/`, from: P.SHIENKIN_PATH, title: '就業者負担軽減支援金の年収別早見表（政府案）', h1: '支援金の年収別の金額',
    description: '就業者負担軽減支援金の、2027・2028年度と、2029年度からの年収別の金額（政府案）。世帯で受け取る場合の例も載せています。',
    lead: '2027・2028年度は1人最大2.5万円、2029年度からは最大10万円の案です。年収が上がると、少しずつ減ります。', sections: /早見表$|^世帯で/,
  },
  {
    path: `${P.SHIENKIN_PATH}tetsuzuki/`, from: P.SHIENKIN_PATH, title: '就業者負担軽減支援金を受け取るまでの手続き', h1: '受け取るまでの手続き',
    description: '就業者負担軽減支援金を受け取るために必要な準備と、時期。会社員と、確定申告をする人に分けて、することを順番にまとめました。',
    lead: '年末調整か確定申告で所得が分かっていることと、受け取る口座の登録が必要です。', sections: /^受け取るまで/,
  },
  {
    path: `${P.SHIENKIN_PATH}jogen/`, from: P.SHIENKIN_PATH, title: '年収に上限がある控除と給付の一覧（2026年・2027年）', h1: '年収に上限がある制度',
    description: '支援金、基礎控除の上乗せ、所得税がかからない年収など、年収で受けられるかどうかが決まる制度を一覧にしました。',
    lead: '年収がどの線を越えるかで、受けられる控除や給付が変わります。', sections: /^年収に上限/,
  },
  {
    path: `${P.KAKUTEI_HUB_PATH}hitsuyo/`, from: P.KAKUTEI_HUB_PATH, title: '確定申告が必要な人・したほうがよい人（2026年分）', h1: '申告が必要な人',
    description: '会社員でも確定申告が必要になる場合と、しなくてもよいけれど申告すると税金が戻る場合を分けてまとめました。',
    lead: '副業の所得が年20万円を超える人や、フリーランスは申告が必要です。医療費が多かった人などは、申告すると税金が戻ります。', sections: /^確定申告が必要な人/,
  },
  {
    path: `${P.KAKUTEI_HUB_PATH}fukugyo/`, from: P.KAKUTEI_HUB_PATH, title: '副業の所得ごとに増える税金（2026年分）｜確定申告の要否', h1: '副業で増える税金',
    description: '副業の所得が年5万円から300万円のとき、所得税と住民税がいくら増えるかと、確定申告が必要かどうかの一覧です。',
    lead: '20万円以下なら所得税の申告は要りませんが、住民税の申告は必要です。', sections: /^副業の所得ごと/,
  },
  {
    path: `${P.KAKUTEI_HUB_PATH}aoiro/`, from: P.KAKUTEI_HUB_PATH, title: '青色申告と白色申告の手取りの差（年商別・2026年分）', h1: '青色と白色の差',
    description: 'フリーランスの年商別に、青色申告65万円控除と白色申告で手取りがいくら違うかを一覧にしました。年商を選ぶとくわしい内訳が見られます。',
    lead: '帳簿をきちんと付けて電子申告すると、所得から65万円を引けます。税金と国民健康保険料の両方が下がります。', sections: /^青色申告と白色申告の差/,
  },
  {
    path: `${P.KAKUTEI_HUB_PATH}etax/`, from: P.KAKUTEI_HUB_PATH, title: 'e-Taxで確定申告する流れ（2026年分）', h1: 'e-Tax での流れ',
    description: 'スマートフォンかパソコンで確定申告を済ませる流れ。用意するものと順番、送った後に税金が戻る時期の目安をまとめました。',
    lead: '税務署に行かなくても、マイナンバーカードがあれば家から送れます。', sections: /^e-Tax/,
    figure: () => <Timeline caption="申告までの順番" items={[{ when: '1', title: '書類を集める', Icon: FolderOpen }, { when: '2', title: '金額を入れる', Icon: Calculator }, { when: '3', title: '送る', Icon: Send }, { when: '4', title: '納める・受け取る', Icon: HandCoins }]} />,
  },
  {
    path: `${P.KAKUTEI_HUB_PATH}2027/`, from: P.KAKUTEI_HUB_PATH, title: '2027年分の確定申告から変わること｜個人事業主・フリーランス', h1: '2027年分から変わること',
    description: '2027年分（2028年に申告）から、青色申告の控除額や、インボイスの特例がどう変わるか。いまの制度と並べてまとめました。',
    lead: '青色申告は、紙で出すと控除が10万円に減ります。いま紙で出している人は、早めの準備が必要です。', sections: /から変わること/,
  },
  {
    path: `${P.KAKUTEI_HOUSING_PATH}joken/`, from: P.KAKUTEI_HOUSING_PATH, title: '住宅ローン控除の条件と上限額（2026年入居）', h1: '対象の条件と上限額',
    description: '2026年に入居した人が住宅ローン控除を受けられる条件と、長期優良住宅・ZEH・省エネ・中古などの種類別の上限額をまとめました。',
    lead: '家の省エネ性能で、控除の対象になる借入額の上限が変わります。先に、どの種類にあたるかを確かめます。', sections: /^対象になる条件|種類別の上限額/,
  },
  {
    path: `${P.KAKUTEI_HOUSING_PATH}modoru/`, from: P.KAKUTEI_HOUSING_PATH, title: '住宅ローン控除で戻る額の目安（年収別・2026年入居）', h1: '年収別に戻る額',
    description: '住宅ローン控除の1年目に、所得税から戻る額と、翌年の住民税から減る額の目安を年収別に一覧にしました。ふるさと納税をした人の注意も。',
    lead: '戻る額は、納めている税金が上限です。計算上の控除額より少なくなる人もいます。', sections: /^年収別に|^ふるさと納税/,
  },
  {
    path: `${P.KAKUTEI_HOUSING_PATH}shorui/`, from: P.KAKUTEI_HOUSING_PATH, title: '住宅ローン控除1年目の必要書類と申告の流れ', h1: '必要書類と申告の流れ',
    description: '住宅ローン控除を受ける1年目の確定申告に必要な書類と、どこで手に入るか、申告の順番をまとめました。2年目からは年末調整で受けられます。',
    lead: '1年目だけは、会社員でも確定申告が必要です。書類は、届く時期がばらばらなので早めに集めます。', sections: /^1年目の必要書類|^申告の流れ/,
  },
  {
    path: `${P.KAKUTEI_KOJIN_PATH}aoiro/`, from: P.KAKUTEI_KOJIN_PATH, title: '青色申告と白色申告はどちらを選ぶか｜はじめての個人事業主', h1: '青色申告と白色申告',
    description: '青色申告ができるのは、期限までに申請書を出した人です。2026年分でどちらになるかの確かめ方と、手取りの差をまとめました。',
    lead: '青色申告ができるかは、開業してから申請書を出した日で決まります。', sections: /申告か$|変わる手取り$/,
  },
  {
    path: `${P.KAKUTEI_KOJIN_PATH}nagare/`, from: P.KAKUTEI_KOJIN_PATH, title: '個人事業主の確定申告の流れと必要書類（2026年分）', h1: '申告までの流れと書類',
    description: '個人事業主がはじめて確定申告をするときの順番と、集める書類。帳簿の締めから、申告、納付までを並べました。',
    lead: '帳簿を締めて、書類をそろえ、2027年3月15日までに申告して納めます。', sections: /^申告までの流れ|^必要な書類/,
  },
  {
    path: `${P.KAKUTEI_KOJIN_PATH}tsugi/`, from: P.KAKUTEI_KOJIN_PATH, title: '個人事業主が1年目に間違えやすいところと、1月から変えること', h1: '間違えやすいところと来年の準備',
    description: '個人事業主の1年目の確定申告で間違えやすい経費や売上の数え方と、2027年分に向けて1月から変えておくことをまとめました。',
    lead: '売上は、入金された日ではなく、仕事を終えて請求できるようになった日で数えるのが基本です。', sections: /間違え|1月から変える/,
  },
  {
    path: `${P.HOME_BUDGET_PATH}hayamihyo/`, from: P.HOME_BUDGET_PATH, title: '年収別の住宅ローン借入額と、毎月の返済額の早見表', h1: '年収と金利の早見表',
    description: '年収別の無理のない借入額の目安と、借入額・金利ごとの毎月の返済額の一覧。手取りから計算しています。',
    lead: '同じ借入額でも、金利が1%違うと毎月の返済が大きく変わります。', sections: /^年収別の早見表|^借入額と金利/,
  },
  {
    path: `${P.HOME_BUDGET_PATH}kikan/`, from: P.HOME_BUDGET_PATH, title: '住宅ローンの返済期間を延ばすと利息はいくら増えるか', h1: '返済期間と利息',
    description: '住宅ローンの返済期間を30年、35年、40年、50年と延ばしたときの、毎月の返済額と、払い終えるまでの利息の差を比べます。',
    lead: '期間を延ばすと毎月の返済は減りますが、払う利息の合計は増えます。', sections: /^返済期間/,
  },
  {
    path: `${P.HOME_BUDGET_PATH}shohi/`, from: P.HOME_BUDGET_PATH, title: '住宅ローンの返済のほかにかかるお金と、変動金利の注意', h1: 'ほかにかかるお金と変動金利',
    description: '家を買った後に、返済のほかに毎年・毎月かかる固定資産税や修繕費などと、変動金利を選ぶ前に確かめることをまとめました。',
    lead: '返済額だけで決めると、税金や修繕のお金が足りなくなることがあります。', sections: /^返済のほかに|^変動金利を選ぶ/,
  },
  {
    path: `${P.JUMINZEI_PATH}keisan/`, from: P.JUMINZEI_PATH, title: '住民税の計算の順番と、10%・5,000円の内訳', h1: '住民税の計算の順番',
    description: '住民税がどう決まるかを、年収から順番に計算します。所得の10%と年5,000円が、都道府県と市区町村、国にどう分かれるかも載せました。',
    lead: '年収から控除を引いた残りの10%に、年5,000円を足します。', sections: /計算の順番$|内訳$/,
  },
  {
    path: `${P.JUMINZEI_PATH}itsukara/`, from: P.JUMINZEI_PATH, title: '住民税はいつから、どうやって納めるか', h1: 'いつから、どう納めるか',
    description: '住民税は、前の年の所得をもとに6月から翌年5月まで納めます。会社員の天引きと、自分で納める場合の時期をまとめました。',
    lead: '去年の所得で決まり、6月から払い始めます。退職や転職の後も、前の年の分が続きます。', sections: /^いつから/,
    figure: () => <Timeline caption="2026年の所得にかかる住民税の時期" items={[{ when: '2026年1〜12月', title: '働いて所得が決まる', Icon: Wallet }, { when: '2027年1〜3月', title: '年末調整と申告が届く', Icon: FilePen }, { when: '5〜6月', title: '税額の通知が届く', Icon: Mailbox }, { when: '6月〜翌年5月', title: '給料から引かれる', Icon: ReceiptText }]} />,
  },
  {
    path: `${P.JUMINZEI_PATH}hikazei/`, from: P.JUMINZEI_PATH, title: '住民税がかからない人の年収の基準（2026年・2027年）', h1: '住民税がかからない人',
    description: '住民税がかからない年収の基準を、扶養する家族の人数ごとにまとめました。2026年の収入から基準が変わります。',
    lead: '扶養する家族がいない人は、2026年の年収が119万円までなら、2027年度の住民税がかかりません（東京23区など）。', sections: /かからない人$/,
  },
  ...qaGroups().map((g): Split => ({
    path: `${P.QA_PATH}${g.id}/`, from: P.QA_PATH, title: `${g.title}のよくある質問（${g.items.length}問・${P.KINRI_MONTH}）`, h1: `${g.title}のよくある質問`,
    description: `「${g.items[0].q}」「${g.items[1].q}」など、${g.title}についての${g.items.length}の質問に、結論と条件を短く答えます。くわしいページへのリンク付き。`,
    lead: `${g.items.length}の質問に短く答えます。くわしい内訳は、それぞれのリンク先にあります。`,
    sections: new RegExp(`^${g.title}$`),
  })),
];

type SectionEl = ReactElement<{ title?: string; children?: ReactNode; id?: string }>;
const titleOf = (el: ReactNode) => (isValidElement<{ title?: string }>(el) && el.type === Section ? el.props.title ?? '' : null);
/** 区画の並び。ひとまとめ（Fragment）の中も開いて、1列に並べる */
const sectionsIn = (children: ReactNode): ReactNode[] =>
  Children.toArray(children).flatMap((k) => (isValidElement<{ children?: ReactNode }>(k) && k.type === Fragment ? sectionsIn(k.props.children).map((c, i) => (isValidElement(c) ? cloneElement(c, { key: `${k.key}-${i}` }) : c)) : [k]));
const articleOf = (page: PageSpec) => (isValidElement<{ children?: ReactNode; className?: string }>(page.bottom) && page.bottom.type === 'article' ? page.bottom : null);

/* ───────── 残すページの整理 ───────── */

/** 主役でない区画は、名前を見て開ける形にする。金額ごとのページなど、同じ形が多いもの */
const FOLDS: [RegExp, RegExp][] = [
  [/^\/tedori\/(nenshu|gekkyu|tedori)-/, /^賞与があるとき|^年収にすると|会社が払って|支援金の目安|住宅ローンの目安|都道府県による|2027年1月|1万円上がると|^40歳以上/],
  [/^\/zeikin\/[a-z-]+\/$/, /の基本情報$|^同じ区分|^税率の決まり方|^加熱式|改正の前後|申告と納付/],
  [/^\/kinri\/jutaku-loan\//, /^2027年に|^あわせて/],
  [/^\/kinri\/(risoku|ginko)\//, /^あわせて|載せていない銀行/],
  [/^\/gensen-choshuhyo\//, /^もらえない|^年収別の源泉/],
  [/^\/tedori\/iryouhi-koujo\//, /セルフメディケーション/],
  [/^\/tedori\/ideco\//, /職業別の|の違い$/],
  [/^\/hikaku\//, /手順$|^ワンストップ|^会計ソフトがなくても|^約20%|^年収別の上限/],
];

/** 本文の先頭に置く図 */
const figureFor = (path: string): ReactNode => {
  const own = LEAD_FIGURES[path];
  if (own) return own();
  const nenshu = /^\/tedori\/nenshu-(\d+)man\/$/.exec(path);
  if (nenshu) return <HundredCoins result={P.calcNenshu(Number(nenshu[1]))} subject={`年収${yen(Number(nenshu[1]))}万円`} />;
  const gekkyu = /^\/tedori\/gekkyu-(\d+)man\/$/.exec(path);
  if (gekkyu) return <HundredCoins result={P.calcGekkyu(Number(gekkyu[1]))} period="monthly" subject={`月給${gekkyu[1]}万円`} />;
  if (path === P.KABE_PATH) return <WallFigure />;
  if (path === P.taxDetailPath('shotokuzei')) return <TaxStairs />;
  if (path === P.HUB_PATH) {
    return <Bars caption="年間の手取り（東京都・40歳未満・扶養なし・賞与なし）" rows={[300, 500, 800, 1000].map((m) => { const v = P.calcNenshu(m).employee.takeHome.annual; return { label: `年収${yen(m)}万円`, value: v, show: `${yen(Math.round(v / 10_000))}万円`, href: P.nenshuPath(m) }; })} />;
  }
  if (path === P.KAKUTEI_HUB_PATH) {
    return <Timeline caption="2026年分の申告の時期（所得税）" items={[{ when: '1月1日から', title: '税金が戻る人は申告できる', Icon: HandCoins }, { when: '2月16日', title: '受付が始まる', Icon: FilePen }, { when: '3月15日', title: '申告と納付の期限', Icon: CalendarClock }]} />;
  }
  if (path === P.CHANGE_2027_PATH) {
    return <Timeline caption="2027年の主な変更" items={[{ when: '1月', title: '天引きの所得税が減る', href: `${path}tenbiki/`, Icon: ReceiptText }, { when: '4月', title: '食料品の消費税が1%に', href: `${path}shokuhi/`, Icon: BadgePercent }, { when: '秋', title: '働く人への支援金（案）', href: P.SHIENKIN_PATH, Icon: HandCoins }, { when: '10月', title: '社会保険の対象が広がる', href: `${path}heru/`, Icon: ClipboardCheck }]} />;
  }
  const nensho = /^\/freelance\/nensho-(\d+)man\/$/.exec(path);
  if (nensho) {
    const man = Number(nensho[1]);
    const e = P.calcFreelanceNensho(man, man * 0.2).employee;
    const g = man * 10_000;
    return <Remainder caption={`年商${yen(man)}万円・経費20%の例。税金と保険料は、所得税・住民税・個人事業税・国民健康保険・国民年金の合計です`} rows={[{ label: '売上', value: g, kind: 'gross' }, { label: '経費', value: g * 0.2, kind: 'cost' }, { label: '税金と保険料', value: g * 0.8 - e.takeHome.annual, kind: 'tax' }, { label: '残る額', value: e.takeHome.annual, kind: 'net' }]} />;
  }
  if (path === P.FREELANCE_PATH || path === P.KAKUTEI_KOJIN_PATH) {
    return <Timeline caption="フリーランスが税金と保険料を納める時期" items={[{ when: '3月15日', title: '所得税', Icon: FilePen }, { when: '6月から', title: '住民税と国民健康保険', Icon: Mailbox }, { when: '8月と11月', title: '個人事業税', Icon: Laptop }, { when: '毎月', title: '国民年金', Icon: Wallet }]} />;
  }
  return null;
};

const tidy = (page: PageSpec): PageSpec => {
  const article = articleOf(page);
  if (!article) return page;
  const fold = FOLDS.find(([re]) => re.test(page.path))?.[1];
  const figure = figureFor(page.path);
  const kids = sectionsIn(article.props.children);
  const chapterList = chaptersOf(page.path);
  if (!fold && !figure && chapterList.length === 0) return page;
  const kept = kids.filter((k) => !(fold && fold.test(titleOf(k) ?? '')));
  const folded = kids.filter((k) => fold && fold.test(titleOf(k) ?? '')) as SectionEl[];
  // 折りたたみは、よくある質問の前に置く
  const at = kept.findIndex((k) => /質問/.test(titleOf(k) ?? ''));
  if (folded.length > 0) {
    kept.splice(at < 0 ? kept.length : at, 0, (
      <Section key="more" title="もっとくわしく">
        {folded.map((s) => <Fold key={s.props.title} title={s.props.title!} icon={headingIcon(s.props.title!)}>{s.props.children}</Fold>)}
      </Section>
    ));
  }
  return {
    ...page,
    bottom: cloneElement(article, {}, [
      figure && <section key="figure" className="doc__section">{figure}</section>,
      chapterList.length > 0 && <Section key="chapters" title={page.path === P.KINRI_BANK_PATH ? '地域と種類から選ぶ' : 'テーマを選んで読む'}><RowLinks items={chapterList} /></Section>,
      ...kept,
    ]),
  };
};

/* ───────── 分ける ───────── */

const breadcrumb = (path: string, label: string) => {
  const trail = trailFor(path, label);
  return trail && {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: i === 0 ? SITE_NAME : t.name, item: absoluteUrl(t.path) })),
  };
};

export const arrangePages = (pages: PageSpec[]): PageSpec[] => {
  const splits = SPLITS();
  const made: PageSpec[] = [];
  const rest = pages.map((page) => {
    const mine = splits.filter((s) => s.from === page.path);
    if (mine.length === 0) return page;
    const article = articleOf(page);
    if (!article) throw new Error(`${page.path} は分けられません`);
    const kids = sectionsIn(article.props.children);
    const moved = new Set<ReactNode>();
    for (const s of mine) {
      const own = kids.filter((k) => s.sections.test(titleOf(k) ?? ''));
      if (own.length === 0) throw new Error(`${s.path} に入れる区画が見つかりません`);
      own.forEach((k) => moved.add(k));
      const figure = s.figure?.();
      made.push({
        path: s.path,
        title: `${s.title}｜${SITE_NAME}`,
        description: s.description,
        jsonLd: s.from === P.QA_PATH ? [qaLd(s.path)] : [],
        priority: 0.7,
        top: (
          <>
            <Breadcrumb items={[{ name: s.h1 }]} />
            <Intro title={s.h1}><p className="intro__lead">{s.lead}</p></Intro>
            <ChapterNav path={s.path} />
          </>
        ),
        bottom: (
          <article className="doc">
            {figure && <section className="doc__section">{figure}</section>}
            {own}
          </article>
        ),
      });
    }
    const left = kids.filter((k) => !moved.has(k) && !/^(業態と地域から探す|分野から探す)$/.test(titleOf(k) ?? ''));
    const hub = page.path === P.HUB_PATH
      ? [<Section key="ways" title="探し方を選ぶ"><RowLinks items={AREAS[0].groups[1].items.filter((i) => i.path !== P.HUB_PATH)} /></Section>]
      : [];
    return { ...page, bottom: cloneElement(article, {}, [...hub, ...left]) };
  });
  return [...rest, ...made].map((page) => {
    if (page.lang && page.lang !== 'ja') return page;
    const ld = breadcrumb(page.path, page.title.split(/[｜（]/)[0]);
    const others = page.jsonLd.filter((l) => (l as { '@type'?: string })['@type'] !== 'BreadcrumbList');
    return tidy({ ...page, jsonLd: ld && page.path !== '/' ? [ld, ...others] : page.jsonLd });
  });
};

const qaLd = (path: string) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: qaGroups()
    .find((g) => path.endsWith(`/${g.id}/`))!
    .items.map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })),
});
