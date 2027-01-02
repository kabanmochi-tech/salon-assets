# 融資のかばんもち — Cloudflare Pages（無料枠）への載せ方

公開ページは Cloudflare Pages の静的ファイルとして配信します。申込・管理・ヘルスチェックは Pages Functions、データは D1（無料の SQLite）です。Render のスリープ待ちはありません。

この文書にはパスワード、接続URL、APIキーを書きません。値は Cloudflare のシークレットと、手元の `.dev.vars` にだけ置きます。

## 全体のしくみ

| 部品 | 置き場所 | 役割 |
| --- | --- | --- |
| 公開ページ | Cloudflare Pages 静的アセット | `/` `/apply` `/thanks` `/admin` など。コールドスタートなし |
| API | Pages Functions（`functions/`） | 申込、管理、通知の再送、ヘルスチェック |
| データベース | D1 `yushi-kabanmochi`（バインディング名 `DB`） | 申込、通知の記録、履歴、署名鍵、レート制限 |
| オーナー通知 | `OWNER_NOTIFY_EMAIL`（Resend） | 申込のたびにサイトから直接メール。失敗は3回まで再試行し、それでも送れなければ `APPLY_NOTIFY_WEBHOOK_URL` へ署名付き POST |
| 受付確認メール | Resend（任意） | 未設定なら送らず「未設定のため送信なし」と記録 |

本番で `DB` バインディングがないとき、アプリはメモリ上の一時DBへ切り替えません。`/api/health` は 503 を返します。

無料枠の目安（変わることがあるので、作業前に公式ページで確認）:

- Pages の静的リクエスト: 無料・無制限
- Pages Functions: Workers 無料枠と同じ。1日 100,000 リクエスト、1回あたり CPU 10ms
- D1 無料: 1日 500万行読み取り、10万行書き込み、1データベース 500MB

公開ページは Functions を呼ばないので、閲覧だけでは Functions の回数を使いません。

## 初回セットアップ

作業ディレクトリは `yushi-kabanmochi` です。Node.js 22 を使います。

```bash
npm ci
npx wrangler login
npx wrangler d1 create yushi-kabanmochi
```

表示された `database_id` を `wrangler.jsonc` の `d1_databases[0].database_id` に書き写します。リポジトリに入っている値はローカル用の仮IDです。

```bash
npx wrangler d1 migrations apply yushi-kabanmochi --remote
```

Pages プロジェクトを作り、D1 をバインドします。

```bash
npx wrangler pages project create yushi-kabanmochi --production-branch cursor/yushi-kabanmochi-067e
```

ダッシュボード（Workers & Pages → yushi-kabanmochi → Settings → Bindings）で D1 `yushi-kabanmochi` を変数名 `DB` として結びます。`wrangler.jsonc` を正とする場合は、同じバインディングをファイル側にも書いてあります。

シークレット（値はチャットや Git に出さない）:

```bash
npx wrangler pages secret put KABANMOCHI_ADMIN_PASSWORD --project-name yushi-kabanmochi
npx wrangler pages secret put APPLY_NOTIFY_WEBHOOK_URL --project-name yushi-kabanmochi
npx wrangler pages secret put APPLY_NOTIFY_WEBHOOK_SECRET --project-name yushi-kabanmochi
npx wrangler pages secret put APP_BASE_URL --project-name yushi-kabanmochi
```

受付確認メールを使うときだけ:

```bash
npx wrangler pages secret put RESEND_API_KEY --project-name yushi-kabanmochi
npx wrangler pages secret put RESEND_FROM_EMAIL --project-name yushi-kabanmochi
```

`APP_BASE_URL` は公開オリジンです。例: `https://yushi-kabanmochi.pages.dev`。独自ドメインにしたらそのオリジンに変えます。

ビルドとデプロイ（**必ず `yushi-kabanmochi` ディレクトリで実行する**）:

```bash
npm run pages:deploy
```

このコマンドは、ビルド、アップロード、公開後の確認までを続けて行います。

- ビルドは、画面のファイルと、申込・管理・ヘルスチェックのサーバー処理を、どちらも `out/` に入れます（サーバー処理は `out/_worker.js`）。最後に中身を点検し、サーバー処理が欠けていればビルドを失敗にします。
- そのため `out/` はそれだけで完結しています。別のディレクトリから `out/` を上げても、サーバー処理が抜けることはありません。
- **`out/` 以外のフォルダや、`npx next build` だけで作ったものを上げないでください。** 2026年12月22日に、画面のファイルだけが上がって申込を受け付けられなくなる障害がありました。
- アップロード後、`scripts/verify-live.mjs` が本番を外から確認します（ページの表示、サーバー処理、D1、申込の受付口）。失敗したら、その場で原因が表示されます。申込データは作りません。

公開中のサイトだけを確認したいとき:

```bash
npm run verify:live
```

### 自動デプロイ（おすすめ）

