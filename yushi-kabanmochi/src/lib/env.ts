// Reads of configuration that more than one module needs. Values never leave the server.

const DEFAULT_BASE_URL = "https://yushi-kabanmochi.onrender.com";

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

/** Public origin of this site: APP_BASE_URL, else Render's own RENDER_EXTERNAL_URL, else the known default. */
export function appBaseUrl(): string {
  return cleanOrigin(process.env.APP_BASE_URL) ?? cleanOrigin(process.env.RENDER_EXTERNAL_URL) ?? DEFAULT_BASE_URL;
}

export function appBaseUrlConfigured(): boolean {
  return cleanOrigin(process.env.APP_BASE_URL) !== null;
}

export function webhookConfig(): { url: string; secret: string } | null {
  const url = process.env.APPLY_NOTIFY_WEBHOOK_URL?.trim() ?? "";
  const secret = process.env.APPLY_NOTIFY_WEBHOOK_SECRET?.trim() ?? "";
  return url && secret ? { url, secret } : null;
}

export function mailConfig(): { apiKey: string; from: string; replyTo: string | null } | null {
  const apiKey = process.env.RESEND_API_KEY?.trim() ?? "";
  const from = process.env.RESEND_FROM_EMAIL?.trim() ?? "";
  if (!apiKey || !from) return null;
  const replyTo = process.env.RESEND_REPLY_TO?.trim() ?? "";
  return { apiKey, from, replyTo: replyTo || null };
}
