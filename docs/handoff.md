# ZEIKIN 引き継ぎ・作業履歴（AIエージェント共通）

> このファイルは Claude Code・Codex・Antigravity など、どの AI エージェントがこのリポジトリを引き継いでも同じ文脈・ルール・最新状況で作業を継続するための単一ソース（Single Source of Truth）です。
> **大きな変更・デプロイ・外部設定を行ったら、このファイルの「現在のステータス」と「優先タスク」を直し、`docs/history.md` に1行足してからマージしてください。**

---

## 1. プロジェクト概要・現在の規模（2027-01-02 時点）

- **収益の方針**: 目標・柱・料金の考え方は、claude.ai のプロジェクト「ZEIKIN」の資料「収益の方針」にある。**このリポジトリは公開なので、目標額・未公開の料金・契約先の情報・広告の提携や審査の状況を書かない**
- **リポジトリ**: `bright-broom/zeikin`（最新コミットは `git log -1 main` で確認する）
- **技術スタック**: React 19 + TypeScript 5.7 + Vite 6 + Vitest + `react-aria-components` + `@icons`（Phosphor。`npm run icons`） + SSG プリレンダ（`scripts/prerender.mjs`）+ Cloudflare Pages + Capacitor iOS
- **ページ数**: **全 529 ページ**（検索の対象は314。OGP 画像 504 枚、`sitemap.xml`、`robots.txt`、`llms.txt`・`llms-full.txt`、`/data/*.csv`、`ads.txt`、`404.html` をビルド時に自動生成）
- **テスト**: 45 テストファイル / 327 テスト（`npm run check` = `npm test && npm run lint && npm run build` が常に全通過すること。GitHub Actions CI `.github/workflows/ci.yml`・`src/architecture.test.ts`・`src/security.test.ts` で自動検証）

---

## 2. 本番インフラ・SEO・計測・収益化ステータス

| 項目 | 状態 | 詳細 |
| --- | --- | --- |
| **本番 URL（プライマリ）** | 稼働中 | `https://zeikin.bright-broom.com/`（2026-12-29 に移転。`bright-broom.com` は XServerドメインで取得し、DNS は Cloudflare。Pages `zeikin-tedori` のカスタムドメイン。期限は2027-12-29で、自動更新） |
| **旧ルートドメイン** | 転送中 | `https://brightbroom.dpdns.org/*` → 新 URL の同じパスとクエリへ 301（2027-01-02 から。Cloudflare のリダイレクトルール「root to zeikin.bright-broom.com」）。Google・Bing の確認ファイルと `/33814f6d7a2f309195ba5dfcee62c84c.txt` は転送しない。WARICA などのサブドメインには影響しない |
| **旧 URL の転送** | 稼働中 | `https://zeikin.brightbroom.dpdns.org/*` → 新 URL の同じパスとクエリへ 301（Cloudflare の `brightbroom.dpdns.org` ゾーンのリダイレクトルール「ZEIKIN to zeikin.bright-broom.com」）。`/embed*`・`/assets/*`・Google の確認ファイル・`/33814f6d7a2f309195ba5dfcee62c84c.txt` は転送しない。消さずに残す。`zeikin-tedori.pages.dev/*` も、2026-12-31 から新 URL の同じパスへ 301（Cloudflare の「一括リダイレクト」のルール「zeikin-tedori.pages.dev to zeikin.bright-broom.com」。消さない。Google が pages.dev を正規 URL に選び、新 URL が登録されないページがあったため） |
| **Cloudflare Pages 本番環境変数** | 設定済み（13種） | `VITE_SITE_URL`, `VITE_CONTACT_EMAIL`, `VITE_CF_ANALYTICS_TOKEN`, `VITE_GA4_ID`, `VITE_ADSENSE_CLIENT`, `VITE_AFF_FURUSATO_URL`（楽天ふるさと納税のリンク10本。空白区切り）, `VITE_AFF_HIGH_REWARD_CARD_URL`（楽天カード）, `VITE_AFF_YAYOI_URL`・`VITE_AFF_HOUSING_LOAN_URL`（モゲチェック）・`VITE_AFF_MATSUI_IDECO_URL`・`VITE_AFF_YAYOI_KIGYO_URL`・`VITE_AFF_FREENANCE_URL`・`VITE_AFF_SUUMO_SURVEY_URL`（いずれも A8.net の広告コード全体。ほかの `VITE_AFF_*` は未設定・公式 URL へ遷移） |
| **Google Search Console** | 移行中 | `https://zeikin.bright-broom.com/` を登録し、`/sitemap.xml` を送信（2026-12-29）。旧サイトから「アドレス変更」を申請済み。旧サイトの登録も残す |
| **Bing Webmaster Tools** | 認証済み・処理中 | `https://zeikin.bright-broom.com/` を登録し、`/sitemap.xml` を送信（2026-12-29）。確認ファイルは `public/BingSiteAuth.xml`（消さない）。旧 URL の登録も残す |
| **IndexNow** | 送信済み | 新 URL の282件を HTTP 200 で受理済み（2026-12-29）（再送信コマンド: `npm run seo:indexnow`、鍵ファイル: `public/8f3b2e7a9c1d4f6a0e5b8c2d7a4f1e9b.txt`） |
| **Google Analytics 4 (GA4)** | 本番稼働中 | プロパティ `ZEIKIN` / 測定 ID `G-5CE5K7H8QZ`（本番 HTML 配信確認済み・PR クリック計測 `public/zk.js` 連携） |
| **Cloudflare Web Analytics** | 本番稼働中 | `brightbroom.dpdns.org` ゾーン RUM + `VITE_CF_ANALYTICS_TOKEN` で稼働中 |
| **A8.net** | 登録済み | 登録サイトに新 URL を追加済み（2026-12-29）。提携先・申請・審査の状況は、このリポジトリが公開のため非公開の `bright-broom/personal-notes` の `data/profile/zeikin-ads.md` に書く |
| **Google AdSense** | 設定済み | 登録サイトは親の `bright-broom.com`（2027-01-02 に旧ドメインから切り替え）。親には確認用の meta タグと `ads.txt` だけを置き、広告のプログラムは読み込まない（`bright-broom/bright-broom-com` の `index.html`・`public/ads.txt`）。ZEIKIN にはコードと `ads.txt` を配信中。審査の状況は非公開の `bright-broom/personal-notes` の `data/profile/zeikin-ads.md` に書く。下の厳守事項を守る |

