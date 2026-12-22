import { randomBytes, randomUUID } from "node:crypto";
import { sql } from "@/lib/db";
import { parseYmd, reviewDueDate } from "@/lib/due";
import { progressIndex } from "@/lib/next-action";
import { tokyoStamp } from "@/lib/format";
import { isoMinutesAgo, nowIso } from "@/lib/time";
import type { ApplicationInput } from "@/lib/validate";
import { isAppStatus, statusLabel, type AppStatus, type DeliveryStatus } from "@/lib/public";

export type ApplicationRow = {
  id: string;
  receipt_no: string;
  plan: "pack" | "fullset";
  price_ex: number;
  price_in: number;
  applicant_name: string;
  email: string;
  line_name: string;
  entity_type: "individual" | "corporation";
  payment_method: "bank" | "card";
  consultation: string | null;
  status: AppStatus;
  created_at: string | Date;
  admin_note: string | null;
  /** Dates are "YYYY-MM-DD" text, so no time zone can shift them. */
  invoice_sent_at: string | null;
  paid_at: string | null;
  materials_received_at: string | null;
  /** NULL for applications received before delivery tracking existed. */
  webhook_status: DeliveryStatus | null;
  webhook_attempts: number;
  webhook_last_http_status: number | null;
  webhook_last_error: string | null;
  webhook_last_attempt_at: string | Date | null;
  webhook_notified_at: string | Date | null;
  autoreply_status: DeliveryStatus | null;
  autoreply_attempts: number;
  autoreply_last_error: string | null;
  autoreply_sent_at: string | Date | null;
};

const COLUMNS = `id, receipt_no, plan, price_ex, price_in, applicant_name, email, line_name,
  entity_type, payment_method, consultation, status, created_at, admin_note,
  invoice_sent_at, paid_at, materials_received_at,
  webhook_status, webhook_attempts, webhook_last_http_status, webhook_last_error,
  webhook_last_attempt_at, webhook_notified_at,
  autoreply_status, autoreply_attempts, autoreply_last_error, autoreply_sent_at`;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Automatic re-sends stop after this many webhook attempts; the manual button still works. */
export const WEBHOOK_AUTO_ATTEMPTS = 12;
export const AUTOREPLY_AUTO_ATTEMPTS = 6;
/** The same email and plan again within this window is treated as the same application. */
export const DUPLICATE_WINDOW_MINUTES = 5;

export function isApplicationId(id: string): boolean {
  return UUID.test(id);
}

function receiptNo(): string {
  const bytes = randomBytes(4);
  let suffix = "";
  for (const byte of bytes) suffix += ALPHABET[byte % ALPHABET.length];
  return `KM-${tokyoStamp()}-${suffix}`;
}

function uniqueViolation(error: unknown): boolean {
  if (typeof error === "object" && error && "code" in error && (error as { code?: string }).code === "23505") {
    return true;
  }
  const message = error instanceof Error ? error.message : String(error);
  return /unique|duplicate|constraint/i.test(message);
}

export function cleanIdempotencyKey(value: unknown): string | null {
  return typeof value === "string" && /^[A-Za-z0-9_-]{16,64}$/.test(value) ? value : null;
}

async function byIdempotencyKey(key: string): Promise<ApplicationRow | null> {
  const rows = await sql<ApplicationRow>(`select ${COLUMNS} from applications where idempotency_key = ?`, [key]);
  return rows[0] ?? null;
}

export type CreateResult = {
  row: ApplicationRow;
  /** "retry": the same submission arrived again. "recent": same email and plan moments ago. */
  duplicate: false | "retry" | "recent";
};

/**
 * Saves an application exactly once.
 * A repeated idempotency key (a retry after a timeout, a double tap) and a repeat of
 * the same email and plan within a few minutes both return the first application
 * instead of creating a second one.
 */
