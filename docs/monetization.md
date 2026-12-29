# 収益化（アフィリエイト・グローバル展開）ガイド

ZEIKIN の各ページには、ユーザーの計算目的に合わせたコンテキスト型のおすすめ枠（PR）を配置しています。
リンク先は `src/site/affiliates.ts` で一元管理しており、Cloudflare Pages の環境変数を設定するだけで本番のアフィリエイト計測 URL に切り替わります。

## 1. 高単価で相性の良い ASP・案件一覧

| 設置ページ | ジャンル | 主な ASP・提携先 | 報酬目安 | 環境変数キー |
| --- | --- | --- | --- | --- |
| `/`・`/tedori/*` | ネット証券（iDeCo・新NISA） | アクセストレード / A8.net / もしも | 3,000〜15,000円 / 口座開設 | `VITE_AFF_BROKER_URL` / `VITE_AFF_MATSUI_IDECO_URL`（A8.net・iDeCo の枠専用） |
| `/`・`/tedori/*` | ハイクラス転職・年収査定 | バリューコマース / A8.net | 5,000〜20,000円 / 登録・面談 | `VITE_AFF_CAREER_URL` |
| `/tedori/furusato/`・`/` | ふるさと納税ポータル | 楽天アフィリエイト / バリューコマース / A8.net | 寄附額の 1%〜4% | `VITE_AFF_FURUSATO_URL` / `VITE_AFF_SATOFULL_URL` |
| `/freelance/*`・`/tedori/fukugyo/` | クラウド会計（freee・MF） | A8.net / アクセストレード | 1,000〜5,000円 / 無料登録・有料契約 | `VITE_AFF_FREEE_URL` / `VITE_AFF_MF_URL` / `VITE_AFF_TAXNAP_URL`（A8.net） |
| `/freelance/*`・`/zeikin/sozokuzei/` | 税理士紹介（顧問・相続） | A8.net / afb | 5,000〜30,000円 / 相談完了 | `VITE_AFF_ZEIRISHI_URL` / `VITE_AFF_INHERITANCE_URL` |
| `/zeikin/koteishisanzei/`・`/tedori/housing-loan/` | 住宅ローン比較・不動産一括査定 | A8.net / バリューコマース | 5,000〜20,000円 / 診断・査定 | `VITE_AFF_HOUSING_LOAN_URL` / `VITE_AFF_REALESTATE_URL` |
| `/tedori/crypto-tax/`・`/hikaku/crypto/` | 暗号資産損益計算・取引所 | アクセストレード / A8.net | 3,000〜15,000円 / 口座・登録 | `VITE_AFF_CRYPTO_TAX_URL` / `VITE_AFF_CRYPTO_EXCHANGE_URL` |
| `/hikaku/tenshoku/`・`/tedori/tenshoku/` | ハイクラス転職・スカウト | バリューコマース / A8.net | 5,000〜20,000円 / 登録・面談 | `VITE_AFF_CAREER_URL` / `VITE_AFF_RECRUIT_DIRECT_URL` / `VITE_AFF_DODA_URL` / `VITE_AFF_ADECCO_URL`（A8.net・アデコ転職エージェント） |
| `/hikaku/housing-loan/`・`/tedori/housing-loan/` | 住宅ローン比較・銀行 | A8.net / バリューコマース | 5,000〜20,000円 / 診断・実行 | `VITE_AFF_HOUSING_LOAN_URL` / `VITE_AFF_SBI_SHINSEI_URL` / `VITE_AFF_AU_JIBUN_URL` |
| `/hikaku/card/`・`/tedori/tax-card-pay/` | ビジネスカード・高還元カード | A8.net / アクセストレード | 5,000〜15,000円 / 発行 | `VITE_AFF_BIZ_CARD_URL` / `VITE_AFF_HIGH_REWARD_CARD_URL`（旧名 `VITE_AFF_REWARD_CARD_URL` も可） |
| `/hikaku/fp/`・`/tedori/ideco/` | 無料FP相談 | A8.net / afb | 5,000〜15,000円 / 面談完了 | `VITE_AFF_FP_CONSULT_URL`（旧名 `VITE_AFF_FP_URL` も可） |
| アクセス解析（任意） | Cloudflare Web Analytics / GA4 | Cloudflare / Google Analytics 4 | — | `VITE_CF_ANALYTICS_TOKEN` / `VITE_GA4_ID` |
| 広告枠（任意） | Google AdSense（自動＋明示スロット） | Google AdSense | クリック・インプレッション | `VITE_ADSENSE_CLIENT` / `VITE_ADSENSE_SLOT` |
| `/zeikin/jidoshazei-shubetsuwari/`・`/kuruma/hoken/hokenryo/` | 自動車保険一括見積もり | A8.net / アクセストレード | 1,000〜3,000円 / 見積もり | `VITE_AFF_CAR_INSURANCE_URL` |
| `/en/`・`/zh/`・`/ko/`・`/vi/`・`/pt/` | 海外送金（Wise） | Wise Partner Program (Partnerize) | £10〜£50 / 初回送金 | `VITE_AFF_WISE_URL` |
| アクセス解析（任意） | Cloudflare Web Analytics | Cloudflare（無料・Cookie不要） | — | `VITE_CF_ANALYTICS_TOKEN` |
| `/en/*`（英語・海外向け） | 日本の英語求人・移住 | 直接提携 / 各種グローバル ASP | 案件別 | `VITE_AFF_JAPAN_JOBS_URL` |

