import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { autoreplySubject, autoreplyText } from "@/lib/mailer";
import { digestText } from "@/lib/digest";
import { nextAction, PROGRESS_STEPS } from "@/lib/next-action";
import * as publicText from "@/lib/public";
import { messageTemplates } from "@/lib/templates";

// The six words that must never appear in anything a visitor can see, and the retired
// LINE account. They are written as code points so that this file passes its own scan.
const BANNED: { label: string; pattern: RegExp }[] = [
  { label: "banned word 1 (three capital letters)", pattern: new RegExp("\u004e\u0054\u0054|\uff2e\uff34\uff34") },
  { label: "banned word 2", pattern: new RegExp("\u526f\u696d") },
  { label: "banned word 3", pattern: new RegExp("\u4ef2\u4ecb") },
  { label: "banned word 4", pattern: new RegExp("\u8cb7\u53d6|\u8cb7\u3044\u53d6\u308a|\u8cb7\u53d6\u308a") },
  { label: "banned word 5", pattern: new RegExp("\u5927\u5bb6") },
  { label: "banned word 6", pattern: new RegExp("\u6295\u8cc7") },
  { label: "retired LINE id", pattern: new RegExp(["372", "jxebi"].join(""), "i") },
  { label: "retired LINE name", pattern: new RegExp("\u304b\u3070\u3093\u305f\u308d\u3046") },
];

const ROOT = process.cwd();
const SCAN_DIRS = ["src", "public", "migrations", "scripts", "docs", "tests", "functions"];
const SCAN_FILES = ["README.md", "package.json", "next.config.ts", ".env.example", "wrangler.jsonc"];
const TEXT = /\.(tsx?|mjs|js|jsx|css|sql|md|json|svg|html|txt|ya?ml|sh|example)$/i;

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

function findings(label: string, text: string): string[] {
  return BANNED.filter((item) => item.pattern.test(text)).map((item) => `${label}: ${item.label}`);
}

describe("compliance: banned words and the retired LINE account", () => {
  it("finds none in any source file, file name, template or document", () => {
    const files = [...SCAN_DIRS.flatMap((dir) => walk(join(ROOT, dir))), ...SCAN_FILES.map((f) => join(ROOT, f)).filter(existsSync)];
    expect(files.length).toBeGreaterThan(40);
    const found: string[] = [];
    for (const file of files) {
      const name = relative(ROOT, file);
      found.push(...findings(`file name ${name}`, name));
      if (TEXT.test(file)) found.push(...findings(name, readFileSync(file, "utf8")));
    }
    expect(found).toEqual([]);
  });

  it("finds none in the shared public wording", () => {
    expect(findings("public.ts", JSON.stringify(publicText))).toEqual([]);
  });

  it("finds none in the confirmation email, for every plan and plan kind", () => {
    const found: string[] = [];
    for (const plan of publicText.PLANS) {
      for (const kind of publicText.PLAN_KINDS) {
        const row = {
          id: "11111111-2222-4333-8444-555555555555",
          receipt_no: "KM-20261220-AB2C",
          plan: plan.id,
          price_ex: plan.priceEx,
          price_in: plan.priceIn,
          applicant_name: "山田 太郎",
          email: "taro@example.com",
          consultation: publicText.consultationWithPlanKind(kind.title, null),
          created_at: "2026-12-20T00:30:00.000Z",
        };
        found.push(...findings(`email ${plan.id}/${kind.id}`, `${autoreplySubject(row)}\n${autoreplyText(row)}`));
      }
    }
    expect(found).toEqual([]);
  });

  it("finds none in the message templates, next-step wording, progress steps or daily summary", () => {
    const found: string[] = [];
    const stages = [
      { status: "received", invoice_sent_at: null, paid_at: null, materials_received_at: null },
      { status: "awaiting_payment", invoice_sent_at: "2026-12-01", paid_at: null, materials_received_at: null },
      { status: "paid", invoice_sent_at: "2026-12-01", paid_at: "2026-12-02", materials_received_at: null },
      { status: "in_progress", invoice_sent_at: "2026-12-01", paid_at: "2026-12-02", materials_received_at: "2026-12-03" },
      { status: "in_progress", invoice_sent_at: null, paid_at: null, materials_received_at: null },
      { status: "done", invoice_sent_at: null, paid_at: null, materials_received_at: null },
    ];
    const rows = [];
    for (const plan of publicText.PLANS) {
      for (const stage of stages) {
        const row = {
          ...stage,
          id: "11111111-2222-4333-8444-555555555555",
          receipt_no: "KM-20261220-AB2C",
          plan: plan.id,
          price_ex: plan.priceEx,
          price_in: plan.priceIn,
          applicant_name: "山田 太郎",
          created_at: "2026-11-20T00:30:00.000Z",
        };
        rows.push(row);
        for (const template of messageTemplates(row)) found.push(...findings(`template ${plan.id}/${template.id}`, `${template.title}\n${template.subject}\n${template.body}`));
        for (const today of ["2026-11-20", "2026-12-04", "2026-12-20", "2027-03-01"]) {
          const action = nextAction(row, today);
          found.push(...findings(`next action ${plan.id}/${stage.status}`, `${action.label}\n${action.detail}\n${action.quickLabel ?? ""}`));
        }
      }
    }
    found.push(...findings("progress steps", PROGRESS_STEPS.join("\n")));
    const digest = digestText(rows as never, 3, "2026-12-20");
    expect(digest).not.toBeNull();
    found.push(...findings("daily summary", `${digest!.subject}\n${digest!.text}`));
    expect(found).toEqual([]);
  });

  it("finds none in the built pages, when a build is present", () => {
    const built = [...walk(join(ROOT, "out")), ...walk(join(ROOT, ".next", "server", "app"))].filter((file) =>
      /\.(html|rsc|body|meta|txt|js)$/.test(file),
    );
    const found = built.flatMap((file) => findings(relative(ROOT, file), readFileSync(file, "utf8")));
    expect(found).toEqual([]);
  });

  it("uses the current brand and official LINE everywhere it is named", () => {
    expect(publicText.SERVICE_NAME).toBe("融資のかばんもち");
    expect(publicText.PROVIDER).toBe("SK Libra株式会社");
    expect(publicText.SIGNATURE).toBe("かばん");
    expect(publicText.LINE_NAME).toBe("かばんもち【公式】");
    expect(publicText.LINE_URL).toBe("https://lin.ee/YVTPPq0");
    expect(publicText.LINE_ID).toBe("@642nqlub");
    // Any lin.ee link in the source must be the official one.
    const links = walk(join(ROOT, "src")).flatMap((file) => readFileSync(file, "utf8").match(/https?:\/\/lin\.ee\/[\w-]+/g) ?? []);
    expect(new Set(links)).toEqual(new Set(["https://lin.ee/YVTPPq0"]));
  });

  it("catches each banned item, so the scan itself is known to work", () => {
    const samples = ["\u004e\u0054\u0054", "\u526f\u696d", "\u4ef2\u4ecb", "\u8cb7\u53d6", "\u5927\u5bb6", "\u6295\u8cc7", ["@372", "jxebi"].join(""), "\u304b\u3070\u3093\u305f\u308d\u3046"];
    for (const sample of samples) expect(findings("sample", `前${sample}後`)).toHaveLength(1);
  });
});
