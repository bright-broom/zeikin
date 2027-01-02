/*
 * ページの地図。どの分野にどのページがあり、親がどれで、どの順に読むかを、ここだけで決める。
 * パンくず・上のメニュー・分野のページ・「次に読む」は、すべてこの表から出す。ページを足したら、ここに1行足す。
 */
import {
  Basket, DoorOpen, Plane, FirstAid, Handshake, Pill, Stethoscope,
  Banknote, BriefcaseBusiness, Building, Calculator, CalendarClock, CalendarRange, ChartNoAxesColumn, CircleHelp, ClipboardCheck, Clock, Coins,
  CreditCard, FileSearch, FilePen, FileSpreadsheet, Gift, GraduationCap, HandCoins, HeartPulse, House, KeyRound, Landmark, Laptop, LineChart,
  MapPinned, MessagesSquare, Mailbox, PiggyBank, ReceiptText, RefreshCw, Rocket, Scale, ScrollText, ShoppingBag, Signature, Sofa, Sprout, Store, Table2,
  TrafficCone, TrendingUp, Undo2, Search, ListOrdered, Hammer, Users, Wallet, ChartPie, Hourglass, BadgePercent, Layers, Fence, Umbrella, Snowflake, Building2, Mountain, Castle, Sailboat, TreePalm,
  Signpost, Baby, Bike, Car, Fuel, HandHeart, ShieldCheck, Weight, Zap, FileText, TrendingDown,
} from '@icons';
import type { IconType } from '@icons';
import { JAPAN_TAXES } from '@domain/taxes';
import type { TaxCategory } from '@domain/taxes';
import * as P from './pages';

export interface TreeItem {
  path: string;
  label: string;
  text: string;
  Icon: IconType;
  /** ほかの分野にも出すが、親はこの分野ではないとき */
  also?: true;
}
export interface Area {
  path: string;
  name: string;
  /** 上のメニューに出す短い名前 */
  short: string;
  text: string;
  Icon: IconType;
  groups: { title: string; items: TreeItem[] }[];
}

export const CATEGORY_PATH: Record<TaxCategory, string> = {
  income: '/zeikin/shotoku/',
  asset: '/zeikin/shisan/',
  consumption: '/zeikin/shohi/',
  other: '/zeikin/ryutsu/',
};

