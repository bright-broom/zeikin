# ZEIKIN 引き継ぎ・作業履歴（AIエージェント共通）

> このファイルは Claude Code・Codex・Antigravity など、どの AI エージェントがこのリポジトリを引き継いでも同じ文脈・ルール・最新状況で作業を継続するための単一ソース（Single Source of Truth）です。
> **大きな変更・デプロイ・外部設定を行ったら、必ずこのファイルの「現在のステータス」と「作業履歴」を更新してからマージしてください。**

---

## 1. プロジェクト概要・現在の規模（2026-12-23 時点）

- **リポジトリ**: `bright-broom/zeikin`（最新コミットは `git log -1 main` で確認する）
- **技術スタック**: React 19 + TypeScript 5.7 + Vite 6 + Vitest + `react-aria-components` + `lucide-react` + SSG プリレンダ（`scripts/prerender.mjs`）+ Cloudflare Pages + Capacitor iOS
- **ページ数**: **全 390 ページ**（OGP 画像 367 枚、`sitemap.xml`、`robots.txt`、`llms.txt`、`ads.txt`、`404.html` をビルド時に自動生成）
- **テスト**: 22 テストファイル / 180 テスト（`npm test && npm run lint && npm run build` が常に全通過すること）

---

## 2. 本番インフラ・SEO・計測・収益化ステータス

| 項目 | 状態 | 詳細 |
| --- | --- | --- |
| **本番 URL（プライマリ）** | 稼働中 | `https://zeikin.brightbroom.dpdns.org/`（Cloudflare Pages `zeikin-tedori` に CNAME 紐付け・HTTPS 有効） |
| **ルートドメイン** | 稼働中 | `https://brightbroom.dpdns.org/`（AdSense 審査用に Cloudflare Pages へ CNAME 紐付け・HTTP 200 配信） |
| **旧 URL 正規化** | 稼働中 | `https://zeikin-tedori.pages.dev/*` → `https://zeikin.brightbroom.dpdns.org/:splat`（`public/_redirects` で 301 リダイレクト） |
| **Cloudflare Pages 本番環境変数** | 設定済み（7種） | `VITE_SITE_URL`, `VITE_CF_ANALYTICS_TOKEN`, `VITE_GA4_ID`, `VITE_ADSENSE_CLIENT`, `VITE_AFF_FURUSATO_URL`（楽天ふるさと納税のリンク10本。空白区切り）, `VITE_AFF_HIGH_REWARD_CARD_URL`（楽天カード）, `VITE_AFF_YAYOI_URL`（A8.net の広告コード全体。ほかの `VITE_AFF_*` は未設定・公式 URL へ遷移） |
| **Google Search Console** | 認証済み・受理 | `https://zeikin.brightbroom.dpdns.org/` 登録済み、`/sitemap.xml` **成功（385 URL 検出）** |
| **Bing Webmaster Tools** | 認証済み・受理 | `https://zeikin.brightbroom.dpdns.org/` 登録済み、`/sitemap.xml` **成功（385 URL 検出・エラー 0）** |
| **IndexNow** | 送信済み | 全 385 URL を HTTP 200 で受理済み（再送信コマンド: `npm run seo:indexnow`、鍵ファイル: `public/8f3b2e7a9c1d4f6a0e5b8c2d7a4f1e9b.txt`） |
| **Google Analytics 4 (GA4)** | 本番稼働中 | プロパティ `ZEIKIN` / 測定 ID `G-5CE5K7H8QZ`（本番 HTML 配信確認済み・PR クリック計測 `public/zk.js` 連携） |
| **Cloudflare Web Analytics** | 本番稼働中 | `brightbroom.dpdns.org` ゾーン RUM + `VITE_CF_ANALYTICS_TOKEN` で稼働中 |
| **A8.net** | 登録済み | 主サイト `zeikin.brightbroom.dpdns.org`、副サイト `brightbroom.dpdns.org`。提携済み：弥生シリーズ（マネーフォワードは2026-12-31 18:00でプログラム終了のため、12-23に広告コードを外した）。審査中：税理士ドットコム・さとふる・クリプタクト・ほけんNaviせつやくん・保険見直しラボ・モゲチェック借り入れ・三菱UFJ eスマート証券・アデコ転職エージェント・松井証券 iDeCo・タックスナップ（2026-12-23 申請） |
| **Google AdSense** | **審査待ち** | サイト運営者 ID `ca-pub-4004123073679272`、`brightbroom.dpdns.org` でコード確認済み・`ads.txt` 配信済み・お支払いプロファイル送信済み・審査リクエスト提出済み（`準備中 / 審査待ち`） |

