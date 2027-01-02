// A once-a-day email to the owner listing what needs doing today. Nothing is sent
// on a day with nothing to do. It rides on the health check, so it needs no
// scheduler of its own: the first health check after 8:00 Japan time sends it.
import { listOpenApplications, notifyBacklogCount, recordEvent, type ApplicationRow } from "@/lib/applications";
import { sql } from "@/lib/db";
import { todayTokyo } from "@/lib/due";
import { appBaseUrl, mailConfig, ownerEmail } from "@/lib/env";
import { sendOwnerMail } from "@/lib/mailer";
import { byUrgency, nextAction, URGENCY_LABEL } from "@/lib/next-action";
import { planById, SERVICE_NAME } from "@/lib/public";
import { nowIso } from "@/lib/time";

const SEND_FROM_HOUR_JST = 8;

function hourTokyo(now: Date): number {
  return Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Tokyo", hour: "2-digit", hour12: false }).format(now)) % 24;
}

export function digestText(rows: ApplicationRow[], backlog: number, today: string): { subject: string; text: string; count: number } | null {
  const items = byUrgency(rows, today)
    .map((row) => ({ row, action: nextAction(row, today) }))
    .filter((item) => item.action.urgency === "now" || item.action.urgency === "soon");
  if (items.length === 0 && backlog === 0) return null;
  const now = items.filter((item) => item.action.urgency === "now").length;
  const lines = [
    `${today} 朝の時点で、対応が必要な申込は ${items.length} 件です（うち「今すぐ」${now} 件）。`,
    "",
    ...items.flatMap(({ row, action }) => [
      `【${URGENCY_LABEL[action.urgency]}】${row.receipt_no}　${row.applicant_name} 様　${planById(row.plan)?.name ?? row.plan}`,
      `　→ ${action.label}。${action.detail}`,
    ]),
    ...(backlog > 0 ? ["", `オーナー通知が届いていない申込が ${backlog} 件あります。管理画面の「通知の要確認」を開いてください。`] : []),
    "",
    `管理画面：${appBaseUrl()}/admin?todo=1`,
    "",
    "対応が必要な申込がない日は、このメールは届きません。",
  ];
  return { subject: `【${SERVICE_NAME}】今日やること ${items.length}件（${today}）`, text: lines.join("\n"), count: items.length };
}

/**
 * Sends today's summary if it is due and has not gone out yet. The claim is one
 * atomic statement, so two health checks at the same moment send it once.
 */
export async function maybeSendDigest(now = new Date()): Promise<"sent" | "nothing" | "not_due" | "off" | "failed"> {
  const to = ownerEmail();
  if (!to || !mailConfig()) return "off";
  if (hourTokyo(now) < SEND_FROM_HOUR_JST) return "not_due";
  const today = todayTokyo(now);
  const claimed = await sql<{ value: string }>(
    `insert into app_settings (key, value, updated_at) values ('digest_last_day', ?, ?)
     on conflict (key) do update set value = excluded.value, updated_at = excluded.updated_at
     where app_settings.value < excluded.value
     returning value`,
    [today, nowIso()],
  );
  if (claimed.length === 0) return "not_due";
  const digest = digestText(await listOpenApplications(), await notifyBacklogCount(), today);
  if (!digest) return "nothing";
  const result = await sendOwnerMail(to, digest.subject, digest.text, `kabanmochi-digest-${today}`);
  if (!result.ok) {
    // Give the day back so a later health check tries again.
    await sql("update app_settings set value = '' where key = 'digest_last_day' and value = ?", [today]).catch(() => undefined);
    console.error(JSON.stringify({ evt: "digest_failed", error: result.error }));
    return "failed";
  }
  await recordEvent(null, "digest_sent", `今日やること ${digest.count}件を送信`);
  return "sent";
}