export const AREAS: Area[] = [
  {
    path: '/kyuyo/', name: '給料と手取り', short: '給料', text: '引かれる額と残る額', Icon: Wallet,
    groups: [
      {
        title: '自分の給料で計算する',
        items: [
          { path: P.CALC_PATH, label: '給与明細の計算', text: '月給・年収から', Icon: Calculator },
          { path: P.BONUS_PATH, label: 'ボーナスの手取り', text: '引かれるものと、残る額', Icon: Gift },
          { path: P.SHINSOTSU_PATH, label: '新卒1年目の手取り', text: '2年目に住民税が始まる', Icon: GraduationCap },
          { path: P.ZANGYO_PATH, label: '残業代の計算', text: '1時間の額と、増える手取り', Icon: Clock },
          { path: P.TENSHOKU_PATH, label: '転職後の手取り', text: '年収が上がると増える額', Icon: Rocket },
          { path: P.TAISHOKUKIN_PATH, label: '退職金の手取り', text: '勤続年数で変わる控除', Icon: Sofa },
        ],
      },
      {
        title: '金額から手取りを探す',
        items: [
          { path: P.HUB_PATH, label: '手取り早見表', text: '探し方を選ぶ', Icon: Table2 },
          { path: '/tedori/nenshu/', label: '年収から探す', text: '200万〜2,000万円', Icon: Banknote },
          { path: '/tedori/gekkyu/', label: '月給から探す', text: '15万〜100万円', Icon: ReceiptText },
          { path: '/tedori/gyakusan/', label: 'ほしい手取りから逆算', text: '必要な月給を出す', Icon: Undo2 },
          { path: '/tedori/jikyu/', label: '時給から探す', text: '月収と、扶養内の時間', Icon: Clock },
          { path: P.SEIKATSUHI_PATH, label: '2人の生活費の分け方', text: '手取りの比率で割る', Icon: Users },
          { path: '/tedori/kazoku/', label: '家族の人数で比べる', text: '独身・夫婦・子あり', Icon: Users },
          { path: '/tedori/prefecture/', label: '都道府県で比べる', text: '47都道府県の手取りランキング', Icon: MapPinned },
        ],
      },
      {
        title: '休んだとき・辞めたとき',
        items: [
          { path: P.SHITSUGYO_PATH, label: '失業保険の計算', text: '1日分の額と、受け取れる日数', Icon: BriefcaseBusiness },
          { path: P.IKUKYU_PATH, label: '育休手当の計算', text: '67%と50%、手取りとの比べ', Icon: Baby },
          { path: P.SHOBYO_PATH, label: '傷病手当金の計算', text: '病気で4日以上休んだとき', Icon: Stethoscope },
          { path: P.SHUSSAN_PATH, label: '出産手当金の計算', text: '産前42日と産後56日', Icon: HandHeart },
          { path: P.KOGAKU_PATH, label: '高額療養費の計算', text: '1か月の医療費の上限と、戻る額', Icon: Pill },
          { path: P.ZAISHOKU_PATH, label: '働きながらもらう年金', text: '減らない給料の上限', Icon: Hammer },
          { path: P.DATTAI_PATH, label: '脱退一時金の計算', text: '日本を出る外国人が戻せる年金', Icon: Plane },
          { path: P.TAISHOKU_PATH, label: '退職後の保険と住民税', text: '任意継続と国保の比べ', Icon: DoorOpen },
        ],
      },
      {
        title: 'しくみと、これからの変更',
        items: [
          { path: P.KABE_PATH, label: '年収の壁', text: '119万・130万・178万円', Icon: Fence },
          { path: P.SHAKAIHOKEN_PATH, label: '社会保険料のしくみ', text: '健康保険・厚生年金・雇用保険', Icon: ShieldCheck },
          { path: P.HYOJUN_PATH, label: '標準報酬月額の表', text: '50等級と、等級ごとの保険料', Icon: Table2 },
          { path: P.MEISAI_PATH, label: '給与明細の答え合わせ', text: '引かれすぎていないか確かめる', Icon: ReceiptText },
          { path: P.HEIKIN_PATH, label: '年収の順位と平均', text: '上位何%か、年代別の平均', Icon: ChartNoAxesColumn },
          { path: P.GENSEN_PATH, label: '源泉徴収票の見方', text: '4つの金額で検算する', Icon: FileSearch },
          { path: P.CHANGE_2027_PATH, label: '2027年に変わること', text: '天引きと、食料品の消費税', Icon: CalendarRange },
          { path: P.SHIENKIN_PATH, label: '働く人への支援金', text: '年収480万円まで', Icon: HandCoins },
          { path: P.FUTSUCHOSHU_PATH, label: '住民税を別に払う場合', text: '振り込まれる額と納める額', Icon: Mailbox },
        ],
      },
    ],
  },
  {
    path: P.TAXES_PATH, name: '税金の種類', short: '税金', text: '全53種', Icon: Landmark,
    groups: [
      {
        title: '何にかかる税金かで選ぶ',
        items: [
          { path: CATEGORY_PATH.income, label: '所得にかかる税金', text: '所得税・住民税・法人税など', Icon: Wallet },
          { path: CATEGORY_PATH.asset, label: '財産にかかる税金', text: '相続税・固定資産税など', Icon: House },
          { path: CATEGORY_PATH.consumption, label: '買い物や利用にかかる税金', text: '消費税・酒税・ガソリンなど', Icon: ShoppingBag },
          { path: CATEGORY_PATH.other, label: '契約や輸入などにかかる税金', text: '印紙税・登録免許税・関税など', Icon: ScrollText },
        ],
      },
      {
        title: '名前や場面から探す',
        items: [{ path: P.CATALOG_PATH, label: '税金の一覧と検索', text: '名前と場面で絞り込む', Icon: FileSearch }],
      },
      {
        title: 'これから変わる税金',
        items: [{ path: P.KAISEI_2027_PATH, label: '2027年度の税制改正（案）', text: '住宅資金の贈与、家事代行、交際費', Icon: CalendarRange }],
      },
    ],
  },
  {
    path: '/shinkoku/', name: '確定申告と控除', short: '申告', text: '必要な人・期限', Icon: ClipboardCheck,
    groups: [
      {
        title: '申告が必要か確かめる',
        items: [
          { path: P.KAKUTEI_PATH, label: '確定申告の判定', text: '選ぶだけ', Icon: ClipboardCheck },
          { path: P.KAKUTEI_HUB_PATH, label: '確定申告のやり方', text: '期限、必要な人、流れ', Icon: FilePen },
          { path: P.KAKUTEI_HOUSING_PATH, label: '住宅ローン控除の1年目', text: '条件と必要書類', Icon: KeyRound },
          { path: P.KAKUTEI_KOJIN_PATH, label: '個人事業主のはじめての申告', text: '青色と白色、流れ', Icon: Laptop },
        ],
      },
      {
        title: '自分の場合を調べる',
        items: [
          { path: P.KANPU_PATH, label: '還付申告', text: '1月から出せる、税金が戻る申告', Icon: HandCoins },
          { path: P.KIGENGO_PATH, label: '申告を忘れたとき', text: '加算税と延滞税の額', Icon: Hourglass },
          { path: P.NENKIN_PATH, label: '年金の手取りと税金', text: '年金額ごとの早見表', Icon: Wallet },
          { path: P.HAIGUSHA_PATH, label: '配偶者控除の早見表', text: '配偶者の年収ごとの控除額', Icon: Users },
          { path: P.GAKUSEI_PATH, label: '学生のアルバイト', text: '本人と親の税金、扶養', Icon: GraduationCap },
          { path: P.FURIMA_PATH, label: 'フリマアプリの売上', text: '申告が要るとき、要らないとき', Icon: ShoppingBag },
          { path: P.MODORU_PATH, label: '控除でいくら戻るか', text: '保険料・扶養・障害者など', Icon: BadgePercent },
        ],
      },
      {
        title: '払う税金を減らす',
        items: [
          { path: P.FURUSATO_PATH, label: 'ふるさと納税の上限', text: '年収と家族で変わる額', Icon: Basket },
          { path: P.ONESTOP_PATH, label: 'ワンストップ特例', text: '申告しない人の手続き', Icon: Mailbox },
          { path: P.IRYOUHI_PATH, label: '医療費控除', text: '10万円を超えた分', Icon: FirstAid },
          { path: P.IDECO_PATH, label: 'iDeCo で減る税金', text: '掛金の全額が控除', Icon: PiggyBank, also: true },
          { path: P.HOUSING_LOAN_PATH, label: '住宅ローン控除', text: '13年間で減る額', Icon: House, also: true },
          { path: P.TAX_CARD_PAY_PATH, label: '税金のカード払い', text: '手数料と還元の損得', Icon: CreditCard },
        ],
      },
    ],
  },
  {
    path: '/jigyo/', name: 'フリーランスと副業', short: '事業', text: '売上から残る額', Icon: Laptop,
    groups: [
      {
        title: '会社員と比べる',
        items: [
          { path: P.CHIGAI_PATH, label: 'フリーランスと会社員の違い', text: '税金・保険・契約・信用まで', Icon: Scale },
        ],
      },
      {
        title: '残る額を計算する',
        items: [
          { path: P.FREELANCE_PATH, label: 'フリーランスの手取り', text: '売上から残る額', Icon: Laptop },
          { path: P.FUKUGYO_PATH, label: '副業の税金', text: '20万円ルールと住民税', Icon: Store },
          { path: P.KOKUHO_PATH, label: '国民健康保険料の計算', text: '所得と人数で変わる額', Icon: Umbrella },
          { path: P.INVOICE_PATH, label: 'インボイスの消費税', text: '2割特例・3割特例・簡易課税', Icon: ReceiptText },
          { path: P.HOUJINKA_PATH, label: '会社にすると変わる税金', text: '個人と法人の比べ', Icon: Building },
        ],
      },
      {
        title: '申告と納める税金',
        items: [
          { path: P.KAKUTEI_KOJIN_PATH, label: 'はじめての確定申告', text: '青色と白色、書類、流れ', Icon: FilePen, also: true },
          { path: P.taxDetailPath('jigyozei'), label: '個人事業税', text: '所得290万円を超えたら', Icon: BadgePercent, also: true },
          { path: P.taxDetailPath('shohizei'), label: '消費税', text: 'インボイスに登録した人', Icon: ShoppingBag, also: true },
          { path: P.HIKAKU_KAIKEI_PATH, label: '会計ソフトの比較', text: '4社の違い（PR）', Icon: FileSpreadsheet, also: true },
        ],
      },
    ],
  },
  {
    path: '/sumai/', name: '家と住宅ローン', short: '住まい', text: '借入額・金利・税金', Icon: House,
    groups: [
      {
        title: '流れと費用をつかむ',
        items: [
          { path: P.NAGARE_PATH, label: '家を買う流れ', text: '予算決めから引っ越しまで', Icon: ListOrdered },
          { path: P.SHOHIYO_PATH, label: '買うときの諸費用', text: '戸建てとマンションの違い', Icon: ReceiptText },
        ],
      },
      {
        title: '借りる前に',
        items: [
          { path: P.HOME_BUDGET_PATH, label: '手取りから借入額を考える', text: '毎月返せる額から計算', Icon: Handshake },
          { path: P.KINRI_LOAN_PATH, label: '住宅ローンの金利', text: '変動金利とフラット35', Icon: BadgePercent, also: true },
          { path: P.HIKAKU_HOUSING_PATH, label: '住宅ローンの選び方', text: '金利と手数料の総額（PR）', Icon: Scale, also: true },
        ],
      },
      {
        title: '買ったときの税金',
        items: [
          { path: P.taxDetailPath('inshizei'), label: '印紙税', text: '紙の契約書にかかる', Icon: ScrollText, also: true },
          { path: P.taxDetailPath('toroku-menkyozei'), label: '登録免許税', text: '名義を変えるとき', Icon: Signature, also: true },
          { path: P.taxDetailPath('fudosan-shutokuzei'), label: '不動産取得税', text: '買った後に1回だけ', Icon: KeyRound, also: true },
        ],
      },
      {
        title: '住み始めてから',
        items: [
          { path: P.HOUSING_LOAN_PATH, label: '住宅ローン控除', text: '13年間で減る額', Icon: Undo2 },
          { path: P.KAKUTEI_HOUSING_PATH, label: '控除を受ける1年目の申告', text: '条件と必要書類', Icon: FilePen, also: true },
          { path: P.taxDetailPath('koteishisanzei'), label: '固定資産税', text: '毎年1月1日の持ち主に', Icon: House, also: true },
          { path: P.IJI_PATH, label: '買った後にかかるお金', text: '管理費・修繕・保険', Icon: Hammer },
        ],
      },
      {
        title: '売るとき・借りるとき',
        items: [
          { path: P.URU_PATH, label: '家を売るとき', text: '費用と税金、3,000万円控除', Icon: HandCoins },
          { path: P.CHINTAI_PATH, label: '賃貸の初期費用', text: '買う場合との違いも', Icon: KeyRound },
          { path: P.HIKAKU_FUDOSAN_PATH, label: '家探し・査定サイト', text: '目的ごとの選び方（PR）', Icon: Search, also: true },
        ],
      },
    ],
  },
  {
    path: P.KURUMA_PATH, name: '車の税金と保険', short: '車', text: '自動車税・車検・自動車保険', Icon: Car,
    groups: [
      {
        title: '車の税金のしくみ',
        items: [
          { path: P.CAR_TAXES_PATH, label: '車にかかる税金の全体', text: '買う・持つ・車検・走る', Icon: Layers },
          { path: P.CAR_TAX_PATH, label: '自動車税のしくみ', text: 'だれが、いつ、いくら', Icon: Car },
          { path: P.taxDetailPath('jidoshazei-shubetsuwari'), label: '自動車税の計算', text: '排気量から年額を出す', Icon: Calculator, also: true },
          { path: P.KEI_PATH, label: '軽自動車とバイクの税金', text: '種類ごとの年額', Icon: Bike },
          { path: P.CAR_2028_PATH, label: '2028年からの変更', text: '電気自動車とハイブリッド車', Icon: Zap },
        ],
      },
      {
        title: '買うとき・車検・走るとき',
        items: [
          { path: P.CAR_BUY_PATH, label: '車を買うときの税金と費用', text: '新車・中古車・個人の売買', Icon: KeyRound },
          { path: P.SHAKEN_PATH, label: '車検で払うお金と重量税', text: '重さと年数ごとの額', Icon: Weight },
          { path: P.FUEL_PATH, label: 'ガソリン代に入っている税金', text: '1リットルと1年の額', Icon: Fuel },
          { path: P.CAR_COST_PATH, label: '1年の維持費', text: '軽・普通車・古い車の比べ', Icon: ChartPie },
          { path: P.CAR_WORK_PATH, label: '仕事で使う車と通勤', text: '経費と通勤手当', Icon: BriefcaseBusiness },
        ],
      },
      {
        title: '自動車の保険',
        items: [
          { path: P.CAR_HOKEN_PATH, label: '自動車保険のしくみ', text: '自賠責と任意保険の違い', Icon: Umbrella },
        ],
      },
    ],
  },
  {
    path: P.KINRI_PATH, name: '銀行と金利', short: '金利', text: '預金・国債・政策金利', Icon: BadgePercent,
    groups: [
      {
        title: '金利を調べる・計算する',
        items: [
          { path: P.KINRI_BANK_PATH, label: '全国の銀行の預金金利', text: '地域から選ぶ', Icon: Landmark },
          { path: P.KINRI_RISOKU_PATH, label: '預金の利息の計算', text: '税金を引いて残る額', Icon: PiggyBank },
          { path: P.KINRI_LOAN_PATH, label: '住宅ローンの金利', text: '変動金利とフラット35', Icon: House },
        ],
      },
    ],
  },
  {
    path: '/tameru/', name: '貯める・増やす', short: '貯蓄', text: 'iDeCo・NISA', Icon: Sprout,
    groups: [
      {
        title: '税金の差を計算する',
        items: [
          { path: P.IDECO_PATH, label: 'iDeCo', text: '掛金で減る税金', Icon: PiggyBank },
          { path: P.TOUSHI_PATH, label: '株・投資信託とNISA', text: '利益の20.315%', Icon: TrendingUp },
          { path: P.CRYPTO_TAX_PATH, label: '暗号資産', text: '給料と合わせて計算する', Icon: Coins },
          { path: P.KINRI_RISOKU_PATH, label: '預金の利息', text: '税金を引いて残る額', Icon: Landmark, also: true },
        ],
      },
      {
        title: '口座と相談先を選ぶ',
        items: [
          { path: P.HIKAKU_SHOKEN_PATH, label: '証券会社の比較', text: '手数料と特徴（PR）', Icon: ChartNoAxesColumn, also: true },
          { path: P.HIKAKU_FP_PATH, label: 'お金の相談（FP）', text: '無料の理由（PR）', Icon: MessagesSquare, also: true },
        ],
      },
    ],
  },
  {
    path: P.HIKAKU_HUB_PATH, name: 'サービスを比べる', short: '比較', text: '会計・証券・ローン（PR）', Icon: Scale,
    groups: [
      {
        title: '分野から選ぶ（PR）',
        items: [
          { path: P.HIKAKU_KAIKEI_PATH, label: '会計ソフト', text: '確定申告をする人へ', Icon: FileSpreadsheet },
          { path: P.HIKAKU_FURUSATO_PATH, label: 'ふるさと納税サイト', text: '年末の支払い期限も', Icon: Basket },
          { path: P.HIKAKU_SHOKEN_PATH, label: 'ネット証券', text: 'iDeCo と NISA の口座', Icon: LineChart },
          { path: P.HIKAKU_CARD_PATH, label: '税金のカード払い', text: '手数料と還元率', Icon: CreditCard },
          { path: P.HIKAKU_FP_PATH, label: 'お金の相談（FP）', text: '家計・保険・老後', Icon: MessagesSquare },
          { path: P.HIKAKU_TENSHOKU_PATH, label: '転職サービス', text: 'スカウト型とエージェント型', Icon: BriefcaseBusiness },
          { path: P.HIKAKU_HOUSING_PATH, label: '住宅ローン', text: '金利と手数料の総額', Icon: House },
          { path: P.HIKAKU_FUDOSAN_PATH, label: '家探し・査定サイト', text: '買う・借りる・売る', Icon: Search },
          { path: P.HIKAKU_CRYPTO_PATH, label: '暗号資産の計算ツール', text: '必要な人と、要らない人', Icon: Coins },
        ],
      },
    ],
  },
];

