/*
 * 全国の銀行と、円預金の店頭表示金利（税引前の年利、%）。
 * 銀行名は金融庁「銀行免許一覧」、金利は各行の公式ページで確かめたもの。
 * 公式ページで数字を確かめられなかった項目は null にする（推測やほかの比較サイトの数字は入れない）。
 * 直すときは、値といっしょに asOf（そのページの基準日・適用日）と BANKS_CHECKED を直す。
 */

/** 各行の公式ページを確かめた日 */
export const BANKS_CHECKED = '2026-12-24';

export type BankGroup = 'city' | 'net' | 'trust' | 'hokkaido-tohoku' | 'kanto' | 'chubu' | 'kinki' | 'chugoku-shikoku' | 'kyushu';

export const BANK_GROUPS: { id: BankGroup; label: string }[] = [
  { id: 'city', label: 'メガバンク・りそな・ゆうちょ' },
  { id: 'net', label: 'ネット銀行・流通系など' },
  { id: 'trust', label: '信託銀行' },
  { id: 'hokkaido-tohoku', label: '北海道・東北' },
  { id: 'kanto', label: '関東・甲信越' },
  { id: 'chubu', label: '北陸・東海' },
  { id: 'kinki', label: '近畿' },
  { id: 'chugoku-shikoku', label: '中国・四国' },
  { id: 'kyushu', label: '九州・沖縄' },
];

export interface Bank {
  name: string;
  group: BankGroup;
  /** 本店のある都道府県 */
  pref: string;
  /** 公式の金利ページ（なければ公式サイト） */
  url: string;
  /** 普通預金 */
  ordinary: number | null;
  /** 定期預金1年（300万円未満） */
  fixed1y: number | null;
  /** 公式ページの基準日・適用日。日付のないページは undefined（確認日を見る） */
  asOf?: string;
  note?: string;
  /** 発表済みの普通預金の次の金利 */
  next?: { from: string; ordinary: number; url: string };
}

const RESONA_NEXT = { from: '2027-02-01', ordinary: 0.6, url: 'https://www.resona-gr.co.jp/holdings/news/newsrelease_c/detail/20261221_1114.html' };
const MIZUHO_NEXT = { from: '2027-02-01', ordinary: 0.6, url: 'https://www.mizuhobank.co.jp/release/pdf/20261218_2release_jp.pdf' };
const NIKKEI_NEXT = { from: '2027-02-01', ordinary: 0.6, url: 'https://www.nikkei.com/article/DGXZQOUF237JA0T21C26A2000000/' };

type Row = [name: string, pref: string, url: string, ordinary: number | null, fixed1y: number | null, asOf?: string, extra?: Pick<Bank, 'note' | 'next'>];