export async function createApplication(input: ApplicationInput, idempotencyKey: string | null = null): Promise<CreateResult> {
  if (idempotencyKey) {
    const existing = await byIdempotencyKey(idempotencyKey);
    if (existing) return { row: existing, duplicate: "retry" };
  }
  const recent = await sql<ApplicationRow>(
    `select ${COLUMNS} from applications
     where email = ? and plan = ? and created_at > ?
     order by created_at desc limit 1`,
    [input.email, input.plan, isoMinutesAgo(DUPLICATE_WINDOW_MINUTES)],
  );
  if (recent[0]) {
    await recordEvent(recent[0].id, "duplicate_suppressed", "同じメールアドレス・同じプランの再送信を1件にまとめました");
    return { row: recent[0], duplicate: "recent" };
  }

  const id = randomUUID();
  const created = nowIso();
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const receipt = receiptNo();
    try {
      const rows = await sql<ApplicationRow>(
        `insert into applications (
          id, receipt_no, plan, price_ex, price_in, applicant_name, email, line_name,
          entity_type, payment_method, consultation, status, idempotency_key,
          webhook_status, autoreply_status, delivery_claimed_at, created_at, updated_at
        ) values (?,?,?,?,?,?,?,?,?,?,?,'received',?,'pending','pending',?,?,?)
        returning ${COLUMNS}`,
        [
          id,
          receipt,
          input.plan,
          input.priceEx,
          input.priceIn,
          input.name,
          input.email,
          input.lineName,
          input.entityType,
          input.paymentMethod,
          input.consultation,
          idempotencyKey,
          created,
          created,
          created,
        ],
      );
      const row = rows[0];
      if (!row) throw new Error("application insert returned no row");
      await recordEvent(row.id, "created", "申込を受け付けました");
      return { row, duplicate: false };
    } catch (error) {
      if (!uniqueViolation(error)) throw error;
      // Either the receipt number collided, or the same submission won a race.
      if (idempotencyKey) {
        const existing = await byIdempotencyKey(idempotencyKey);
        if (existing) return { row: existing, duplicate: "retry" };
      }
    }
  }
  throw new Error("receipt number unavailable");
}

export type ListFilter = {
  q?: string;
  status?: string;
  /** Only applications whose owner notification or confirmation email needs a look. */
  attention?: boolean;
  limit?: number;
};

function attentionSql(cutoff: string): { sql: string; params: string[] } {
  return {
    sql: `(webhook_status = 'failed'
  or autoreply_status = 'failed'
  or (webhook_status = 'pending' and created_at < ?))`,
    params: [cutoff],
  };
}

export async function listApplications(filter: ListFilter = {}): Promise<ApplicationRow[]> {
  const where: string[] = [];
  const params: unknown[] = [];
  const q = (filter.q ?? "").trim().slice(0, 100);
  if (q !== "") {
    // instr() avoids D1's 50-byte LIKE pattern limit, which Japanese queries hit quickly.
    const needle = q.toLowerCase();
    params.push(needle, needle, needle, needle, needle);
    where.push(
      `(instr(lower(receipt_no), ?) > 0 or instr(lower(applicant_name), ?) > 0 or instr(lower(email), ?) > 0 or instr(lower(line_name), ?) > 0 or instr(lower(coalesce(admin_note, '')), ?) > 0)`,
    );
  }
  if (filter.status && isAppStatus(filter.status)) {
    params.push(filter.status);
    where.push(`status = ?`);
  }
  if (filter.attention) {
    const attention = attentionSql(isoMinutesAgo(10));
    where.push(attention.sql);
    params.push(...attention.params);
  }
  params.push(Math.min(Math.max(filter.limit ?? 300, 1), 20000));
  return sql<ApplicationRow>(
    `select ${COLUMNS} from applications
     ${where.length ? `where ${where.join(" and ")}` : ""}
     order by created_at desc
     limit ?`,
    params,
  );
}

export async function getApplication(id: string): Promise<ApplicationRow | null> {
  if (!isApplicationId(id)) return null;
  const rows = await sql<ApplicationRow>(`select ${COLUMNS} from applications where id = ?`, [id]);
  return rows[0] ?? null;
}

export async function applicationStats(): Promise<{ total: number; attention: number; byStatus: Record<string, number> }> {
  const cutoff = isoMinutesAgo(10);
  const totalRows = await sql<{ n: number | string; attention: number | string }>(
    `select count(*) as n,
            sum(case when webhook_status = 'failed'
              or autoreply_status = 'failed'
              or (webhook_status = 'pending' and created_at < ?) then 1 else 0 end) as attention
     from applications`,
    [cutoff],
  );
  const statusRows = await sql<{ status: string; n: number | string }>(
    "select status, count(*) as n from applications group by status",
  );
  const byStatus: Record<string, number> = {};
  for (const row of statusRows) byStatus[row.status] = Number(row.n);
  return { total: Number(totalRows[0]?.n ?? 0), attention: Number(totalRows[0]?.attention ?? 0), byStatus };
}

// ---- audit log -------------------------------------------------------------

export type EventRow = { id: number | string; application_id: string | null; kind: string; detail: string | null; created_at: string | Date };