### AdSense 審査通過までの厳守事項（重要）
- `VITE_ADSENSE_CLIENT`（AdSense タグと `ads.txt` 自動生成）を消さない・壊さない。
- 親の `https://bright-broom.com/` の meta タグ `google-adsense-account` と `ads.txt` を消さない。
- `https://brightbroom.dpdns.org/` の 301 を 200 に戻さない（同じ中身が2つの URL で開くと、複製とみなされるため）。
- 過剰な広告枠・ポップアップ・煽り表現を追加しない（UI/UX 改善・ツール/解説追加・自然な PR リンク差し替えは OK）。
- 審査通過（`準備完了`）後は、運営者に報告してから、必要に応じて `VITE_ADSENSE_SLOT` を設定する。広告枠は勝手に増やさない。

---

## 3. 主要機能・コンテンツ構成（529 ページ）

- **ページの組み立て**: トップ（入口）→ 9つの分野 → テーマ → くわしいページ。地図は `src/site/tree.ts`、分野のページは `areas.tsx`、長いページを分ける処理は `split.tsx`、図は `figures.tsx`、各ページの本文は `src/site/content/` 配下にドメイン別分割（`content.tsx` がファサード）。決まりは `docs/design.md`「入口から順にたどる作り」
- **スタイル・計算機の分割構成**: CSS は `src/styles/` 配下に 11 分割（頭は `header.css`、文字組みと余白は `rhythm.css`、配色は `color.css`（値は `base.css`、根拠は `docs/design.md`「色の根拠」）、アイコンは `icons.css`、フッターは `footer.css`、入口と移動は `signs.css`）（`app.css` が `@import` で読み込み順を管理）、各種税金計算ロジックは `src/domain/taxes/`（`consumption-gift.ts`・`property-car.ts`・`income-asset.ts` 等）、計算機 UI は `src/features/tax-calculators/components/tools/` にカテゴリ別分割
- **給与明細の計算機**: `/keisan/`（以前はトップ）

