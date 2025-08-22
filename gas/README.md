# Apps Script 部分

- `Code.gs`: Webアプリのエンドポイント（doPost）とデバッグモード付ロジック
- `appsscript.json`: マニフェスト
- 運用は clasp を使用

## 初期化（初回のみ）
```bash
npm i -g @google/clasp
clasp login
clasp create --type standalone --title "Apps Script Mailer" --rootDir ./gas