GitHub にシークレットを2つ入れると、`cursor/yushi-kabanmochi-067e` へのマージのたびに、テスト→ビルド→マイグレーション→デプロイ→公開後の確認までを自動で行います（`.github/workflows/yushi-kabanmochi-deploy.yml`）。手元からのデプロイが要らなくなり、手順違いによる事故がなくなります。

1. Cloudflare ダッシュボード → My Profile → API Tokens → Create Token。権限は Account の「Cloudflare Pages: Edit」と「D1: Edit」。
2. GitHub → リポジトリ → Settings → Secrets and variables → Actions → New repository secret で、`CLOUDFLARE_API_TOKEN`（上のトークン）と `CLOUDFLARE_ACCOUNT_ID`（ダッシュボード右側の Account ID）を登録する。
3. 以後はマージするだけ。失敗すると GitHub からメールが届く。

シークレットが未設定のあいだ、このワークフローは何もしません。

確認:

- `https://<project>.pages.dev/api/health/live` が 200
- `https://<project>.pages.dev/api/health` が 200 で `"database":true`、`"schema":true`
- `/admin` にログインできる
- `/apply` から1件申し込み、サンクス画面の受付番号と管理画面への表示を確認

## 環境変数

| 変数名 | 必須 | 用途 |
| --- | --- | --- |
| D1 バインディング `DB` | 必須 | 申込の保存先。ないと申込を受け付けず、`/api/health` が 503 |
| `KABANMOCHI_ADMIN_PASSWORD` | 必須 | `/admin` のパスワード |
| `APPLY_NOTIFY_WEBHOOK_URL` | 予備 | メールで送れないときのオーナー通知の送信先 |
| `APPLY_NOTIFY_WEBHOOK_SECRET` | 予備 | 上の通知の署名用 |
| `APP_BASE_URL` | 推奨 | 公開オリジン。通知内の管理画面リンクと CSRF の照合に使う |
| `RESEND_API_KEY` | 任意 | 受付確認メール |
| `RESEND_FROM_EMAIL` | 任意 | 受付確認メールの差出人 |
| `RESEND_REPLY_TO` | 任意 | 返信先 |
| `OWNER_NOTIFY_EMAIL` | 必須 | 申込の即時通知と、毎朝の「今日やること」メールの宛先（メール設定も必要） |

## Render の Postgres から D1 へ移す

申込が来にくい時間に行います。書き出したファイルには個人情報が入るので、Git に入れません。

1. Render の External Database URL を控える。
2. 書き出す。

   ```bash
   DATABASE_URL='<Render の External Database URL>' node scripts/export-postgres-to-d1.mjs ~/kabanmochi-d1-import.sql
   ```

3. 先に D1 のマイグレーションを当ててから、書き出した SQL を入れる。

   ```bash
   npx wrangler d1 migrations apply yushi-kabanmochi --remote
   npx wrangler d1 execute yushi-kabanmochi --remote --file ~/kabanmochi-d1-import.sql
   ```

4. 件数を比べる。

   ```bash
   psql '<Render の External URL>' -c 'select count(*) from applications'
   npx wrangler d1 execute yushi-kabanmochi --remote --command 'select count(*) as n from applications'
   ```

5. `/admin` で以前と同じ申込が見えることを確認する。署名鍵は `app_settings` に入っているので、一緒に移せばサンクス画面の古いリンクも開ける。
6. 切り替え後に古い DB へ入った申込がないか、受付日時で確認する。古い Render の DB は、確認が済むまで消さない。

手元で試すとき:

```bash
npx wrangler d1 execute yushi-kabanmochi --local --file ~/kabanmochi-d1-import.sql
```

## 手元での確認

```bash
npm run build
npx wrangler d1 migrations apply yushi-kabanmochi --local
npx wrangler pages dev out
```

`.dev.vars` に管理パスワードなどを置きます（Git 対象外）。

```
KABANMOCHI_ADMIN_PASSWORD=...
APPLY_NOTIFY_WEBHOOK_URL=...
APPLY_NOTIFY_WEBHOOK_SECRET=...
APP_BASE_URL=http://127.0.0.1:8788
```

自動テスト（外部にはつながない）:

```bash
npm run typecheck
npm test
```

## 通知の再送

届かなかったオーナー通知と受付確認メールは、`/api/health` が呼ばれるたびに再送を試みます。GitHub Actions などで数分おきに `/api/health` を呼ぶと、人が気づかなくても回収できます。手動再送は管理画面の「通知を再送」です（`POST /api/admin/applications/[id]/resend-notify`）。

## 障害のとき

- `/api/health` が 503 で `"database":false` … D1 バインディング `DB` がない。ダッシュボードで結び直して再デプロイする。
- `"schema":false` … `npx wrangler d1 migrations apply yushi-kabanmochi --remote` を実行する。
- 公開ページは出るが申込が保存できない … 上と同じ。入力内容は申込者の画面に残る。
- Functions が `Worker exceeded resource limits` … 無料枠の CPU 10ms を超えている。公開ページは静的なので通常は起きない。続くなら Workers の有料枠を検討する。
