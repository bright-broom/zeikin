# iPhone アプリ（App Store）

計算機だけの版（`npm run build:app` → `dist-app/`）を Capacitor で iPhone アプリに包んでいます。Web 版と同じコードが動き、計算・書き出しはすべて端末の中で行います。通信はしません。

| 項目 | 値 |
| --- | --- |
| Bundle ID | `io.github.brightbroom.zeikin`（`capacitor.config.ts`） |
| 表示名 | ZEIKIN |
| 対応 | iPhone のみ・縦向き・iOS 16 以降・日本語 |
| ネイティブの部品 | `@capacitor/share`（共有シート）、`@capacitor/filesystem`（書き出すファイルを一時的に置く）、`@capacitor/clipboard` |
| ストアの文言 | `store/ios/metadata/`（fastlane deliver の形） |
| スクリーンショット | `store/ios/screenshots/ja/`（6.9インチ 1320×2868、6枚） |
| アイコン | `store/ios/AppIcon-1024.png`（透過なし）。Xcode の `AppIcon.appiconset` にも入れてある |

## ブラウザ版との違い

アプリの中かどうかは `src/platform/index.ts` の `isNativeApp()` で見分けます。

| 機能 | ブラウザ | iPhone アプリ |
| --- | --- | --- |
| 書き出し（CSV・Excel・JSON） | ダウンロード | 共有シート（ファイル App・メール・AirDrop など） |
| Markdown のコピー・リンクのコピー | `navigator.clipboard` | Clipboard プラグイン |
| 共有するリンク | いまの URL | 同じ条件の Web 版の URL（`VITE_SITE_URL`） |
| 印刷・PDF | 印刷ボタン | 代わりに「共有」ボタン |
| 計算方法・プライバシー・サポート | ページの足 | 画面の足から Safari で開く |

## 消してはいけない設定

- **`OTHER_LDFLAGS` の `-weak_framework SwiftUICore`**（App ターゲットの Debug・Release）：iOS 17 以前には SwiftUICore がない。Xcode 26 でビルドすると必須の部品として結び付き、外すと iOS 17 以前で起動した直後に落ちる。最新の iOS では落ちないので、出す前に iOS 17 のシミュレータでも起動を確かめる
- **`ios/App/App/PrivacyInfo.xcprivacy`**：`@capacitor/filesystem` がファイルの日時の API を使うため、理由（C617.1）の申告が要る。部品を足したら、その部品の README の「Privacy Manifest」を見て足す
- どちらも `src/ios-project.test.ts` で確かめている

## 一度だけやる準備

1. **Apple Developer Program に登録する**（年 99 ドル、日本では円建て）。個人で登録すると、App Store の「販売元」に**戸籍上の氏名（ローマ字）がそのまま出ます**。屋号や別名は使えません。名前を出したくない場合は、法人（D-U-N-S 番号が要る）で登録するしかありません
2. Mac に Xcode（最新版）を入れる
3. Capacitor 9 の CLI は Node.js 24 以上が要ります。`npm run cap` は `npx node@24` で動かすので、Mac の Node のバージョンは気にしなくてよいです
4. App Store Connect で「新規 App」を作る
   - プラットフォーム iOS、名前 `ZEIKIN 手取り計算・給料の税金`、プライマリ言語 日本語
   - バンドル ID `io.github.brightbroom.zeikin`（一覧に無ければ、Xcode で一度アーカイブすると登録される）
   - SKU `zeikin-ios`
5. App Store Connect の各項目
   - **App のプライバシー**：「データを収集していません」
   - **年齢制限**：すべて「なし」
   - **価格**：無料
   - **配信する国**：日本だけにする（EU に出すと、デジタルサービス法の「トレーダー」としての住所・電話番号の公開が要るため）
   - **カテゴリ**：ファイナンス（第2カテゴリ：ユーティリティ）
   - **プライバシーポリシーの URL**・**サポート URL**：`store/ios/metadata/ja/` の値
   - **著作権**：`store/ios/metadata/copyright.txt`
6. サポートページに連絡先を出す。Cloudflare Pages の環境変数 `VITE_CONTACT_EMAIL` に、問い合わせを受けるメールアドレスを入れてビルドし直す（審査ではサポートページに連絡手段があることを見られます）

## リリースのたびにやること

```sh
git pull
npm ci
npm run build:app      # dist-app を作り、ios/ にコピー（cap sync ios）
npm run ios:open       # Xcode が開く
```

Xcode で：

1. 左の `App` → TARGETS `App` → Signing & Capabilities → Team に自分のチームを選ぶ
2. General → Version（例 1.0.0）と Build（毎回 1 ずつ上げる）を確かめる
3. 実機かシミュレータで動かして、書き出し・共有・リンクのコピーを試す
4. 上のメニュー Product → Archive → Distribute App → App Store Connect → Upload

App Store Connect で：

1. 新しいバージョンにアップロードしたビルドを選ぶ
2. 文言とスクリーンショットを入れる（手で貼るか、fastlane で送る）

   ```sh
   # App Store Connect の API キー（.p8）を用意してから
   fastlane deliver --metadata_path store/ios/metadata --screenshots_path store/ios/screenshots --skip_binary_upload
   ```

3. 「App Review に関する情報」のメモに `store/ios/metadata/review_information/notes.txt` を貼る。ログインは無いので「サインインが必要」はオフ
4. 審査に提出する

## 審査で気をつけること

- **4.2（最低限の機能）**：Web サイトを包んだだけのアプリは断られることがあります。ZEIKIN は、ファイルをすべて同梱して通信なしで動くこと、共有シートでの書き出し・共有、を審査メモで説明しています。それでも指摘されたら、ウィジェット（ホーム画面に月給の手取りを出す）か、複数の試算を保存して比べる機能を足すのが次の手です
- **5.1.1（プライバシー）**：プライバシーポリシーへのリンクは、アプリの中（画面の足）とストアの両方にあります
- 金額は目安であることを、アプリの説明と画面の足に書いています

## ストアの文言を直すとき

| ファイル | 上限 |
| --- | --- |
| `name.txt` | 30文字 |
| `subtitle.txt` | 30文字 |
| `keywords.txt` | 100文字（カンマ区切り。名前と副題にある言葉は入れない） |
| `promotional_text.txt` | 170文字（審査なしでいつでも変えられる） |
| `description.txt` | 4000文字 |

スクリーンショットは `store/ios/tools/screenshots.mjs` で作ります（使い方はファイルの先頭）。`dist-app` を 440×956・3倍で撮り、上に見出しを入れます。見出しの文言はスクリプトの中にあります。
