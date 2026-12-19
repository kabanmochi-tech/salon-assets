import { NextResponse } from "next/server";
import { notifyBacklogCount } from "@/lib/applications";
import { runAfterResponse } from "@/lib/background";
import { databaseConfigured, sql } from "@/lib/db";
import { sweepUndelivered } from "@/lib/delivery";
import { appBaseUrlConfigured, mailConfig, webhookConfig } from "@/lib/env";
import { adminPasswordConfigured } from "@/lib/keys";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LATEST_MIGRATION = "002_reliability_and_crm.sql";

/**
 * Full health check. 200 when the database answers and the schema is current,
 * 503 otherwise. Reports only booleans and counts: never a value of any setting.
 * Each call also re-sends, after responding, any owner notification or
 * confirmation email that is still outstanding.
 */
export async function GET() {
  const started = Date.now();
  let database = false;
  let schema = false;
  let notifyBacklog: number | null = null;
  try {
    await sql("select 1 as ok");
    database = true;
    // The table name differs in nothing between Postgres and the local database.
    const rows = await sql<{ name: string }>("select name from schema_migrations where name = $1", [LATEST_MIGRATION]);
    schema = rows.length > 0;
    if (schema) notifyBacklog = await notifyBacklogCount();
  } catch (error) {
    console.error(JSON.stringify({ evt: "health_db_failed", name: error instanceof Error ? error.name : "error" }));
  }
  const ok = database && schema;
  if (ok) runAfterResponse("delivery-sweep", async () => void (await sweepUndelivered()));
  return NextResponse.json(
    {
      ok,
      checks: { database, schema },
      config: {
        databaseUrl: databaseConfigured(),
        adminPassword: adminPasswordConfigured(),
        notifyWebhook: webhookConfig() !== null,
        autoreplyMail: mailConfig() !== null,
        appBaseUrl: appBaseUrlConfigured(),
      },
      // Owner notifications not delivered 15 minutes after the application. 0 is healthy.
      notifyBacklog,
      ms: Date.now() - started,
    },
    { status: ok ? 200 : 503, headers: { "cache-control": "no-store" } },
  );
}
