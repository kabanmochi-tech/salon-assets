# 融資のかばんもち 運用手順書

提供：SK Libra株式会社／サービス名：融資のかばんもち／顧客向け公式LINE：かばんもち【公式】（https://lin.ee/YVTPPq0 、ID `@642nqlub`）

この文書には設定値（パスワード、接続URL、APIキー、Webhook の URL やシークレット）を書きません。値は Render の Environment にだけ置きます。

---

## 1. 全体のしくみ

| 部品 | 置き場所 | 役割 |
| --- | --- | --- |
| Webアプリ | Render Web Service `yushi-kabanmochi`（ブランチ `cursor/yushi-kabanmochi-067e`、rootDir `yushi-kabanmochi`、autoDeploy） | 公開ページ、申込フォーム、管理画面 |
| データベース | PostgreSQL（`DATABASE_URL`） | 申込、通知の記録、履歴、署名鍵 |
| オーナー通知 | `APPLY_NOTIFY_WEBHOOK_URL` へ署名付き POST | 申込のたびにオーナーへメールとチャットで知らせる |
| 受付確認メール | Resend（`RESEND_API_KEY`、`RESEND_FROM_EMAIL`） | 申込者へ受付番号と今後の流れを送る。未設定なら送らない |
| 見張り | GitHub Actions `keep-render-awake`（`main` ブランチ） | スリープ防止、`/api/health` の確認、未達通知の自動再送のきっかけ |

申込1件の流れは次のとおりです。

1. 申込フォームが `/api/applications` へ送信する。フォームは送信ごとに固有のキーを付ける。
2. サーバーが申込を保存する。保存できた時点で申込者にはサンクス画面を返す。
3. 返したあとで、オーナー通知と受付確認メールを送る。どちらも一時的な失敗は自動で3回まで試す。
4. 結果（送信済／失敗／未設定のため送信なし、試行回数、直近のエラー、日時）を申込ごとに記録する。
5. それでも届かなかった通知は、`/api/health` が呼ばれるたびに再送を試みる（keep-alive が10分ごとに呼ぶ）。オーナー通知は自動で合計12回、受付確認メールは6回まで。そのあとは管理画面の「通知を再送」で手動再送する。

通知やメールが失敗しても、申込の保存とサンクス画面は止まりません。

---

## 2. 環境変数

| 変数名 | 必須 | 用途 |
| --- | --- | --- |
| `DATABASE_URL` | 必須 | PostgreSQL の接続文字列。本番でこれがないとサーバーは申込を受け付けず、`/api/health` が 503 になる（メモリ上の一時DBには切り替わらない） |
| `KABANMOCHI_ADMIN_PASSWORD` | 必須 | `/admin` のパスワード |
| `APPLY_NOTIFY_WEBHOOK_URL` | 必須 | オーナー通知の送信先 |
| `APPLY_NOTIFY_WEBHOOK_SECRET` | 必須 | オーナー通知の署名用 |
| `NODE_VERSION` | 必須（Render） | Node.js のバージョン。20 以上（22 を推奨） |
| `DATABASE_URL_UNPOOLED` | 任意 | マイグレーション用の直結（プーラーを通さない）接続。Neon や Supabase でプーラー経由の URL を `DATABASE_URL` に入れるときに設定する |
| `DATABASE_SSL` | 任意 | TLS の自動判定を上書きする。`disable`／`require`（暗号化のみ）／`verify`（証明書も検証） |
| `APP_BASE_URL` | 任意 | サイトの公開オリジン（例 `https://example.com`）。通知内の管理画面リンクと、フォーム送信元の確認に使う。未設定なら Render が自動で渡す `RENDER_EXTERNAL_URL`、それもなければ `https://yushi-kabanmochi.onrender.com`。独自ドメインにしたら設定する |
| `RESEND_API_KEY` | 任意 | 受付確認メールの API キー |
| `RESEND_FROM_EMAIL` | 任意 | 受付確認メールの差出人（Resend で認証したドメインのアドレス） |
| `RESEND_REPLY_TO` | 任意 | 受付確認メールへの返信先 |
| `ALLOW_EPHEMERAL_DB` | 使わない | 手元の PC で `npm start` を試すときだけ `1`。Render では無視される |

TLS の自動判定：ドットのないホスト名（Render の Internal URL）と localhost は TLS なし。`*.neon.tech` は証明書を検証。それ以外の外部ホスト（Supabase、Render の External URL など）は暗号化のみ。URL に `sslmode=disable` や `sslmode=verify-full` があればそれに従う。

---

## 3. デプロイ後に一度だけ行う設定