- **給与・フリーランス手取り計算機**: 月給54・年収27・手取り逆算33・47都道府県別・家族構成別10・時給別15・ボーナス別18・副業/確定申告/青色申告21・ふるさと納税年収別28・法人化・新卒・年収の壁
- **日本のすべての税金一覧**: `/zeikin/`（入口）、`/zeikin/ichiran/`（全53法定税目の絞り込み検索）、かかるもの別4ページ＋ 個別 53 税目詳細ページ `/zeikin/{slug}/`。所得税・法人税・酒税・たばこ税は税率表と計算例つき（`content.tsx` の `TAX_GUIDES`）。住民税のまとめは `/zeikin/juminzei/`
- **18 種の個別税金シミュレーター**: 消費税・贈与税・相続税・印紙税・自動車税・固定資産税・退職金・株/新NISA・住宅ローン控除・不動産取得税・登録免許税・仮想通貨・医療費控除・確定申告30秒判定・iDeCo累計節税（職業別5ページ含む）・転職手取りアップ・税金クレカ納付損益
- **手取りから考える住宅ローン**: `/tedori/jutaku-yosan/`（`src/domain/taxes/homeBudget.ts`。金利は仮の2%。「年収から」と「毎月の返済から」を切り替えられる。契約先のサイトにも `home-budget` で置ける）
- **働く人のお金**: `/kyuyo/` の下の9ページ（`src/site/content/hataraku.tsx`）。失業保険・育休手当・傷病手当金・出産手当金・残業代は計算機つき（計算は `src/domain/benefits.ts`）。退職後の保険と住民税、標準報酬月額の表、給与明細の見方、平均年収。困っている人が読むので PR を出さない。月給・年収の全ページに出る「時給・家賃と、休んだとき・辞めたときの額」は `src/site/extra-amounts.tsx`
- **申告・年金・医療費・国民健康保険**: 11ページ（`src/site/content/kurashi.tsx`。計算は `src/domain/household.ts`）。`/shinkoku/` の還付申告・申告を忘れたとき・年金の手取り・配偶者控除の早見表・学生のアルバイト・フリマ・控除で戻る額、`/kyuyo/` の高額療養費・在職老齢年金、`/jigyo/` の国民健康保険料・インボイスの特例。計算機は5つ
- **確定申告書の記入例**: `src/site/extra-filing.tsx`（医療費控除・住宅ローン控除1年目・副業・フリマ・年の途中の退職）。額は `src/domain/return-lines.ts`。欄の番号は国税庁の「令和8年分以降用」の様式で確かめた。`FILING_YEAR` を切り替えるときは、様式の番号と手引きの URL を確かめ直す
- **都道府県別の手取りランキング**: `/tedori/prefecture/`（`areas.tsx` の `prefecturePage`、CSV は `data-files.ts` の `prefectureRanking`）。健康保険料率（`rates.ts`）を直すと、順位と文の数字も変わる。文の年度と出典の URL は手で直す
- **年収の順位チェック**: `/kyuyo/heikin-nenshu/`（`SalaryRankTool.tsx`。計算と統計の値は `src/domain/income-rank.ts` で、毎年9月末にここだけ直す）。100人の列で位置を見せ、順位だけを共有できる（年収の額は共有の文に入れない。`platform/index.ts` の `shareResult`）。`#n=500` を付けると、その年収で始まる
- **給与明細の答え合わせ**: `/kyuyo/meisai/`（`PayslipTool.tsx`。判定は `src/domain/payslip-check.ts`）。厚生年金の額から標準報酬月額を逆に求め、健康保険・雇用保険・所得税を確かめる。合わない項目は「間違い」と言い切らず、考えられる理由を出す。所得税の判定の幅は、国税庁の令和9年分の月額表の全行で確かめた（誤判定0件）。料率や税額表が変わったら、はじめの例 `PAYSLIP_EXAMPLE` と、年の選択肢・「2026年度の料率」の文も直す
- **前からあるページから新しいページへの案内**: `src/site/extra.tsx` の `RELATED`
- **検索の言葉に合わせた題名**: `src/site/titles.ts`。税目などの題名はここで決まる。題名に書いた数字は、税率を変えたら一緒に直す
- **2人の生活費の分け方**: `/tedori/seikatsuhi/`（`src/site/content/seikatsuhi.tsx`）。割り勘アプリ WARICA（同じ運営者）への案内を含む。アフィリエイトではないので PR 枠は使わず、運営者が同じことを文で書く
- **フリーランスと会社員の違い**: `/jigyo/chigai/`（9ページ。`src/site/content/freelance-diff.tsx`）。税金・保険・給付・経費・契約・信用・必要な売上・手続き。金額は計算の関数から出す
- **家を買う・売る・借りる**: `/sumai/nagare/`・`/sumai/hiyo/`・`/sumai/iji/`・`/sumai/uru/`・`/sumai/chintai/`（11ページ。`src/site/content/sumai.tsx`）。家探し・査定サイトの比較は `/hikaku/fudosan/`
- **車の税金と保険**: `/kuruma/`（20ページ。税金は `src/site/content/kuruma.tsx`、保険は `kuruma-hoken.tsx`）。税額・自賠責保険料・等級の数字は `src/domain/taxes/car-costs.ts` と `property-car.ts`。自動車保険の比較の PR 枠は `/kuruma/hoken/hokenryo/` に1つだけ
- **短いページへの説明の追加**: `src/site/extra.tsx`（分野の入口や手続き）と `src/site/extra-taxes.tsx`（税目ごとの「使う量ごとの額」）。パスを書くと、よくある質問の前に入る。税率を変えたら `details.ts` と `extra-taxes.tsx` を一緒に直す
- **2027年度の税制改正（案）**: `/zeikin/kaisei-2027/`（`src/site/content/kaisei-2027.tsx`）。車の税金は書かず、`/kuruma/2028/` へのリンクだけにする
- **金利**: `/kinri/`・`/kinri/ginko/`（全国の銀行の預金金利）・`/kinri/risoku/`（利息の計算機）・`/kinri/jutaku-loan/`。数字は `src/domain/banks/` の `banks.ts`（銀行ごとの値・時点・出典）と `rates.ts`（政策金利・国債・フラット35・延滞税など）
- **AI の検索への対応**：一問一答 `/shitsumon/`、運営と編集の方針 `/unei/`、最終更新日、構造化データ、CSV、llms.txt。仕組みと守ることは `docs/seo.md`「AI の検索」。`npm run build` が書き直す `scripts/page-dates.json` は、変更と一緒にコミットする
- **サイト内検索と移動**: `public/site.js`（検索、下のメニュー、画面の切り替え）、`src/site/search-index.tsx`（`/search.json`）、`src/site/pageIcon.ts`（ページの絵）。`site.js` を変えたら、`entry-server.tsx` と `prerender.mjs` の `?v=` を上げる。決まりは `docs/design.md` の「案内表示の見直し」
- **状況別ナビ**: `/navi/`（会社を辞めた・副業・家・子ども・医療費・家族が亡くなった）。質問に答えると、確かめることが期限つきで出る。文はすべて `src/features/situation-guide/situations.ts` に先に書く（AI にその場で答えさせない。税額や申告の要否の個別の判断もしない）。`/navi/#taishoku` のように状況の id を付けると、その質問から始まる（トップの「こんなとき、どうする」が使う）。期限や額の決まりが変わったら、この文も直す
- **条件別節税診断**: `/shindan/`（働き方・年収帯・目的の3問で優先項目とPR・計算機へ誘導）
- **高 CVR サービス比較ページ（8本＋ハブ）**: `/hikaku/`・`kaikei`・`furusato`・`shoken`・`card`・`fp`・`tenshoku`・`housing-loan`・`crypto`
- **外国語の計算機**: `src/features/world-tools/`。手取り（`/en/`・`/zh/`・`/ko/`・`/vi/`・`/pt/` と金額別。`pay-text.ts`）と、脱退一時金（`refund-text.ts`）。ページには `world` で置く。画面に日本語が残らないことをテストで確かめる
- **脱退一時金**: `/kyuyo/dattai-ichijikin/`・`/en/pension-refund/`・`/zh/nenkin/`・`/vi/nenkin/`・`/pt/nenkin/`（`src/site/content/pension-refund.tsx`。計算は `src/domain/pension-refund.ts`）。毎年4月に国民年金の額（`NATIONAL_REFUND_UNIT`）と年度の選択肢を足す。上限が8年になる改正の施行日が決まったら、5つの言語の文と計算を直す
- **多言語対応（6言語 `hreflang`）**: 日本語・英語（`/en/`）・中国語（`/zh/`）・韓国語（`/ko/`）・ベトナム語（`/vi/`）・ポルトガル語（`/pt/`）

