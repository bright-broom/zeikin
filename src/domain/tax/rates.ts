// 2027年（令和9年）の税率と、2026年度（令和8年度）の保険料率。数字は下記の一次情報で確かめたもの（2026年12月確認）。
// 保険料率は3〜4月に年度が変わるので、決まったらこのファイルを直す。

/** 所得税・住民税の対象年（西暦） */
export const TAX_YEAR = 2027;

/**
 * 確定申告・源泉徴収票・ワンストップ特例のページが扱う年分（西暦）。1〜3月に申告するのは前の年の分なので、TAX_YEAR と分ける。
 * 申告のページの期限（曜日）と一緒に、秋に次の年分へ進める
 */
export const FILING_YEAR = 2026;

/** 所得税・住民税の対象年。所得税は令和9年分、住民税はその所得にかかる令和10年度分 */
export const TAX_YEAR_LABEL = `${TAX_YEAR}年（令和${TAX_YEAR - 2018}年）`;

/**
 * 給与所得控除（令和8・9年分）。財務省「令和8年度税制改正」、TKC 事務所通信 令和8年分の改正表。
 * 最低保障額は 65万円 → 69万円（物価連動）＋5万円（令和8・9年分の特例）＝ 74万円。
 */
export const SALARY_DEDUCTION = {
  minimum: 740_000,
  minimumUntil: 2_200_000,
  max: 1_950_000,
} as const;

/**
 * 所得税の基礎控除（令和8・9年分）。合計所得金額で決まる。
 * 本則 62万円、合計所得 489万円以下は 42万円、655万円以下は 5万円の上乗せ。
 */
export const BASIC_DEDUCTION_INCOME_TAX: readonly { upTo: number; amount: number }[] = [
  { upTo: 4_890_000, amount: 1_040_000 },
  { upTo: 6_550_000, amount: 670_000 },
  { upTo: 23_500_000, amount: 620_000 },
  { upTo: 24_000_000, amount: 480_000 },
  { upTo: 24_500_000, amount: 320_000 },
  { upTo: 25_000_000, amount: 160_000 },
  { upTo: Number.POSITIVE_INFINITY, amount: 0 },
];

/** 所得税の速算表（国税庁 No.2260。令和9年分も同じ） */
export const INCOME_TAX_BRACKETS: readonly { upTo: number; rate: number; deduction: number }[] = [
  { upTo: 1_949_000, rate: 0.05, deduction: 0 },
  { upTo: 3_299_000, rate: 0.1, deduction: 97_500 },
  { upTo: 6_949_000, rate: 0.2, deduction: 427_500 },
  { upTo: 8_999_000, rate: 0.23, deduction: 636_000 },
  { upTo: 17_999_000, rate: 0.33, deduction: 1_536_000 },
  { upTo: 39_999_000, rate: 0.4, deduction: 2_796_000 },
  { upTo: Number.POSITIVE_INFINITY, rate: 0.45, deduction: 4_796_000 },
];

/** 基準所得税額に足す 2.1%。2027年分からは防衛特別所得税 1% と復興特別所得税 1.1% の合計（2026年分までは復興特別所得税だけで 2.1%） */
export const RECONSTRUCTION_TAX_RATE = 0.021;

/**
 * 住民税（標準税率）。基礎控除は 43万円のまま（令和7・8年度の改正は所得税のみ）。
 * 均等割は 市町村 3,000円＋道府県 1,000円、国税の森林環境税 1,000円を一緒に納める。
 * 単身者の非課税限度は合計所得 45万円（1級地）。自治体の超過課税は考えない。
 */
export const RESIDENT_TAX = {
  basicDeduction: 430_000,
  cityRate: 0.06,
  prefRate: 0.04,
  // 調整控除：所得税と住民税の基礎控除の差 5万円 × 市3%・県2%
  cityAdjustment: 1_500,
  prefAdjustment: 1_000,
  perCapita: 5_000,
  exemptIncomeLimit: 450_000,
} as const;

/** 住民税の基礎控除（合計所得 2,400万円を超えると減る）。総務省・各自治体の案内 */
export const BASIC_DEDUCTION_RESIDENT_TAX: readonly { upTo: number; amount: number }[] = [
  { upTo: 24_000_000, amount: 430_000 },
  { upTo: 24_500_000, amount: 290_000 },
  { upTo: 25_000_000, amount: 150_000 },
  { upTo: Number.POSITIVE_INFINITY, amount: 0 },
];

/**
 * 住民税の非課税限度（1級地＝東京23区・政令市など。2級地・3級地はこれより少し低い）。
 *   均等割：35万円 ×（本人＋同一生計配偶者＋扶養親族）＋10万円＋（配偶者・扶養親族がいれば 21万円）
 *   所得割：35万円 ×（同上）＋10万円＋（同上なら 32万円）
 * 障害者・寡婦・ひとり親で合計所得 135万円以下の人は、どちらもかからない
 */
