import "server-only";
import type { PlanId } from "@/lib/public";

export function stripeUrlFor(plan: PlanId): string | null {
  const raw = plan === "pack" ? process.env.STRIPE_PACK_URL : process.env.STRIPE_FULLSET_URL;
  if (!raw) return null;
  try {
    const url = new URL(raw.trim());
    if (url.protocol !== "https:") return null;
    if (url.username || url.password) return null;
    return url.toString();
  } catch {
    return null;
  }
}