/** 長いページを分けた、くわしいページ（中身は split.tsx） */
export interface Chapter {
  path: string;
  parent: string;
  label: string;
  text: string;
  Icon: IconType;
}
const chapters = (parent: string, rows: [slug: string, label: string, text: string, Icon: IconType][]): Chapter[] =>
  rows.map(([slug, label, text, Icon]) => ({ path: `${parent}${slug}/`, parent, label, text, Icon }));

export const CHAPTERS: Chapter[] = [
  ...chapters(P.KINRI_PATH, [
    ['seisaku', '政策金利の推移', '日本銀行が決める金利', ChartNoAxesColumn],
    ['yotei', '普通預金が上がる日', '銀行ごとの予定', CalendarClock],
    ['nozei', '税金の延滞にかかる金利', '延滞税と利子税', Hourglass],
  ]),
  ...chapters(P.KINRI_BANK_PATH, [
    ['city', 'メガバンク・ゆうちょ', '全国に店がある銀行', Landmark],
    ['net', 'ネット銀行・流通系', '店を持たない銀行など', Laptop],
    ['trust', '信託銀行', '信託も扱う銀行', ScrollText],
    ['hokkaido-tohoku', '北海道・東北', '', Snowflake],
    ['kanto', '関東・甲信越', '', Building2],
    ['chubu', '北陸・東海', '', Mountain],
    ['kinki', '近畿', '', Castle],
    ['chugoku-shikoku', '中国・四国', '', Sailboat],
    ['kyushu', '九州・沖縄', '', TreePalm],
  ]),
  ...chapters(P.CHANGE_2027_PATH, [
    ['tenbiki', '1月からの天引き', '月給別の減る額', ReceiptText],
    ['shokuhi', '食費と消費税1%', '食費別の下がる額', ShoppingBag],
    ['heru', '手取りが減るかもしれない人', '社会保険の変更', TrafficCone],
  ]),
  ...chapters(P.SHIENKIN_PATH, [
    ['hayamihyo', '年収別の金額', '2027年度からと2029年度から', Table2],
    ['tetsuzuki', '受け取るまでの手続き', '必要な準備', ClipboardCheck],
    ['jogen', '年収に上限がある制度', '控除と給付の一覧', Layers],
  ]),
  ...chapters(P.KAKUTEI_HUB_PATH, [
    ['hitsuyo', '申告が必要な人', '義務がある人と、戻る人', ClipboardCheck],
    ['fukugyo', '副業で増える税金', '所得ごとの額', Store],
    ['aoiro', '青色と白色の差', '年商ごとの手取り', Scale],
    ['etax', 'e-Tax での流れ', '用意するものと順番', Laptop],
    ['2027', '2027年分から変わること', '個人事業主向け', RefreshCw],
  ]),
  ...chapters(P.KAKUTEI_HOUSING_PATH, [
    ['joken', '対象の条件と上限額', '住宅の種類ごと', House],
    ['modoru', '年収別に戻る額', '所得税と住民税', Undo2],
    ['shorui', '必要書類と申告の流れ', '1年目の手順', FilePen],
  ]),
  ...chapters(P.KAKUTEI_KOJIN_PATH, [
    ['aoiro', '青色申告と白色申告', '選び方と手取りの差', Scale],
    ['nagare', '申告までの流れと書類', '順番に確かめる', FilePen],
    ['tsugi', '間違えやすいところと来年の準備', '1月から変えること', RefreshCw],
  ]),
  ...chapters(P.HOME_BUDGET_PATH, [
    ['hayamihyo', '年収と金利の早見表', '借入額と毎月の返済', Table2],
    ['kikan', '返済期間と利息', '長くすると増える額', Hourglass],
    ['shohi', 'ほかにかかるお金と変動金利', '返済のほかの出費', ChartPie],
  ]),
  ...chapters(P.CHIGAI_PATH, [
    ['zeikin', '税金の違い', '天引きと、自分で申告', Landmark],
    ['hoken', '保険と年金の違い', '会社の半分がなくなる', Umbrella],
    ['kyufu', '休んだとき・辞めたとき', '出るお金と、出ないお金', HeartPulse],
    ['keihi', '経費と控除', '引けるもの、引けないもの', ReceiptText],
    ['keiyaku', '契約と法律', '労働基準法とフリーランス法', Signature],
    ['shinyo', 'ローン・カード・部屋探し', '独立の前に済ませること', CreditCard],
    ['uriage', '同じ額を残すのに必要な売上', '年収別の早見表', Table2],
    ['tetsuzuki', '独立の手続き', '期限の順番', ClipboardCheck],
  ]),
  ...chapters(P.NAGARE_PATH, [
    ['chumon', '注文住宅の流れ', '土地と建物、2つの契約', Hammer],
    ['keiyaku', '契約の前に確かめること', '手付金・特約・検査', Signature],
    ['shinsa', '住宅ローンの審査と借り方', '見られるところ、書類', FileSearch],
  ]),
  ...chapters(P.SHOHIYO_PATH, [
    ['kodate', '戸建ての場合', '土地、外まわり、修繕', House],
    ['mansion', 'マンションの場合', '管理費と修繕積立金', Building2],
    ['chuko', '新築と中古の違い', '税金・保証・検査', Scale],
  ]),
  ...chapters(P.CAR_TAX_PATH, [
    ['juka', '13年を過ぎた車とエコカー', '高くなる車、安くなる車', TrendingUp],
    ['tsukiwari', '買った年・手放した年', '月割り、売却、引っ越し', CalendarClock],
    ['nofu', '払い方と、遅れたとき', '期限・延滞金・減免', Mailbox],
  ]),
  ...chapters(P.CAR_HOKEN_PATH, [
    ['jibaiseki', '自賠責保険', '保険料と、出る額の上限', ShieldCheck],
    ['hosho', '任意保険の補償の選び方', '相手・自分・車', ListOrdered],
    ['tokyu', '等級と、事故の後の保険料', '1〜20等級の割引', ChartNoAxesColumn],
    ['hokenryo', '保険料の決まり方と見直し', '年齢・車種・距離', TrendingDown],
    ['jiko', '事故にあったときの流れ', '警察・保険会社・示談', TrafficCone],
    ['zeikin', '保険料と保険金の税金', '控除・経費・非課税', FileText],
  ]),
  ...chapters(P.JUMINZEI_PATH, [
    ['keisan', '計算の順番と内訳', '10%と5,000円', Calculator],
    ['itsukara', 'いつから、どう納めるか', '6月から翌年5月まで', CalendarClock],
    ['hikazei', '住民税がかからない人', '年収の基準', Users],
  ]),
  ...chapters(P.QA_PATH, [
    ['tedori', '手取り', '年収・月給・ボーナス', Wallet],
    ['kabe', '年収の壁と2027年の変更', '178万円、週20時間', Fence],
    ['zeikin', '税金の種類と税率', '所得税から出国税まで', Landmark],
    ['shinkoku', '確定申告と控除', '期限と必要な人', ClipboardCheck],
    ['kinri', '金利', '預金、国債、延滞税', BadgePercent],
  ]),
];