## 2. 収益化を最大化する5層構造

1. **30秒パーソナライズ節税・手取り診断（`/shindan/`）**：働き方・年収帯・目的の3問に答えるだけで優先アクション TOP3 と直接 PR リンクを提示。
2. **計算直下の動的「次の一手」カード（`NextActionCard`）**：計算結果に応じて「あなたのふるさと納税上限◯◯円」「iDeCo で年◯◯円節税目安」「年商◯◯万円は法人化検討ライン」をリアルタイム表示し、140ページ以上の計算結果直下から高確率で送客。
3. **高CVR 比較ページ（8本＋ハブ）**：`/hikaku/`・`/hikaku/kaikei/`・`/hikaku/furusato/`・`/hikaku/shoken/`・`/hikaku/card/`・`/hikaku/fp/`・`/hikaku/tenshoku/`・`/hikaku/housing-loan/`・`/hikaku/crypto/`。
4. **コンテキスト型 PR 枠（`AffiliateSection` + `tool-pr`）**：全17種の計算機直下および日本語・英語・中国語・韓国語・ベトナム語・ポルトガル語の各ページ下部に配置。
5. **Google AdSense & GA4 / Cloudflare Analytics オプトイン**：`VITE_ADSENSE_CLIENT`・`VITE_ADSENSE_SLOT`・`VITE_GA4_ID`・`VITE_CF_ANALYTICS_TOKEN` を設定するだけで有効化。未設定時は外部スクリプトゼロ。

## 3. 本番反映の手順（Cloudflare Pages）

1. 各 ASP にサイト（`https://zeikin.bright-broom.com/`、移転前の `https://zeikin.brightbroom.dpdns.org/`、 `https://brightbroom.dpdns.org/`）を登録し、提携申請を行う。
2. 発行されたアフィリエイト計測 URL を、Cloudflare Pages の **Settings → Environment variables** に上記キーで登録する。
3. 値が `https://` で始まる URL のサービスは「提携済み」になり、紹介枠・比較表で先に並ぶ。1件だけの枠は、同じ種類（会計・証券・ふるさと納税・暗号資産の損益計算）の提携済みサービスに入れ替わる（`partneredFirst`・`pickOffer`）。このとき「提携があるサービスを先に表示」の注記も自動で出る。
   - **A8.net は URL だけを入れない**。広告コードの文言変更と、リンク部分だけの使用が規約で禁止されている。管理画面の「広告リンク作成」→ 広告タイプ「テキスト」→「通常広告用」のコード（`<a>` と `<img>` の全体）を、改行を除いて1行で同じキーに入れる。`parseA8Code` が読み、`PrAnchor` が文言と計測用画像をそのまま出す。URL だけの値は無視され、公式 URL のままになる。
   - A8.net の会員限定情報（報酬額・成果条件・確定率など）は、サイトにもこのリポジトリにも書かない。
   - A8.net のコードは本番（Production）の環境変数だけに入れる。Preview や iOS アプリは登録外の媒体になるため入れない。
