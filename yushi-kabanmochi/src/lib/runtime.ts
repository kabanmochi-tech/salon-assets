// Request-scoped Cloudflare bindings and secrets. Pages Functions enter through
// runWithEnv(); tests and next-dev stay on process.env and the local SQLite adapter.
import { AsyncLocalStorage } from "node:async_hooks";

export type D1Like = {
  prepare(query: string): {
    bind(...values: unknown[]): {
      all<T = Record<string, unknown>>(): Promise<{ results?: T[] }>;
      run(): Promise<unknown>;
    };
    all<T = Record<string, unknown>>(): Promise<{ results?: T[] }>;
    run(): Promise<unknown>;
  };
  exec(query: string): Promise<unknown>;
};

export type RuntimeEnv = {
  DB?: D1Like;
  CF_PAGES?: string;
  APP_BASE_URL?: string;
  KABANMOCHI_ADMIN_PASSWORD?: string;
  APPLY_NOTIFY_WEBHOOK_URL?: string;
  APPLY_NOTIFY_WEBHOOK_SECRET?: string;
  RESEND_API_KEY?: string;
  RESEND_FROM_EMAIL?: string;
  RESEND_REPLY_TO?: string;
  OWNER_NOTIFY_EMAIL?: string;
  ALLOW_EPHEMERAL_DB?: string;
  [key: string]: unknown;
};

export type Store = {
  env: RuntimeEnv;
  waitUntil?: (promise: Promise<unknown>) => void;
};

const als = new AsyncLocalStorage<Store>();
const fallback = globalThis as unknown as { kabanRuntime?: Store };

export function currentRuntime(): Store | undefined {
  return als.getStore() ?? fallback.kabanRuntime;
}

export function currentEnv(): RuntimeEnv | undefined {
  return currentRuntime()?.env;
}

export function envValue(name: string): string {
  const fromRuntime = currentEnv()?.[name];
  if (typeof fromRuntime === "string" && fromRuntime.trim() !== "") return fromRuntime;
  const fromProcess = typeof process !== "undefined" ? process.env?.[name] : undefined;
  return typeof fromProcess === "string" ? fromProcess : "";
}

export function onCloudflare(): boolean {
  if (currentRuntime()) return true;
  if (typeof process !== "undefined" && (process.env.CF_PAGES ?? "") !== "") return true;
  return false;
}

export async function runWithEnv<T>(
  env: RuntimeEnv,
  waitUntil: ((promise: Promise<unknown>) => void) | undefined,
  fn: () => Promise<T> | T,
): Promise<T> {
  const store = { env, waitUntil };
  const previous = fallback.kabanRuntime;
  fallback.kabanRuntime = store;
  try {
    return await als.run(store, fn);
  } finally {
    fallback.kabanRuntime = previous;
  }
}

export function scheduleWaitUntil(promise: Promise<unknown>): boolean {
  const waitUntil = currentRuntime()?.waitUntil;
  if (!waitUntil) return false;
  waitUntil(promise);
  return true;
}