/** 上のどれにも入らない、サイトの案内のページ */
export const INFO: { path: string; label: string; Icon: IconType }[] = [
  { path: P.QA_PATH, label: 'よくある質問', Icon: CircleHelp },
  { path: P.NAVI_PATH, label: '状況から探す', Icon: Signpost },
  { path: P.SHINDAN_PATH, label: '節税の条件診断', Icon: ClipboardCheck },
];

interface Node {
  label: string;
  parent: string | null;
}
const nodes = new Map<string, Node>([['/', { label: 'トップ', parent: null }]]);
for (const a of AREAS) nodes.set(a.path, { label: a.name, parent: '/' });
for (const a of AREAS) for (const g of a.groups) for (const i of g.items) if (!i.also && !nodes.has(i.path)) nodes.set(i.path, { label: i.label, parent: a.path });
for (const c of CHAPTERS) nodes.set(c.path, { label: c.label, parent: c.parent });
for (const i of INFO) nodes.set(i.path, { label: i.label, parent: '/' });
for (const t of JAPAN_TAXES) nodes.set(P.taxDetailPath(t.slug), { label: t.name, parent: CATEGORY_PATH[t.category] });
nodes.set(P.JUMINZEI_PATH, { label: '住民税', parent: CATEGORY_PATH.income });
for (const p of ['/tedori/nenshu/', '/tedori/gekkyu/', '/tedori/gyakusan/', '/tedori/jikyu/', '/tedori/kazoku/', '/tedori/prefecture/']) nodes.get(p)!.parent = P.HUB_PATH;

