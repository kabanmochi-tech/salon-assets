import { readdir, readFile } from "node:fs/promises";
import pg from "pg";
import { describeTarget, pgConnection } from "./pg-config.mjs";

const url = process.env.DATABASE_URL?.trim() ?? "";
const files = (await readdir("migrations").catch(() => []))
  .filter((f) => f.endsWith(".sql"))
  .sort();
if (url === "" || files.length === 0) {
  // On Render a missing DATABASE_URL must stop the deploy, not ship a server without a database.
  if (url === "" && process.env.RENDER === "true") {
    console.error("migrate: DATABASE_URL is not set on Render. Set it in the service's Environment and deploy again.");
    process.exit(1);
  }
  console.log("migrate: nothing to do");
  process.exit(0);
}
// The session lock needs a direct connection: DATABASE_URL may go through a
// transaction pooler, which would keep the lock after this script exits.
const target = process.env.DATABASE_URL_UNPOOLED?.trim() || url;
const { connectionString, ssl, sslMode } = pgConnection(target, process.env.DATABASE_SSL);
console.log(`migrate: connecting to ${describeTarget(target)} (ssl: ${sslMode})`);
const client = new pg.Client({ connectionString, ssl, connectionTimeoutMillis: 20_000 });
await client.connect();
try {
  await client.query("set lock_timeout = '60s'");
  await client.query("select pg_advisory_lock(7272741)");
  await client.query(
    "create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())",
  );
  const done = new Set((await client.query("select name from schema_migrations")).rows.map((r) => r.name));
  const pending = files.filter((f) => !done.has(f));
  for (const file of pending) {
    await client.query("begin");
    try {
      await client.query(await readFile(`migrations/${file}`, "utf8"));
      await client.query("insert into schema_migrations (name) values ($1)", [file]);
      await client.query("commit");
      console.log(`migrate: applied ${file}`);
    } catch (error) {
      await client.query("rollback");
      throw error;
    }
  }
  if (pending.length === 0) console.log("migrate: up to date");
} finally {
  await client.end();
}
