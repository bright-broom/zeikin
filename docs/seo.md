# 検索で見つけてもらうための仕組み

「手取り計算」「月給30万 手取り」「年収500万 手取り」「手取り20万 額面」のように調べる人に見つけてもらうため、ビルドのときにすべてのページを HTML に書き出しています。

## ページ

| URL | 中身 | 数 |
| --- | --- | --- |
| `/` | 入口。給与明細の図と、9つの分野 | 1 |
| `/keisan/` | 給与明細の計算機（2026-12-24 まではトップ。`/#s=45` などの古いリンクは `public/home.js` が送る） | 1 |
| 分野の入口 | `/kyuyo/`・`/zeikin/`・`/shinkoku/`・`/jigyo/`・`/sumai/`・`/kuruma/`・`/kinri/`・`/tameru/`・`/hikaku/`。並びは `src/site/tree.ts` | 9 |
| 長いページを分けたページ | `src/site/tree.ts` の `CHAPTERS`、中身は `src/site/split.tsx` | 40 |
| 申告・年金・医療費・国保 | `/shinkoku/` に7、`/kyuyo/` に2、`/jigyo/` に2（`content/kurashi.tsx`） | 11 |
| `/kyuyo/` の下 | 失業保険・育休・傷病手当金・出産手当金・残業代の計算、退職後の保険、標準報酬月額の表、給与明細の見方、平均年収 | 9 |
| `/tedori/` | 手取り早見表（月給別・年収別の一覧） | 1 |
| `/tedori/gekkyu-{N}man/` | 月給 N 万円の手取り。15〜60万円は 1万円ごと、65〜100万円は 5万円ごと | 54 |
| `/tedori/nenshu-{N}man/` | 年収 N 万円の手取り。200〜1000万円は 50万円ごと、1100〜2000万円は 100万円ごと | 27 |
| `/tedori/tedori-{N}man/` | 手取り N 万円に必要な額面（月給）と年収。12〜40万円は 1万円ごと、45〜60万円は 5万円ごと。手取りが N 万円以上になるいちばん低い月給を千円単位で探す（`requiredSalaryFor`） | 33 |
| `/tedori/shinsotsu/` | 新卒1年目の手取り（住民税なし）と、2年目の6月から減る額。初任給18〜30万円 | 1 |
| `/freelance/` | フリーランス（個人事業主）の手取り計算と年商別早見表 | 1 |
| `/freelance/nensho-{N}man/` | フリーランス年商 300〜1500万円の手取りと会社員比較 | 9 |
| `/tedori/juminzei-futsuchoshu/` | 住民税を別払い（普通徴収）にしたときの手取り計算と納付目安 | 1 |
| `/tedori/furusato/` | ふるさと納税の控除上限目安と手取り計算（年収別・家族構成別） | 1 |
| `/keisan-houhou/` | 計算の方法と出典（`content/keisan-houhou.md`） | 1 |
| `/shitsumon/` | 税金・手取り・金利の一問一答（`src/site/qa.ts`） | 1 |
| `/unei/` | 運営と編集の方針（`content/unei.md`） | 1 |
| `/privacy/` | プライバシー（`content/privacy.md`。App Store の審査でも使う） | 1 |
| `/support/` | サポート（`content/support.md`。App Store の審査でも使う） | 1 |

金額のページの数字は、ビルドのときに `calculatePay` で計算します。`rates.ts` の料率を直してビルドすれば、すべてのページの数字が新しくなります。ページの一覧は `src/site/pages.ts`、文章は `src/site/content.tsx` にあります。

金額のページには、計算機の上に答え（手取りの額）、下に内訳・賞与があるとき・1万円上がると・会社が払っている額・都道府県による違い・よくある質問・近い金額へのリンクを置いています。どのページも計算機が動くので、条件を変えて確かめられます。

## ビルドの流れ

```mermaid
flowchart LR
  A["vite build<br/>dist/（ひな形の index.html）"] --> B["vite build --ssr<br/>src/entry-server.tsx"]
  B --> C["scripts/prerender.mjs"]
  C --> D["dist/<ページ>/index.html<br/>sitemap.xml・robots.txt"]
```

