// Static export cannot include App Router API routes. Those handlers stay in the
// tree for tests and `next dev`; this script moves them aside for the Pages build.
import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const root = process.cwd();
const api = join(root, "src", "app", "api");
const hold = join(root, ".pages-api-hold");

function restore() {
  if (existsSync(hold)) {
    rmSync(api, { recursive: true, force: true });
    cpSync(hold, api, { recursive: true });
    rmSync(hold, { recursive: true, force: true });
  }
}

// The server side (applications, admin, health) is compiled into out/_worker.js, so the
// output folder is complete by itself. Uploading `out` from any directory, with any
// tool, ships the pages and the server together; a deploy can no longer leave the
// application form without its backend.
function bundleFunctions() {
  const out = join(root, "out");
  const worker = join(out, "_worker.js");
  rmSync(worker, { recursive: true, force: true });
  const bundled = spawnSync(
    "npx",
    [
      "wrangler",
      "pages",
      "functions",
      "build",
      "functions",
      "--outdir",
      worker,
      "--output-routes-path",
      join(out, "_routes.json"),
      "--build-output-directory",
      out,
      "--compatibility-date",
      "2026-12-20",
      "--compatibility-flags",
      "nodejs_compat",
    ],
    { stdio: "inherit", env: { ...process.env, WRANGLER_SEND_METRICS: "false" } },
  );
  if ((bundled.status ?? 1) !== 0) return bundled.status ?? 1;
  const check = spawnSync("node", ["scripts/verify-build.mjs"], { stdio: "inherit" });
  return check.status ?? 1;
}

try {
  if (existsSync(api)) {
    rmSync(hold, { recursive: true, force: true });
    mkdirSync(hold, { recursive: true });
    cpSync(api, hold, { recursive: true });
    rmSync(api, { recursive: true, force: true });
  }
  const result = spawnSync("npx", ["next", "build"], { stdio: "inherit", env: process.env });
  restore();
  if ((result.status ?? 1) !== 0) process.exit(result.status ?? 1);
  process.exit(bundleFunctions());
} catch (error) {
  restore();
  console.error(error);
  process.exit(1);
}
