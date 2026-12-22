import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { autoreplyText } from "@/lib/mailer";
import { messageTemplates } from "@/lib/templates";
import { PROGRESS_STEPS } from "@/lib/next-action";

// The service supports customers who write their own loan documents: templates,
// examples, review and advice. It does not write documents for them, which is work
// reserved for licensed professionals. Wording that says "we make the finished
// documents and hand them over" must not come back into anything customers read.
const ROOT = process.cwd();
// Written in pieces so this file does not trip its own scan.
const PHRASES = [
  ["完成した", "融資書類"],
  ["完成", "書類"],
  ["そのまま", "持ち込める"],
  ["書類を", "お渡し"],
  ["書類の", "お渡し"],
  ["書類を", "仕上げて"],
  ["納", "品"],
  ["成果", "物"],
  ["レビュー", "伴走"],
].map((parts) => parts.join(""));

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

function hits(label: string, text: string): string[] {
  return PHRASES.filter((phrase) => text.includes(phrase)).map((phrase) => `${label}: ${phrase}`);
}

const row = {
  id: "00000000-0000-4000-8000-000000000001",
  receipt_no: "KM-20270101-TEST",
  plan: "pack",
  price_ex: 29000,
  price_in: 31900,
  applicant_name: "見本 太郎",
  email: "sample@example.com",
  status: "in_progress",
  created_at: "2027-01-01T00:00:00.000Z",
  invoice_sent_at: "2027-01-02",
  paid_at: "2027-01-03",
  materials_received_at: "2027-01-04",
  consultation: null,
};

describe("positioning: support for documents the customer writes", () => {
  it("has no 'we make and hand over the documents' wording in pages, components or shared text", () => {
    const files = [...walk(join(ROOT, "src", "app")), ...walk(join(ROOT, "src", "components")), ...walk(join(ROOT, "src", "lib"))].filter(
      (file) => /\.(ts|tsx)$/.test(file) && !file.includes(`${join("src", "app", "api")}`),
    );
    expect(files.length).toBeGreaterThan(20);
    expect(files.flatMap((file) => hits(file.slice(ROOT.length + 1), readFileSync(file, "utf8")))).toEqual([]);
  });

  it("has none in the confirmation email, message templates or progress steps", () => {
    const found = [
      ...hits("autoreply", autoreplyText(row as never, "https://example.com/thanks?t=x")),
      ...messageTemplates(row as never).flatMap((item) => hits(`template ${item.id}`, `${item.title}\n${item.subject}\n${item.body}`)),
      ...hits("progress", PROGRESS_STEPS.join("\n")),
    ];
    expect(found).toEqual([]);
  });

  it("says plainly that the customer writes the documents", () => {
    const terms = readFileSync(join(ROOT, "src", "app", "terms", "page.tsx"), "utf8");
    const tokushoho = readFileSync(join(ROOT, "src", "app", "tokushoho", "page.tsx"), "utf8");
    const form = readFileSync(join(ROOT, "src", "components", "apply-form.tsx"), "utf8");
    for (const text of [terms, tokushoho, form]) expect(text).toContain("お客様ご自身");
    for (const text of [terms, tokushoho, form]) {
      expect(text).toContain("伴走サポート");
      expect(text).toContain("打ち合わせ");
    }
    expect(terms).toContain("書類の作成代行");
    expect(tokushoho).toContain("書類の作成代行");
  });
});
