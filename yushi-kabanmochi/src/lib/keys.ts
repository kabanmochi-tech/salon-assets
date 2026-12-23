import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { sql } from "@/lib/db";
import { envValue } from "@/lib/runtime";
import { nowIso } from "@/lib/time";
import { isPaymentMethod, isPlanId, type PaymentMethod, type PlanId } from "@/lib/public";

type KeyName = "thanks_signing_key" | "admin_session_key";
const memory = globalThis as unknown as { appKeys?: Partial<Record<KeyName, string>> };

async function keyFor(name: KeyName): Promise<string> {
  const cache = (memory.appKeys ??= {});
  const cached = cache[name];
  if (cached) return cached;
  const existing = await sql<{ value: string }>("select value from app_settings where key = ?", [name]);
  if (existing[0]?.value) {
    cache[name] = existing[0].value;
    return existing[0].value;
  }
  const created = randomBytes(32).toString("base64url");
  await sql("insert into app_settings (key, value, updated_at) values (?, ?, ?) on conflict (key) do nothing", [
    name,
    created,
    nowIso(),
  ]);
  const stored = await sql<{ value: string }>("select value from app_settings where key = ?", [name]);
  const value = stored[0]?.value;
  if (!value) throw new Error("signing key unavailable");
  cache[name] = value;
  return value;
}

function mac(secret: string, body: string): string {
  return createHmac("sha256", secret).update(body).digest("base64url");
}

function macEqual(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export type ThanksPayload = {
  no: string;
  plan: PlanId;
  pay: PaymentMethod;
  exp: number;
};

/** Days the link on the thanks screen stays valid. */
export const THANKS_DAYS = 14;
/** Days the progress link in the confirmation email stays valid. */
export const STATUS_LINK_DAYS = 180;

export async function sealThanks(
  input: { no: string; plan: PlanId; pay: PaymentMethod },
  days: number = THANKS_DAYS,
): Promise<string> {
  const payload: ThanksPayload = {
    ...input,
    exp: Date.now() + 1000 * 60 * 60 * 24 * days,
  };
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const secret = await keyFor("thanks_signing_key");
  return `${body}.${mac(secret, `thanks.${body}`)}`;
}

export async function openThanks(token: string): Promise<ThanksPayload | null> {
  const [body, signature] = token.split(".");
  if (!body || !signature || token.split(".").length !== 2) return null;
  const secret = await keyFor("thanks_signing_key");
  if (!macEqual(signature, mac(secret, `thanks.${body}`))) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Partial<ThanksPayload>;
    if (!parsed.no || !parsed.plan || !parsed.pay || typeof parsed.exp !== "number") return null;
    if (!/^KM-\d{8}-[A-Z2-9]{4}$/.test(parsed.no)) return null;
    if (!isPlanId(parsed.plan) || !isPaymentMethod(parsed.pay)) return null;
    if (parsed.exp < Date.now()) return null;
    return { no: parsed.no, plan: parsed.plan, pay: parsed.pay, exp: parsed.exp };
  } catch {
    return null;
  }
}

const COOKIE = "kaban_admin";
const SESSION_MS = 1000 * 60 * 60 * 12;

export function adminCookieName(): string {
  return COOKIE;
}

export function sessionMaxAgeSec(): number {
  return SESSION_MS / 1000;
}

export async function sealAdminSession(): Promise<string> {
  const exp = Date.now() + SESSION_MS;
  const body = String(exp);
  const secret = await keyFor("admin_session_key");
  return `${body}.${mac(secret, `admin.${body}`)}`;
}

export async function adminSessionValid(token: string | undefined | null): Promise<boolean> {
  if (!token) return false;
  const [body, signature] = token.split(".");
  if (!body || !signature || token.split(".").length !== 2) return false;
  if (!/^\d{13}$/.test(body)) return false;
  const exp = Number(body);
  if (!Number.isFinite(exp) || exp < Date.now()) return false;
  const secret = await keyFor("admin_session_key");
  if (!macEqual(signature, mac(secret, `admin.${body}`))) return false;
  // Logging out ends every session issued before it, so a copied cookie stops
  // working at once instead of living on until it expires.
  return exp - SESSION_MS > (await sessionsVoidBefore());
}

const VOID_KEY = "admin_sessions_void_before";

async function sessionsVoidBefore(): Promise<number> {
  const rows = await sql<{ value: string }>("select value from app_settings where key = ?", [VOID_KEY]);
  const value = Number(rows[0]?.value ?? 0);
  return Number.isFinite(value) ? value : 0;
}

/** Ends every admin session issued up to now. Called on logout. */
export async function endAdminSessions(): Promise<void> {
  await sql(
    "insert into app_settings (key, value, updated_at) values (?, ?, ?) on conflict (key) do update set value = excluded.value, updated_at = excluded.updated_at",
    [VOID_KEY, String(Date.now()), nowIso()],
  );
}

export function adminPasswordConfigured(): boolean {
  return envValue("KABANMOCHI_ADMIN_PASSWORD").trim() !== "";
}

export function adminPasswordMatches(input: string): boolean {
  const expected = envValue("KABANMOCHI_ADMIN_PASSWORD");
  if (expected === "") return false;
  const given = Buffer.from(input);
  const target = Buffer.from(expected);
  if (given.length !== target.length) {
    const dummy = Buffer.alloc(target.length);
    timingSafeEqual(dummy, target);
    return false;
  }
  return timingSafeEqual(given, target);
}
