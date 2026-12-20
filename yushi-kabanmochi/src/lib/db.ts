import "server-only";
import { readdir, readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import pg from "pg";
import { pgConnection } from "../../scripts/pg-config.mjs";

// On globalThis, not in module variables: dev servers such as Next.js load this
// module more than once and reload it on edits, and each copy must share one database.
const cache = globalThis as unknown as { dbPool?: pg.Pool; dbLocal?: Promise<PGlite> };

function databaseUrl(): string {
  return process.env.DATABASE_URL?.trim() ?? "";
}

export function databaseConfigured(): boolean {
  return databaseUrl() !== "";
}

function building(): boolean {
  return process.env.npm_lifecycle_event === "build" || process.env.NEXT_PHASE === "phase-production-build";
}

/**
 * True where losing data would be silent: any hosted or production server.
 * There the app must have DATABASE_URL and never falls back to the local PGlite,
 * which lives in memory and forgets every application on restart.
 * ALLOW_EPHEMERAL_DB=1 opts a local `npm start` preview back in; Render ignores it.
 */
export function requiresRealDatabase(): boolean {
  if (building()) return false;
  if (process.env.RENDER === "true") return true;
  if ((process.env.CURSOR_APP_ID?.trim() ?? "") !== "") return true;
  return process.env.NODE_ENV === "production" && process.env.ALLOW_EPHEMERAL_DB !== "1";
}

function pool(): pg.Pool {
  if (cache.dbPool) return cache.dbPool;
  const { connectionString, ssl } = pgConnection(databaseUrl(), process.env.DATABASE_SSL);
  const created = new pg.Pool({
    connectionString,
    ssl,
    max: 5,
    connectionTimeoutMillis: 10_000,
    idleTimeoutMillis: 30_000,
    query_timeout: 20_000,
    keepAlive: true,
    // Serverless Postgres closes idle connections; recycle ours before that.
    maxLifetimeSeconds: 300,
  });
  // Without a listener, an idle client dropped by the database (restart, idle
  // timeout, failover) raises an unhandled 'error' and takes the process down.
  created.on("error", (error) => {
    console.error(JSON.stringify({ evt: "db_pool_error", name: error.name, code: (error as { code?: string }).code ?? null }));
  });
  cache.dbPool = created;
  return created;
}

export async function sql<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  if (databaseConfigured()) {
    return (await pool().query(text, params)).rows as T[];
  }
  if (requiresRealDatabase()) {
    throw new Error(
      "DATABASE_URL is not set. This server refuses to run on a temporary in-memory database. Set DATABASE_URL in the hosting environment and restart.",
    );
  }
  cache.dbLocal ??= startLocal().catch((error: unknown) => {
    cache.dbLocal = undefined;
    throw error;
  });
  return (await (await cache.dbLocal).query<T>(text, params)).rows;
}

async function startLocal(): Promise<PGlite> {
  // Two processes writing one PGlite folder corrupt it, so only the dev server
  // keeps a folder. Builds, tests and local previews get a fresh in-memory database.
  const db = new PGlite(process.env.NODE_ENV === "development" ? ".pglite" : undefined);
  try {
    await db.exec("create table if not exists schema_migrations (name text primary key)");
    const done = new Set(
      (await db.query<{ name: string }>("select name from schema_migrations")).rows.map((r) => r.name),
    );
    const files = (await readdir("migrations").catch(() => [])).filter((f) => f.endsWith(".sql")).sort();
    for (const file of files.filter((f) => !done.has(f))) {
      const migration = await readFile(`migrations/${file}`, "utf8");
      await db.transaction(async (tx) => {
        await tx.exec(migration);
        await tx.query("insert into schema_migrations (name) values ($1)", [file]);
      });
    }
    return db;
  } catch (error) {
    // Close it so the next query's retry is the only PGlite open on the folder.
    await db.close().catch(() => undefined);
    throw error;
  }
}