/** Appends to the audit log. A failure here must never break the action being logged. */
export async function recordEvent(applicationId: string | null, kind: string, detail: string | null): Promise<void> {
  try {
    await sql("insert into application_events (application_id, kind, detail, created_at) values (?, ?, ?, ?)", [
      applicationId,
      kind.slice(0, 60),
      detail ? detail.slice(0, 500) : null,
      nowIso(),
    ]);
  } catch (error) {
    console.error(JSON.stringify({ evt: "audit_write_failed", kind, name: error instanceof Error ? error.name : "error", message: error instanceof Error ? error.message : String(error) }));
  }
}

export async function listEvents(applicationIds: string[], perApplication = 12): Promise<Map<string, EventRow[]>> {
  const map = new Map<string, EventRow[]>();
  if (applicationIds.length === 0) return map;
  // D1 allows at most 100 bound parameters per query.
  for (let i = 0; i < applicationIds.length; i += 90) {
    const chunk = applicationIds.slice(i, i + 90);
    const placeholders = chunk.map(() => "?").join(", ");
    const rows = await sql<EventRow>(
      `select id, application_id, kind, detail, created_at from application_events
       where application_id in (${placeholders}) order by created_at desc, id desc`,
      chunk,
    );
    for (const row of rows) {
      if (!row.application_id) continue;
      const list = map.get(row.application_id) ?? [];
      if (list.length < perApplication) list.push(row);
      map.set(row.application_id, list);
    }
  }
  return map;
}

// ---- admin edits -----------------------------------------------------------

export type AdminPatch = {
  status?: string;
  adminNote?: string;
  invoiceSentAt?: string;
  paidAt?: string;
  materialsReceivedAt?: string;
};

function dateOrNull(value: string | undefined): { ok: true; value: string | null } | { ok: false } {
  const text = (value ?? "").trim();
  if (text === "") return { ok: true, value: null };
  const parsed = parseYmd(text);
  return parsed ? { ok: true, value: parsed } : { ok: false };
}

/**
 * Applies the admin form to one application and writes one audit row per changed field.
 * Fields left out of the patch are not touched. Returns false for bad input or an unknown id.
 */
export async function updateApplicationAdmin(id: string, patch: AdminPatch): Promise<boolean> {
  const before = await getApplication(id);
  if (!before) return false;
  const sets: string[] = [];
  const params: unknown[] = [];
  const changes: [string, string][] = [];
  const set = (column: string, value: unknown) => {
    params.push(value);
    sets.push(`${column} = ?`);
  };

  if (patch.status !== undefined) {
    if (!isAppStatus(patch.status)) return false;
    if (patch.status !== before.status) {
      set("status", patch.status);
      changes.push(["status_changed", `${statusLabel(before.status)} → ${statusLabel(patch.status)}`]);
    }
  }
  if (patch.adminNote !== undefined) {
    const note = patch.adminNote.replace(/\r\n/g, "\n").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
    if (note.length > 4000) return false;
    const next = note === "" ? null : note;
    if (next !== (before.admin_note ?? null)) {
      set("admin_note", next);
      changes.push(["note_saved", next ? `内部メモを保存（${next.length}文字）` : "内部メモを消去"]);
    }
  }
  const dates: [keyof AdminPatch, string, string, string | null][] = [
    ["invoiceSentAt", "invoice_sent_at", "請求書送付日", before.invoice_sent_at],
    ["paidAt", "paid_at", "入金確認日", before.paid_at],
    ["materialsReceivedAt", "materials_received_at", "資料受領日", before.materials_received_at],
  ];
  for (const [key, column, label, current] of dates) {
    if (patch[key] === undefined) continue;
    const parsed = dateOrNull(patch[key]);
    if (!parsed.ok) return false;
    if (parsed.value !== (current ?? null)) {
      set(column, parsed.value);
      changes.push(["date_changed", `${label}: ${current ?? "未入力"} → ${parsed.value ?? "未入力"}`]);
    }
  }
  if (sets.length === 0) return true;
  params.push(nowIso(), id);
  const rows = await sql<{ id: string }>(
    `update applications set ${sets.join(", ")}, updated_at = ? where id = ? returning id`,
    params,
  );
  if (rows.length === 0) return false;
  for (const [kind, detail] of changes) await recordEvent(id, kind, detail);
  return true;
}

/** Kept for callers that only change the status. */
export async function updateApplicationStatus(id: string, status: string): Promise<boolean> {
  return updateApplicationAdmin(id, { status });
}

