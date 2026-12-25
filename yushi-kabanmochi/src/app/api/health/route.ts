import { notifyBacklogCount } from "@/lib/applications";
import { runAfterResponse } from "@/lib/background";
import { databaseConfigured, schemaReady, sql } from "@/lib/db";
import { sweepUndelivered } from "@/lib/delivery";
import { maybeSendDigest } from "@/lib/digest";
import { appBaseUrlConfigured, mailConfig, ownerEmail, webhookConfig } from "@/lib/env";
import { json } from "@/lib/guard";
import { adminPasswordConfigured } from "@/lib/keys";

export const dynamic = "force-dynamic";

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
    schema = await schemaReady();
    if (schema) notifyBacklog = await notifyBacklogCount();
  } catch (error) {
    console.error(JSON.stringify({ evt: "health_db_failed", name: error instanceof Error ? error.name : "error", message: error instanceof Error ? error.message : String(error) }));
  }
  const ok = database && schema;
  if (ok) {
    runAfterResponse("delivery-sweep", async () => void (await sweepUndelivered()));
    runAfterResponse("daily-digest", async () => void (await maybeSendDigest()));
  }
  return json(
    {
      ok,
      checks: { database, schema },
      config: {
        database: databaseConfigured(),
        adminPassword: adminPasswordConfigured(),
        notifyWebhook: webhookConfig() !== null,
        autoreplyMail: mailConfig() !== null,
        appBaseUrl: appBaseUrlConfigured(),
        dailyDigest: mailConfig() !== null && ownerEmail() !== null,
      },
      notifyBacklog,
      ms: Date.now() - started,
    },
    ok ? 200 : 503,
    { "cache-control": "no-store" },
  );
}