---

## 4. 作業履歴

終わった作業は `docs/history.md` に分けた（過去の経緯を調べるときだけ読む）。作業を終えたら、履歴はそちらに1行足し、この文書は「いまの状態」と「次のタスク」だけを直す。

---

## 5. 次に進めるべき優先タスク（バックログ）

0. **受託と月額契約**
   - `/seisaku/`（制作のご相談）：公開済み。相談は Google フォームで受け、回答は運営者にメールで届く。料金は税別で、計算ツール15万円から、業務用Webアプリ30万円から（2026-12-24 に運営者が承認）。ホームページは「紬」の料金（`bright-broom/tsumugi` の `src/content/prices.ts`）と合わせる。
   - 計算機の設置（契約先のサイトに置く）：`/keisanki-setchi/` で公開済み（2026-12-24 に運営者が料金と利用条件を承認）。申し込みは `/seisaku/` と同じフォームで受ける。請求書の送付と入金の確認は運営者が行う。料金や利用条件を変えるときは、運営者の承認を取り、契約中の相手に2か月前までに知らせる。
   - **計算機の設置の使い方**：Cloudflare Pages の本番の環境変数 `EMBED_CLIENTS` に、契約先の JSON の配列（`src/site/embeds.ts` の `EmbedClient`）を入れて再デプロイする。契約先には `<script async src="https://zeikin.bright-broom.com/embed.js" data-calc="番号/計算機"></script>` を渡す。`hosts` に入れたサイトにだけ表示される。広告・解析は入らない。`until`（試用の最終日）の翌日から自動で消える。契約が終わったら配列から外して再デプロイする（契約先のページに枠は残らない）。見本は `/embed/demo/housing-loan/`。