### AdSense 審査通過までの厳守事項（重要）
- `VITE_ADSENSE_CLIENT`（AdSense タグと `ads.txt` 自動生成）を消さない・壊さない。
- `https://brightbroom.dpdns.org/` をリダイレクトや 404/500 にしない（HTTP 200 で本体を返し続ける）。
- 過剰な広告枠・ポップアップ・煽り表現を追加しない（UI/UX 改善・ツール/解説追加・自然な PR リンク差し替えは OK）。
- 審査通過（`準備完了`）後、AdSense 管理画面の「サイト → `brightbroom.dpdns.org`」からサブドメイン `zeikin.brightbroom.dpdns.org` を追加し、必要に応じて `VITE_ADSENSE_SLOT` を設定する。

---

## 3. 主要機能・コンテンツ構成（390 ページ）

- **給与・フリーランス手取り計算機**: 月給54・年収27・手取り逆算33・47都道府県別・家族構成別10・時給別15・ボーナス別18・副業/確定申告/青色申告21・ふるさと納税年収別28・法人化・新卒・年収の壁
- **日本のすべての税金一覧**: `/zeikin/`（全52法定税目の絞り込み検索）＋ 個別 52 税目詳細ページ `/zeikin/{slug}/`
- **18 種の個別税金シミュレーター**: 消費税・贈与税・相続税・印紙税・自動車税・固定資産税・退職金・株/新NISA・住宅ローン控除・不動産取得税・登録免許税・仮想通貨・医療費控除・確定申告30秒判定・iDeCo累計節税（職業別5ページ含む）・転職手取りアップ・税金クレカ納付損益
- **条件別節税診断**: `/shindan/`（働き方・年収帯・目的の3問で優先項目とPR・計算機へ誘導）
- **高 CVR サービス比較ページ（8本＋ハブ）**: `/hikaku/`・`kaikei`・`furusato`・`shoken`・`card`・`fp`・`tenshoku`・`housing-loan`・`crypto`
- **多言語対応（6言語 `hreflang`）**: 日本語・英語（`/en/`）・中国語（`/zh/`）・韓国語（`/ko/`）・ベトナム語（`/vi/`）・ポルトガル語（`/pt/`）

---

## 4. 直近の作業履歴

