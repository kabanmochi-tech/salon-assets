# 融資のかばんもち

SK Libra株式会社が提供する、金融機関向け資料のひな形とレビュー伴走の案内サイトです。公開ページ、申込フォーム、特定商取引法に基づく表記、利用規約、プライバシーポリシー、管理用の申込一覧を含みます。

## ページ

- `/` ご案内と申込フォーム
- `/apply` 申込フォーム
- `/video` ビデオのかばんもち（準備中・先行案内）
- `/tokushoho` 特定商取引法に基づく表記
- `/terms` 利用規約
- `/privacy` プライバシーポリシー
- `/admin` 申込一覧（管理用パスワード）。検索、絞り込み、通知の再送、請求・入金・資料受領日の管理、CSV
- `/api/health` 稼働確認（DB、マイグレーション、設定の有無、未達の通知件数）
- `/api/health/live` サーバーが起きているかだけの確認

## 開発

```bash
npm install
npm run dev
```

公開時は Postgres を使います。本番（Render など）で `DATABASE_URL` がないと、サーバーは申込を受け付けません（メモリ上の一時DBには切り替わりません）。手元の `npm run dev` で `DATABASE_URL` がないときだけ PGlite を使います。

環境変数の一覧は `.env.example`、運用の手順（DBの移行、障害対応、点検）は `docs/OPERATIONS.md` にあります。

管理画面のパスワードは環境変数 `KABANMOCHI_ADMIN_PASSWORD` です。未設定のときはログインできません。お支払いは銀行振込（請求書による前払い）のみです。

```bash
npm run build
npm start
```

## テスト

```bash
npm run typecheck
npm test
```

テストは外部につながりません（DBはメモリ上、通知先とメールAPIは差し替え）。公開してはならない語の検査も含みます。