0. **ドメイン移転の残り**（2026-12-29 に `zeikin.bright-broom.com` へ移転）
   - A8.net の「広告掲載URL管理」：掲載中の広告について、広告が出ている検索対象のページを新 URL で登録済み（2026-12-29）。画面は `https://media-console.a8.net/ad-site-url-manager/detail?programId=プログラムID` を直接開けば、同じタブで操作できる。登録サイトへの新 URL の追加も、A8.net（副サイト）・楽天（3位）とも完了。旧 URL の登録は消さない。
   - AdSense：登録サイトの切り替えと旧ルートドメインの転送は、2027-01-02 に完了。
   - 貼ったリンクの差し替え：GA4 のデータ ストリームの URL、note の12本、Zenn の記事、GitHub の「About」は完了（2027-01-02 に確認）。残りは Qiita の記事だけ（編集リクエストを送信済み。持ち主の `@brightbroom` でログインして採用する）。旧リンクも転送で開ける。

1. **ASP アフィリエイト提携＆計測 URL 設定**（`docs/monetization.md` 参照）
   - 楽天アフィリエイト：稼働中（`VITE_AFF_FURUSATO_URL`）。リンクを載せるサイトを増やすときは、楽天の「サイト情報の登録」にも追加する。
   - A8.net：承認されたら、広告コードを `docs/monetization.md` の環境変数に入れる（入れ方は同じ文書の3）。申請中の広告と、どの環境変数に入れるかの一覧は非公開の `bright-broom/personal-notes` の `data/profile/zeikin-ads.md`。掲載後は A8.net の「広告掲載URL管理」に掲載ページを登録する。
   - SUUMO購入者アンケート：2027年3月17日以後に、次の回の応募要項を確かめて `src/site/content/sumai.tsx` の期限と条件を直す（直すまでは枠が出ない）。
   - 独自の掲載基準がある広告は、基準を運営者が読んで承認してから申請する。
   - 広告主ごとの掲載ルール（アデコ・松井証券・三菱UFJ eスマート証券・タックスナップ・モゲチェックなど）は `docs/monetization.md` の3にある。広告枠や比較ページを直す前に読む。
   - 問い合わせ先（`VITE_CONTACT_EMAIL`）：2026-12-27 に本番へ設定済み。サポートページに出る。アドレスはリポジトリに書かない。
   - iPhone アプリ：申請の残りは、実機での書き出し・共有シートの確認と、App Store Connect への登録（`docs/ios.md`）。
   - A8.net / アクセストレード / バリューコマース / 楽天アフィリエイト / Wise 等で発行した URL を Cloudflare Pages 本番環境変数（`VITE_AFF_*`）へ登録して再デプロイ。