export const RESIDENT_EXEMPT = {
  perPerson: 350_000,
  base: 100_000,
  perCapitaAddition: 210_000,
  incomeAddition: 320_000,
  specialStatusLimit: 1_350_000,
} as const;

/**
 * 人的控除（所得税・住民税）。国税庁タックスアンサー、各自治体の「人的控除額の差」（令和9年分・令和10年度分）。
 * diff は住民税の調整控除に使う「人的控除額の差」
 */
export const PERSONAL_DEDUCTIONS = {
  dependentGeneral: { incomeTax: 380_000, residentTax: 330_000, diff: 50_000 },
  dependentSpecific: { incomeTax: 630_000, residentTax: 450_000, diff: 180_000 },
  dependentElderly: { incomeTax: 480_000, residentTax: 380_000, diff: 100_000 },
  dependentElderlyLiving: { incomeTax: 580_000, residentTax: 450_000, diff: 130_000 },
  disability: { incomeTax: 270_000, residentTax: 260_000, diff: 10_000 },
  disabilitySpecial: { incomeTax: 400_000, residentTax: 300_000, diff: 100_000 },
  widow: { incomeTax: 270_000, residentTax: 260_000, diff: 10_000 },
  /** ひとり親（所得税は令和9年分から 38万円、住民税は令和10年度分から 33万円。財務省「令和8年度税制改正の大綱」） */
  singleParentMother: { incomeTax: 380_000, residentTax: 330_000, diff: 50_000 },
  singleParentFather: { incomeTax: 380_000, residentTax: 330_000, diff: 10_000 },
  workingStudent: { incomeTax: 270_000, residentTax: 260_000, diff: 10_000 },
} as const;

/** 寡婦・ひとり親控除の本人の所得要件（合計所得 500万円以下）、勤労学生（令和8・9年分 89万円以下） */
export const STATUS_INCOME_LIMIT = { widowOrSingleParent: 5_000_000, workingStudent: 890_000 } as const;

/**
 * 配偶者控除・配偶者特別控除（令和9年分の所得税、令和10年度分の住民税）。国税庁 No.1191・No.1195、神戸市の一覧表。
 * 本人の合計所得で列（900万円以下／950万円以下／1,000万円以下）、配偶者の合計所得で行が決まる。
 * 配偶者控除は配偶者の合計所得 62万円以下、配偶者特別控除は 62万円超 133万円以下
 */
export const SPOUSE_DEDUCTION = {
  spouseIncomeLimit: 620_000,
  specialLimit: 1_330_000,
  ownerIncomeLimits: [9_000_000, 9_500_000, 10_000_000],
  general: { incomeTax: [380_000, 260_000, 130_000], residentTax: [330_000, 220_000, 110_000], diff: [50_000, 40_000, 20_000] },
  elderly: { incomeTax: [480_000, 320_000, 160_000], residentTax: [380_000, 260_000, 130_000], diff: [100_000, 60_000, 30_000] },
  /** 配偶者特別控除。[配偶者の合計所得の上限, 所得税（3列）, 住民税（3列）]。人的控除額の差はない */
  special: [
    [950_000, [380_000, 260_000, 130_000], [330_000, 220_000, 110_000]],
    [1_000_000, [360_000, 240_000, 120_000], [330_000, 220_000, 110_000]],
    [1_050_000, [310_000, 210_000, 110_000], [310_000, 210_000, 110_000]],
    [1_100_000, [260_000, 180_000, 90_000], [260_000, 180_000, 90_000]],
    [1_150_000, [210_000, 140_000, 70_000], [210_000, 140_000, 70_000]],
    [1_200_000, [160_000, 110_000, 60_000], [160_000, 110_000, 60_000]],
    [1_250_000, [110_000, 80_000, 40_000], [110_000, 80_000, 40_000]],
    [1_300_000, [60_000, 40_000, 20_000], [60_000, 40_000, 20_000]],
    [1_330_000, [30_000, 20_000, 10_000], [30_000, 20_000, 10_000]],
  ] as const,
} as const;

/** 所得金額調整控除（子ども・特別障害者等がいる人）。給与収入 850万円超の部分の 10%、上限 15万円 */
export const INCOME_ADJUSTMENT = { threshold: 8_500_000, cap: 10_000_000, rate: 0.1 } as const;

/**
 * 月々の源泉徴収税額（月額表 甲欄）の電算機計算の特例（令和8年分）。国税庁「月額表の甲欄を適用する給与等に対する
 * 源泉徴収税額の電算機計算の特例」。1年分の税額は年末調整で精算されるので、手取りの年額にはこちらは使わない
 */
