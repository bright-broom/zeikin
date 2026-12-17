# 検索で見つけてもらうための仕組み

「手取り計算」「月給30万 手取り」「年収500万 手取り」「手取り20万 額面」のように調べる人に見つけてもらうため、ビルドのときにすべてのページを HTML に書き出しています。

## ページ

| URL | 中身 | 数 |
| --- | --- | --- |
| `/` | 計算機と、月給・年収から探すリンク、よくある質問 | 1 |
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

## 独自ドメインに移るとき

Cloudflare Pages の環境変数 `VITE_SITE_URL` に新しい URL（例 `https://example.jp`）を入れてビルドし直すと、canonical・OGP・サイトマップ・構造化データがすべて新しい URL になります。古い `zeikin-tedori.pages.dev` からは、Cloudflare の一括リダイレクトで 301 を返してください。

## Bing などへの通知（IndexNow）

`public/<鍵>.txt` に IndexNow の鍵を置いています。ページを足して公開したら `node scripts/indexnow.mjs` を動かすと、サイトマップの全 URL を Bing・Yandex などに知らせます（アカウントは要りません）。

## 公開したあとにすること

1. Google Search Console にサイトを登録し、`/sitemap.xml` を送る（2026-12-17 に登録済み。確認ファイルは `public/google33c90007afe4e968.html`）
2. Bing Webmaster Tools にも同じく送る（Search Console から読み込める）
3. 月に 1度、Search Console の「検索パフォーマンス」で、表示はされているのに押されていないページのタイトルと説明を見直す