2. **AdSense 審査通過後の対応**
   - `bright-broom.com` が `準備完了` になったら、運営者に報告し、必要に応じてディスプレイ広告ユニットを作成して `VITE_ADSENSE_SLOT` に設定。
3. **検索流入・CVR データ分析と改善サイクル**
   - 2026-12-24 の確認：Google の登録0件（17ページが「クロール済み - インデックス未登録」）、検索の表示0回。似た金額別・県別のページを検索の対象から外し、459ページ中239ページに絞った（`src/site/indexing.ts`。考え方は `docs/seo.md`「検索の対象にするページ」）。
   - 有料ドメインへの移転：2026-12-29 に完了。残りは「優先タスク」の「ドメイン移転の残り」。
   - 1〜2週間後に Google Search Console・Bing Webmaster Tools・GA4・Cloudflare Web Analytics の実データを確認し、表示回数が伸びているクエリのタイトル/ディスクリプション改善・新規ロングテールページ追加・PR 導線の AB 改善を実施。
4. **継続的な UI/UX・コンテンツ強化**
   - 計算機の使いやすさ改善、需要の高い追加シミュレーター・解説記事の拡充（`docs/design.md` と `src/design-lint.test.ts` の基準を厳守）。
5. **AI からの流入の確認（毎月。最初は2027年1月下旬）**
   - GA4 の `ai_referral`、Bing Webmaster Tools の AI Performance、Search Console を見る。引用された質問とページを確かめ、答えが足りないページを直す。
   - 日本の税金一覧の `details.ts` は、2027年4月に航空機燃料税（18,000円の予定）・たばこ税・食料品の消費税、2027年度に固定資産税の免税点を見直す。

6. **金利の更新（毎月）**
   - 毎月はじめ：各行の公式ページで `banks.ts` の値・`asOf`・`BANKS_CHECKED` を直し、`rates.ts` の国債・フラット35・住宅ローン・日銀の平均とプライムレートを直す。`pages.ts` の `KINRI_MONTH` と、金利のページの文中の数字も見直す。
   - **金利のページは、2026-12-24 に4ページから分かれた**。定期の作業の指示に「金利の4ページ」「`content.tsx` の `KINRI_MONTH`」とあるときは、`/kinri/` で始まる全ページと `pages.ts` の `KINRI_MONTH` に読み替える。表の数字は `banks.ts` と `rates.ts` から全ページに出る。文に直接書いた数字と日付は、`src/site/content/kinri.tsx`（以前の `content.tsx` から分かれた）と計算機のヒント（`src/features/tax-calculators/components/tools/AssetInvestTools.tsx`）のほか、`split.tsx` の `/kinri/` の各ページ（`seisaku/`・`yotei/`・`nozei/` など）の `title`・`description`・`lead` と、`figures.tsx` の `PolicyChart` の説明にもある。`content/kinri.tsx` の見出しの言葉を変えたら `split.tsx` の `sections` も合わせる（合わないとビルドが止まる）。公開後は `sitemap.xml` にある `/kinri/` の全ページが200で開くことを確かめる。
   - 2027年1月〜2月は多くの銀行が普通預金を0.60%に上げる（`next` に発表済みの日付がある。その日以後にサイトを書き出すと、自動で新しい金利に切り替わる。mainへのマージがないと書き出されないので、1月1日・4日・8日、2月1日・8日の後に一度公開し直す）。日本銀行の次の会合は1月21・22日。
   - 公式ページの数字を確かめられなかった銀行は `null`（画面では「公式で確認」）。比較サイトの数字で埋めない。モゲチェックの広告は、特定の銀行の金利と並べない。

