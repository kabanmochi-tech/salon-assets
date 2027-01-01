// Checks a deployed site from the outside: pages load, the server side answers, the
// database is reachable, and the application endpoint is really there.
//   node scripts/verify-live.mjs [https://yushi-kabanmochi.pages.dev]
// It sends no application: the one POST carries an empty form, which a healthy
// server rejects with a field-by-field answer and saves nothing.
const base = (process.argv[2] ?? process.env.APP_BASE_URL ?? "https://yushi-kabanmochi.pages.dev").replace(/\/+$/, "");
const problems = [];

async function get(path) {
  const response = await fetch(`${base}${path}`, { redirect: "manual", signal: AbortSignal.timeout(20_000) });
  return { status: response.status, text: await response.text(), type: response.headers.get("content-type") ?? "" };
}

async function attempt() {
  problems.length = 0;
  for (const path of ["/", "/apply", "/thanks", "/admin", "/tokushoho", "/terms", "/privacy"]) {
    const page = await get(path).catch(() => null);
    if (!page || page.status !== 200 || !page.type.includes("text/html")) problems.push(`${path} が表示できません（HTTP ${page?.status ?? "応答なし"}）`);
  }
  // When the deploy job names the commit it uploaded, make sure that is what is live:
  // an upload that landed as a preview would otherwise pass against the old site.
  const expected = (process.env.EXPECT_COMMIT ?? "").trim();
  if (expected !== "") {
    const build = await get("/build.json").catch(() => null);
    let commit = "";
    try {
      commit = JSON.parse(build?.text ?? "").commit ?? "";
    } catch {
      commit = "";
    }
    if (commit !== expected) problems.push("公開中のサイトが今回のデプロイ内容になっていません（プレビューとして上がったか、反映待ちの可能性）");
  }
  const live = await get("/api/health/live").catch(() => null);
  if (!live || live.status !== 200 || !live.type.includes("json")) {
    problems.push("サーバー処理が動いていません（/api/health/live）。画面のファイルだけがデプロイされた可能性があります");
    return;
  }
  const health = await get("/api/health").catch(() => null);
  let body = null;
  try {
    body = JSON.parse(health?.text ?? "");
  } catch {
    body = null;
  }
  if (!health || health.status !== 200 || !body?.ok) problems.push(`/api/health が正常ではありません（HTTP ${health?.status ?? "応答なし"}）。D1 のバインディングとマイグレーションを確認してください`);
  else {
    if (!body.config?.adminPassword) problems.push("管理用パスワードが未設定です");
    // dailyDigest is true when the site can mail the owner, which is how notices go out.
    if (!body.config?.dailyDigest && !body.config?.notifyWebhook) problems.push("オーナー通知の設定がありません");
  }
  const apply = await fetch(`${base}/api/applications`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: base },
    body: "{}",
    signal: AbortSignal.timeout(20_000),
  }).catch(() => null);
  const answer = apply ? await apply.json().catch(() => null) : null;
  if (!apply || apply.status !== 400 || answer?.ok !== false || !answer?.errors) {
    problems.push(`申込の受付口（/api/applications）が正しく応答しません（HTTP ${apply?.status ?? "応答なし"}）`);
  }
  const board = await get("/api/admin/applications").catch(() => null);
  if (!board || board.status !== 401) problems.push(`管理画面のAPIが正しく応答しません（HTTP ${board?.status ?? "応答なし"}）`);
}

// A fresh deployment can take a moment to reach every edge location.
for (let round = 1; round <= 4; round += 1) {
  await attempt();
  if (problems.length === 0) break;
  if (round < 4) await new Promise((resolve) => setTimeout(resolve, 15_000));
}

if (problems.length > 0) {
  console.error(`\n${base} の確認に失敗しました。`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}
console.log(`live check passed: ${base} (pages, server side, database, application endpoint)`);
