// Export applications from the current Render/Postgres database into a D1 SQL file.
//
//   DATABASE_URL='<postgres url>' node scripts/export-postgres-to-d1.mjs [output.sql]
//
// The output holds personal data. Write it outside the repository. Never commit it.
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import pg from "pg";
import { pgConnection } from "./pg-config.mjs";

const url = process.env.DATABASE_URL?.trim() ?? "";
if (!url) {
  console.error("export: set DATABASE_URL to the Postgres database to copy from");
  process.exit(1);
}

const out = resolve(process.argv[2] ?? `${process.env.HOME ?? "."}/kabanmochi-d1-import.sql`);
if (out.startsWith(resolve(".")) && !out.includes("kabanmochi-d1-import")) {
  // still allow an explicit path; the warning below is the real guard
}
console.error(`export: writing ${out} (contains personal data; keep it off Git)`);

const { connectionString, ssl } = pgConnection(url, process.env.DATABASE_SSL);
const client = new pg.Client({ connectionString, ssl, connectionTimeoutMillis: 20_000 });
await client.connect();

function lit(value) {
  if (value === null || value === undefined) return "NULL";
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : "NULL";
  if (typeof value === "boolean") return value ? "1" : "0";
  if (value instanceof Date) return `'${value.toISOString().replaceAll("'", "''")}'`;
  return `'${String(value).replaceAll("'", "''")}'`;
}

function iso(value) {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) return value.toISOString();
  const text = String(value);
  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? text : date.toISOString();
}

function ymd(value) {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  const text = String(value);
  return text.length >= 10 ? text.slice(0, 10) : text;
}

try {
  const settings = (await client.query("select key, value, updated_at from app_settings")).rows;
  const apps = (await client.query("select * from applications order by created_at")).rows;
  const events = (await client.query("select application_id, kind, detail, created_at from application_events order by id")).rows;
  const lines = ["BEGIN;"];
  for (const row of settings) {
    lines.push(
      `insert or replace into app_settings (key, value, updated_at) values (${lit(row.key)}, ${lit(row.value)}, ${lit(iso(row.updated_at) ?? new Date().toISOString())});`,
    );
  }
  for (const row of apps) {
    lines.push(
      `insert or replace into applications (
        id, receipt_no, plan, price_ex, price_in, applicant_name, email, line_name,
        entity_type, payment_method, consultation, status, created_at, idempotency_key, updated_at,
        admin_note, invoice_sent_at, paid_at, materials_received_at,
        webhook_status, webhook_attempts, webhook_last_http_status, webhook_last_error,
        webhook_last_attempt_at, webhook_notified_at,
        autoreply_status, autoreply_attempts, autoreply_last_error, autoreply_last_attempt_at, autoreply_sent_at,
        delivery_claimed_at
      ) values (
        ${lit(row.id)}, ${lit(row.receipt_no)}, ${lit(row.plan)}, ${lit(row.price_ex)}, ${lit(row.price_in)},
        ${lit(row.applicant_name)}, ${lit(row.email)}, ${lit(row.line_name)}, ${lit(row.entity_type)},
        ${lit(row.payment_method)}, ${lit(row.consultation)}, ${lit(row.status)}, ${lit(iso(row.created_at))},
        ${lit(row.idempotency_key)}, ${lit(iso(row.updated_at))}, ${lit(row.admin_note)},
        ${lit(ymd(row.invoice_sent_at))}, ${lit(ymd(row.paid_at))}, ${lit(ymd(row.materials_received_at))},
        ${lit(row.webhook_status)}, ${lit(row.webhook_attempts ?? 0)}, ${lit(row.webhook_last_http_status)},
        ${lit(row.webhook_last_error)}, ${lit(iso(row.webhook_last_attempt_at))}, ${lit(iso(row.webhook_notified_at))},
        ${lit(row.autoreply_status)}, ${lit(row.autoreply_attempts ?? 0)}, ${lit(row.autoreply_last_error)},
        ${lit(iso(row.autoreply_last_attempt_at))}, ${lit(iso(row.autoreply_sent_at))}, ${lit(iso(row.delivery_claimed_at))}
      );`,
    );
  }
  for (const row of events) {
    lines.push(
      `insert into application_events (application_id, kind, detail, created_at) values (${lit(row.application_id)}, ${lit(row.kind)}, ${lit(row.detail)}, ${lit(iso(row.created_at) ?? new Date().toISOString())});`,
    );
  }
  lines.push("COMMIT;");
  writeFileSync(out, `${lines.join("\n")}\n`, { mode: 0o600 });
  console.log(`export: ${apps.length} applications, ${events.length} events, ${settings.length} settings`);
} finally {
  await client.end();
}
