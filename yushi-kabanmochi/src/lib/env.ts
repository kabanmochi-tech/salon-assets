// Reads of configuration that more than one module needs. Values never leave the server.

import { envValue } from "@/lib/runtime";

const DEFAULT_BASE_URL = "https://yushi-kabanmochi.pages.dev";

function cleanOrigin(value: string | undefined): string | null {
  const text = value?.trim() ?? "";
  if (text === "") return null;
  try {
    const url = new URL(text);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.origin;
  } catch {
    return null;
  }
}

/** Public origin of this site: APP_BASE_URL, else the Pages default. */
export function appBaseUrl(): string {
  return cleanOrigin(envValue("APP_BASE_URL")) ?? DEFAULT_BASE_URL;
}

export function appBaseUrlConfigured(): boolean {
  return cleanOrigin(envValue("APP_BASE_URL")) !== null;
}

export function webhookConfig(): { url: string; secret: string } | null {
  const url = envValue("APPLY_NOTIFY_WEBHOOK_URL").trim();
  const secret = envValue("APPLY_NOTIFY_WEBHOOK_SECRET").trim();
  return url && secret ? { url, secret } : null;
}

export function mailConfig(): { apiKey: string; from: string; replyTo: string | null } | null {
  const apiKey = envValue("RESEND_API_KEY").trim();
  const from = envValue("RESEND_FROM_EMAIL").trim();
  if (!apiKey || !from) return null;
  const replyTo = envValue("RESEND_REPLY_TO").trim();
  return { apiKey, from, replyTo: replyTo || null };
}

/** Where the new-application notice and the daily summary go. Needs the mail settings too. */
export function ownerEmail(): string | null {
  const value = envValue("OWNER_NOTIFY_EMAIL").trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 200 ? value : null;
}
