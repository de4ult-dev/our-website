import type { MetadataRoute } from "next";
import { projectsWithCaseStudy } from "@/content/projects";
import { locales } from "@/i18n";

const pages = ["", "/services", "/work", "/about", "/contact", "/privacy", "/terms", ...projectsWithCaseStudy().map((p) => `/work/${p.slug}`)];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return locales.flatMap((l) => pages.map((p) => ({ url: `${base}/${l}${p}`, changeFrequency: "monthly" as const })));
}
