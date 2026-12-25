import { isAppStatus } from "@/lib/public";

/**
 * Where an admin action returns to: the list with the same search and filter,
 * a result flag, and the edited card in view. `back` comes from a form field,
 * so only the known filter keys are copied out of it.
 */
export function adminReturnPath(back: string | undefined, flag: { m?: string; e?: string }, id?: string): string {
  const out = new URLSearchParams();
  if (back && back.length <= 300) {
    const given = new URLSearchParams(back.startsWith("?") ? back.slice(1) : back);
    const q = given.get("q")?.slice(0, 100);
    if (q) out.set("q", q);
    const status = given.get("status") ?? "";
    if (isAppStatus(status)) out.set("status", status);
    if (given.get("attn") === "1") out.set("attn", "1");
    if (given.get("todo") === "1") out.set("todo", "1");
  }
  if (flag.m) out.set("m", flag.m);
  if (flag.e) out.set("e", flag.e);
  const query = out.toString();
  const anchor = id && /^[0-9a-f-]{36}$/i.test(id) ? `#a-${id}` : "";
  return `/admin${query ? `?${query}` : ""}${anchor}`;
}