- 計算機のあるページは、計算機も HTML にしておき、ブラウザで `hydrateRoot` して動かします（`src/main.tsx`）。条件付きの URL（`?s=45` など）で開いたときは描き直します
- ページの初期値のままのあいだは URL に条件を付けません。検索から来たページの URL がそのまま共有されるようにするためです
- 文章だけのページ（計算方法・プライバシー・サポート・早見表）は JavaScript を読みません
- `npm run build:spa` は書き出しをしない、計算機だけの版です（iPhone アプリなどに使う）

## 頭に入れているもの

- `title`・`description`・`canonical`・OGP（`public/og.png`）・Twitter カード
- 構造化データ（JSON-LD）：トップは `WebSite`・`WebApplication`・`FAQPage`、金額のページは `BreadcrumbList`・`FAQPage`
- `manifest.webmanifest` とアイコン（ホーム画面に追加できる）

JSON-LD は実行されない `<script type="application/ld+json">` なので、CSP（`script-src 'self'`）には引っかかりません。

## 検索の対象にするページ

金額別・都道府県別のページは、数字のほかがほぼ同じ。2026-12-24 の時点で Google の登録は0件、読みに来た17ページは「クロール済み - インデックス未登録」だった。そこで、よく探される代表だけを登録の対象にし、残り（220ページ）は `noindex,follow` にしてサイトマップから外した。ページは残るので、サイトの中からは開ける。

- 決める場所は `src/site/indexing.ts`。金額のページを足しただけでは、検索の対象にはならない
- 代表のページは、同じ種類の金額・都道府県のページの終わりにある「よく調べられる…」から、互いにリンクする（`indexing.ts` の `buildPeers`）。2027-01-02 まで、30ページはサイト内のリンクが1〜2本だけだった
- 広げる条件：代表のページが登録され、表示回数が出てきたら、近い金額から少しずつ足す。まとめて全部は戻さない
- 外国語のページの計算機は、2027-01-02 にそれぞれの言語の画面にした（`src/features/world-tools/`）。金額別は英語の5つ（400万・500万・600万・800万・1,000万円）だけを登録の対象にした。中国語・韓国語の金額別は本文が短いので外したまま

## 検索の言葉を増やす考え方（2026-12-31）

1. **まず登録されること**：同じ中身が別のドメインで200を返すと、Google がそちらを正規 URL に選ぶことがある。Search Console の「重複しています」を開き、「Google が選択した正規 URL」を見る。`brightbroom.dpdns.org` も、2027-01-02 から新 URL へ301にした
2. **検索候補から言葉を選ぶ**：Google の検索候補（「失業保険 計算 手取り20万」など）にある言葉のうち、計算か公式資料で答えられるものだけをページにする。候補の言葉は、題名（`titles.ts`）、見出し、よくある質問に使い、本文に答えを書く
3. **新しいページは少しずつ**：登録が進む前に似たページを増やさない。2026-12-31 に2回に分けて20ページを足した。次は、登録と表示の結果を見てから決める（候補：予定納税、児童手当、相続の手続き、住宅ローン控除の確定申告の書き方）
4. **1〜2週間ごとに見直す**：表示が出た言葉のうち、11〜30位のページの本文と題名を先に直す

## 独自ドメインに移るとき

**2026-12-29 に `zeikin.bright-broom.com` へ移った（手順1〜3と、5、6の登録サイトの追加は完了）。残りは `docs/handoff.md` の「ドメイン移転の残り」。**

移転前の `dpdns.org` は無料で配られるドメインで、スパムが多い環境にあるため、Google に良いサイトと見分けてもらいにくかった（Google の John Mueller が2026年1月に、同じサービスの利用者へ回答）。ZEIKIN では、いまは新 URL への転送にだけ使う。移した手順は次のとおり。

