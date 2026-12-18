import "server-only";
import { randomBytes, randomUUID } from "node:crypto";
import { sql } from "@/lib/db";
import { tokyoStamp } from "@/lib/format";
import type { ApplicationInput } from "@/lib/validate";
import { isAppStatus, type AppStatus } from "@/lib/public";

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
};

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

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
  return /unique|duplicate/i.test(message);
}

export async function createApplication(input: ApplicationInput): Promise<ApplicationRow> {
  const id = randomUUID();
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const receipt = receiptNo();
    try {
      const rows = await sql<ApplicationRow>(
        `insert into applications (
          id, receipt_no, plan, price_ex, price_in, applicant_name, email, line_name,
          entity_type, payment_method, consultation, status
        ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'received')
        returning id, receipt_no, plan, price_ex, price_in, applicant_name, email, line_name,
          entity_type, payment_method, consultation, status, created_at`,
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
        ],
      );
      const row = rows[0];
      if (!row) throw new Error("application insert returned no row");
      return row;
    } catch (error) {
      if (uniqueViolation(error)) continue;
      throw error;
    }
  }
  throw new Error("receipt number unavailable");
}

export async function listApplications(limit = 300): Promise<ApplicationRow[]> {
  return sql<ApplicationRow>(
    `select id, receipt_no, plan, price_ex, price_in, applicant_name, email, line_name,
            entity_type, payment_method, consultation, status, created_at
     from applications
     order by created_at desc
     limit $1`,
    [limit],
  );
}

export async function applicationStats(): Promise<{ total: number; byStatus: Record<string, number> }> {
  const totalRows = await sql<{ n: number | string }>("select count(*)::int as n from applications");
  const statusRows = await sql<{ status: string; n: number | string }>(
    "select status, count(*)::int as n from applications group by status",
  );
  const byStatus: Record<string, number> = {};
  for (const row of statusRows) byStatus[row.status] = Number(row.n);
  return { total: Number(totalRows[0]?.n ?? 0), byStatus };
}

export async function updateApplicationStatus(id: string, status: string): Promise<boolean> {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return false;
  if (!isAppStatus(status)) return false;
  const rows = await sql<{ id: string }>("update applications set status = $1 where id = $2 returning id", [
    status,
    id,
  ]);
  return rows.length > 0;
}
