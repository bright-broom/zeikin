# 収益化（アフィリエイト・グローバル展開）ガイド

ZEIKIN の各ページには、ユーザーの計算目的に合わせたコンテキスト型のおすすめ枠（PR）を配置しています。
リンク先は `src/site/affiliates.ts` で一元管理しており、Cloudflare Pages の環境変数を設定するだけで本番のアフィリエイト計測 URL に切り替わります。

## 1. 高単価で相性の良い ASP・案件一覧

| 設置ページ | ジャンル | 主な ASP・提携先 | 報酬目安 | 環境変数キー |
| --- | --- | --- | --- | --- |
| `/`・`/tedori/*` | ネット証券（iDeCo・新NISA） | アクセストレード / A8.net / もしも | 3,000〜15,000円 / 口座開設 | `VITE_AFF_BROKER_URL` |
| `/`・`/tedori/*` | ハイクラス転職・年収査定 | バリューコマース / A8.net | 5,000〜20,000円 / 登録・面談 | `VITE_AFF_CAREER_URL` |
| `/tedori/furusato/`・`/` | ふるさと納税ポータル | 楽天アフィリエイト / バリューコマース / A8.net | 寄附額の 1%〜4% | `VITE_AFF_FURUSATO_URL` / `VITE_AFF_SATOFULL_URL` |
| `/freelance/*`・`/tedori/fukugyo/` | クラウド会計（freee・MF） | A8.net / アクセストレード | 1,000〜5,000円 / 無料登録・有料契約 | `VITE_AFF_FREEE_URL` / `VITE_AFF_MF_URL` |
| `/freelance/*`・`/zeikin/sozokuzei/` | 税理士紹介（顧問・相続） | A8.net / afb | 5,000〜30,000円 / 相談完了 | `VITE_AFF_ZEIRISHI_URL` / `VITE_AFF_INHERITANCE_URL` |
| `/zeikin/koteishisanzei/` | 不動産一括査定 | A8.net / バリューコマース | 5,000〜15,000円 / 査定依頼 | `VITE_AFF_REALESTATE_URL` |
| `/en/*`（英語・海外向け） | 海外送金（Wise） | Wise Partner Program (Partnerize) | £10〜£50 / 初回送金 | `VITE_AFF_WISE_URL` |
| `/en/*`（英語・海外向け） | 日本の英語求人・移住 | 直接提携 / 各種グローバル ASP | 案件別 | `VITE_AFF_JAPAN_JOBS_URL` |

## 2. 本番反映の手順（Cloudflare Pages）

1. 各 ASP にサイト（`https://zeikin-tedori.pages.dev` または独自ドメイン）を登録し、提携申請を行う。
2. 発行されたアフィリエイト計測 URL を、Cloudflare Pages の **Settings → Environment variables** に上記キーで登録する。
3. 再デプロイすると、全ページの PR 枠のリンク先が自動でアフィリエイト URL に切り替わる。

## 3. 景品表示法（ステマ規制）と信頼性

- すべての紹介枠に「PR」表記を明示し、リンクには `rel="sponsored noopener noreferrer"` を付与しています。
- 計算結果の中立性や見やすさを損なわないよう、計算機本体の中ではなく下部の関連セクションに配置しています。