1. Render → `yushi-kabanmochi` → Settings → Health Check Path に `/api/health/live` を入れる。
   - `/api/health/live` はサーバーが起きていれば 200 を返す。DB には触れない。
   - DB まで確認する `/api/health` をここに入れると、DB の一時障害のときに Render が全ページを止めてしまうので、ここには入れない。`/api/health` は keep-alive 側で見張る。
2. `https://yushi-kabanmochi.onrender.com/api/health` を開き、`"ok":true`、`"database":true`、`"schema":true`、`"notifyWebhook":true`、`"adminPassword":true` を確認する。
3. 受付確認メールを使うなら、Resend でドメインを認証し、`RESEND_API_KEY` と `RESEND_FROM_EMAIL` を Render の Environment に追加する。`/api/health` の `"autoreplyMail"` が `true` になる。料金と送信上限は Resend の公式ページ（https://resend.com/pricing ）で確認する。
4. `main` の keep-alive を新しい内容に置き換える（下の「6. keep-alive」）。

---

## 4. データベースを期限前に移す（期限：2027年1月17日 22:09 日本時間）

Render の無料 PostgreSQL は作成から30日で削除されます。今の DB の削除予定は **2027-01-17T13:09:45Z**（日本時間 2027年1月17日 22:09）です。**2027年1月10日までに**、次のどちらかを済ませます。料金と無料枠の条件は変わることがあるので、作業の前に各社の公式ページで確認します（Render: https://render.com/pricing 、Neon: https://neon.com/pricing 、Supabase: https://supabase.com/pricing ）。

### 方法A：Render の有料プランに上げる（いちばん手間が少ない）

1. Render → `yushi-kabanmochi-db` → Info → Instance Type を有料プランに変える。
2. 接続先は変わらないので、アプリ側の作業はない。`/api/health` が 200 のままか確認する。

### 方法B：Neon（または Supabase）へ移す

用意するもの：PostgreSQL のクライアント（`pg_dump`、`pg_restore`、`psql`。バージョン16以上）が入った PC。

作業は申込が来にくい時間（平日の早朝など）に行います。所要は15分ほどです。

1. **移行先を作る。** Neon でプロジェクトを作る（リージョンは Singapore、PostgreSQL 16 以上）。接続文字列を2つ控える：プーラー経由（Pooled）と直結（Direct）。Supabase の場合は Transaction pooler と Direct connection。
2. **いまの DB を書き出す。** Render → `yushi-kabanmochi-db` → Connect → External Database URL を取り、手元の PC で実行する。

   ```bash
   cd yushi-kabanmochi
   DATABASE_URL='<Render の External Database URL>' bash scripts/backup.sh
   ```

   `~/kabanmochi-backups/kabanmochi-YYYYMMDD-HHMMSS.dump` ができる。表示された申込件数と開始時刻を控える。
3. **移行先へ入れる。**

   ```bash
   pg_restore --no-owner --no-privileges --clean --if-exists \
     --dbname='<移行先の直結 URL>' ~/kabanmochi-backups/kabanmochi-YYYYMMDD-HHMMSS.dump
   ```

4. **件数を比べる。** 両方で同じ数になること。

   ```bash
   psql '<Render の External URL>' -c 'select count(*) from applications'
   psql '<移行先の直結 URL>' -c 'select count(*) from applications; select name from schema_migrations order by 1'
   ```

5. **マイグレーションを確認する。** 何も適用されず `migrate: up to date` と出ればよい。

   ```bash
   DATABASE_URL='<移行先の直結 URL>' npm run migrate
   ```

6. **切り替える。** Render → `yushi-kabanmochi` → Environment で、`DATABASE_URL` を移行先のプーラー経由 URL に、`DATABASE_URL_UNPOOLED` を直結 URL にして保存する。Render が自動で再デプロイする（数分。その間は古いサーバーが応答を続ける）。
   - 変更前の `DATABASE_URL` の値は、戻すときのためにパスワード管理ツールに控えておく。
7. **確かめる。** `/api/health` が 200 で `"database":true`、`"schema":true`。`/admin` にログインして、申込一覧が以前と同じ件数で見えること。
8. **書き出しから切り替えまでの間に来た申込を拾う。** 手順2の開始時刻より後の申込が古い DB に残っていないかを見る。

   ```bash
   psql '<Render の External URL>' -c "select receipt_no, created_at from applications where created_at > '<手順2の開始時刻。例 2027-01-08 06:00+09>'"
   ```

   0件なら完了。あれば、その行だけ移す。

   ```bash
   psql '<Render の External URL>' -c "\copy (select * from applications where created_at > '<同じ時刻>') to stdout" \
     | psql '<移行先の直結 URL>' -c "\copy applications from stdin"
   ```

9. **古い DB は消さない。** 期限で自動削除されるまで置いておく（戻し先になる）。

