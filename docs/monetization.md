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
| `/zeikin/koteishisanzei/`・`/tedori/housing-loan/` | 住宅ローン比較・不動産一括査定 | A8.net / バリューコマース | 5,000〜20,000円 / 診断・査定 | `VITE_AFF_HOUSING_LOAN_URL` / `VITE_AFF_REALESTATE_URL` |
| `/tedori/crypto-tax/` | 暗号資産損益計算・取引所 | アクセストレード / A8.net | 3,000〜15,000円 / 口座・登録 | `VITE_AFF_CRYPTO_TAX_URL` / `VITE_AFF_CRYPTO_EXCHANGE_URL` |
| `/zeikin/jidoshazei-shubetsuwari/` | 自動車保険一括見積もり | A8.net / アクセストレード | 1,000〜3,000円 / 見積もり | `VITE_AFF_CAR_INSURANCE_URL` |
| `/en/`・`/zh/`・`/ko/`・`/vi/`・`/pt/` | 海外送金（Wise） | Wise Partner Program (Partnerize) | £10〜£50 / 初回送金 | `VITE_AFF_WISE_URL` |
| アクセス解析（任意） | Cloudflare Web Analytics | Cloudflare（無料・Cookie不要） | — | `VITE_CF_ANALYTICS_TOKEN` |
| `/en/*`（英語・海外向け） | 日本の英語求人・移住 | 直接提携 / 各種グローバル ASP | 案件別 | `VITE_AFF_JAPAN_JOBS_URL` |

## 2. 収益化を最大化する4層構造

1. **計算直下の動的「次の一手」カード（`NextActionCard`）**：計算結果に応じて「あなたのふるさと納税上限◯◯円」「iDeCo で年◯◯円節税目安」「年商◯◯万円は法人化検討ライン」をリアルタイム表示し、140ページ以上の計算結果直下から高確率で送客。
2. **高CVR 比較ページ（3本）**：`/hikaku/kaikei/`（クラウド会計3社）・`/hikaku/furusato/`（ふるさと納税4社）・`/hikaku/shoken/`（iDeCo・新NISA証券3社）。
3. **コンテキスト型 PR 枠（`AffiliateSection`）**：日本語・英語（`/en/*`）の各ページ下部に配置。
4. **Google AdSense オプトイン**：Cloudflare Pages の環境変数 `VITE_ADSENSE_CLIENT`（例 `ca-pub-xxxxxxxxxxxxxxxx`）を設定すると全ページに自動挿入。未設定時は外部スクリプトゼロ。

## 3. 本番反映の手順（Cloudflare Pages）

1. 各 ASP にサイト（`https://zeikin-tedori.pages.dev` または独自ドメイン）を登録し、提携申請を行う。
2. 発行されたアフィリエイト計測 URL を、Cloudflare Pages の **Settings → Environment variables** に上記キーで登録する。
3. 再デプロイすると、全ページの PR 枠のリンク先が自動でアフィリエイト URL に切り替わる。

## 3. 景品表示法（ステマ規制）と信頼性

- すべての紹介枠に「PR」表記を明示し、リンクには `rel="sponsored noopener noreferrer"` を付与しています。
- 計算結果の中立性や見やすさを損なわないよう、計算機本体の中ではなく下部の関連セクションに配置しています。
