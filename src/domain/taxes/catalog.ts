/*
 * 日本に存在するすべての税金（国税・道府県税・市町村税）の目録。
 * 出典：財務省「わが国の税制の概要」、総務省「地方税制度」、国税庁。
 * トップページのサマリー帳票と /zeikin/ 一覧ページの双方がこの配列を参照する。
 */

export type TaxAuthority = 'national' | 'prefectural' | 'municipal';

export type TaxCategory = 'income' | 'asset' | 'consumption' | 'other';

export type TaxPurpose = 'general' | 'earmarked';

export type Taxpayer = 'individual' | 'corporate' | 'both';

export type TaxStatus = 'active' | 'suspended' | 'abolished';

export interface TaxItem {
  slug: string;
  name: string;
  kana: string;
  authority: TaxAuthority;
  category: TaxCategory;
  purpose: TaxPurpose;
  taxpayer: Taxpayer;
  summary: string;
  rateSummary: string;
  /** 検索用の身近な場面・関連語 */
  scenes: string[];
  status: TaxStatus;
  /** ZEIKIN 内で計算できる場合はそのパス */
  calculatorPath?: string;
  /** 課税停止中や徴収方式などの補足 */
  note?: string;
}

export const AUTHORITY_LABELS: Record<TaxAuthority, string> = {
  national: '国税',
  prefectural: '道府県税',
  municipal: '市町村税',
};

export const CATEGORY_LABELS: Record<TaxCategory, string> = {
  income: '所得',
  asset: '資産',
  consumption: '消費',
  other: '流通・その他',
};

export const CATEGORY_DESCRIPTIONS: Record<TaxCategory, string> = {
  income: '給与・事業・法人の儲けにかかる税',
  asset: '不動産・相続・贈与・車の保有にかかる税',
  consumption: '買い物・酒・たばこ・燃料・旅行などにかかる税',
  other: '契約・登記・輸入・特定の事業や利用にかかる税',
};

export const CATEGORY_ORDER: TaxCategory[] = ['income', 'asset', 'consumption', 'other'];

export const PURPOSE_LABELS: Record<TaxPurpose, string> = {
  general: '普通税',
  earmarked: '目的税',
};

export const TAXPAYER_LABELS: Record<Taxpayer, string> = {
  individual: '個人',
  corporate: '法人',
  both: '個人・法人',
};