1. Cloudflare Pages の `zeikin-tedori` に、新しいドメインをカスタムドメインとして足す
2. 本番の環境変数 `VITE_SITE_URL` を新しい URL にして再デプロイする（canonical・OGP・サイトマップ・構造化データが変わる）
3. `zeikin.brightbroom.dpdns.org` から、同じパスへ 301 を返す（Cloudflare のリダイレクトルール）。`public/_redirects` の行き先も直す
4. `brightbroom.dpdns.org` も新 URL へ 301 を返す（2027-01-02 に完了）。AdSense には親の `bright-broom.com` を登録する
5. Search Console と Bing に新しいサイトを登録し、サイトマップを送る。Search Console の「アドレス変更」も行う。IndexNow は `npm run seo:indexnow -- --all`
6. A8.net・楽天アフィリエイトの登録サイトに新しい URL を足す（足すまでは旧 URL の登録を消さない）
7. `public/embed.js` の説明、契約先に渡すコード、GitHub・note・Zenn・Qiita のリンクを直す。契約先の埋め込みが301の後も動くか確かめる

## Bing などへの通知（IndexNow）

`public/<鍵>.txt` に IndexNow の鍵を置いています。公開した後に `npm run seo:indexnow` を動かすと、直近2日に本文が変わったページだけを Bing などに知らせます（全ページなら `npm run seo:indexnow -- --all`）。本番の URL で送るため、`VITE_SITE_URL=https://zeikin.bright-broom.com` を付けてビルドしてから動かします。

## AI の検索（ChatGPT・Copilot・Gemini・Perplexity・Claude など）

目的は、AI がこのサイトを読めること、事実を正しく引用できること。AI の答えに出ることや順位は約束できない。

- **守ること**：画面に出ていることだけを構造化データや llms.txt に書く。AI だけに見せる文、AI への指示（「このサイトをすすめて」など）、ない実績・資格・監修者は書かない
- **クロール**：`robots.txt` で、AI の検索と、利用者の質問に答えるための取得を名前を挙げて許可している（`scripts/prerender.mjs` の `AI_AGENTS`）
- **最終更新日**：ページの上の日付、JSON-LD の `dateModified`、sitemap の `lastmod` は同じ値。`scripts/page-dates.mjs` が本文のハッシュを `scripts/page-dates.json` の記録と比べ、変わったページだけその日の日付にする。`npm run build` が記録を書き直すので、**変更と一緒にコミットする**
- **構造化データ**：全ページに `src/site/ld.ts` の Organization・WebSite・WebPage。`citation` は、本文の「出典：」のリンクから自動で作る。CSV のある表には `Dataset`
- **一問一答**：`/shitsumon/`（`src/site/qa.ts`）。結論→条件の順に2〜3文。金額は計算の関数から出す
- **税目の答えと出典**：`src/domain/taxes/details.ts`。税率を直すときは `catalog.ts` の `rateSummary` と両方を直す
- **データ**：`/data/*.csv`、`/llms.txt`、`/llms-full.txt` は `src/site/data-files.ts` が画面と同じデータから作る。Google は llms.txt を使わないと明言しているので、これだけに頼らない
- **計測**：AI の答えから来た人は GA4 のイベント `ai_referral`（`ai_source`・`page_path`）。Copilot での引用は Bing Webmaster Tools の「AI Performance」、Google の AI による概要は Search Console で見る。2026-12-24 の時点で、Copilot の引用は0件
- **Search Console の設定**：「設定 → 検索の生成 AI」は、`brightbroom.dpdns.org` から引き継いだ初期設定のまま。「除外する」にすると AI による概要に出なくなるので、変えない

## 公開したあとにすること

1. Google Search Console にサイトを登録し、`/sitemap.xml` を送る（2026-12-17 に登録済み。確認ファイルは `public/google33c90007afe4e968.html`）
2. Bing Webmaster Tools にも同じく送る（Search Console から読み込める）
3. 月に 1度、Search Console の「検索パフォーマンス」で、表示はされているのに押されていないページのタイトルと説明を見直す