**戻し方：** Render の Environment で `DATABASE_URL` を控えておいた元の値に戻し、`DATABASE_URL_UNPOOLED` を消して保存する。切り替え後に新しい DB へ入った申込は、手順8と同じ要領で元の DB へ移す。

補足：
- 管理画面のログインやサンクス画面の署名鍵は DB の `app_settings` に入っているので、DB ごと移せば引き継がれる。
- 無料枠の DB には、使われない時間が続くと止まるものがある。keep-alive が10分ごとに `/api/health`（DB に `select 1` を送る）を呼ぶので、日中は止まらない。止まっていても、最初の接続で数秒待てば起きる。

### 定期バックアップ

- 月に1回と、DB を触る作業の前に、手順2の `scripts/backup.sh` を実行する。
- `pg_dump` が使えないときは、`/admin` の「CSVを書き出す」で全件を保存する（通知の記録と内部メモも入る）。
- バックアップと CSV には個人情報が入っている。**Git に入れない。共有フォルダに置かない。** `.gitignore` で `*.dump`、`*.csv`、`backups/` は除外してあり、`backup.sh` はリポジトリの中には書き出さない。
- 復元の練習：手元の PostgreSQL に `pg_restore` して件数が合うことを、年に1回は確かめる。

---

## 5. 障害対応

### 5-1. サイトが 502 になる、開くのが遅い

1. 1分待ってもう一度開く。Render の無料枠は15分アクセスがないとスリープし、起きるまでの数十秒は 502 や待ち時間が出る。
2. 続くなら `/api/health/live` を開く。200 ならサーバーは動いている。
3. 200 にならないなら、Render → `yushi-kabanmochi` → Logs と Events を見る。直前のデプロイが失敗していれば Events から1つ前のデプロイに Rollback する。
4. 何度も起きるなら、GitHub → Actions → `Keep Render awake` が10分おきに成功しているかを見る。止まっていれば「6. keep-alive」を確認する。根本的に無くすには、Web Service を有料プランにする（スリープしなくなる）。

### 5-2. 申込があったのにオーナー通知が来ない

1. `/admin` を開く。届いていない申込があると、いちばん上に「通知が届いていない申込がN件あります」と出る。「通知の要確認」で絞り込める。
2. その申込の「オーナー通知」の欄で、直近のエラーを見る。

   | 表示 | 意味 | すること |
   | --- | --- | --- |
   | `webhook_not_configured` | 送信先かシークレットが未設定 | Render の Environment に `APPLY_NOTIFY_WEBHOOK_URL` と `APPLY_NOTIFY_WEBHOOK_SECRET` があるか確認 |
   | `http_401`、`http_403` | 受信側が署名を拒否 | 受信側と Render でシークレットが同じか確認 |
   | `http_404`、`http_410` | 送信先の URL が無効 | 受信側の URL を取り直して `APPLY_NOTIFY_WEBHOOK_URL` を更新 |
   | `http_5xx`、`timeout`、`network_…` | 受信側の一時的な不調 | 10分ほどで自動再送される。急ぐなら次の手順 |

3. 原因を直したら、その申込の「通知を再送」を押す。「オーナー通知を再送しました。」と出て、バッジが「送信済」になれば完了。
4. 申込の内容そのものは管理画面で読めるので、通知を待たずに対応を始めてよい。

受信側へ：再送のときは本文の `redelivery` が `true` になる。同じ申込（`id` が同じ）を2回受け取ることがある。

### 5-3. 受付確認メールが届かないと言われた

1. `/admin` でその申込を検索し、「受付確認メール」のバッジを見る。
2. 「未設定のため送信なし」なら、`RESEND_API_KEY` と `RESEND_FROM_EMAIL` を設定する。「失敗」なら直近のエラーを見る（`http_403` や `http_422` は差出人ドメインの認証が終わっていないことが多い）。
3. 「メールを再送」を押す。
4. 「送信済」なのに届かないなら、迷惑メールフォルダを見てもらう。それでもなければ、公式LINE「かばんもち【公式】」で受付番号をお伝えする。

### 5-4. データベースに届かない（`/api/health` が 503）

1. `/api/health` を開く。`"databaseUrl":false` なら `DATABASE_URL` が消えている。Render の Environment で入れ直す。
2. `"databaseUrl":true` で `"database":false` なら、DB 側の障害か、接続文字列が古い。DB のダッシュボードで稼働状況を見る。パスワードを変えたなら `DATABASE_URL` を更新する。
3. `"database":true` で `"schema":false` なら、マイグレーションが当たっていない。Render で Manual Deploy をやり直す（ビルドの最後に自動で当たる）。ログに `migrate: applied 002_reliability_and_crm.sql` か `migrate: up to date` が出る。
4. この間、公開ページは表示されるが、申込は「受け付けを保存できませんでした」となる。入力内容は申込者の画面に残るので、復旧後にもう一度押してもらえばよい（二重にはならない）。長引くときは公式LINEで案内する。
5. DB が消えてしまった場合は、最新のバックアップから「4. 方法B」の手順3以降で復元する。