/** 金額ごとのページなど、数が多いものは形で親を決める */
const PATTERNS: [RegExp, string][] = [
  [/^\/tedori\/nenshu-/, '/tedori/nenshu/'],
  [/^\/tedori\/gekkyu-/, '/tedori/gekkyu/'],
  [/^\/tedori\/tedori-/, '/tedori/gyakusan/'],
  [/^\/tedori\/jikyu-/, '/tedori/jikyu/'],
  [/^\/tedori\/kazoku\/./, '/tedori/kazoku/'],
  [/^\/tedori\/prefecture\/./, '/tedori/prefecture/'],
  [/^\/tedori\/bonus\/./, P.BONUS_PATH],
  [/^\/tedori\/furusato\/nenshu-/, P.FURUSATO_PATH],
  [/^\/tedori\/ideco\/./, P.IDECO_PATH],
  [/^\/freelance\/nensho-/, P.FREELANCE_PATH],
  [/^\/kakutei-shinkoku\/fukugyo-/, `${P.KAKUTEI_HUB_PATH}fukugyo/`],
  [/^\/kakutei-shinkoku\/aoiro-/, `${P.KAKUTEI_HUB_PATH}aoiro/`],
];

export const parentOf = (path: string): string | null => nodes.get(path)?.parent ?? PATTERNS.find(([re]) => re.test(path))?.[1] ?? null;

