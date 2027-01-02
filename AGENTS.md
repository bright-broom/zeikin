# AGENTS.md — ZEIKIN 開発・運用ガイド（全AIエージェント共通）

作業を始める前に、必ず **`docs/handoff.md`**（最新の本番状況・審査ステータス・次のタスク）を読んで文脈を把握してください。

## 必須の作業フロー（ユーザー方針）
1. **変更後の検証（必須）**: すべてのコード変更後に `npm test && npm run lint && npm run build` を実行し、全テスト・ESLint・SSG プリレンダ（全ページ）がエラー 0 で通ることを確認する。
2. **自動マージ運用**: ユーザーの「今後は自動でマージまでやって」方針に従い、検証通過後は **feature ブランチ作成 → commit → push → `gh pr create` → `gh pr merge --merge` → `git checkout main && git pull origin main`** まで自動で完了させる。
3. **引き継ぎ履歴の更新**: 大きな機能追加・レイアウト変更・本番設定変更を行ったら、**`docs/handoff.md`** のステータスと次のタスクを直し、**`docs/history.md`** に1行足してからマージする。

## デザイン・UI・コピーの厳守ルール（`docs/design.md` & `src/design-lint.test.ts`）
- コンセプトは「机（`--desk`）の上に紙の給与明細（`--paper`）が載る」実物の帳票デザイン。AIテンプレート的な装飾は徹底排除する。
- 以下は `src/design-lint.test.ts` で自動テスト失敗となるため厳禁：
  - ぼかし `box-shadow`、`linear-gradient` / `radial-gradient` / `conic-gradient`、`backdrop-filter` / `filter: blur`
  - `letter-spacing: 0.1em` 以上、`±45deg` 以外の `rotate()`（反転矢印は `scaleY(-1)`）
  - `border-top: 3px` 以上の色線（墨以外）、`useTween`
  - 絵文字、`Sparkles` アイコン、全角の `！`、「しましょう」の文言
- UI 部品は `react-aria-components` + `@icons`（Phosphor。`npm run icons`） を優先使用し、二重枠・煽り表現を避ける。写真・アイコン・余白の使い方は `docs/design.md` の「見やすさの作り直し」に従う。

## SEO・テスト・iOS・法務の制約
- **SEO テスト（`src/site/site.test.tsx`）**: 全ページで `path`・`title`・`description` が一意、URL 末尾 `/`、`description <= 170文字`。ページ数を増減したら `src/site/site.test.tsx` の件数アサーションも更新する。
- **iOS アプリ配慮**: `npm run build:spa`（`embedded === false`）では `NextActionCard` を表示しない設計を維持する。
- **景品表示法（ステマ規制）**: 全アフィリエイト枠に `PR` 表記と `rel="sponsored noopener noreferrer"` を付与する。PR リンクは `PrAnchor`（`src/site/PrAnchor.tsx`）で作る。A8.net の広告コードは文言を変えず、URL だけを取り出して使わない。楽天アフィリエイトは、管理画面で発行したリンクの行き先（`pc=`）と a タグの属性を変えない（`rel` も発行された `nofollow sponsored noopener` のまま。見た目と計測の属性は外側の要素に付ける）。
- **Google AdSense のルール**: `docs/handoff.md` 記載のとおり、`VITE_ADSENSE_CLIENT`（AdSense タグ＋`ads.txt`）と、親の `https://bright-broom.com/` の確認用 meta タグ・`ads.txt` を壊さない。
- **個人情報・シークレット厳禁**: 氏名・住所・電話番号・API キー等の機密情報は絶対にリポジトリへコミットしない。

## 関連ドキュメント
- `docs/handoff.md` — 最新の本番状態・バックログ（最優先で参照）
- `docs/history.md` — 終わった作業の履歴（必要なときだけ参照）
- `docs/design.md` — 画面デザイン方針（ページを足す・分けるときは「入口から順にたどる作り」を先に読む）
- `docs/monetization.md` — 収益化・ASP 環境変数一覧・広告主の掲載ルール（広告を触る前に参照）
- `docs/seo.md` — SEO 設計
- `docs/calculation.md` — 税金・社会保険の計算根拠