### 5-5. 特定商取引法に基づく開示の請求が来た

サイトの表記では、所在地・電話番号・電子メールアドレス・運営統括責任者は「ご請求をいただければ遅滞なく開示」としています。

1. 請求を受けた日時と経路（公式LINE／申込フォーム）を控える。管理画面に申込があれば内部メモに書く。
2. **遅滞なく**（目安は当日中、遅くとも翌営業日）、請求のあった経路で、SK Libra株式会社の所在地、電話番号、電子メールアドレス、運営統括責任者の氏名を、文面で返す。
3. 返した日時と内容を控える。
4. 返信の文面は、あらかじめ1通用意しておく（値はこの文書にもリポジトリにも書かない）。

### 5-6. 管理画面に入れない、不審なログイン試行がある

- パスワード違いは15分に8回までで、超えると「試行が続いています」と出る。15分待つ。
- ログインの失敗は Render の Logs に `admin_login_failed` として1行ずつ残る（パスワードと IP アドレスそのものは残さない）。DB の `application_events` にも残る。
- 不審な試行が続くなら、`KABANMOCHI_ADMIN_PASSWORD` を長いものに変える。保存すると再デプロイされ、新しいパスワードで入れる。

---

## 6. keep-alive（`main` ブランチ）

`docs/proposals/keep-render-awake.yml` が新しい内容です。`main` の `.github/workflows/keep-render-awake.yml` をこれで置き換えます（先頭の「提案」コメントは消してよい）。

変わる点：
- 間隔を14分から10分にする（GitHub Actions の遅れで15分を超えないように）。時間帯は 5:00〜23:59 のまま。
- `/api/health` を見て、DB に届かない、マイグレーション未適用、オーナー通知の滞留、必須設定の欠落のどれかでジョブを失敗にする。
- 失敗すると GitHub からメールが来る（GitHub → Settings → Notifications → Actions で「Send notifications for failed workflows only」を有効に）。これが、Webhook が止まっているときの別経路の知らせになる。

GitHub は、60日間リポジトリに動きがないと schedule を自動で止めます。月次点検で Actions が動いているかを見ます。

---

## 7. 点検チェックリスト

### ローンチ前

- [ ] `/api/health` が 200 で、`database`、`schema`、`adminPassword`、`notifyWebhook` が `true`
- [ ] Render の Health Check Path が `/api/health/live`
- [ ] スマートフォンで `/apply` から自分のアドレスで1件申し込み、サンクス画面の受付番号、オーナー通知（メールとチャット）、管理画面への表示を確認。確認が済んだら内部メモに「テスト」と書いてステータスを「完了」にする
- [ ] （受付確認メールを使う場合）その申込で受付確認メールが届く
- [ ] 管理画面で「通知を再送」を押し、再送の通知が届く
- [ ] 公開ページの LINE リンクがすべて `https://lin.ee/YVTPPq0`
- [ ] GitHub Actions の `Keep Render awake` が10分おきに成功している
- [ ] `scripts/backup.sh` で1回バックアップを取った

### 毎月

- [ ] `/admin` の「通知の要確認」が0件
- [ ] `/api/health` が 200
- [ ] GitHub Actions が止まっていない、失敗が続いていない
- [ ] バックアップを1回取る（古いものは3世代残して消す）
- [ ] DB の期限・使用量をダッシュボードで見る（**無料の Render PostgreSQL を使っている間は、削除予定日をカレンダーに入れておく**）
- [ ] Render の Logs に `db_pool_error`、`application_save_failed`、`admin_login_failed` が増えていないか
- [ ] `npm audit` と依存パッケージの更新を確認し、更新するならプルリクエストで CI（型チェック・テスト・ビルド）を通す

---

## 8. 開発者向け

```bash
npm ci
npm run dev        # 手元で起動。DATABASE_URL がなければ .pglite フォルダの一時DBを使う
npm run typecheck  # 型チェック
npm test           # 自動テスト（外部には一切つながない）
npm run build      # 本番ビルド。DATABASE_URL があれば最後にマイグレーションも当てる
```

- テストには、公開してはならない6つの語と旧 LINE アカウントが、ソース、ファイル名、メールの文面、ビルド済みのページに1件もないことを確かめる検査が入っている（`tests/compliance.test.ts`）。文言を変えたら必ず `npm test` を通す。
- マイグレーションは `migrations/NNN_*.sql` を番号順に1回ずつ当てる。既存の行を壊さない書き方（`add column if not exists`、`create table if not exists`）にする。
- 本番 DB に試験用の申込を流し込まない。試すのは手元の DB で。