export const JAPAN_TAXES: readonly TaxItem[] = [
  /* ───────── 国税（所得） ───────── */
  {
    slug: 'shotokuzei',
    name: '所得税',
    kana: 'しょとくぜい',
    authority: 'national',
    category: 'income',
    purpose: 'general',
    taxpayer: 'individual',
    summary: '個人の1年間の所得（給与・事業・不動産・株式など）にかかる国税。',
    rateSummary: '5%〜45%（7段階の超過累進税率）',
    scenes: ['給与', '年収', '手取り', '確定申告', '年末調整', '副業', '株'],
    status: 'active',
    calculatorPath: '/keisan/',
  },
  {
    slug: 'fukko-tokubetsu-shotokuzei',
    name: '復興特別所得税',
    kana: 'ふっこうとくべつしょとくぜい',
    authority: 'national',
    category: 'income',
    purpose: 'earmarked',
    taxpayer: 'individual',
    summary: '東日本大震災の復興財源として所得税に上乗せして納める国税。',
    rateSummary: '基準所得税額の1.1%（2026年分までは2.1%）',
    scenes: ['給与', '手取り', '確定申告', '源泉徴収'],
    status: 'active',
    note: '2047年分まで続きます。2027年分から防衛特別所得税1%が加わり、合計は2.1%のままです。',
    calculatorPath: '/keisan/',
  },
  {
    slug: 'boei-tokubetsu-shotokuzei',
    name: '防衛特別所得税',
    kana: 'ぼうえいとくべつしょとくぜい',
    authority: 'national',
    category: 'income',
    purpose: 'earmarked',
    taxpayer: 'individual',
    summary: '防衛力強化の財源として所得税に上乗せして納める国税。2027年に始まった。',
    rateSummary: '基準所得税額の1%',
    scenes: ['給与', '手取り', '確定申告', '源泉徴収', '防衛費'],
    status: 'active',
    note: '2027年分から適用。同時に復興特別所得税が1%下がり、合計は2.1%のままです。',
    calculatorPath: '/keisan/',
  },
  {
    slug: 'hojinzei',
    name: '法人税',
    kana: 'ほうじんぜい',
    authority: 'national',
    category: 'income',
    purpose: 'general',
    taxpayer: 'corporate',
    summary: '株式会社などの法人が事業年度に得た所得にかかる国税。',
    rateSummary: '原則23.2%（中小法人の年800万円以下は15%等）',
    scenes: ['会社', '法人', '決算', '利益'],
    status: 'active',
  },
  {
    slug: 'chiho-hojinzei',
    name: '地方法人税',
    kana: 'ちほうほうじんぜい',
    authority: 'national',
    category: 'income',
    purpose: 'general',
    taxpayer: 'corporate',
    summary: '地域間の税収偏在を是正し、地方交付税の財源とするために法人税に併せて課される国税。',
    rateSummary: '法人税額の10.3%',
    scenes: ['会社', '法人', '決算'],
    status: 'active',
  },
  {
    slug: 'tokubetsu-hojin-jigyozei',
    name: '特別法人事業税',
    kana: 'とくべつほうじんじぎょうぜい',
    authority: 'national',
    category: 'income',
    purpose: 'general',
    taxpayer: 'corporate',
    summary: '法人事業税の一部を分離して国税とし、都道府県へ譲与するための税。',
    rateSummary: '法人事業税額の37%〜260%（区分による）',
    scenes: ['会社', '法人', '決算'],
    status: 'active',
  },
  {
    slug: 'boei-tokubetsu-hojinzei',
    name: '防衛特別法人税',
    kana: 'ぼうえいとくべつほうじんぜい',
    authority: 'national',
    category: 'income',
    purpose: 'earmarked',
    taxpayer: 'corporate',
    summary: '防衛力強化の財源として法人税額から基礎控除額500万円を引いた額に課される国税。',
    rateSummary: '基準法人税額（500万円超の部分）の4%',
    scenes: ['会社', '法人', '防衛費'],
    status: 'active',
    note: '2026年4月1日以後に開始する事業年度から適用。',
  },
  {
    slug: 'shinrin-kankyozei',
    name: '森林環境税',
    kana: 'しんりんかんきょうぜい',
    authority: 'national',
    category: 'income',
    purpose: 'earmarked',
    taxpayer: 'individual',
    summary: '森林整備や担い手育成の財源として、国内に住所がある個人に課される国税。',
    rateSummary: '年額1,000円（定額）',
    scenes: ['給与', '住民税', '手取り'],
    status: 'active',
    calculatorPath: '/keisan/',
    note: '国税だが、市町村が個人住民税の均等割と併せて徴収する。',
  },

  /* ───────── 国税（資産） ───────── */
  {
    slug: 'sozokuzei',
    name: '相続税',
    kana: 'そうぞくぜい',
    authority: 'national',
    category: 'asset',
    purpose: 'general',
    taxpayer: 'individual',
    summary: '亡くなった人から財産を相続・遺贈で受け継いだときにかかる国税。',
    rateSummary: '10%〜55%（基礎控除：3,000万円＋600万円×法定相続人数）',
    scenes: ['相続', '遺産', '不動産', '貯金'],
    status: 'active',
    calculatorPath: '/zeikin/sozokuzei/',
  },
  {
    slug: 'zoyozei',
    name: '贈与税',
    kana: 'ぞうよぜい',
    authority: 'national',
    category: 'asset',
    purpose: 'general',
    taxpayer: 'individual',
    summary: '個人から財産を無償でもらったときにかかる国税。',
    rateSummary: '10%〜55%（暦年課税は年110万円の基礎控除）',
    scenes: ['贈与', '生前贈与', '仕送り', '住宅資金'],
    status: 'active',
    calculatorPath: '/zeikin/zoyozei/',
  },
  {
    slug: 'chikazei',
    name: '地価税',
    kana: 'ちかぜい',
    authority: 'national',
    category: 'asset',
    purpose: 'general',
    taxpayer: 'both',
    summary: '一定面積・価額を超える土地の保有に対して課されていた国税。',
    rateSummary: '課税停止中',
    scenes: ['土地', '不動産'],
    status: 'suspended',
    note: '1998年（平成10年）以降、当分の間課税が停止されている。',
  },

  /* ───────── 国税（消費） ───────── */
  {
    slug: 'shohizei',
    name: '消費税',
    kana: 'しょうひぜい',
    authority: 'national',
    category: 'consumption',
    purpose: 'general',
    taxpayer: 'both',
    summary: '商品やサービスの消費全般に広く課される国税（地方消費税と併せて10%・軽減8%）。',
    rateSummary: '国税分7.8%（軽減6.24%）。地方消費税と合計10%・8%。飲食料品は2027年4月から2年間1%',
    scenes: ['買い物', '外食', 'インボイス', 'フリーランス'],
    status: 'active',
    calculatorPath: '/zeikin/shohizei/',
  },
  {
    slug: 'shuzei',
    name: '酒税',
    kana: 'しゅぜい',
    authority: 'national',
    category: 'consumption',
    purpose: 'general',
    taxpayer: 'both',
    summary: 'ビール・日本酒・ワイン・焼酎などの酒類にかかる国税。',
    rateSummary: '品目・アルコール度数ごとの定額（例：ビール系は2026年10月から350mlあたり54.25円に統一）',
    scenes: ['お酒', 'ビール', '買い物'],
    status: 'active',
  },
  {
    slug: 'tabakozei',
    name: 'たばこ税',
    kana: 'たばこぜい',
    authority: 'national',
    category: 'consumption',
    purpose: 'general',
    taxpayer: 'both',
    summary: '製造たばこの出荷・輸入にかかる国税。',
    rateSummary: '1,000本あたり6,802円（2027年4月から7,302円）',
    scenes: ['たばこ', '買い物'],
    status: 'active',
  },
  {
    slug: 'tabako-tokubetsuzei',
    name: 'たばこ特別税',
    kana: 'たばことくべつぜい',
    authority: 'national',
    category: 'consumption',
    purpose: 'general',
    taxpayer: 'both',
    summary: '旧国鉄債務や国有林野事業の債務処理のためにたばこに課される国税。',
    rateSummary: '1,000本あたり820円',
    scenes: ['たばこ', '買い物'],
    status: 'active',
  },
  {
    slug: 'kihatsuyuzei',
    name: '揮発油税',
    kana: 'きはつゆぜい',
    authority: 'national',
    category: 'consumption',
    purpose: 'general',
    taxpayer: 'both',
    summary: 'ガソリン（揮発油）の製造場からの移出・輸入にかかる国税。',
    rateSummary: '1リットルあたり24.3円（上乗せの暫定税率は2025年12月31日に廃止）',
    scenes: ['ガソリン', '車', '給油'],
    status: 'active',
  },
  {
    slug: 'chiho-kihatsuyuzei',
    name: '地方揮発油税',
    kana: 'ちほうきはつゆぜい',
    authority: 'national',
    category: 'consumption',
    purpose: 'general',
    taxpayer: 'both',
    summary: '揮発油税と併せて徴収し、全額を地方自治体へ譲与する国税。',
    rateSummary: '1リットルあたり4.4円',
    scenes: ['ガソリン', '車', '給油'],
    status: 'active',
  },
  {
    slug: 'sekiyugasuzei',
    name: '石油ガス税',
    kana: 'せきゆがすぜい',
    authority: 'national',
    category: 'consumption',
    purpose: 'general',
    taxpayer: 'both',
    summary: 'タクシーなどの自動車用液化石油ガス（LPG）にかかる国税。',
    rateSummary: '1kgあたり17.5円（1リットルあたり約9.8円）',
    scenes: ['車', 'タクシー', 'LPG'],
    status: 'active',
  },
  {
    slug: 'kokuki-nenryozei',
    name: '航空機燃料税',
    kana: 'こうくうきねんりょうぜい',
    authority: 'national',
    category: 'consumption',
    purpose: 'general',
    taxpayer: 'corporate',
    summary: '国内線などの航空機に積み込まれる燃料にかかる国税。',
    rateSummary: '1キロリットルあたり15,000円（軽減後。2027年4月から18,000円）',
    scenes: ['飛行機', '旅行', '航空'],
    status: 'active',
  },
  {
    slug: 'sekiyu-sekitanzei',
    name: '石油石炭税',
    kana: 'せきゆせきたんぜい',
    authority: 'national',
    category: 'consumption',
    purpose: 'general',
    taxpayer: 'corporate',
    summary: '原油・石油製品・天然ガス・石炭の採取や輸入にかかる国税（地球温暖化対策税を含む）。',
    rateSummary: '原油等2,800円/kl、ガス1,860円/t、石炭1,370円/t',
    scenes: ['電気', 'ガス', 'エネルギー', 'ガソリン'],
    status: 'active',
  },
  {
    slug: 'dengen-kaihatsu-sokushinzei',
    name: '電源開発促進税',
    kana: 'でんげんかいはつそくしんぜい',
    authority: 'national',
    category: 'consumption',
    purpose: 'earmarked',
    taxpayer: 'corporate',
    summary: '発電施設の立地対策や再生可能エネルギー推進のため、販売電力量に課される国税。',
    rateSummary: '1,000kWhあたり375円',
    scenes: ['電気代', 'エネルギー'],
    status: 'active',
  },
  {
    slug: 'jidosha-juryozei',
    name: '自動車重量税',
    kana: 'じどうしゃじゅうりょうぜい',
    authority: 'national',
    category: 'asset',
    purpose: 'general',
    taxpayer: 'both',
    summary: '自動車の車検時や新規登録時に車両重量に応じて納める国税。',
    rateSummary: '自家用乗用車は0.5tごとに年4,100円等（エコカー減税・経年重課あり）',
    scenes: ['車', '車検', 'マイカー'],
    status: 'active',
  },
  {
    slug: 'kokusai-kanko-ryokakuzei',
    name: '国際観光旅客税',
    kana: 'こくさいかんこうりょかくぜい',
    authority: 'national',
    category: 'consumption',
    purpose: 'general',
    taxpayer: 'individual',
    summary: '日本から航空機や船舶で出国する旅客（2歳以上）に課される国税。',
    rateSummary: '出国1回につき3,000円（2026年7月1日から。航空券等に上乗せ）',
    scenes: ['海外旅行', '出張', '飛行機', '出国税'],
    status: 'active',
  },

  /* ───────── 国税（流通・その他） ───────── */
  {
    slug: 'toroku-menkyozei',
    name: '登録免許税',
    kana: 'とうろくめんきょぜい',
    authority: 'national',
    category: 'other',
    purpose: 'general',
    taxpayer: 'both',
    summary: '不動産登記・会社設立登記・資格登録などの手続きにかかる国税。',
    rateSummary: '不動産の売買移転登記は原則2%（軽減措置あり）、株式会社設立は資本金の0.7%（最低15万円）',
    scenes: ['家を買う', '不動産', '起業', '会社設立', '登記'],
    status: 'active',
    calculatorPath: '/zeikin/toroku-menkyozei/',
  },
  {
    slug: 'inshizei',
    name: '印紙税',
    kana: 'いんしぜい',
    authority: 'national',
    category: 'other',
    purpose: 'general',
    taxpayer: 'both',
    summary: '契約書や5万円以上の領収書など、紙の課税文書を作成するときにかかる国税。',
    rateSummary: '文書の種類・記載金額により200円〜60万円（電子契約は原則非課税）',
    scenes: ['契約書', '領収書', '家を買う', 'フリーランス'],
    status: 'active',
    calculatorPath: '/zeikin/inshizei/',
  },
  {
    slug: 'kanzei',
    name: '関税',
    kana: 'かんぜい',
    authority: 'national',
    category: 'other',
    purpose: 'general',
    taxpayer: 'both',
    summary: '海外から輸入される貨物に対して課される国税。',
    rateSummary: '品目・原産国・経済連携協定（EPA）により無税〜数十%',
    scenes: ['輸入', '個人輸入', '海外通販'],
    status: 'active',
  },
  {
    slug: 'tonzei',
    name: 'とん税',
    kana: 'とんぜい',
    authority: 'national',
    category: 'other',
    purpose: 'general',
    taxpayer: 'corporate',
    summary: '外国貿易船が日本の開港に入港したときに船舶の純トン数に応じて課される国税。',
    rateSummary: '入港1回につき純トン数1トンあたり16円（1年一括は48円）',
    scenes: ['船', '貿易', '海運'],
    status: 'active',
  },
  {
    slug: 'tokubetsu-tonzei',
    name: '特別とん税',
    kana: 'とくべつとんぜい',
    authority: 'national',
    category: 'other',
    purpose: 'general',
    taxpayer: 'corporate',
    summary: 'とん税と併せて徴収し、全額を開港所在市町村へ譲与する国税。',
    rateSummary: '入港1回につき純トン数1トンあたり20円（1年一括は60円）',
    scenes: ['船', '貿易', '海運'],
    status: 'active',
  },

  /* ───────── 道府県税 ───────── */
  {
    slug: 'dofukenminzei',
    name: '道府県民税（都民税）',
    kana: 'どうふけんみんぜい',
    authority: 'prefectural',
    category: 'income',
    purpose: 'general',
    taxpayer: 'both',
    summary: '都道府県内に住所や事業所がある個人・法人に課される地方税（住民税の一部）。',
    rateSummary: '個人は所得割4%＋均等割1,000円（指定都市は所得割2%）、法人は法人税割＋均等割',
    scenes: ['給与', '住民税', '手取り', '会社'],
    status: 'active',
    calculatorPath: '/keisan/',
  },
  {
    slug: 'jigyozei',
    name: '事業税（個人・法人）',
    kana: 'じぎょうぜい',
    authority: 'prefectural',
    category: 'income',
    purpose: 'general',
    taxpayer: 'both',
    summary: '法定業種を営む個人事業主や、事業を行う法人に課される都道府県税。',
    rateSummary: '個人は所得290万円超の部分に3%〜5%、法人は所得割・外形標準課税等',
    scenes: ['フリーランス', '個人事業主', '会社', '開業'],
    status: 'active',
    calculatorPath: '/freelance/',
  },
  {
    slug: 'chiho-shohizei',
    name: '地方消費税',
    kana: 'ちほうしょうひぜい',
    authority: 'prefectural',
    category: 'consumption',
    purpose: 'general',
    taxpayer: 'both',
    summary: '国の消費税と併せて課され、都道府県の財源となる地方税。',
    rateSummary: '標準税率のうち2.2%分（軽減税率のうち1.76%分）',
    scenes: ['買い物', '外食', '消費税'],
    status: 'active',
    calculatorPath: '/zeikin/shohizei/',
  },
  {
    slug: 'fudosan-shutokuzei',
    name: '不動産取得税',
    kana: 'ふどうさんしゅとくぜい',
    authority: 'prefectural',
    category: 'asset',
    purpose: 'general',
    taxpayer: 'both',
    summary: '土地や建物を購入・建築・贈与などで取得したときに1回だけかかる都道府県税。',
    rateSummary: '原則4%（住宅・土地は特例で3%、課税標準の軽減あり）',
    scenes: ['家を買う', 'マイホーム', '不動産', '新築'],
    status: 'active',
    calculatorPath: '/zeikin/fudosan-shutokuzei/',
  },
  {
    slug: 'dofuken-tabakozei',
    name: '道府県たばこ税',
    kana: 'どうふけんたばこぜい',
    authority: 'prefectural',
    category: 'consumption',
    purpose: 'general',
    taxpayer: 'both',
    summary: '小売販売業者へ売り渡される製造たばこにかかる都道府県税。',
    rateSummary: '1,000本あたり1,070円',
    scenes: ['たばこ', '買い物'],
    status: 'active',
  },
  {
    slug: 'golf-riyozei',
    name: 'ゴルフ場利用税',
    kana: 'ごるふじょうりようぜい',
    authority: 'prefectural',
    category: 'consumption',
    purpose: 'general',
    taxpayer: 'individual',
    summary: 'ゴルフ場の利用に対して利用者1人1日あたりに課される都道府県税。',
    rateSummary: '標準1日800円（上限1,200円、18歳未満・70歳以上等は非課税）',
    scenes: ['ゴルフ', 'レジャー'],
    status: 'active',
  },
  {
    slug: 'keiyu-hikitorizei',
    name: '軽油引取税',
    kana: 'けいゆひきとりぜい',
    authority: 'prefectural',
    category: 'consumption',
    purpose: 'general',
    taxpayer: 'both',
    summary: 'ディーゼル車などの燃料である軽油の引取りにかかる都道府県税。',
    rateSummary: '1リットルあたり15.0円（上乗せの暫定税率は2026年4月1日に廃止）',
    scenes: ['軽油', 'ディーゼル', '車', '給油'],
    status: 'active',
  },
  {
    slug: 'jidoshazei-shubetsuwari',
    name: '自動車税',
    kana: 'じどうしゃぜい',
    authority: 'prefectural',
    category: 'asset',
    purpose: 'general',
    taxpayer: 'both',
    summary: '毎年4月1日時点の普通自動車・小型自動車の所有者に課される都道府県税。',
    rateSummary: '自家用乗用車は排気量に応じ年25,000円〜110,000円',
    scenes: ['車', 'マイカー', '自動車'],
    status: 'active',
    calculatorPath: '/zeikin/jidoshazei-shubetsuwari/',
  },
  {
    slug: 'jidoshazei-kankyoseinowari',
    name: '自動車税（環境性能割）',
    kana: 'じどうしゃぜいかんきょうせいのうわり',
    authority: 'prefectural',
    category: 'consumption',
    purpose: 'general',
    taxpayer: 'both',
    summary: '自動車を取得したとき、燃費性能に応じて課されていた都道府県税。',
    rateSummary: '2026年3月31日で廃止（廃止前は取得価額の0%〜3%）',
    scenes: ['車を買う', '自動車'],
    status: 'abolished',
  },
  {
    slug: 'kokuzei',
    name: '鉱区税',
    kana: 'こうくぜい',
    authority: 'prefectural',
    category: 'asset',
    purpose: 'general',
    taxpayer: 'both',
    summary: '鉱業権者が保有する鉱区の面積に応じて課される都道府県税。',
    rateSummary: '100アールごとに年200円〜400円等',
    scenes: ['鉱業', '資源'],
    status: 'active',
  },
  {
    slug: 'shuryozei',
    name: '狩猟税',
    kana: 'しゅりょうぜい',
    authority: 'prefectural',
    category: 'other',
    purpose: 'earmarked',
    taxpayer: 'individual',
    summary: '鳥獣保護や狩猟行政の財源として、狩猟者の登録を受ける人に課される都道府県税。',
    rateSummary: '免許区分・所得に応じ5,500円〜16,500円（有害鳥獣捕獲等の軽減あり）',
    scenes: ['狩猟', '免許'],
    status: 'active',
  },
  {
    slug: 'suiri-chiekizei',
    name: '水利地益税',
    kana: 'すいりちえきぜい',
    authority: 'prefectural',
    category: 'asset',
    purpose: 'earmarked',
    taxpayer: 'both',
    summary: '水利事業・林道整備などにより特に利益を受ける土地・家屋に課される目的税。',
    rateSummary: '受益の限度内で自治体の条例により定める',
    scenes: ['土地', '水利'],
    status: 'active',
    note: '都道府県・市町村の双方で課税できる法定目的税。',
  },

  /* ───────── 市町村税 ───────── */
  {
    slug: 'shichosonminzei',
    name: '市町村民税（特別区民税）',
    kana: 'しちょうそんみんぜい',
    authority: 'municipal',
    category: 'income',
    purpose: 'general',
    taxpayer: 'both',
    summary: '市区町村に住所や事業所がある個人・法人に課される地方税（住民税の一部）。',
    rateSummary: '個人は所得割6%＋均等割3,000円（指定都市は所得割8%）、法人は法人税割＋均等割',
    scenes: ['給与', '住民税', '手取り', 'ふるさと納税', '会社'],
    status: 'active',
    calculatorPath: '/keisan/',
  },
  {
    slug: 'koteishisanzei',
    name: '固定資産税',
    kana: 'こていしさんぜい',
    authority: 'municipal',
    category: 'asset',
    purpose: 'general',
    taxpayer: 'both',
    summary: '毎年1月1日時点の土地・家屋・償却資産の所有者に課される市町村税。',
    rateSummary: '標準税率1.4%（住宅用地には課税標準の特例あり）',
    scenes: ['家', 'マンション', '土地', '不動産', '事業用設備'],
    status: 'active',
    calculatorPath: '/zeikin/koteishisanzei/',
  },
  {
    slug: 'keijidoshazei-shubetsuwari',
    name: '軽自動車税',
    kana: 'けいじどうしゃぜい',
    authority: 'municipal',
    category: 'asset',
    purpose: 'general',
    taxpayer: 'both',
    summary: '毎年4月1日時点の軽自動車・原付・バイク等の所有者に課される市町村税。',
    rateSummary: '自家用軽乗用車は年10,800円、原付（50cc以下）は年2,000円等',
    scenes: ['軽自動車', 'バイク', '原付', '車'],
    status: 'active',
  },
  {
    slug: 'keijidoshazei-kankyoseinowari',
    name: '軽自動車税（環境性能割）',
    kana: 'けいじどうしゃぜいかんきょうせいのうわり',
    authority: 'municipal',
    category: 'consumption',
    purpose: 'general',
    taxpayer: 'both',
    summary: '軽自動車を取得したとき、燃費性能に応じて課されていた市町村税。',
    rateSummary: '2026年3月31日で廃止（廃止前は取得価額の0%〜2%）',
    scenes: ['軽自動車', '車を買う'],
    status: 'abolished',
  },
  {
    slug: 'shichoson-tabakozei',
    name: '市町村たばこ税',
    kana: 'しちょうそんたばこぜい',
    authority: 'municipal',
    category: 'consumption',
    purpose: 'general',
    taxpayer: 'both',
    summary: '小売販売業者へ売り渡される製造たばこにかかる市町村税。',
    rateSummary: '1,000本あたり6,552円',
    scenes: ['たばこ', '買い物'],
    status: 'active',
  },
  {
    slug: 'kosanzei',
    name: '鉱産税',
    kana: 'こうさんぜい',
    authority: 'municipal',
    category: 'other',
    purpose: 'general',
    taxpayer: 'corporate',
    summary: '鉱物の掘採事業に対して、掘り出した鉱物の価格を課税標準として課される市町村税。',
    rateSummary: '標準税率1%（月200万円以下は0.7%）',
    scenes: ['鉱業', '採掘'],
    status: 'active',
  },
  {
    slug: 'tokubetsu-tochi-hoyuzei',
    name: '特別土地保有税',
    kana: 'とくべつとちほゆうぜい',
    authority: 'municipal',
    category: 'asset',
    purpose: 'general',
    taxpayer: 'both',
    summary: '一定面積以上の土地の保有・取得に対して課されていた市町村税。',
    rateSummary: '課税停止中',
    scenes: ['土地', '不動産'],
    status: 'suspended',
    note: '2003年度（平成15年度）以降、新たな課税が停止されている。',
  },
  {
    slug: 'nyutozei',
    name: '入湯税',
    kana: 'にゅうとうぜい',
    authority: 'municipal',
    category: 'consumption',
    purpose: 'earmarked',
    taxpayer: 'individual',
    summary: '環境衛生や観光振興のため、温泉（鉱泉浴場）の利用客に課される市町村税。',
    rateSummary: '標準1日150円（宿泊や日帰りにより自治体で定める）',
    scenes: ['温泉', '旅行', '旅館', 'スーパー銭湯'],
    status: 'active',
  },
  {
    slug: 'jigyoshozei',
    name: '事業所税',
    kana: 'じぎょうしょぜい',
    authority: 'municipal',
    category: 'other',
    purpose: 'earmarked',
    taxpayer: 'both',
    summary: '都市環境の整備のため、指定都市等で一定規模以上の事業所を営む事業者に課される市町村税。',
    rateSummary: '資産割：床面積1平方メートルあたり600円、従業者割：給与総額の0.25%',
    scenes: ['オフィス', '会社', '大都市'],
    status: 'active',
  },
  {
    slug: 'toshikeikakuzei',
    name: '都市計画税',
    kana: 'としけいかくぜい',
    authority: 'municipal',
    category: 'asset',
    purpose: 'earmarked',
    taxpayer: 'both',
    summary: '道路・公園・下水道などの都市計画事業の財源として、市街化区域内の土地・家屋に課される市町村税。',
    rateSummary: '制限税率0.3%以下（固定資産税と併せて納付）',
    scenes: ['家', 'マンション', '土地', '不動産'],
    status: 'active',
    calculatorPath: '/zeikin/koteishisanzei/',
  },
  {
    slug: 'kokumin-kenko-hokenzei',
    name: '国民健康保険税',
    kana: 'こくみんけんこうほけんぜい',
    authority: 'municipal',
    category: 'income',
    purpose: 'earmarked',
    taxpayer: 'individual',
    summary: '国民健康保険の財源として世帯主に課される目的税（税方式を採用する市町村）。',
    rateSummary: '所得割・均等割・平等割等の合計（自治体ごとに設定・上限額あり）',
    scenes: ['フリーランス', '個人事業主', '国保', '退職'],
    status: 'active',
    calculatorPath: '/freelance/',
    note: '自治体によっては税ではなく「国民健康保険料」として徴収する。',
  },
  {
    slug: 'kyodo-shisetsuzei',
    name: '共同施設税',
    kana: 'きょうどうしせつぜい',
    authority: 'municipal',
    category: 'other',
    purpose: 'earmarked',
    taxpayer: 'both',
    summary: '共同作業場・共同倉庫など市町村の共同施設により特に利益を受ける者に課される法定目的税。',
    rateSummary: '受益の限度内で自治体の条例により定める',
    scenes: ['共同施設', '自治体'],
    status: 'active',
    note: '地方税法に規定はあるが、現在課税している自治体はない。',
  },
  {
    slug: 'takuchi-kaihatsuzei',
    name: '宅地開発税',
    kana: 'たくちかいはつぜい',
    authority: 'municipal',
    category: 'other',
    purpose: 'earmarked',
    taxpayer: 'both',
    summary: '宅地開発に伴う道路・排水路などの公共施設整備のため、開発事業者に課される法定目的税。',
    rateSummary: '宅地の面積に応じ条例で定める',
    scenes: ['宅地開発', '不動産開発'],
    status: 'active',
    note: '地方税法に規定はあるが、現在課税している自治体はない。',
  },
] as const;