/** トップから今のページまで。地図にない案内のページは null */
export const trailFor = (path: string, label: string): { name: string; path: string }[] | null => {
  const trail = [{ name: nodes.get(path)?.label ?? label, path }];
  let at = parentOf(path);
  if (at === null) return null;
  while (at !== null) {
    trail.unshift({ name: nodes.get(at)!.label, path: at });
    at = parentOf(at);
  }
  return trail;
};

export const areaOf = (path: string): Area | undefined => {
  let at: string | null = path;
  while (at !== null) {
    const area = AREAS.find((a) => a.path === at);
    if (area) return area;
    at = parentOf(at);
  }
  return undefined;
};

export const chaptersOf = (parent: string) => CHAPTERS.filter((c) => c.parent === parent);

/** 分野の中での前と次。章のあるページは、章を続けて読んでから次へ進む */
export const neighborsOf = (path: string) => {
  const area = areaOf(path);
  if (!area) return null;
  const order = area.groups
    .flatMap((g) => g.items.filter((i) => !i.also))
    .flatMap((i) => [{ path: i.path, label: i.label, Icon: i.Icon }, ...chaptersOf(i.path)]);
  const list = area.path === P.KINRI_PATH ? [...chaptersOf(P.KINRI_PATH), ...order] : order;
  const at = list.findIndex((i) => i.path === path);
  return { area, prev: at > 0 ? list[at - 1] : null, next: at >= 0 && at < list.length - 1 ? list[at + 1] : null, listed: at >= 0 };
};