| 日付 | PR / Commit | 内容 |
| --- | --- | --- |
| 2026-12-20 | PR #37〜#39 | 日本の全52法定税目一覧＆個別ページ、React Aria + Lucide 全面移行、各種税金計算機追加 |
| 2026-12-21 | PR #40〜#46 | SEO基盤強化、多言語6言語展開、47都道府県・家族別・17計算機・比較ページ・`NextActionCard`・`privacy.md`/`support.md` 整備 |
| 2026-12-21 | PR #47 (`2089555`) | 条件別節税診断（`/shindan/`）、比較ページ3本追加（転職・住宅ローン・仮想通貨）、GA4 & AdSense明示スロット対応 |
| 2026-12-21 | PR #48 (`d7723e2`) | 動的OGP画像生成（362枚）、ふるさと納税年収別・時給別・ボーナス別・iDeCo職業別・確定申告金額別ページ拡充（計385ページ）、PRクリック計測（`tracking.ts`） |
| 2026-12-22 | PR #49 (`a374a97`) | 全ページのレイアウト・ヘッダー・表・4カラムフッター刷新 |
| 2026-12-22 | PR #50 (`ae87567`) | AIっぽさ排除（過剰カード・左太線・Qバッジ・`Sparkles`アイコン・重複バナー・煽り文言撤廃＋`design-lint.test.ts` に `Sparkles` 禁止追加） |
| 2026-12-22 | PR #51 (`7b411da`) | スマホ表示の全面最適化（1列目固定テーブル・タップ領域・iOS Safari自動ズーム防止・横スクロールスナップ・下部ドック整理） |
| 2026-12-22 | PR #52 (`5b5e47a`) | IndexNow 公開鍵＆送信スクリプト追加、GSC/Bing 確認タグ対応、Cloudflare Web Analytics 本番有効化 |
| 2026-12-22 | Cloudflare & ブラウザ設定 | 独自ドメイン `zeikin.brightbroom.dpdns.org` & `brightbroom.dpdns.org` を Pages へ紐付け、Google Search Console（385 URL 成功）・Bing Webmaster Tools（385 URL 成功）・IndexNow（HTTP 200）・GA4（`G-5CE5K7H8QZ`）・AdSense 審査申請（`ca-pub-4004123073679272`）完了 |
| 2026-12-22 | PR #53 (`916e0f9`) | `sitemap.xml` の不正確な `lastmod` を除去 |
| 2026-12-22 | PR #54 (`0ea08b1`) | `public/_redirects` 追加（旧 `zeikin-tedori.pages.dev` → `zeikin.brightbroom.dpdns.org` 301 正規化） |
| 2026-12-22 | PR #55 (`cf98bf5`) | `AGENTS.md`・`CLAUDE.md`・`docs/handoff.md` 追加（全AIエージェント共通引き継ぎ基盤） |
| 2026-12-22 | PR #56 (`94037d5`) | 公式マスコット「たぬき」を初導入 |
| 2026-12-22 | PR #57 (`461e6b4`) | 画像生成AI（Nano Banana）でDatadog風ワンカラー墨線画（`#17202b`）のたぬき（アイコン版＋徳利＆通い帳の全身版）を透過PNG化して全面刷新 |
| 2026-12-22 | PR #58 (`72d305e`) | 青白一辺倒から脱却し、生成り（`#f4efe6`）×墨（`#1c1b18`）×常盤ティール（`#185a50`）×柿朱（`#c84b31`）×山吹（`#c4881c`）の温かみあるモダン配色へ全面刷新 |
| 2026-12-22 | PR #59 | 金額入力枠・スライダー・給与明細ヘッダー/締め帯・内訳バー・折りたたみ・税金一覧4色メトリクス・ゼブラ比較表・ホバー手触りを新パレットに統一 |
| 2026-12-23 | PR #60 | 医療費控除の基準額（5%は総所得に掛ける）の計算を修正。30秒判定にワンストップ特例の無効化・20万円以下の副業の注意を追加（`src/domain/taxes/filing.ts`）。確定申告・医療費控除・ふるさと納税・副業・青色申告のページに、期限、2027年分からの改正、セルフメディケーション税制、国税庁の出典を追加 |
| 2026-12-23 | PR #61 | iDeCo の拠出限度額を2026年12月分からの額に更新（会社員 6.2万・公務員 5.4万・自営業 7.5万円）し、シミュレーターに掛金の入力を追加。生命保険料控除は23歳未満の扶養親族がいる人の6万円上限（所得税・2026〜2027年分）に対応 |
| 2026-12-23 | PR #62 | プライバシーポリシーを実態（GA4 の Cookie 利用など）に合わせて修正、運営者名を BrightBroom に変更。計算条件を URL の `?` から `#` に移し、GA4 に送る URL からも除外（障害者・ひとり親などの区分が解析に渡らないように）。`VITE_AFF_*` 設定済みのサービスを優先する PR 枠と、並び順の注記を追加 |
| 2026-12-23 | PR #63 ほか | 楽天アフィリエイトに登録し、`zeikin.brightbroom.dpdns.org`（1位）と `brightbroom.dpdns.org`（2位）を運営サイトとして登録。Cloudflare 本番に `VITE_AFF_FURUSATO_URL` を設定。CSP に AdSense の不正対策用ドメイン（`ep1`/`ep2.adtrafficquality.google`）を追加 |
| 2026-12-23 | A8.net 対応 | A8.net の広告コードを改変せずに表示する `PrAnchor` を追加し、全 PR リンクを統一。CSP に A8.net の計測用画像を追加し、プライバシーポリシーに明記。`/freelance/` のスマホ横はみ出しを修正 |
| 2026-12-23 | PR 表現の見直し | 診断・住宅ローン・FP相談の、根拠のない節約額（「年10〜30万円」「数百万円差」など）を削除。`/hikaku/fp/` に、相談が無料の理由・相談できること・相談前の確認を追加 |
| 2026-12-23 | 住宅ローン控除1年目 | `/kakutei-shinkoku/jutaku-loan/` を追加。住宅ローン控除シミュレーターの借入限度額を2026年入居の額に修正（新築の省エネ基準適合 2,000万円・子育て世帯等 3,000万円、中古の認定・ZEH 3,500万円・13年など） |
| 2026-12-23 | 個人事業主の確定申告 | `/kakutei-shinkoku/kojin-jigyo/`（はじめての確定申告・青色/白色の判定・必要書類）を追加。`/hikaku/kaikei/` に「申し込む前に確かめること」「会計ソフトがなくてもよい人」を追加し、フリーランス・確定申告・青色申告の各ページから相互リンク。比較表7つの公式リンクの列をサービス名の隣へ移動（スマホで横スクロールしないと見えなかった）。フリーランス向け PR 枠の freee（未提携）を弥生（提携済み）に変更 |
| 2026-12-23 | 競合分析と回遊・クリック率の改善 | 計算機の下に「家賃と貯金の目安」「年収が変わると」「年収の位置」（`life.ts`・`LifePanels.tsx`）を追加。年収のページは年収の入力で始め、本文と計算機の金額を一致させた。入力欄の折りたたみ、近い年収の表、ページ内の移動、GA4 の `affiliate_view`・`calculator_use` を追加 |
| 2026-12-23 | ふるさと納税の作り直しと表示速度 | ふるさと納税の28ページで、上限額・家族の切り替え・寄附済みの残り・楽天への案内を最初に表示（`FurusatoPanel.tsx`、PR 枠 `furusato-result`）。`/hikaku/furusato/` に年内の支払い方法・上限額・手順・FAQ を追加し、禁止されたポイント付与をうたう紹介文を削除。`/tedori/tenshoku/` に年収別の増え方の表。画面のずれを解消、計算機をページごとに分割、前回の条件の入れ直しを追加 |
| 2026-12-23 | PR #72 | CSS を HTML に直接入れて初回表示を短縮 |
| 2026-12-23 | 年明けの検索需要への対応 | `/gensen-choshuhyo/`（源泉徴収票の見方と検算。`src/domain/taxes/gensen.ts`）と `/tedori/furusato/onestop/`（ワンストップ特例の期限・書類・間に合わないとき）を追加。ふるさと納税の計算機と PR 枠の期限は、2027年1月1日（日本時間）に自動で2027年分の案内へ切り替わる（`src/utils/season.ts`） |
| 2026-12-23 | 見やすさの作り直し | 比較サイトを参考に、余白・文字・配色・ボタンを変更。12分野の写真、見出しとリンクのアイコン、比較カード（`blocks.tsx`・`images.ts`）、スマホでの表のカード化、よくある質問の折りたたみ。トップを写真の入り口に整理。診断に残っていた根拠のない節税額と、トップのFAQの「広告や解析を読み込まない」という誤りを修正 |
| 2026-12-23 | 転職の比較 | `/hikaku/tenshoku/` にアデコ転職エージェントと、スカウト型・エージェント型の選び方を追加（4社）。転職の PR 枠も、提携済みのサービスへ自動で入れ替わるようにした |
| 2026-12-23 | iDeCo の PR 枠 | 手取り結果・トップなどの iDeCo 枠に、元本割れと60歳までの引き出し制限を追記（証券会社の掲載ルール対応）。比較ページに2027年1月からの手数料改定を追加 |
| 2026-12-23 | 証券の比較 | `/hikaku/shoken/` に松井証券を追加（4社）。iDeCo だけの枠を分け、`VITE_AFF_MATSUI_IDECO_URL` で切り替わるようにした |
| 2026-12-23 | マネーフォワードの広告終了 | A8.net のプログラムが2026年12月31日18:00に終了し、以後はリンクが開かなくなるため、Cloudflare 本番の `VITE_AFF_MF_URL` を削除して公式サイトへのリンクに戻した。会計ソフトの1件だけの枠は弥生に替わる |
| 2026-12-23 | 会計ソフトの比較 | `/hikaku/kaikei/` にタックスナップと、自動更新・解約の確認を追加（4社） |
| 2026-12-23 | 楽天ふるさと納税の入り口 | ふるさと納税の計算結果と `/hikaku/furusato/` に、残りの額に収まる寄附額と、米・肉・魚介・日用品のランキングへの入り口を追加（`RakutenShelf.tsx`、PR 枠 `furusato-shelf`）。楽天のガイドラインに合わせ、a タグを発行された形のままにして、見た目・計測の属性・アイコンを外側の要素へ移動 |
| 2026-12-23 | 税金のカード払い | `/hikaku/card/` を、手数料と還元率の損得・払う前の確認・FAQ のあるページに作り直し、楽天カードを掲載。「税金の支払いで還元率を高める」という誤った紹介文（楽天カードの税金の支払いは0.2%）を削除し、計算機に0.2%の選択肢を追加 |
| 2026-12-24 | 2027年の変更 | `/2027/`（1月からの源泉徴収税額表、食料品の消費税1%、厚生年金の上限など。計算は `src/domain/taxes/change2027.ts`、令和9年分の表は `WITHHOLDING_2027`）を追加。月給別の54ページに2027年1月からの天引き額、消費税の計算機と早見表に1%を追加 |
| 2026-12-23 | note | 住宅ローン控除の記事を12月24日7:30、ふるさと納税を12月26日9:00、源泉徴収票を12月28日7:30、ワンストップ特例を12月30日9:00、2027年の手取りと食料品の消費税1%を1月1日9:00、医療費控除を1月2日9:00、独立・副業1年目の確定申告を1月4日7:30に予約投稿。間隔は2日おき（平日7:30・休日9:00）。文章は Claude と Gemini（Neon 標準。必要なら ChatGPT も）で書き比べ、見出し画像は Gemini で作る |

