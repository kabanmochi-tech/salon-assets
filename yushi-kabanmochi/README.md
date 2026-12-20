# 融資のかばんもち

SK Libra株式会社が提供する、金融機関へ持ち込む完成した融資書類の作成支援サイトです。公開ページ、申込フォーム、特定商取引法に基づく表記、利用規約、プライバシーポリシー、管理用の申込一覧を含みます。

公開は Cloudflare Pages（無料枠）です。ページは静的ファイル、申込と管理は Pages Functions、データは D1 です。

## ページ

- `/` ご案内と申込フォーム
- `/apply` 申込フォーム
- `/video` ビデオのかばんもち（準備中・先行案内）
- `/tokushoho` 特定商取引法に基づく表記
- `/terms` 利用規約
- `/privacy` プライバシーポリシー
- `/admin` 申込一覧（管理用パスワード）。検索、絞り込み、通知の再送、請求・入金・資料受領日の管理、CSV
- `/api/health` 稼働確認（DB、マイグレーション、設定の有無、未達の通知件数）
- `/api/health/live` Functions が起きているかだけの確認

## 開発

```bash
npm install
npm run build
npx wrangler d1 migrations apply yushi-kabanmochi --local
npx wrangler pages dev out
```

本番で D1 バインディング `DB` がないと、サーバーは申込を受け付けません（メモリ上の一時DBには切り替わりません）。

環境変数の一覧と載せ方は `docs/CLOUDFLARE_PAGES.md`、運用は `docs/OPERATIONS.md` にあります。

管理画面のパスワードは `KABANMOCHI_ADMIN_PASSWORD` です。未設定のときはログインできません。お支払いは銀行振込（請求書による前払い）のみです。

## テスト

```bash
npm run typecheck
npm test
```

テストは外部につながりません（DBはメモリ上の SQLite、通知先とメールAPIは差し替え）。公開してはならない語の検査も含みます。