export const WITHHOLDING_2026 = {
  salaryDeduction: [
    { upTo: 158_333, fixed: 54_167, rate: 0, plus: 0 },
    { upTo: 299_999, fixed: 0, rate: 0.3, plus: 6_667 },
    { upTo: 549_999, fixed: 0, rate: 0.2, plus: 36_667 },
    { upTo: 708_330, fixed: 0, rate: 0.1, plus: 91_667 },
    { upTo: Number.POSITIVE_INFINITY, fixed: 162_500, rate: 0, plus: 0 },
  ],
  perDependent: 31_667,
  basic: [
    { upTo: 2_120_833, amount: 48_334 },
    { upTo: 2_162_499, amount: 40_000 },
    { upTo: 2_204_166, amount: 26_667 },
    { upTo: 2_245_833, amount: 13_334 },
    { upTo: Number.POSITIVE_INFINITY, amount: 0 },
  ],
  brackets: [
    { upTo: 162_500, rate: 0.05105, minus: 0 },
    { upTo: 275_000, rate: 0.1021, minus: 8_296 },
    { upTo: 579_166, rate: 0.2042, minus: 36_374 },
    { upTo: 750_000, rate: 0.23483, minus: 54_113 },
    { upTo: 1_500_000, rate: 0.33693, minus: 130_688 },
    { upTo: 3_333_333, rate: 0.4084, minus: 237_893 },
    { upTo: Number.POSITIVE_INFINITY, rate: 0.45945, minus: 408_061 },
  ],
} as const;

/**
 * 月々の源泉徴収税額の電算機計算の特例（令和9年分以降）。国税庁「令和9年分 源泉徴収税額表」denshi_01。
 * 基礎控除・給与所得控除の引き上げが月々の天引きに入る。税率の表と扶養1人あたりの額は令和8年分と同じ
 * （防衛特別所得税 1%＋復興特別所得税 1.1% で、合計 2.1% は変わらない）
 */
export const WITHHOLDING_2027 = {
  ...WITHHOLDING_2026,
  salaryDeduction: [{ upTo: 169_444, fixed: 57_500, rate: 0, plus: 0 }, ...WITHHOLDING_2026.salaryDeduction.slice(1)],
  basic: [{ upTo: 2_120_833, amount: 51_667 }, ...WITHHOLDING_2026.basic.slice(1)],
} as const;

/**
 * 協会けんぽ 都道府県単位の健康保険料率（令和8年3月分から）。全国健康保険協会「令和8年度保険料率」。
 * 介護保険料率（40〜64歳）は全国一律 1.62%、子ども・子育て支援金率は全国一律 0.23%（令和8年4月分から）。
 */
export const HEALTH_INSURANCE_RATES = {
  北海道: 0.1028, 青森県: 0.0985, 岩手県: 0.0951, 宮城県: 0.101, 秋田県: 0.1001, 山形県: 0.0975,
  福島県: 0.095, 茨城県: 0.0952, 栃木県: 0.0982, 群馬県: 0.0968, 埼玉県: 0.0967, 千葉県: 0.0973,
  東京都: 0.0985, 神奈川県: 0.0992, 新潟県: 0.0921, 富山県: 0.0959, 石川県: 0.097, 福井県: 0.0971,
  山梨県: 0.0955, 長野県: 0.0963, 岐阜県: 0.098, 静岡県: 0.0961, 愛知県: 0.0993, 三重県: 0.0977,
  滋賀県: 0.0988, 京都府: 0.0989, 大阪府: 0.1013, 兵庫県: 0.1012, 奈良県: 0.0991, 和歌山県: 0.1006,
  鳥取県: 0.0986, 島根県: 0.0994, 岡山県: 0.1005, 広島県: 0.0978, 山口県: 0.1015, 徳島県: 0.1024,
  香川県: 0.1002, 愛媛県: 0.0998, 高知県: 0.1005, 福岡県: 0.1011, 佐賀県: 0.1055, 長崎県: 0.1006,
  熊本県: 0.1008, 大分県: 0.1008, 宮崎県: 0.0977, 鹿児島県: 0.1013, 沖縄県: 0.0944,
} as const;

export type Prefecture = keyof typeof HEALTH_INSURANCE_RATES;
export const PREFECTURES = Object.keys(HEALTH_INSURANCE_RATES) as Prefecture[];

export const CARE_INSURANCE_RATE = 0.0162;
export const CHILD_SUPPORT_RATE = 0.0023;

/** 厚生年金保険料率 18.3%（平成29年9月分から固定）。日本年金機構 */
export const PENSION_RATE = 0.183;

/** 子ども・子育て拠出金率 0.36%（事業主のみ。厚生年金の標準報酬に掛ける）。日本年金機構、令和8年度も同率 */
export const CHILD_CONTRIBUTION_RATE = 0.0036;

