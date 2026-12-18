# 融資のかばんもち

SK Libra株式会社が提供する、金融機関向け資料のひな形とレビュー伴走の案内サイトです。公開ページ、申込フォーム、特定商取引法に基づく表記、利用規約、プライバシーポリシー、管理用の申込一覧を含みます。

## ページ

- `/` ご案内と申込フォーム
- `/apply` 申込フォーム
- `/video` ビデオのかばんもち（準備中・先行案内）
- `/tokushoho` 特定商取引法に基づく表記
- `/terms` 利用規約
- `/privacy` プライバシーポリシー
- `/admin` 申込一覧（管理用パスワード）

## 開発

```bash
npm install
npm run dev
```

公開時は Postgres を使います。`cursor-app.json` の `database` により、ビルドと実行に `DATABASE_URL` が渡されます。このマシン上で `DATABASE_URL` がないときは PGlite を使います。

管理画面のパスワードは環境変数 `KABANMOCHI_ADMIN_PASSWORD` です。未設定のときはログインできません。お支払いは銀行振込（請求書による前払い）のみです。

```bash
npm run build
npm start
```