---

## 5. 次に進めるべき優先タスク（バックログ）

1. **ASP アフィリエイト提携＆計測 URL 設定**（`docs/monetization.md` 参照）
   - 楽天アフィリエイト：稼働中（`VITE_AFF_FURUSATO_URL`）。リンクを載せるサイトを増やすときは、楽天の「サイト情報の登録」にも追加する。
   - A8.net：審査中の10件が承認されたら、広告コードを `VITE_AFF_ZEIRISHI_URL`・`VITE_AFF_INHERITANCE_URL`・`VITE_AFF_SATOFULL_URL`・`VITE_AFF_CRYPTO_TAX_URL`・`VITE_AFF_ADECCO_URL`・`VITE_AFF_MATSUI_IDECO_URL`・`VITE_AFF_TAXNAP_URL` に入れる（入れ方は `docs/monetization.md` の3）。掲載後は A8.net の「広告掲載URL管理」に掲載ページを登録する（`/hikaku/kaikei/` は登録済み）。
   - マネーフォワード：A8.net の4プログラム（会計・確定申告・会社設立・開業届）は2026-12-31に終了。再開や他の ASP での提携が決まったら `VITE_AFF_MF_URL` を入れ直す。
   - タックスナップ：`/hikaku/kaikei/` に掲載済み。`VITE_AFF_TAXNAP_URL` を入れると、フリーランス向け PR 枠のマネーフォワード（未提携）がタックスナップに替わる。無料期間後に自動で有料になることと、アプリの削除では解約にならないことを必ず書く。料金は公式の料金ページで確認して日付を添える。
   - freee：A8.net にあるのは代理店（Wiz）の案件だけで、問い合わせフォームに送る形のため見送り。freee 本体の案件は「もしもアフィリエイト」にある可能性がある（未確認・未登録）。
   - アデコ転職エージェント：`/hikaku/tenshoku/` に掲載済み。`VITE_AFF_ADECCO_URL` に広告コードを入れると、手取り結果・診断・転職シミュレーターの転職枠もビズリーチ（未提携）からアデコに替わる。サイト内に紹介文がないと成果が否認されるので、比較ページの紹介文を消さない。
   - 松井証券 iDeCo：運営者の承諾を得てガイドライン（https://www.matsui.co.jp/utility/rule/stock_affiliate_guideline.pdf）に同意済み。提携は iDeCo だけなので、新NISAの枠には出さない。根拠のない最上級表現、直接の勧誘、税を免れることの示唆、リスク記載が著しく少ない表示が禁止。会社と商品の説明は公式ページの範囲で書き、日付を添える。
   - 広告主の掲載ルール：FP・保険相談は「必ず安くなる」などの断定や特典の強調をしない。モゲチェックは、特定の銀行名と限定金利を結び付けて書かない。根拠のない節税額・節約額は PR 枠の近くに書かない。
   - 三菱UFJ eスマート証券：運営者の承諾を得てアフィリエイトガイドライン（https://kabu.com/pdf/affiliate_guideline.pdf）に同意済み。「業界最安」「絶対」「稼げる」などを書かず、元本割れなどのリスクを必ず添える。承認されたら `affiliates.ts` にサービスを追加し、`/hikaku/shoken/` の表に載せる。
   - 問い合わせ先（`VITE_CONTACT_EMAIL`）：未設定。公開するアドレスが決まったら入れる。
   - A8.net / アクセストレード / バリューコマース / 楽天アフィリエイト / Wise 等で発行した URL を Cloudflare Pages 本番環境変数（`VITE_AFF_*`）へ登録して再デプロイ。
