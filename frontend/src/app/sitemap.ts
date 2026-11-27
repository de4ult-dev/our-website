import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";
import { locales } from "@/i18n";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { projects } = await getContent();
  const pages = ["", "/services", "/work", "/about", "/contact", "/privacy", "/terms", ...projects.filter((p) => p.caseStudy).map((p) => `/work/${p.slug}`)];
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return locales.flatMap((l) => pages.map((p) => ({ url: `${base}/${l}${p}`, changeFrequency: "monthly" as const })));
}
