# 融資のかばんもち 運用手順書

提供：SK Libra株式会社／サービス名：融資のかばんもち／顧客向け公式LINE：かばんもち【公式】（https://lin.ee/YVTPPq0 、ID `@642nqlub`）

この文書には設定値（パスワード、APIキー、Webhook の URL やシークレット）を書きません。値は Cloudflare Pages のシークレットにだけ置きます。

載せ方の手順は `docs/CLOUDFLARE_PAGES.md` にあります。

---

## 1. 全体のしくみ

| 部品 | 置き場所 | 役割 |
| --- | --- | --- |
| 公開ページ | Cloudflare Pages 静的アセット | 案内、申込フォーム、サンクス、管理画面の枠 |
| API | Pages Functions | 申込の保存、管理操作、通知、ヘルスチェック |
| データベース | Cloudflare D1（バインディング `DB`） | 申込、通知の記録、履歴、署名鍵、レート制限 |
| オーナー通知 | `APPLY_NOTIFY_WEBHOOK_URL` へ署名付き POST | 申込のたびにオーナーへ知らせる |
| 受付確認メール | Resend（`RESEND_API_KEY`、`RESEND_FROM_EMAIL`） | 未設定なら送らない |

申込1件の流れは次のとおりです。

1. 申込フォームが `/api/applications` へ送信する。フォームは送信ごとに固有のキーを付ける。
2. サーバーが申込を D1 に保存する。保存できた時点で申込者にはサンクス画面を返す。
3. 返したあとで、オーナー通知と受付確認メールを送る。どちらも一時的な失敗は自動で3回まで試す。
4. 結果を申込ごとに記録する。
5. 届かなかった通知は、`/api/health` が呼ばれるたびに再送を試みる。

通知やメールが失敗しても、申込の保存とサンクス画面は止まりません。本番で D1 バインディングがないとき、メモリ上の一時DBには切り替わりません。

---

## 2. 環境変数

| 変数名 | 必須 | 用途 |
| --- | --- | --- |
| D1 バインディング `DB` | 必須 | 申込の保存先。ないと `/api/health` が 503 |
| `KABANMOCHI_ADMIN_PASSWORD` | 必須 | `/admin` のパスワード |
| `APPLY_NOTIFY_WEBHOOK_URL` | 必須 | オーナー通知の送信先 |
| `APPLY_NOTIFY_WEBHOOK_SECRET` | 必須 | オーナー通知の署名用 |
| `APP_BASE_URL` | 推奨 | サイトの公開オリジン |
| `RESEND_API_KEY` | 任意 | 受付確認メール |
| `RESEND_FROM_EMAIL` | 任意 | 受付確認メールの差出人 |
| `RESEND_REPLY_TO` | 任意 | 返信先 |

---

## 3. デプロイ後に一度だけ行う設定

1. D1 を作り、`wrangler.jsonc` の `database_id` を本物に書き換え、マイグレーションを当てる。
2. Pages に `DB` をバインドし、シークレットを入れる。
3. `/api/health` を開き、`"ok":true`、`"database":true`、`"schema":true` を確認する。
4. 独自ドメインにしたら `APP_BASE_URL` をそのオリジンにする。

---

## 4. データの移行とバックアップ

Render の Postgres から移す手順は `docs/CLOUDFLARE_PAGES.md` の「Render の Postgres から D1 へ移す」にあります。

定期バックアップ:

```bash
npx wrangler d1 export yushi-kabanmochi --remote --output ~/kabanmochi-backups/kabanmochi-$(date +%Y%m%d).sql
```

バックアップには個人情報が入っています。Git に入れない。共有フォルダに置かない。

CSV でも全件を保存できます（管理画面の「CSVを書き出す」）。

---

## 5. 障害対応

### サイトが開かない

1. `/api/health/live` を開く。200 なら Functions は動いている。
2. Cloudflare の Pages デプロイ履歴を見る。失敗していれば1つ前に戻す。
3. 公開ページは静的なので、Render のような1分待ちは起きない。

### 申込があったのにオーナー通知が来ない

1. `/admin` を開く。届いていない申込があると、いちばん上に件数が出る。
2. その申込の「オーナー通知」の欄で、直近のエラーを見る。
3. 原因を直したら「通知を再送」を押す。

### `/api/health` が 503

1. `"database":false` なら D1 バインディング `DB` がない。
2. `"schema":false` ならマイグレーションを当てる。
3. この間、公開ページは表示されるが、申込は保存できない。

### 管理画面に入れない

- パスワード違いは15分に8回まで。
- ログインの失敗はログに `admin_login_failed` として残る。

---

## 6. 点検チェックリスト

### ローンチ前

- [ ] `/api/health` が 200 で、`database`、`schema`、`adminPassword`、`notifyWebhook` が `true`
- [ ] スマートフォンで `/apply` から1件申し込み、サンクス画面、オーナー通知、管理画面を確認
- [ ] 管理画面で「通知を再送」を押す
- [ ] 公開ページの LINE リンクがすべて `https://lin.ee/YVTPPq0`
- [ ] D1 のバックアップを1回取る

### 毎月

- [ ] `/admin` の「通知の要確認」が0件
- [ ] `/api/health` が 200
- [ ] D1 の使用量をダッシュボードで見る
- [ ] バックアップを1回取る

---

## 7. 開発者向け

```bash
npm ci
npm run typecheck
npm test
npm run build
npx wrangler pages dev out
```

- テストには、公開してはならない6つの語と旧 LINE アカウントの検査が入っている。
- マイグレーションは `migrations/0001_init.sql`。Postgres 時代のファイルは `migrations/postgres/` に残してある。
- 本番 DB に試験用の申込を流し込まない。