2. **AdSense 審査通過後の対応**
   - `brightbroom.dpdns.org` が `準備完了` になったら、管理画面で `zeikin.brightbroom.dpdns.org` をサブドメイン追加し、必要に応じてディスプレイ広告ユニットを作成して `VITE_ADSENSE_SLOT` に設定。
3. **検索流入・CVR データ分析と改善サイクル**
   - 1〜2週間後に Google Search Console・Bing Webmaster Tools・GA4・Cloudflare Web Analytics の実データを確認し、表示回数が伸びているクエリのタイトル/ディスクリプション改善・新規ロングテールページ追加・PR 導線の AB 改善を実施。
4. **継続的な UI/UX・コンテンツ強化**
   - 計算機の使いやすさ改善、需要の高い追加シミュレーター・解説記事の拡充（`docs/design.md` と `src/design-lint.test.ts` の基準を厳守）。
5. **制度改正への追随（未対応）**
   - 2027年2〜3月：協会けんぽの料率、子ども・子育て支援金率、雇用保険料率が決まったら `rates.ts` と `/2027/` の表・FAQ を更新する。
   - 2027年1月以後：サイト全体の「2026年」（`YEAR`・`TAX_YEAR_LABEL`）を2027年分に切り替える。所得税の年額の計算は同じ、月々の天引きは `WITHHOLDING_2027`。
   - 2027年1月1日以後：`/hikaku/furusato/`・`/tedori/furusato/` の年末の締め切りの表を2027年分に直す（計算機と PR 枠の文は自動で切り替わる）。
   - 2027年分の計算に切り替えるとき、青色申告特別控除（75万・65万・10万円）と消費税の3割特例を反映する。