const rows: Record<BankGroup, Row[]> = {
  city: [
    ['三菱UFJ銀行', '東京都', 'https://www.bk.mufg.jp/news/news2026/pdf/news1030_2.pdf', 0.5, 0.7, '2026-11-02', { next: { from: '2027-02-01', ordinary: 0.6, url: 'https://www.bk.mufg.jp/news/news2026/pdf/news1218_1.pdf' } }],
    ['三井住友銀行', '東京都', 'https://www.smbc.co.jp/kojin/kinri/yokin.html', 0.5, 0.7, '2026-12-23', { next: { from: '2027-02-01', ordinary: 0.6, url: 'https://www.smbc.co.jp/notice/letter_20261218_01.pdf' } }],
    ['みずほ銀行', '東京都', 'https://www.mizuhobank.co.jp/release/pdf/20261029release_jp.pdf', 0.5, 0.7, '2026-11-02', { next: MIZUHO_NEXT }],
    ['りそな銀行', '大阪府', 'https://www.resonabank.co.jp/kojin/enkinri.html', 0.5, 0.7, '2026-12-21', { next: RESONA_NEXT }],
    ['埼玉りそな銀行', '埼玉県', 'https://www.saitamaresona.co.jp/kojin/enkinri.html', 0.5, 0.7, '2026-12-24', { next: RESONA_NEXT }],
    ['ゆうちょ銀行', '東京都', 'https://www.jp-bank.japanpost.jp/kinri/kinri.html', 0.5, 0.7, '2026-12-21', { note: '通常貯金と定期貯金', next: { from: '2027-02-08', ordinary: 0.6, url: 'https://www.jp-bank.japanpost.jp/news/2026/news_id002563.html' } }],
  ],
  net: [
    ['あおぞら銀行', '東京都', 'https://www.aozorabank.co.jp/bank/kinri/index.html', 1.2, 1.9, '2026-12-21', { note: 'BANKの口座。普通は100万円まで（超える分は0.75%）。定期は50万円からで、期間限定の特別金利（通常は1.60%）', next: { from: '2027-01-04', ordinary: 1.4, url: 'https://www.aozorabank.co.jp/info_article/bank/post-20261218.html' } }],
    ['イオン銀行', '東京都', 'https://www.aeonbank.co.jp/interest/deposit/', 0.5, 0.51, '2026-12-01', { note: '1年2.00%の定期預金キャンペーンあり（2027年2月11日まで）' }],
    ['SBJ銀行', '東京都', 'https://www.sbjbank.co.jp/rates-fees/yen-rate/', 0.5, 2.2, '2026-12-15', { note: '定期は「みんなの定期預金きほんくん」。スーパー定期は0.50%' }],
    ['auじぶん銀行', '東京都', 'https://www.jibunbank.co.jp/interest_and_commission/interest/', 0.51, 0.93, '2026-12-24', { note: '条件を満たすと普通は最大0.85%。1年定期の特別金利キャンペーンあり', next: { from: '2027-02-01', ordinary: 0.61, url: 'https://www.jibunbank.co.jp/announcement/2026/pdf/1218_01/20261218_01.pdf' } }],
    ['GMOあおぞらネット銀行', '東京都', 'https://gmo-aozora.com/priv/contents/interest.html', 0.5, 0.7, '2026-12-01', { next: { from: '2027-01-01', ordinary: 0.6, url: 'https://gmo-aozora.com/news/2026/20261218-01.html' } }],
    ['PayPay銀行', '東京都', 'https://www.paypay-bank.co.jp/interest/deposit.html', 0.4, 0.7, '2026-12-07', { note: 'ステップアップ円預金の設定で普通は最大0.70%。新しく入金した分は1年1.70%（2027年3月1日まで）' }],
    ['SBI新生銀行', '東京都', 'https://www.sbishinseibank.co.jp/rate_list/yen.html', 0.5, null, undefined, { note: '普通はダイヤモンドステージなら0.55%' }],
    ['ドコモSMTBネット銀行', '東京都', 'https://www.netbk.co.jp/contents/company/press/2026/1204_006757.html', 0.5, 1.9, '2026-12-07', { note: '旧・住信SBIネット銀行。定期はJAL支店を除く個人', next: { from: '2027-01-01', ordinary: 0.6, url: 'https://www.netbk.co.jp/contents/company/press/2026/1218_006797.html' } }],
    ['セブン銀行', '東京都', 'https://www.sevenbank.co.jp/t/html/c302.html', 0.5, 0.71, '2026-12-23'],
    ['ソニー銀行', '東京都', 'https://sonybank.jp/campaign/yen202612/', 0.5, 1.8, '2026-12-01', { note: '定期は特別金利（2027年2月28日まで）', next: { from: '2027-02-01', ordinary: 0.6, url: 'https://sonybank.jp/info/2026/1218-02.html' } }],
    ['大和ネクスト銀行', '東京都', 'https://www.bank-daiwa.co.jp/rate/', 0.5, null, '2026-12-21', { next: { from: '2027-02-01', ordinary: 0.6, url: 'https://www.bank-daiwa.co.jp/info/2026/1221_02.html' } }],
    ['みんなの銀行', '福岡県', 'https://corporate.minna-no-ginko.com/information/corporate/2026/12/18/911/', 0.6, null, '2026-12-18', { note: '貯蓄預金は0.70%（プレミアム会員は1.00%）', next: { from: '2027-01-08', ordinary: 0.7, url: 'https://corporate.minna-no-ginko.com/information/corporate/2026/12/18/911/' } }],
    ['楽天銀行', '東京都', 'https://www.rakuten-bank.co.jp/assets/fixeddep/', 0.5, 1.9, undefined, { note: '楽天証券との連携（マネーブリッジ）で普通は0.58%（1,000万円まで）。定期はボーナスキャンペーンの金利（通常は0.70%）', next: { from: '2027-02-01', ordinary: 0.6, url: 'https://www.rakuten-bank.co.jp/info/2026/261218-2.html' } }],
    ['ローソン銀行', '東京都', 'https://www.lawsonbank.jp/kinri/rate/', 0.7, 0.9, '2026-08-05'],
    ['UI銀行', '東京都', 'https://www.uibank.co.jp/rate_fee/rate/', 0.5, 1.25, '2026-12-21', { note: '1年1.85%の定期預金キャンペーンあり（2027年3月31日まで）', next: { from: '2027-02-01', ordinary: 0.6, url: 'https://www.uibank.co.jp/cms_source/data/news/2026/006551.html' } }],
  ],
  trust: [
    ['三菱UFJ信託銀行', '東京都', 'https://www.tr.mufg.jp/kinri/kinri.html', 0.5, 0.7, '2026-12-21'],
    ['三井住友信託銀行', '東京都', 'https://www.smtb.jp/-/media/tb/about/corporate/release/pdf/261029.pdf', 0.5, 0.625, '2026-11-02'],
    ['みずほ信託銀行', '東京都', 'https://www.mizuho-tb.co.jp/kinri/bank.html', 0.5, 0.7, '2026-12-21', { next: MIZUHO_NEXT }],
    ['SMBC信託銀行', '東京都', 'https://www.smbctb.co.jp/news/2026/news_110626_01.html', 0.5, 0.7, '2026-11-09'],
    ['オリックス銀行', '東京都', 'https://www.orixbank.co.jp/personal/deposit/edirect/index.html', null, null],
  ],
  'hokkaido-tohoku': [
    ['北海道銀行', '北海道', 'https://www.hokkaidobank.co.jp/kinri/yokin.html', 0.5, 0.7, '2026-12-21'],
    ['北洋銀行', '北海道', 'https://www.hokuyobank.co.jp/rates/', 0.5, 0.7, '2026-12-21'],
    ['青森みちのく銀行', '青森県', 'https://www.am-bk.co.jp/kojin/support/rate/deposit.php', 0.5, 0.575, '2026-12-21'],
    ['岩手銀行', '岩手県', 'https://www.iwatebank.co.jp/rate/deposit', 0.5, 0.625, '2026-12-21'],
    ['東北銀行', '岩手県', 'https://www.tohoku-bank.co.jp/kinri/en-kinri.html', null, null],
    ['北日本銀行', '岩手県', 'https://www.kitagin.co.jp/rate/deposit_yen.html', 0.5, 0.625, '2026-12-24'],
    ['七十七銀行', '宮城県', 'https://www.77bank.co.jp/kinri/yokin/', 0.5, 0.65, '2026-11-30'],
    ['仙台銀行', '宮城県', 'https://www.sendaibank.co.jp/', null, null],
    ['秋田銀行', '秋田県', 'https://www.akita-bank.co.jp/showimage/pdf?fileNo=9538', 0.5, 0.6, '2026-11-02'],
    ['北都銀行', '秋田県', 'https://www.hokutobank.co.jp/rate/', 0.5, 0.6, '2026-11-02'],
    ['荘内銀行', '山形県', 'https://www.shonai.co.jp/rate/yokin/', null, null],
    ['山形銀行', '山形県', 'https://www.yamagatabank.co.jp/release/rate_deposit.html', 0.5, 0.6, '2026-12-01'],
    ['きらやか銀行', '山形県', 'https://www.kirayaka.co.jp/rate/', 0.5, 0.6, '2026-12-21'],
    ['東邦銀行', '福島県', 'https://www.tohobank.co.jp/kinri/yokin.html', 0.5, 0.7, '2026-12-21'],
    ['福島銀行', '福島県', 'https://www.fukushimabank.co.jp/kinri/kinri_yokin.html', 0.5, 0.6, '2026-11-02'],
    ['大東銀行', '福島県', 'https://www.daitobank.co.jp/', null, null],
  ],
  kanto: [
    ['常陽銀行', '茨城県', 'https://www.joyobank.co.jp/kinri/yokin.html', 0.5, 0.7],
    ['筑波銀行', '茨城県', 'https://www.tsukubabank.co.jp/rates/rated.html', 0.5, 0.7, '2026-12-21'],
    ['足利銀行', '栃木県', 'https://www.ashikagabank.co.jp/tameru/yokin/rate.php', 0.5, 0.7, '2026-12-07', { next: { from: '2027-02-01', ordinary: 0.6, url: 'https://xml.irpocket.com/C0060/2026/abk187.pdf' } }],
    ['栃木銀行', '栃木県', 'https://www.tochigibank.co.jp/showimage/pdf?fileNo=3615', 0.5, null, '2026-11-02'],
    ['群馬銀行', '群馬県', 'https://www.gunmabank.co.jp/kinri/yokin.html', 0.5, 0.7, '2026-12-21'],
    ['東和銀行', '群馬県', 'https://www.towabank.co.jp/', null, null],
    ['武蔵野銀行', '埼玉県', 'https://www2.musashinobank.co.jp/rate/yokin/index.php', 0.5, 0.7, '2026-12-14'],
    ['千葉銀行', '千葉県', 'https://www.chibabank.co.jp/kinri/yokin', 0.5, 0.7, '2026-12-21'],
    ['千葉興業銀行', '千葉県', 'https://www.chibakogyo-bank.co.jp/kinri/yokin.html', 0.5, 0.7, '2026-11-30'],
    ['京葉銀行', '千葉県', 'https://www.keiyobank.co.jp/rate/yen/', 0.5, 0.7, '2026-12-21'],
    ['きらぼし銀行', '東京都', 'https://www.kiraboshibank.co.jp/kinri/enyokin.html', 0.5, 0.7, '2026-12-14'],
    ['東日本銀行', '東京都', 'https://www.higashi-nipponbank.co.jp/cgi-bin/contents_deposit_items/index.cgi', 0.5, 0.7, '2026-12-01'],
    ['東京スター銀行', '東京都', 'https://www.tokyostarbank.co.jp/rate/en_commission/', null, null, undefined, { note: '給与や年金の受け取りに指定すると、普通は1.00%' }],
    ['横浜銀行', '神奈川県', 'https://www.boy.co.jp/rate/index.html', null, null],
    ['神奈川銀行', '神奈川県', 'https://www.kanagawabank.co.jp/interest/rate/', 0.5, 0.7, '2026-12-01'],
    ['第四北越銀行', '新潟県', 'https://www.dhbk.co.jp/rates/en/detail.html', 0.5, 0.65, '2026-12-21'],
    ['大光銀行', '新潟県', 'https://www.taikobank.jp/deposit/rate.php', 0.5, 0.65, '2026-12-21'],
    ['山梨中央銀行', '山梨県', 'https://www.yamanashibank.co.jp/rate/deposit/', 0.5, 0.7, '2026-12-07'],
    ['八十二長野銀行', '長野県', 'https://bank.82group.jp/rate/yokin.html', 0.5, 0.7, '2026-12-24'],
  ],
  chubu: [
    ['北陸銀行', '富山県', 'https://www.hokugin.co.jp/kinri/yokin.html', 0.5, 0.7, '2026-11-30'],
    ['富山銀行', '富山県', 'https://www.toyamabank.co.jp/pages/kinri_joho/yokin-kinri.htm', 0.5, 0.7, '2026-12-21'],
    ['富山第一銀行', '富山県', 'https://www.first-bank.co.jp/save/rate.html', null, null, undefined, { note: 'インターネット支店の専用定期は1年1.25%' }],
    ['北國銀行', '石川県', 'https://www.hokkokubank.co.jp/bin/simulate/bin/credit.php', 0.5, 0.6, '2026-12-01'],
    ['福井銀行', '福井県', 'https://www.fukuibank.co.jp/rates/yen/', 0.5, 0.6, '2026-12-01'],
    ['大垣共立銀行', '岐阜県', 'https://www.okb.co.jp/cgi-bin/kinri_rate/kinri_rate.php', 0.5, 0.675, '2026-12-24'],
    ['十六銀行', '岐阜県', 'https://www.juroku.co.jp/kinri/yokin/', 0.5, 0.675, '2026-12-21'],
    ['静岡銀行', '静岡県', 'https://www.shizuokabank.co.jp/interest/enka.html', 0.5, 0.7, '2026-12-21'],
    ['スルガ銀行', '静岡県', 'https://www.surugabank.co.jp/suruga/pc/Rate?formNo=00107&startUp=suruga_rate', 0.5, 0.7, '2026-12-14'],
    ['清水銀行', '静岡県', 'https://www.shimizubank.co.jp/fees/', 0.5, 0.6, '2026-12-21'],
    ['静岡中央銀行', '静岡県', 'https://www.shizuokachuo-bank.co.jp/sp/kinri.html', 0.5, 0.625, '2026-11-09'],
    ['あいち銀行', '愛知県', 'https://www.aichibank.co.jp/saving/interest_yen/', 0.5, 0.725, '2026-12-21'],
    ['名古屋銀行', '愛知県', 'https://www.meigin.com/kinri.html', 0.5, 0.7, '2026-12-22'],
    ['百五銀行', '三重県', 'https://www.hyakugo.co.jp/kinri/', 0.5, 0.7, '2026-12-21'],
    ['三十三銀行', '三重県', 'https://www.33bank.co.jp/kojin/tameru/kinri.html', 0.5, 0.7, '2026-12-21', { note: 'アプリの1年定期は0.80%' }],
  ],
  kinki: [
    ['滋賀銀行', '滋賀県', 'https://www.shigagin.com/rate/deposit', 0.5, 0.65, '2026-12-24', { next: NIKKEI_NEXT }],
    ['京都銀行', '京都府', 'https://www.kyotobank.co.jp/kinri/yokin/', 0.5, 0.65, '2026-12-07'],
    ['関西みらい銀行', '大阪府', 'https://www.kansaimiraibank.co.jp/kojin/enkinri.html', 0.5, 0.7, '2026-12-23', { next: RESONA_NEXT }],
    ['池田泉州銀行', '大阪府', 'https://www.sihd-bk.jp/personal/interest/yen/', 0.5, 0.6],
    ['但馬銀行', '兵庫県', 'https://www.tajimabank.co.jp/kinri.html', null, null],
    ['みなと銀行', '兵庫県', 'https://www.minatobk.co.jp/kojin/enkinri.html', 0.5, 0.7, '2026-12-24', { next: RESONA_NEXT }],
    ['南都銀行', '奈良県', 'https://www.nantobank.co.jp/cgi-bin/change1.cgi', 0.5, 0.6, '2026-12-21', { next: NIKKEI_NEXT }],
    ['紀陽銀行', '和歌山県', 'https://www.kiyobank.co.jp/personal/bankloan/ratelist/loan.php', 0.5, 0.7, '2026-12-21'],
  ],
  'chugoku-shikoku': [
    ['鳥取銀行', '鳥取県', 'https://www.tottoribank.co.jp/interest/yokin/index.html', 0.5, 0.625, '2026-12-21'],
    ['山陰合同銀行', '島根県', 'https://www.gogin.co.jp/rate/yen/index.html', 0.5, 0.625],
    ['島根銀行', '島根県', 'https://www.shimagin.co.jp/kinri_tesuryo/kinri_tesuryo_yokin/', 0.5, 0.625],
    ['中国銀行', '岡山県', 'https://www.chugin.co.jp/rate_fee/rate/yen_yokin/', 0.5, 0.625, '2026-11-02'],
    ['トマト銀行', '岡山県', 'https://www.tomatobank.co.jp/cgi-bin/loan/simulation/kinri.pl', 0.5, 0.46, '2026-12-01'],
    ['広島銀行', '広島県', 'https://www.hirogin.co.jp/ir/news/paper/news261106.pdf', null, 0.625, '2026-11-06'],
    ['もみじ銀行', '広島県', 'https://www.momijibank.co.jp/outline/rates/deposit/', 0.5, 0.625, '2026-12-21'],
    ['山口銀行', '山口県', 'https://www.yamaguchibank.co.jp/outline/rates/deposit/', 0.5, 0.625, '2026-12-21'],
    ['西京銀行', '山口県', 'https://www.saikyobank.co.jp/rate/', 0.5, 0.575, '2026-12-21'],
    ['阿波銀行', '徳島県', 'https://www.awabank.co.jp/kojin/kinri-enka/', 0.5, 0.65, '2026-11-23'],
    ['徳島大正銀行', '徳島県', 'https://www.tokugin.co.jp/rate/deposit.html', 0.5, 0.65, '2026-12-21'],
    ['百十四銀行', '香川県', 'https://www.114bank.co.jp/support/rate_fee/interest_rate.html', 0.5, 0.6, '2026-11-02'],
    ['香川銀行', '香川県', 'https://www2.kagawabank.co.jp/rate/pcyokin.asp', 0.5, 0.6, '2026-12-18', { note: '100万円までの「超金利トッピング定期預金」は1年1.90%' }],
    ['伊予銀行', '愛媛県', 'https://www.iyobank.co.jp/kinri-gaikokukawasesoba-market/houkayokinkinri/', 0.5, 0.65, '2026-12-21'],
    ['愛媛銀行', '愛媛県', 'https://www.himegin.co.jp/personal/kinri/yokin.html', 0.5, 0.65, '2026-11-16'],
    ['四国銀行', '高知県', 'https://www.shikokubank.co.jp/individual/kinri/yokin.html', 0.5, 0.63, '2026-12-21'],
    ['高知銀行', '高知県', 'https://www.kochi-bank.co.jp/pdf/yokin_kinri.pdf', 0.5, 0.63, '2026-11-24'],
  ],
  kyushu: [
    ['福岡銀行', '福岡県', 'https://www.fukuokabank.co.jp/price/depositrate/', 0.5, 0.65, '2026-12-07'],
    ['筑邦銀行', '福岡県', 'https://www.chikugin.co.jp/', null, null],
    ['西日本シティ銀行', '福岡県', 'https://www.ncbank.co.jp/rate/deposit/', 0.5, 0.65, '2026-12-14'],
    ['北九州銀行', '福岡県', 'https://www.kitakyushubank.co.jp/', null, null],
    ['福岡中央銀行', '福岡県', 'https://www.fukuokachuo-bank.co.jp/', null, null],
    ['佐賀銀行', '佐賀県', 'https://www.sagabank.co.jp/guide/kinri/deposit/', 0.5, 0.65, '2026-12-21'],
    ['佐賀共栄銀行', '佐賀県', 'https://www.kyogin.co.jp/kinri/save.php', 0.5, 0.65, '2026-12-21'],
    ['十八親和銀行', '長崎県', 'https://www.18shinwabank.co.jp/price/depositrate/', 0.5, 0.65, '2026-12-07'],
    ['長崎銀行', '長崎県', 'https://www.nagasakibank.co.jp/kojin/deposit/index_03.html', 0.5, 0.65, '2026-12-21'],
    ['肥後銀行', '熊本県', 'https://www.higobank.co.jp/rate/', 0.5, 0.65, '2026-12-01'],
    ['熊本銀行', '熊本県', 'https://www.kumamotobank.co.jp/price/depositrate/', 0.5, 0.65, '2026-12-07'],
    ['大分銀行', '大分県', 'https://www.oitabank.co.jp/interestrate-fee/kinri/yokin.html', 0.5, 0.6],
    ['豊和銀行', '大分県', 'https://www.howabank.co.jp/save/deposit/depositrate/', 0.5, 0.6, '2026-12-01'],
    ['宮崎銀行', '宮崎県', 'https://www.miyagin.co.jp/fees-rate/rate/deposit/', 0.5, 0.575, '2026-12-21'],
    ['宮崎太陽銀行', '宮崎県', 'https://www.taiyobank.co.jp/', null, null],
    ['鹿児島銀行', '鹿児島県', 'https://www.kagin.co.jp/kojin/savings/103_301.html', 0.5, 0.575, '2026-11-02'],
    ['南日本銀行', '鹿児島県', 'https://nangin.jp/personal/interest/interest.html', 0.5, 0.575, '2026-12-04'],
    ['琉球銀行', '沖縄県', 'https://www.ryugin.co.jp/kinri-commission-souba/kinri/yokin/', null, null],
    ['沖縄銀行', '沖縄県', 'https://www.okinawa-bank.co.jp/kinri/yokin.html', 0.5, 0.625, '2026-12-21'],
    ['沖縄海邦銀行', '沖縄県', 'https://www.kaiho-bank.co.jp/kinri_tesuryo/kinri/riritsu/', 0.5, 0.625, '2026-12-21'],
  ],
};

