// Local SQLite for tests and `next dev`. Never imported by the Pages Functions bundle
// through a static path that Wrangler would have to load on Cloudflare.
import { DatabaseSync } from "node:sqlite";
import { INIT_SQL } from "@/lib/schema-sql";

type LocalDb = {
  query<T>(text: string, params: unknown[]): T[];
  exec(sql: string): void;
};

const cache = globalThis as unknown as { localSqlite?: LocalDb };

function open(): LocalDb {
  if (cache.localSqlite) return cache.localSqlite;
  const db = new DatabaseSync(":memory:");
  db.exec("pragma foreign_keys = on");
  db.exec(INIT_SQL);
  cache.localSqlite = {
    query<T>(text: string, params: unknown[]) {
      const stmt = db.prepare(text);
      const rows = stmt.all(...(params as never[])) as T[];
      return rows.map((row) => ({ ...(row as object) }) as T);
    },
    exec(sqlText: string) {
      db.exec(sqlText);
    },
  };
  return cache.localSqlite;
}

export function resetLocalDatabase(): void {
  cache.localSqlite = undefined;
}

export async function localSql<T>(text: string, params: unknown[]): Promise<T[]> {
  return open().query<T>(text, params);
}

export async function localExec(sqlText: string): Promise<void> {
  open().exec(sqlText);
}