/**
 * 隣のページ。同じまとまりのページと、その名前。自分も含めて返す（いまいる場所を示すため）。
 * 地図に直接ないページ（金額ごとのページなど）は、いちばん近い上のページのまとまりを返す。
 */
export const siblingsOf = (path: string): { title: string; items: { path: string; label: string }[] } | null => {
  const tax = JAPAN_TAXES.find((t) => P.taxDetailPath(t.slug) === path);
  if (tax) {
    const all = JAPAN_TAXES.filter((t) => t.category === tax.category && t.status === 'active');
    const at = Math.max(0, all.findIndex((t) => t === tax));
    const from = Math.max(0, Math.min(at - 3, all.length - 8));
    return { title: nodes.get(CATEGORY_PATH[tax.category])!.label, items: all.slice(from, from + 8).map((t) => ({ path: P.taxDetailPath(t.slug), label: t.name })) };
  }
  let at: string | null = path;
  while (at && at !== '/') {
    for (const a of AREAS) {
      const group = a.groups.find((g) => g.items.some((i) => i.path === at && !i.also));
      if (group && group.items.length > 1) return { title: group.title, items: group.items.map(({ path: p, label }) => ({ path: p, label })) };
    }
    at = parentOf(at);
  }
  return null;
};

export const treePaths = () => [...nodes.keys()];
