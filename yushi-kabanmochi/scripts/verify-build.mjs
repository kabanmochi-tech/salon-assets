// Refuses a build output that would deploy pages without their server side.
// Run automatically at the end of `npm run build`.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const out = join(process.cwd(), "out");
const problems = [];

for (const page of ["index.html", "apply.html", "thanks.html", "admin.html", "_headers"]) {
  if (!existsSync(join(out, page))) problems.push(`out/${page} がありません`);
}

const worker = join(out, "_worker.js");
let workerSource = "";
if (!existsSync(worker)) problems.push("out/_worker.js がありません（申込・管理・ヘルスチェックの処理が入っていません）");
else if (statSync(worker).isDirectory()) {
  for (const name of readdirSync(worker)) {
    if (name.endsWith(".js") || name.endsWith(".mjs")) workerSource += readFileSync(join(worker, name), "utf8");
  }
} else workerSource = readFileSync(worker, "utf8");

const routes = [
  "/api/applications",
  "/api/thanks",
  "/api/health",
  "/api/health/live",
  "/api/admin/login",
  "/api/admin/logout",
  "/api/admin/applications",
  "/api/admin/applications/:id",
  "/api/admin/applications/:id/resend-notify",
  "/api/admin/export",
  "/api/admin/backup",
];
if (workerSource !== "") {
  for (const route of routes) {
    if (!workerSource.includes(`"${route}"`)) problems.push(`サーバー処理に ${route} が入っていません`);
  }
}

const routesFile = join(out, "_routes.json");
if (!existsSync(routesFile)) problems.push("out/_routes.json がありません");
else {
  const include = JSON.parse(readFileSync(routesFile, "utf8")).include ?? [];
  if (!include.some((pattern) => pattern.startsWith("/api"))) problems.push("out/_routes.json が /api をサーバー処理へ回していません");
}

if (problems.length > 0) {
  console.error("\nビルドの確認に失敗しました。このままデプロイすると申込を受け付けられません。");
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}
console.log(`build check: pages and server side are both in out/ (${routes.length} API routes)`);