/** 自治体が条例で独自に設ける法定外税の代表例（参考表示用） */
export interface NonStatutoryTaxExample {
  name: string;
  level: '道府県' | '市町村' | '道府県・市町村';
  summary: string;
  examples: string;
}

export const NON_STATUTORY_TAX_EXAMPLES: readonly NonStatutoryTaxExample[] = [
  {
    name: '宿泊税',
    level: '道府県・市町村',
    summary: 'ホテル・旅館・民泊などの宿泊客に1人1泊あたり課される法定外目的税。',
    examples: '東京都、大阪府、京都市、福岡市、金沢市、北海道など',
  },
  {
    name: '産業廃棄物税',
    level: '道府県',
    summary: '最終処分場や中間処理施設への産業廃棄物の搬入に課される法定外目的税。',
    examples: '多くの道府県で導入',
  },
  {
    name: '核燃料税・使用済核燃料税',
    level: '道府県・市町村',
    summary: '原子力発電所における核燃料の挿入や保管に課される法定外普通税・目的税。',
    examples: '福井県、青森県、薩摩川内市など',
  },
  {
    name: '別荘等所有税・歴史と文化の環境税など',
    level: '市町村',
    summary: '地域特有の行政需要に応じて設けられる独自の法定外税。',
    examples: '熱海市（別荘等所有税）、太宰府市（歴史と文化の環境税）など',
  },
] as const;