/** 雇用保険料率（令和8年4月〜令和9年3月）。厚生労働省「令和8年度 雇用保険料率のご案内」 */
export const EMPLOYMENT_INSURANCE_BY_INDUSTRY = {
  general: { employee: 0.005, employer: 0.0085 },
  agriculture: { employee: 0.006, employer: 0.0095 },
  construction: { employee: 0.006, employer: 0.0105 },
} as const;
export type Industry = keyof typeof EMPLOYMENT_INSURANCE_BY_INDUSTRY;

/** 通勤手当の非課税限度額（月額。電車・バスなどの交通機関を使う場合） */
export const COMMUTING_TAX_FREE_MONTHLY = 150_000;

/** 労災保険率（94 その他の各種事業。令和6年4月改定、令和8年度も同率）。全額事業主負担 */
export const WORKERS_COMP_RATE = 0.003;

/** 賞与の保険料の上限。健康保険系は年度の累計 573万円、厚生年金は 1回 150万円 */
export const BONUS_CAP = { healthAnnual: 5_730_000, pensionPerPayment: 1_500_000 } as const;

/** 賞与は夏と冬の 2回に等分して支給されると仮定する */
export const BONUS_PAYMENTS_PER_YEAR = 2;

/**
 * 標準報酬月額の等級表（健康保険 1〜50等級）。[報酬月額の下限, 標準報酬月額]。
 * 厚生年金は 88,000円（健保4等級）〜 650,000円（同35等級）の範囲で切り詰める。
 */
export const STANDARD_MONTHLY_GRADES: readonly (readonly [number, number])[] = [
  [0, 58_000], [63_000, 68_000], [73_000, 78_000], [83_000, 88_000], [93_000, 98_000],
  [101_000, 104_000], [107_000, 110_000], [114_000, 118_000], [122_000, 126_000], [130_000, 134_000],
  [138_000, 142_000], [146_000, 150_000], [155_000, 160_000], [165_000, 170_000], [175_000, 180_000],
  [185_000, 190_000], [195_000, 200_000], [210_000, 220_000], [230_000, 240_000], [250_000, 260_000],
  [270_000, 280_000], [290_000, 300_000], [310_000, 320_000], [330_000, 340_000], [350_000, 360_000],
  [370_000, 380_000], [395_000, 410_000], [425_000, 440_000], [455_000, 470_000], [485_000, 500_000],
  [515_000, 530_000], [545_000, 560_000], [575_000, 590_000], [605_000, 620_000], [635_000, 650_000],
  [665_000, 680_000], [695_000, 710_000], [730_000, 750_000], [770_000, 790_000], [810_000, 830_000],
  [855_000, 880_000], [905_000, 930_000], [955_000, 980_000], [1_005_000, 1_030_000], [1_055_000, 1_090_000],
  [1_115_000, 1_150_000], [1_175_000, 1_210_000], [1_235_000, 1_270_000], [1_295_000, 1_330_000], [1_355_000, 1_390_000],
];

export const PENSION_STANDARD_RANGE = { min: 88_000, max: 650_000 } as const;

/**
 * 国民年金保険料（令和8年度・月額）。日本年金機構。
 * 20歳以上60歳未満の第1号被保険者（フリーランス・自営業など）が対象。
 */
export const NATIONAL_PENSION_MONTHLY = 17_920;

/**
 * 国民健康保険料（令和8年度・東京23区標準の目安）。
 * 自治体ごとに料率・均等割が異なる。上限額（賦課限度額）は医療67万・支援26万・介護17万・子ども支援3万＝計113万円。
 */
export const NHI_2026 = {
  basicDeduction: 430_000,
  medical: { rate: 0.0751, perPerson: 47_600, cap: 670_000 },
  elderlySupport: { rate: 0.028, perPerson: 17_600, cap: 260_000 },
  care: { rate: 0.0243, perPerson: 17_800, cap: 170_000 },
  // 均等割は全員分 1,800円＋18歳以上分 73円（18歳以下は全額軽減）
  childSupport: { rate: 0.0027, perPerson: 1_873, cap: 30_000 },
} as const;

/** 個人事業税の事業主控除（年間290万円）。青色申告特別控除は差し引かない */
export const BUSINESS_TAX_DEDUCTION = 2_900_000;

/** ふるさと納税の特例控除の上限（住民税）。所得割の 20% と、2027年の寄附からは 193万円の低いほう。総務省「令和8年度地方税制改正（案）について」 */
export const FURUSATO_SPECIAL_CAP = { rate: 0.2, max: 1_930_000 } as const;

/** 住宅ローン控除のうち、所得税から引ききれなかった分を住民税から引くときの上限（課税総所得の 5%、最大 97,500円） */
export const HOUSING_LOAN_RESIDENT_CAP = { rate: 0.05, max: 97_500 } as const;
