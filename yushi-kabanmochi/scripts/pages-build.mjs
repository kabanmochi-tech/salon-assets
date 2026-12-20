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

try {
  if (existsSync(api)) {
    rmSync(hold, { recursive: true, force: true });
    mkdirSync(hold, { recursive: true });
    cpSync(api, hold, { recursive: true });
    rmSync(api, { recursive: true, force: true });
  }
  const result = spawnSync("npx", ["next", "build"], { stdio: "inherit", env: process.env });
  restore();
  process.exit(result.status ?? 1);
} catch (error) {
  restore();
  console.error(error);
  process.exit(1);
}