/** 発表済みの金利が始まる日を過ぎたら、いまの金利に置き換える。サイトを書き出す日で判断する */
export const applyNext = (bank: Bank, today: string): Bank =>
  bank.next && bank.next.from <= today ? { ...bank, ordinary: bank.next.ordinary, asOf: bank.next.from, next: undefined } : bank;

/** 日本時間の今日（YYYY-MM-DD） */
const todayJst = () => new Date(Date.now() + 9 * 3_600_000).toISOString().slice(0, 10);

export const BANKS: Bank[] = BANK_GROUPS.flatMap(({ id }) =>
  rows[id].map(([name, pref, url, ordinary, fixed1y, asOf, extra]) => applyNext({ name, group: id, pref, url, ordinary, fixed1y, asOf, ...extra }, todayJst())),
);

/** 免許はあるが、個人向けの円預金の金利を確かめられず、名前だけを載せる銀行 */
export const BANKS_NAME_ONLY = [
  '日本カストディ銀行', 'SBI新生信託銀行', 'ステート・ストリート信託銀行', '日証金信託銀行', '日本マスタートラスト信託銀行',
  'ニューヨークメロン信託銀行', '農中信託銀行', '野村信託銀行', '整理回収機構', '01銀行', '三菱UFJエムット銀行',
] as const;

export const bankStats = () => {
  const ordinary = BANKS.flatMap((b) => (b.ordinary === null ? [] : [b.ordinary]));
  const fixed = BANKS.flatMap((b) => (b.fixed1y === null ? [] : [b.fixed1y]));
  return {
    total: BANKS.length + BANKS_NAME_ONLY.length,
    listed: BANKS.length,
    withOrdinary: ordinary.length,
    withFixed: fixed.length,
    atHalf: ordinary.filter((r) => r === 0.5).length,
  };
};