4. 再デプロイすると、全ページの PR 枠のリンク先が自動でアフィリエイト URL に切り替わる。

## 3. 景品表示法（ステマ規制）と信頼性

- すべての紹介枠に「PR」表記を明示し、リンクには `rel="sponsored noopener noreferrer"` を付与しています。
- 計算結果の中立性や見やすさを損なわないよう、計算機本体の中ではなく下部の関連セクションに配置しています。

### 広告主ごとの掲載ルール

- タックスナップ：`/hikaku/kaikei/` に掲載済み。`VITE_AFF_TAXNAP_URL` を入れると、フリーランス向け PR 枠のマネーフォワード（未提携）がタックスナップに替わる。無料期間後に自動で有料になることと、アプリの削除では解約にならないことを必ず書く。料金は公式の料金ページで確認して日付を添える。
- インズウェブ自動車保険一括見積もり（2026-12-26 に運営者の承認を得て申請、審査中。`VITE_AFF_CAR_INSURANCE_URL`）：リスティング広告、アメリカンホーム保険の商品や会社の紹介、提携を認められたサイト以外への掲載が禁止。サイト内（副サイトも含む）に競馬などのギャンブルやアダルトの内容があると提携を解除されるので、公営競技の払戻金の税金などのページは、足す前に運営者に確かめる。
- アデコ転職エージェント：`/hikaku/tenshoku/` に掲載済み。`VITE_AFF_ADECCO_URL` に広告コードを入れると、手取り結果・診断・転職シミュレーターの転職枠もビズリーチ（未提携）からアデコに替わる。サイト内に紹介文がないと成果が否認されるので、比較ページの紹介文を消さない。
- 松井証券 iDeCo：運営者の承諾を得てガイドライン（https://www.matsui.co.jp/utility/rule/stock_affiliate_guideline.pdf）に同意済み。提携は iDeCo だけなので、新NISAの枠には出さない。根拠のない最上級表現、直接の勧誘、税を免れることの示唆、リスク記載が著しく少ない表示が禁止。会社と商品の説明は公式ページの範囲で書き、日付を添える。
- 広告主の掲載ルール：FP・保険相談は「必ず安くなる」などの断定や特典の強調をしない。モゲチェックは、特定の銀行名（推測できる書き方も含む）と限定金利を結び付けて書かない。延滞・多重債務・審査に通らない人を誘導しない。提携は「これから借りる人向け」だけなので、借り換え向けと書かない。根拠のない節税額・節約額は PR 枠の近くに書かない。
- 三菱UFJ eスマート証券：運営者の承諾を得てアフィリエイトガイドライン（https://kabu.com/pdf/affiliate_guideline.pdf）に同意済み。「業界最安」「絶対」「稼げる」などを書かず、元本割れなどのリスクを必ず添える。承認されたら `affiliates.ts` にサービスを追加し、`/hikaku/shoken/` の表に載せる。

### 家・独立・カードの広告（2026-12-25 に枠を作成）

未提携の間は公式サイトへのリンクになる。公式の行き先がないもの（`isShown` が false）は、提携するまで画面に出ない。承認されたら、広告コード全体を環境変数に入れる。

| 載せる場所 | 環境変数（`VITE_AFF_…_URL`） |
| --- | --- |
| `/hikaku/fudosan/`・`/sumai/*`（買う・建てる） | `SUUMO`・`HOMES`・`ATHOME`・`NOMU`・`SUMAI_MADO`・`SUMALALA`・`TERASS` |
| 同（借りる） | `OHEYAGO`・`LEOPALACE`・`VILLAGE_HOUSE` |
| 同（売る） | `SUUMO_SELL`・`SUMALALA_SELL` |
| 同（引っ越し・保険） | `MOVING`・`FIRE_INSURANCE` |
| `/jigyo/chigai/*`（独立） | `YAYOI_KIGYO`・`FREENANCE`・`FASIO_CARD`・`GMO_AOZORA`・`CROWDTECH` |
| `/hikaku/card/` | `EPOS` |

