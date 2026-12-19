// Shared by src/lib/db.ts and scripts/migrate.mjs: one place decides how to reach Postgres.
//
// TLS is chosen from the URL unless DATABASE_SSL overrides it:
//   DATABASE_SSL=disable  no TLS
//   DATABASE_SSL=require  TLS, certificate not verified
//   DATABASE_SSL=verify   TLS, certificate verified against public CAs
// Automatic: hosts without a dot (Render's internal hostname), localhost and
// sslmode=disable use no TLS; sslmode=verify-full and Neon hosts verify; every
// other external host (Supabase, Render external URL, ...) uses TLS without
// verification, because several providers sign with a private CA.

/**
 * @param {string} url
 * @param {string | undefined} [override]
 * @returns {{ connectionString: string, ssl: false | { rejectUnauthorized: boolean }, sslMode: "disable" | "require" | "verify" }}
 */
export function pgConnection(url, override) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error("DATABASE_URL is not a valid URL");
  }
  if (parsed.protocol !== "postgres:" && parsed.protocol !== "postgresql:") {
    throw new Error("DATABASE_URL must start with postgres:// or postgresql://");
  }
  const host = parsed.hostname.toLowerCase();
  const urlMode = (parsed.searchParams.get("sslmode") ?? "").toLowerCase();
  const forced = (override ?? "").trim().toLowerCase();

  /** @type {"disable" | "require" | "verify"} */
  let sslMode;
  if (forced === "disable" || forced === "require" || forced === "verify") sslMode = forced;
  else if (urlMode === "disable") sslMode = "disable";
  else if (urlMode === "verify-full" || urlMode === "verify-ca") sslMode = "verify";
  else if (host === "localhost" || host === "127.0.0.1" || host === "::1" || host === "[::1]" || !host.includes(".")) {
    sslMode = urlMode === "require" ? "require" : "disable";
  } else if (host.endsWith(".neon.tech")) sslMode = "verify";
  else sslMode = "require";

  // pg would otherwise re-read these and override the explicit ssl option below.
  for (const name of ["sslmode", "ssl", "sslcert", "sslkey", "sslrootcert"]) parsed.searchParams.delete(name);

  return {
    connectionString: parsed.toString(),
    ssl: sslMode === "disable" ? false : { rejectUnauthorized: sslMode === "verify" },
    sslMode,
  };
}

/** Never log a connection string: this keeps only what is safe to print. */
export function describeTarget(url) {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname;
    return `${host.includes(".") ? host.split(".").slice(-2).join(".") : "internal-host"}${parsed.pathname ? "/…" : ""}`;
  } catch {
    return "invalid-url";
  }
}
