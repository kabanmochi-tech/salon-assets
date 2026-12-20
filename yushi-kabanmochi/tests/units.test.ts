import { afterEach, describe, expect, it, vi } from "vitest";
import { adminReturnPath } from "@/lib/admin-nav";
import type { ApplicationRow } from "@/lib/applications";
import { applicationsToCsv } from "@/lib/csv";
import { requiresRealDatabase } from "@/lib/db";
import { daysUntil, parseYmd, reviewDueDate } from "@/lib/due";
import { describeTarget, pgConnection } from "../scripts/pg-config.mjs";

afterEach(() => vi.unstubAllEnvs());

const base: ApplicationRow = {
  id: "11111111-2222-4333-8444-555555555555",
  receipt_no: "KM-20261220-AB2C",
  plan: "pack",
  price_ex: 29000,
  price_in: 31900,
  applicant_name: "山田 太郎",
  email: "taro@example.com",
  line_name: "たろう",
  entity_type: "individual",
  payment_method: "bank",
  consultation: "[計画種別: 未定・相談したい]\n相談, です\n2行目",
  status: "paid",
  created_at: "2026-12-20T00:30:00.000Z",
  admin_note: "○○信用金庫 「折り返し」待ち",
  invoice_sent_at: "2026-12-21",
  paid_at: "2026-12-22",
  materials_received_at: "2026-12-25",
  webhook_status: "sent",
  webhook_attempts: 2,
  webhook_last_http_status: 200,
  webhook_last_error: null,
  webhook_last_attempt_at: "2026-12-20T00:30:02.000Z",
  webhook_notified_at: "2026-12-20T00:30:02.000Z",
  autoreply_status: "skipped",
  autoreply_attempts: 0,
  autoreply_last_error: "mail_not_configured",
  autoreply_sent_at: null,
};

/** Minimal RFC 4180 reader, enough to check what a spreadsheet would see in each cell. */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i]!;
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\r" && text[i + 1] === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
      i += 1;
    } else cell += ch;
  }
  return rows;
}

describe("applicationsToCsv", () => {
  it("starts with a BOM and a header that includes the operations columns", () => {
    const csv = applicationsToCsv([base]);
    expect(csv.startsWith("\uFEFF受付番号,受付日時,")).toBe(true);
    const header = csv.slice(1).split("\r\n")[0]!.split(",");
    for (const name of ["請求書送付日", "入金確認日", "資料受領日", "書類作成納期目安", "内部メモ", "オーナー通知", "受付確認メール"]) {
      expect(header).toContain(name);
    }
    expect(csv).toContain("2026-12-21,2026-12-22,2026-12-25,2027-01-04,");
    expect(csv).toContain("送信済,2,,");
    expect(csv).toContain("未設定のため送信なし");
  });

  it("quotes commas, quotes and line breaks", () => {
    const csv = applicationsToCsv([base]);
    expect(csv).toContain('"[計画種別: 未定・相談したい]\n相談, です\n2行目"');
    expect(csv).toContain("○○信用金庫 「折り返し」待ち");
    expect(applicationsToCsv([{ ...base, admin_note: 'a "b" c' }])).toContain('"a ""b"" c"');
  });

  it.each(["=HYPERLINK(\"http://x\")", "+1+1", "-2+3", "@SUM(A1)", "\tcmd", "\rcmd"])(
    "neutralises a cell a spreadsheet would run as a formula: %j",
    (payload) => {
      const csv = applicationsToCsv([
        { ...base, applicant_name: payload, line_name: payload, admin_note: payload, consultation: payload, webhook_last_error: payload },
      ]);
      const cells = parseCsv(csv.slice(1)).slice(1).flat();
      // No cell may begin with a formula trigger: each such value is prefixed with an apostrophe.
      for (const value of cells) expect(value).not.toMatch(/^[=+\-@\t\r]/);
      expect(cells.filter((value) => value === `'${payload}`)).toHaveLength(5);
    },
  );

  it("labels applications from before delivery tracking", () => {
    const csv = applicationsToCsv([{ ...base, webhook_status: null, autoreply_status: null, webhook_attempts: 0 }]);
    expect(csv).toContain("記録なし,0,");
  });
});