- カードの広告は、事業用を「独立の手続き」（`/jigyo/chigai/tetsuzuki/`）と「ローン・カード・部屋探し」（`/jigyo/chigai/shinyo/`）、ふだん用を `/hikaku/card/` に置く。
- リクルートカード（2026-12-25 に運営者の承認を得て申請、審査中。承認されたら `affiliates.ts` にサービスを足す）：商標での入札、公式と誤認させる表示、似たドメイン、モデルやキャラクターの画像を使わない。ページの上部に広告と表示する。キャンペーンは、公式に書かれた期間と条件のとおりに書く。
- SUUMO購入者アンケート：`/sumai/nagare/` の最後だけに、300×250 のバナー（素材028）で載せる。`VITE_AFF_SUUMO_SURVEY_URL` に広告コード全体を1行で入れると出る。テキスト広告は記号で目立たせる文言だけなので使わない。受付は2027年3月16日まで（公式の応募要項を2026-12-25に確認）で、過ぎた後に書き出すと枠ごと消える。次の回が始まったら、`sumai.tsx` の `SURVEY_UNTIL` と条件の文を応募要項に合わせて直す。検索広告での社名・サービス名の使用と、Instagram からの誘導は禁止。
- LIFULL HOME'S 住まいの窓口・レバテックフリーランス・ITプロパートナーズ（未申請）：独自の掲載基準がある。申請の前に読む。

### 楽天アフィリエイトのリンク（`VITE_AFF_FURUSATO_URL`）

- ガイドライン（https://affiliate.rakuten.co.jp/guideline/rule）で、発行されたリンクの行き先の変更、a タグの属性の追加・変更、テキストリンクの中への画像の追加が禁止されている。変えてよいのは文言だけで、行き先が分かるように書く。
- 管理画面の「URLからリンクを作成」→「テキストのみ」で、行き先ごとに1本ずつ発行し、`href` の値を半角の空白で区切って並べる。先頭は楽天ふるさと納税のトップにする。
- 行き先の一覧は `src/site/affiliates.ts` の `RAKUTEN_BANDS`（寄附額）と `RAKUTEN_GENRES`（ランキング）。発行していない行き先は画面に出ない。増やすときは、発行 → 環境変数に追加 → 一覧に追加の順。
- 楽天カードも同じ管理画面で発行する（`VITE_AFF_HIGH_REWARD_CARD_URL`、行き先は `https://www.rakuten-card.co.jp/`）。税金の支払いは500円につき1ポイントなので、納税で得になるとは書かない。
- 楽天証券・楽天銀行は、このガイドラインの報酬の一覧に載っていない（2026年12月時点）。
- 報酬は楽天キャッシュで支払われる。3か月続けて月3,001円以上になると、銀行振込を申し込める。
- 運営者本人と、生計を同じくする人がこのリンクから寄附するのは禁止。

## 4. 計測（GA4）と広告スロットの初期化

- `VITE_GA4_ID` または `VITE_ADSENSE_CLIENT`＋`VITE_ADSENSE_SLOT` を設定すると、全ページの head に `public/zk.js` が入る（CSP が inline script を禁止しているため自前ドメインの外部ファイル）。
  - `gtag('config', <ID>)` を呼んで GA4 の計測を開始する（gtag.js を読むだけでは計測されない）。
  - ページ内の AdSense 明示スロット（`ins.adsbygoogle`）を `adsbygoogle.push({})` で埋める。
  - `rel` に `sponsored` を含むリンクのクリックを GA4 イベント `affiliate_click` として送る。パラメータは `offer_id`（`AFF_URLS` のキー）・`offer_genre`・`placement`・`link_domain`・`link_text`・`page_path`。
