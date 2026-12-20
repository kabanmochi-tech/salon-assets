import { INIT_STATEMENTS, LATEST_MIGRATION } from "@/lib/schema-sql";
import { currentEnv, envValue, onCloudflare, type D1Like } from "@/lib/runtime";

const ensured = globalThis as unknown as { d1SchemaReady?: Promise<void> };

function d1(): D1Like | undefined {
  return currentEnv()?.DB;
}

export function databaseConfigured(): boolean {
  if (d1()) return true;
  if (onCloudflare()) return false;
  return !requiresRealDatabase();
}

function building(): boolean {
  return process.env.npm_lifecycle_event === "build" || process.env.NEXT_PHASE === "phase-production-build";
}

/**
 * True where losing data would be silent: any hosted or production server.
 * On Cloudflare Pages the D1 binding is required. There is no in-memory fallback.
 */
export function requiresRealDatabase(): boolean {
  if (building()) return false;
  if (onCloudflare()) return true;
  if (envValue("CF_PAGES") !== "") return true;
  if (process.env.RENDER === "true") return true;
  if ((process.env.CURSOR_APP_ID?.trim() ?? "") !== "") return true;
  return process.env.NODE_ENV === "production" && envValue("ALLOW_EPHEMERAL_DB") !== "1";
}

async function ensureD1Schema(db: D1Like): Promise<void> {
  ensured.d1SchemaReady ??= (async () => {
    try {
      const applied = await db.prepare("select name from schema_migrations where name = ?").bind(LATEST_MIGRATION).all<{ name: string }>();
      if ((applied.results ?? []).length > 0) return;
    } catch {
      // Fresh D1 has no schema_migrations table yet.
    }
    for (const statement of INIT_STATEMENTS) {
      await db.prepare(statement).run();
    }
  })().catch((error: unknown) => {
    ensured.d1SchemaReady = undefined;
    throw error;
  });
  await ensured.d1SchemaReady;
}

async function d1Query<T>(db: D1Like, text: string, params: unknown[]): Promise<T[]> {
  await ensureD1Schema(db);
  const statement = db.prepare(text);
  const bound = params.length > 0 ? statement.bind(...params) : statement;
  const result = await bound.all<T>();
  return (result.results ?? []) as T[];
}

export async function sql<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  const bound = d1();
  if (bound) return d1Query<T>(bound, text, params);
  if (requiresRealDatabase()) {
    throw new Error(
      "D1 binding DB is not set. This server refuses to run on a temporary in-memory database. Bind the D1 database as DB and redeploy.",
    );
  }
  const local = (globalThis as unknown as { kabanLocalSql?: <R>(query: string, values: unknown[]) => Promise<R[]> }).kabanLocalSql;
  if (!local) {
    throw new Error("Local SQLite is not registered. Tests and next-dev must load src/lib/db-node-register.ts.");
  }
  return local<T>(text, params);
}

export async function schemaReady(): Promise<boolean> {
  const rows = await sql<{ name: string }>("select name from schema_migrations where name = ?", [LATEST_MIGRATION]);
  return rows.length > 0;
}

export { LATEST_MIGRATION };
