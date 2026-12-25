/** UTC timestamps stored as ISO-8601 text, comparable as strings in SQLite. */
export function nowIso(date = new Date()): string {
  return date.toISOString();
}

export function isoMinutesAgo(minutes: number, from = Date.now()): string {
  return new Date(from - minutes * 60_000).toISOString();
}

export function isoMsFromNow(ms: number, from = Date.now()): string {
  return new Date(from + ms).toISOString();
}