describe("review due date", () => {
  it("is 10 days for the pack and one calendar month for the full set", () => {
    expect(reviewDueDate("pack", "2026-12-25")).toBe("2027-01-04");
    expect(reviewDueDate("fullset", "2026-12-25")).toBe("2027-01-25");
    expect(reviewDueDate("fullset", "2027-01-31")).toBe("2027-02-28");
    expect(reviewDueDate("fullset", "2028-01-31")).toBe("2028-02-29");
    expect(reviewDueDate("pack", "2027-02-20")).toBe("2027-03-02");
  });

  it("is absent without a usable date or plan", () => {
    expect(reviewDueDate("pack", null)).toBeNull();
    expect(reviewDueDate("pack", "2026-02-30")).toBeNull();
    expect(reviewDueDate("other", "2026-12-25")).toBeNull();
  });

  it("counts days left and days overdue", () => {
    expect(daysUntil("2027-01-04", "2027-01-01")).toBe(3);
    expect(daysUntil("2027-01-04", "2027-01-04")).toBe(0);
    expect(daysUntil("2027-01-04", "2027-01-09")).toBe(-5);
  });

  it("accepts only real calendar dates", () => {
    expect(parseYmd("2026-12-25")).toBe("2026-12-25");
    for (const bad of ["2026-13-01", "2026-02-29", "26-12-25", "2026/12/25", "", "2026-12-25; drop table"]) {
      expect(parseYmd(bad)).toBeNull();
    }
  });
});

describe("pgConnection (TLS choice)", () => {
  it("uses no TLS for Render's internal host and for localhost", () => {
    expect(pgConnection("postgresql://u:p@dpg-abc123-a/db").ssl).toBe(false);
    expect(pgConnection("postgres://u:p@localhost:5432/db").ssl).toBe(false);
  });

  it("verifies Neon, and encrypts other external hosts", () => {
    expect(pgConnection("postgresql://u:p@ep-x-pooler.ap-southeast-1.aws.neon.tech/db?sslmode=require&channel_binding=require").ssl).toEqual({
      rejectUnauthorized: true,
    });
    expect(pgConnection("postgresql://u:p@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres").ssl).toEqual({ rejectUnauthorized: false });
    expect(pgConnection("postgresql://u:p@dpg-abc123-a.singapore-postgres.render.com/db").ssl).toEqual({ rejectUnauthorized: false });
  });

  it("obeys sslmode and the DATABASE_SSL override, and removes sslmode from the URL", () => {
    expect(pgConnection("postgresql://u:p@db.example.com/db?sslmode=disable").ssl).toBe(false);
    expect(pgConnection("postgresql://u:p@db.example.com/db?sslmode=verify-full").ssl).toEqual({ rejectUnauthorized: true });
    expect(pgConnection("postgresql://u:p@db.example.com/db", "verify").ssl).toEqual({ rejectUnauthorized: true });
    expect(pgConnection("postgresql://u:p@x.neon.tech/db", "disable").ssl).toBe(false);
    expect(pgConnection("postgresql://u:p@db.example.com/db?sslmode=require&application_name=k").connectionString).toBe(
      "postgresql://u:p@db.example.com/db?application_name=k",
    );
  });

  it("rejects what is not a Postgres URL, and never prints credentials", () => {
    expect(() => pgConnection("mysql://u:p@h/db")).toThrow();
    expect(() => pgConnection("not a url")).toThrow();
    const shown = describeTarget("postgresql://user:hunter2@ep-x.ap-southeast-1.aws.neon.tech/main");
    expect(shown).not.toContain("hunter2");
    expect(shown).not.toContain("user");
  });
});

describe("requiresRealDatabase (no silent in-memory fallback)", () => {
  it("is off for tests and development", () => {
    expect(requiresRealDatabase()).toBe(false);
  });

  it("is on for any production server, and on Render whatever else is set", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(requiresRealDatabase()).toBe(true);
    vi.stubEnv("ALLOW_EPHEMERAL_DB", "1");
    expect(requiresRealDatabase()).toBe(false);
    vi.stubEnv("RENDER", "true");
    expect(requiresRealDatabase()).toBe(true);
  });

  it("is on for Cloudflare Pages, where a missing D1 binding must not fall back to memory", async () => {
    const { runWithEnv } = await import("@/lib/runtime");
    await runWithEnv({ CF_PAGES: "1" }, undefined, () => {
      expect(requiresRealDatabase()).toBe(true);
    });
  });

  it("stays off while the site is being built", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("RENDER", "true");
    vi.stubEnv("NEXT_PHASE", "phase-production-build");
    expect(requiresRealDatabase()).toBe(false);
  });
});

describe("adminReturnPath", () => {
  it("keeps only known filters and cannot leave /admin", () => {
    expect(adminReturnPath("q=山田&status=paid&attn=1", { m: "saved" }, "11111111-2222-4333-8444-555555555555")).toBe(
      "/admin?q=%E5%B1%B1%E7%94%B0&status=paid&attn=1&m=saved#a-11111111-2222-4333-8444-555555555555",
    );
    expect(adminReturnPath("//evil.example/?status=bogus&next=https://evil.example", { e: "status" })).toBe("/admin?e=status");
    expect(adminReturnPath(undefined, {})).toBe("/admin");
  });
});
