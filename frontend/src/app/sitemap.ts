import type { MetadataRoute } from "next";
import { locales } from "@/i18n";

const pages = ["", "/services", "/work", "/work/my-coach", "/about", "/contact", "/privacy", "/terms"];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return locales.flatMap((l) => pages.map((p) => ({ url: `${base}/${l}${p}`, changeFrequency: "monthly" as const })));
}