// ---- delivery results ------------------------------------------------------

export async function saveWebhookResult(
  id: string,
  result: { ok: boolean; attempts: number; status: number | null; error: string | null },
): Promise<void> {
  const now = nowIso();
  const status = result.ok ? "sent" : "failed";
  await sql(
    `update applications set
       webhook_status = ?,
       webhook_attempts = webhook_attempts + ?,
       webhook_last_http_status = ?,
       webhook_last_error = ?,
       webhook_last_attempt_at = ?,
       webhook_notified_at = case when ? = 'sent' then ? else webhook_notified_at end,
       delivery_claimed_at = ?
     where id = ?`,
    [status, Math.max(result.attempts, 1), result.status, result.ok ? null : result.error, now, status, now, now, id],
  );
}

export async function saveAutoreplyResult(
  id: string,
  result: { ok: boolean; skipped: boolean; attempts: number; error: string | null },
): Promise<void> {
  const status: DeliveryStatus = result.ok ? "sent" : result.skipped ? "skipped" : "failed";
  const now = nowIso();
  await sql(
    `update applications set
       autoreply_status = ?,
       autoreply_attempts = autoreply_attempts + ?,
       autoreply_last_error = ?,
       autoreply_last_attempt_at = ?,
       autoreply_sent_at = case when ? = 'sent' then ? else autoreply_sent_at end,
       delivery_claimed_at = ?
     where id = ?`,
    [status, result.attempts, result.ok ? null : result.error, now, status, now, now, id],
  );
}

const UNDELIVERED = `(
  (webhook_status in ('pending', 'failed') and webhook_attempts < ${WEBHOOK_AUTO_ATTEMPTS})
  or (autoreply_status in ('pending', 'failed') and autoreply_attempts < ${AUTOREPLY_AUTO_ATTEMPTS})
)`;

/**
 * Atomically takes a few applications whose notification or confirmation is still
 * outstanding and has not been tried in the last few minutes. Two sweeps running at
 * once never take the same row.
 */
export async function claimUndelivered(limit = 5): Promise<ApplicationRow[]> {
  const now = nowIso();
  const stale = isoMinutesAgo(4);
  return sql<ApplicationRow>(
    `update applications set delivery_claimed_at = ?
     where id in (
       select id from (
         select id from applications
         where ${UNDELIVERED}
           and coalesce(delivery_claimed_at, created_at) < ?
         order by created_at
         limit ?
       )
     )
     returning ${COLUMNS}`,
    [now, stale, limit],
  );
}

/** Owner notifications still not delivered a quarter of an hour after the application. */
export async function notifyBacklogCount(): Promise<number> {
  const rows = await sql<{ n: number | string }>(
    `select count(*) as n from applications
     where webhook_status in ('pending', 'failed') and created_at < ?`,
    [isoMinutesAgo(15)],
  );
  return Number(rows[0]?.n ?? 0);
}

// ---- applicant's progress view ---------------------------------------------

export type Progress = {
  /** Index into PROGRESS_STEPS of the step now in progress; steps before it are finished. */
  current: number;
  /** Due date for the documents, once the materials have arrived. */
  due: string | null;
  done: boolean;
};

/** What the applicant may see about their own application: the step and the due date, nothing else. */
export async function progressFor(receiptNo: string): Promise<Progress | null> {
  const rows = await sql<Pick<ApplicationRow, "plan" | "status" | "created_at" | "invoice_sent_at" | "paid_at" | "materials_received_at">>(
    "select plan, status, created_at, invoice_sent_at, paid_at, materials_received_at from applications where receipt_no = ?",
    [receiptNo],
  );
  const row = rows[0];
  if (!row) return null;
  const done = row.status === "done";
  return { current: progressIndex(row), due: done ? null : reviewDueDate(row.plan, row.materials_received_at), done };
}

/** Every application that is not finished, oldest first. For the daily summary. */
export async function listOpenApplications(limit = 500): Promise<ApplicationRow[]> {
  return sql<ApplicationRow>(`select ${COLUMNS} from applications where status <> 'done' order by created_at limit ?`, [limit]);
}

/** Everything needed to rebuild the application data elsewhere. Signing keys are left out. */
export async function exportAll(): Promise<{ applications: Record<string, unknown>[]; events: Record<string, unknown>[] }> {
  const applications = await sql<Record<string, unknown>>("select * from applications order by created_at");
  const events = await sql<Record<string, unknown>>("select * from application_events order by id");
  return { applications, events };
}
