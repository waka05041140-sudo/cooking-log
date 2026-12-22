# おうちレシピ 料理画像・最新引き継ぎ

2026-12-22 / 第228段階 V49。最新版は GitHub `waka05041140-sudo/cooking-log` の `main`。このファイルを各バッチの完了時に更新し、会話が変わってもここから再開する。画像ファイルは GitHub に登録済みで、再送不要。

## 現在地（検証済み）
- レシピ 1,254品。画像対応 1,011品（80.6%）、未対応243品。オフライン画像パス 1,025件。
- シート1〜20受領済み、160品中156品採用、4品保留。ざるうどん（シート17-3）はユーザー承認済み、再制作不要。
- 最新の index.html SHA-256: `37237e249f310b1bdc66c3643516cdd95bb507eac5daae75a09fd23ddb8a1ba3`
- テスト: `stage225-artwork-review.json`、`stage225-artwork-browser.json`。既存レシピ・食材データ・その他の画像割当は不変。160画像のプレビュー・候補・次の8品・保留の表示テスト合格。

- 第226段階: 現行本体の19分野110項目のChromium試験すべて合格。オフライン料理画像1025枚の保存・停止・再開・全ファイルSHA256一致・オフライン再起動を確認。詳細 `stage226-regression-summary.json`、`stage226-regressions/`。
- 公開ページで第225段階/V48、画像対応1011/1254・未対応243・新規保留4品を確認済み。

- 第227段階: Linux WebKitのiPhone 13模擬で15分野77項目全合格。`stage227-webkit-summary.json`。実機・実通知・実AIではない。静的容量監査 `stage227-payload-audit.json`（HTML約16.7MB、gzip推定8.6MB、画像パック85.4MB、同一埋込み画像の重複約1.34MB）。
- 第228段階: 旧77MBの固定案内を、実ファイル総容量85.4MB・1,025枚に修正。パスの数と署名が一致しないときは古い容量を表示しない。逆パッチで他の本体内容不変、全画像のハッシュ・停止再開含む6項目合格。`stage228-pack-metadata.json`、`stage228-pack-regression.json`。本体第228段階の公開反映は未確認。
- 次の画像登録では、`const packMeta228=`のcount、bytes、signatureを再計算する（stage228 workflowのPython。sorted recipe-art paths without './', FNV-1a over ASCII newline joined）。数値未更新でもアプリは「更新待ち」と表示する。既存画像やレシピは変更しない。

## 次の作業
- **シート21から続ける。** シート21〜51の既存順は変更しない。
- 制作リスト（固定）: `stage223-gemini-production-list.txt`。
- レシピID・材料・シート位置のマスター: `stage223-remaining-artwork-manifest.json`。
- 最新保留リスト: `stage225-correction-queue.json`。
- 残りの保留4品:
  - シート2-8 シュウマイ：グリーンピース・薬味なしで再制作。既存リストのシート50-8。
  - シート5-4 かきたま汁：緑の薬味なしで再制作。既存リストのシート51-1。
  - シート8-2 豚バラ大根：薄切り豚バラ肉にする。シート51以降の別枠。
  - シート14-4 ミートソースグラタン：指定外の緑の薬味なし。シート51以降の別枠。
- Geminiで8品ずつ（横4×縦2）、同じ16bit風ドット絵仕様で作成。5〜10枚以上まとめて送ってもよい。新しい画像は材料と照合し、明らかな不一致だけ保留。ユーザー明示の承認を尊重する。
- 区切りで画像登録・テスト・GitHubの報告と本ファイルを更新。保留は最後にまとめて対応、シート番号は変更しない。
- iPhone実機・実AI接続・アプリ外タイマー通知は未確認。全体完成を断言しない。

## 新しいチャットでの再開用
「GitHubの waka05041140-sudo/cooking-log の main にある development/CURRENT-ARTWORK-HANDOFF.md を読んで、おうちレシピの続きから進めて。」
