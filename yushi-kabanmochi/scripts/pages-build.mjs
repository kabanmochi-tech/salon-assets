// Static export cannot include App Router API routes. Those handlers stay in the
// tree for tests and `next dev`; this script moves them aside for the Pages build.
import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const root = process.cwd();
// Run the tools through Node directly. `npx` is a .cmd file on Windows, which a plain
// spawn cannot start, and the build stopped there without saying why.
const NEXT_BIN = join(root, "node_modules", "next", "dist", "bin", "next");
const WRANGLER_BIN = join(root, "node_modules", "wrangler", "bin", "wrangler.js");

function run(script, args, env = process.env) {
  const result = spawnSync(process.execPath, [script, ...args], { stdio: "inherit", env });
  if (result.error) console.error(`could not start ${script}: ${result.error.message}`);
  return result.status ?? 1;
}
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
  const bundled = run(
    WRANGLER_BIN,
    [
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
    { ...process.env, WRANGLER_SEND_METRICS: "false" },
  );
  if (bundled !== 0) return bundled;
  return run(join(root, "scripts", "verify-build.mjs"), []);
}

try {
  if (existsSync(api)) {
    rmSync(hold, { recursive: true, force: true });
    mkdirSync(hold, { recursive: true });
    cpSync(api, hold, { recursive: true });
    rmSync(api, { recursive: true, force: true });
  }
  const built = run(NEXT_BIN, ["build"]);
  restore();
  if (built !== 0) process.exit(built);
  process.exit(bundleFunctions());
} catch (error) {
  restore();
  console.error(error);
  process.exit(1);
}
