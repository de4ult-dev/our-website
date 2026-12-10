import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";
import { locales } from "@/i18n";
import { SITE_URL } from "@/lib/seo";
import { serviceKeys, serviceSlugs } from "@/content/servicePages";

/** Every page in both languages, each listing its other-language twin (hreflang). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { projects } = await getContent();
  const pages: { path: string; priority: number }[] = [
    { path: "", priority: 1 },
    { path: "/services", priority: 0.9 },
    ...serviceKeys.map((k) => ({ path: `/services/${serviceSlugs[k]}`, priority: 0.9 })),
    { path: "/work", priority: 0.8 },
    ...projects.filter((p) => p.caseStudy).map((p) => ({ path: `/work/${p.slug}`, priority: 0.7 })),
    { path: "/about", priority: 0.7 },
    { path: "/contact", priority: 0.8 },
    { path: "/privacy", priority: 0.2 },
    { path: "/terms", priority: 0.2 },
  ];
  const now = new Date();
  return locales.flatMap((l) =>
    pages.map(({ path, priority }) => ({
      url: `${SITE_URL}/${l}${path}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority,
      alternates: { languages: { en: `${SITE_URL}/en${path}`, ar: `${SITE_URL}/ar${path}`, "x-default": `${SITE_URL}/en${path}` } },
    })),
  );
}
