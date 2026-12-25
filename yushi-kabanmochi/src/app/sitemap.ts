import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/public";

export const dynamic = "force-static";

const PAGES = ["/", "/apply", "/shindan", "/kessan", "/seminar96", "/video", "/tokushoho", "/terms", "/privacy"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((path) => ({ url: `${SITE_URL}${path === "/" ? "" : path}`, priority: path === "/" ? 1 : 0.6 }));
}