- PR リンクはすべて `<PrAnchor>`（`src/site/PrAnchor.tsx`、属性は `prLink`）で作る。ASP の計測 URL に切り替えると遷移先ドメインでは案件を見分けられないため、`data-offer` が案件を表す。
- GA4 の設定（キーイベント・カスタム ディメンション）と Looker Studio のレポートの作り方は `docs/looker-studio.md`。

## 5. 年収別ふるさと納税上限ページ（`/tedori/furusato/nenshu-{年収}man/`）

- 年収200万〜2,000万円の27ページ。家族構成6パターンの上限目安・返礼品の目安（寄附額の3割）・ポータル4社比較（PR）を掲載。
- 「年収○○万 ふるさと納税 上限」は10〜12月に検索が集中し、寄附額の数％が成果報酬になる高CVRキーワード。

## 6. 確定申告ページ群（`/kakutei-shinkoku/`）

- `/kakutei-shinkoku/`：2026年分の期限（2027年2月16日〜3月15日）・必要な人・副業の所得別の税金・e-Tax の流れ。毎年1月に期限の日付（`KAKUTEI_SCHEDULE`）を翌年分へ更新する。
- `/kakutei-shinkoku/fukugyo-{5〜300}man/`（10ページ）：副業の所得で増える所得税・住民税（`sideJobTax`）、確定申告の要否、本業の年収別の表、青色65万円控除なら。
- `/kakutei-shinkoku/aoiro-{300〜1500}man/`（9ページ）：年商別に白色・青色10万・55万・65万円控除の手取りの差。
- いずれもクラウド会計（freee・マネーフォワード）の PR 枠へ送客する。検索の山は1月〜3月15日。

## 7. ボーナス額別・時給別ページ

- `/tedori/bonus/{10〜200}man/`（17ページ）：賞与1回分の健康保険・厚生年金・雇用保険・所得税（年末調整後、`bonusPayment`）と手取り、40歳以上、月給別の表。送客は新NISA・iDeCo・ふるさと納税（`salary` の PR 枠と `/hikaku/shoken/`）。検索の山は6〜7月と12月。
- `/tedori/jikyu-{1000〜3000}yen/`（15ページ）：働き方別（フルタイム・週30時間・扶養内など）の月収・年収・手取りと、106万・130万・178万円の壁に収まる月の時間。送客は転職（`/hikaku/tenshoku/`・`salary` の PR 枠）。

## 8. iDeCo 職業別ページ（`/tedori/ideco/{kaishain|kigyo-nenkin|koumuin|jieigyo|shufu}/`）

- 職業別の掛金上限（6.2万・6.2万・5.4万・7.5万・2.3万円。2026年12月分から）と、年収（年商）別・掛金別に減る所得税＋住民税（`calculatePay` の `idecoMonthly` で計算）、20年の累計。
- 専業主婦・主夫は節税効果がないことを明記し、新NISA（`/hikaku/shoken/`）へ案内する。送客は `fp` の PR 枠（FP相談・ネット証券）。
- 企業年金のある会社員は、月6.2万円から事業主掛金・DB等の掛金相当額を引いた額が上限。表は上限いっぱいの例。

## 9. ページ別の OGP 画像（`<ページ>/ogp.png`）

- ビルドの最後に `scripts/og.mjs`（satori → resvg）が 1200×630 の PNG を作る（362枚・約10秒）。見た目は `public/og.png` と同じ帳票の形。
- 金額のページ（月給・年収・逆算・都道府県・家族別・フリーランス・ふるさと納税・副業・青色申告・ボーナス・時給・iDeCo）は `PageSpec.og` で見出し・数字・手取り/税金/社会保険の帯を載せる。それ以外はタイトルと説明の1文から作る。
- 書体は同梱の BIZ UDPゴシック。字形のないハングル・簡体字・ベトナム語のページは共通の `/og.png`。
- 手元で急ぐときは `VITE_SKIP_OG=1 npm run build` で画像作りを省ける（本番では省かない）。
- 新しい金額のページを作るときは、`og: { kicker, title, figureLabel, figure, note, bar? }` を書くと SNS で数字が見える。