7. **制度改正への追随（未対応）**
   - **毎年8月1日**：雇用保険の上限額（`src/domain/benefits.ts` の賃金日額・育休の賃金月額・上乗せの上限）と、`hataraku.tsx` に直接書いた上限額（7,450円など）を直す。毎年3〜4月は、協会けんぽの平均（32万円）と任意継続の上限。毎年9月末は、国税庁の平均給与（`income-rank.ts` と、`hataraku.tsx` の `CLASSES`・題名の「2026年発表」）。
   - **`household.ts` と `kurashi.tsx` の見直し**：毎年4月に在職老齢年金の基準額（65万円）・国民健康保険の料率と軽減の基準・介護保険料の基準額（2027年度から第10期）、2027年8月に高額療養費（`CARE_LIMITS_2026` を `CARE_LIMITS_2027` に切り替える）、秋に「2026年分」の期限と加算税・延滞税の年を次の年分へ。
   - 会社都合の失業保険の日数の特例（一部の離職者）は、2027年3月31日までの離職が対象。延長されるか確かめる。
   - 2027年1月中旬：就業者負担軽減支援金の正式な額と、内閣府の計算ツール（https://futankeigen-shienkin.go.jp/ ）が出たら、`shienkin.ts` の数字と `/shienkin/` の「決まっていることと、まだ案のこと」を直す。
   - 2027年2〜3月：協会けんぽの料率、子ども・子育て支援金率、雇用保険料率が決まったら `rates.ts` と `/2027/` の表・FAQ を更新する。
   - **年分の切り替え**：計算と給料のページは `TAX_YEAR`（2027）、確定申告・源泉徴収票・医療費控除・ワンストップ特例のページは `FILING_YEAR`（2026）を見る。2027年の秋に、`FILING_YEAR` を2027にし、`filing.tsx`・`split.tsx`・`qa.ts`・`FilingWorkTools.tsx` とワンストップ特例のページに直接書いた期限（曜日つき）を2028年の暦に直す。2027年末に `TAX_YEAR` を2028にする（基礎控除と給与所得控除の上乗せの特例は2027年分までなので、金額も直す）。
   - 2027年12月：`/hikaku/furusato/` の年末の締め切りの表に、楽天ふるさと納税などの2027年末の銀行振込の期間を入れる（いまは2026年末の実績）。
   - 金融商品取引法の改正法の施行日が決まったら、`/tedori/crypto-tax/` と `/hikaku/crypto/` の分離課税の開始時期（いまは「2027年中に施行されれば2028年1月から」）を直す。
   - 2026年12月18日の与党「令和9年度税制改正大綱」：法人税の軽減税率の延長だけ `/zeikin/hojinzei/` に反映済み。住宅資金の贈与、家事代行・ベビーシッター代の控除、海外の親族の扶養控除、ふるさと納税の仲介の費用、交際費は `/zeikin/kaisei-2027/` に「案」として反映済み（`src/site/content/kaisei-2027.tsx`。交際費の1,000万円と1万2,000円は、大綱に始まる日の記載がないので、成立後に足す）。減価償却（少額の資産の基準）などは未反映。大綱は2026年12月25日に閣議決定された（https://www.mof.go.jp/tax_policy/tax_reform/outline/fy2027/20261225taikou.pdf ）。車の税金は `/kuruma/2028/` に「案」として反映済み。法律の成立（例年は3月末）を確かめてから、関係するページを直す。
   - **車のページの見直し**：2027年3月末に `/kuruma/2028/` の「案」の表示、4月に軽自動車税・自動車税の年度と13年の重課の年度、2027年5月にエコカー減税の25%軽減の条件（85%以上）、延滞金の割合（毎年1月）。自賠責保険料は、改定が届け出られたら `car-costs.ts` の表を直す（基準は契約の日ではなく、保険の始まる日）。任意保険の参考純率は毎年6月ごろ。
   - たばこ税は2027年4月、社会保険の36人以上は10月に、`/zeikin/tabakozei/` と `/tedori/nenshu-no-kabe/` を直す。