export interface TaxCatalogStats {
  total: number;
  active: number;
  suspended: number;
  /** 廃止されたが、調べる人のために載せているもの */
  abolished: number;
  byAuthority: Record<TaxAuthority, number>;
  byCategory: Record<TaxCategory, number>;
}

export const getTaxCatalogStats = (items: readonly TaxItem[] = JAPAN_TAXES): TaxCatalogStats => {
  const byAuthority: Record<TaxAuthority, number> = {
    national: 0,
    prefectural: 0,
    municipal: 0,
  };
  const byCategory: Record<TaxCategory, number> = {
    income: 0,
    asset: 0,
    consumption: 0,
    other: 0,
  };
  let active = 0;
  let suspended = 0;
  let abolished = 0;

  for (const item of items) {
    byAuthority[item.authority] += 1;
    byCategory[item.category] += 1;
    if (item.status === 'active') active += 1;
    else if (item.status === 'suspended') suspended += 1;
    else abolished += 1;
  }

  return {
    total: items.length,
    active,
    suspended,
    abolished,
    byAuthority,
    byCategory,
  };
};

export interface CategorySummaryRow {
  category: TaxCategory;
  label: string;
  description: string;
  count: number;
  featured: TaxItem[];
}

/** トップページの「日本にあるすべての税金」ダイジェスト帳票用の集計 */
export const getCategorySummaries = (items: readonly TaxItem[] = JAPAN_TAXES): CategorySummaryRow[] =>
  CATEGORY_ORDER.map((category) => {
    const inCategory = items.filter((t) => t.category === category);
    // 計算機がある税目を優先し、そのほか代表的な現行税目を並べる
    const activeItems = inCategory.filter((t) => t.status === 'active');
    const featured = [
      ...activeItems.filter((t) => t.calculatorPath),
      ...activeItems.filter((t) => !t.calculatorPath),
    ].slice(0, 5);
    return {
      category,
      label: CATEGORY_LABELS[category],
      description: CATEGORY_DESCRIPTIONS[category],
      count: inCategory.length,
      featured,
    };
  });
