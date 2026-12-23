# Looker Studio で PR クリックを見る

サイトは PR リンクのクリックを GA4 のイベント `affiliate_click` として送る（`public/zk.js`）。
Looker Studio は GA4 にそのままつながるので、GA4 側で下の準備をすれば、レポートを作るだけで見られる。

## 1. 送っているパラメータ

| パラメータ | 中身 | 例 |
| --- | --- | --- |
| `offer_id` | リンク先のサービス（`src/site/affiliates.ts` の `AFF_URLS` のキー） | `rakutenFurusato`・`freee`・`sbiSec` |
| `offer_genre` | ジャンル（`AFF_GENRE`） | `furusato`・`accounting`・`broker`・`career` |
| `placement` | ページのどこの PR 枠か | `section`・`next-action`・`tool`・`comparison`・`diagnosis`・`furusato-table` |
| `link_domain` | 遷移先のドメイン。ASP の計測 URL に切り替えると ASP のドメインになるので、案件は `offer_id` で見分ける | `px.a8.net` |
| `link_text` | ボタンの文言（60文字まで） | `freee会計を無料で試す` |
| `page_path` | クリックしたページ | `/tedori/furusato/nenshu-500man/` |

すべての PR リンクは `prLink()` で作り、`src/site/tracking.test.tsx` が全ページの PR リンクにこの属性が付いていることを確かめる。

## 2. GA4 側の準備（1回だけ）

1. **管理 → データの表示 → イベント** で `affiliate_click` を **キーイベント** にする。
2. **管理 → データの表示 → カスタム定義 → カスタム ディメンションを作成** で、範囲「イベント」として次の4つを登録する（ディメンション名・イベント パラメータの順）。
   - `PR案件`・`offer_id`
   - `PRジャンル`・`offer_genre`
   - `PR枠`・`placement`
   - `PR遷移先ドメイン`・`link_domain`
3. カスタム ディメンションは **登録した時点から後** のデータにしか付かない。本番で GA4 を有効にする前か、同じ日に登録する。

## 3. レポートを作る

次の URL の `<プロパティID>` を GA4 のプロパティ ID（管理 → プロパティの詳細 にある数字）に置き換えて開くと、GA4 につながったレポートができる。

```
https://lookerstudio.google.com/reporting/create?ds.ds0.connector=googleAnalytics&ds.ds0.propertyId=<プロパティID>&ds.ds0.datasourceName=ZEIKIN%20GA4&r.reportName=ZEIKIN%20PR%E3%82%AF%E3%83%AA%E3%83%83%E3%82%AF
```

うまく開けないときは、Looker Studio で **作成 → レポート → Google アナリティクス** を選び、ZEIKIN のプロパティを追加する。

## 4. 置くグラフ

ページ全体に **フィルタ「イベント名 = affiliate_click」** をかける（レポートの設定 → フィルタ）。ただし 4-4 のクリック率の表はフィルタを外す。

| # | グラフ | ディメンション | 指標 | ポイント |
| --- | --- | --- | --- | --- |
| 4-1 | スコアカード | — | イベント数 | 比較期間「前の期間」をオンにすると増減が出る |
| 4-2 | 期間グラフ | 日付 | イベント数 | 内訳ディメンションに `PRジャンル` を入れるとジャンル別の線になる |
| 4-3 | 表 | `PR案件`・`PRジャンル` | イベント数 | イベント数の降順。ASP の成果と突き合わせる |
| 4-4 | 表（フィルタなし） | ページパスとスクリーン クラス | 表示回数・キーイベント・計算フィールド「クリック率」 | クリック率 ＝ `キーイベント / 表示回数`（形式はパーセント）。キーイベントが `affiliate_click` だけのときに正しい |
| 4-5 | 棒グラフ | `PR枠` | イベント数 | どの置き場所（計算結果の直下・比較表・診断など）が送客しているか |
| 4-6 | プルダウン（コントロール） | `PRジャンル` | — | ページ全体をジャンルで絞り込む |

キーイベントを `affiliate_click` 以外にも増やしたら、4-4 はデータの統合で作る。左に「ページパスとスクリーン クラス・表示回数」、右に「ページパスとスクリーン クラス・イベント数（フィルタ：イベント名 = affiliate_click）」を置き、ページパスで左外部結合して、`イベント数 / 表示回数` をクリック率にする。

## 5. 想定報酬はどこで見るか

GA4 の指標は集計済みのため、Looker Studio では「ジャンルごとの単価 × クリック数」を行ごとに掛けられない。
想定報酬（クリック × 想定成約率 × 想定報酬）は Claude のダッシュボード「PRクリック計測（ZEIKIN）」で、GA4 から書き出した CSV を差し替えて見る。
実際の報酬は各 ASP（A8.net・アクセストレード・バリューコマース・楽天）の管理画面の成果が正しい。

## 6. 案件を増やすとき

1. `src/site/affiliates.ts` の `AFF_URLS` にキーと環境変数を足し、`AFF_GENRE` にジャンルを足す（型で漏れが止まる）。
2. リンクは `<a {...prLink('<キー>', '<置き場所>')} className="affiliate__cta">` で作る。
3. GA4・Looker Studio 側の作業は要らない（新しい `offer_id` の値として自動で出る）。

## 6. クリック率と計算機の利用（2026-12-23 追加）

- `affiliate_view`：PR リンクが画面に半分以上入ったときに、ページごとに「枠＋案件」で1回だけ送る。**PR のクリック率 ＝ `affiliate_click` ÷ `affiliate_view`**（`placement`・`offer_id` で割って見る）。
- `calculator_use`：計算機の区画（`area`：`conditions`・`budget`・`raise`・`curve`）を使ったときに、ページごとに1回だけ送る。入れた金額や条件は送らない。
- 滞在は GA4 標準の「平均エンゲージメント時間」で見る。改善の前後は 2026-12-23 で区切る。
