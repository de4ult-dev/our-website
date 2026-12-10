import type { Metadata } from "next";
import type { Locale } from "@/i18n";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

/**
 * Canonical URL, language alternates and share-card data for one page.
 * `path` is the page path without the language, e.g. "" for home or "/services".
 * Next replaces (not merges) openGraph and twitter per page, so every page sends the full set.
 */
export function pageMeta(locale: Locale, path: string, title: string, description: string, image?: string): Metadata {
  const og = image || `/brand/og-${locale}.png`;
  const url = `/${locale}${path}`;
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: { en: `/en${path}`, ar: `/ar${path}`, "x-default": `/en${path}` },
    },
    openGraph: {
      type: "website",
      url,
      siteName: "DEFAULT",
      title,
      description,
      locale: locale === "ar" ? "ar_EG" : "en_US",
      alternateLocale: locale === "ar" ? ["en_US"] : ["ar_EG"],
      images: [{ url: og, width: 1200, height: 630, alt: "DEFAULT" }],
    },
    twitter: { card: "summary_large_image", title, description, images: [og] },
  };
}

/** JSON-LD script body, with "<" escaped so content cannot close the script tag. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${SITE_URL}${it.path}` })),
  };
}

/** Search titles for the main pages; the visible headings stay as they are. */
export const pageTitles: Record<Locale, Record<"services" | "work" | "about" | "contact" | "privacy" | "terms", string>> = {
  en: {
    services: "Software Development Services in Egypt",
    work: "Our Work: Apps, Websites & ERP Projects",
    about: "About DEFAULT, a Software Company in Giza, Egypt",
    contact: "Contact DEFAULT — Start Your Software Project",
    privacy: "Privacy Policy",
    terms: "Terms of Use",
  },
  ar: {
    services: "خدمات البرمجة وتطوير البرمجيات في مصر",
    work: "أعمالنا: تطبيقات ومواقع وأنظمة ERP",
    about: "عن ديفولت، شركة برمجيات في الجيزة، مصر",
    contact: "تواصل مع ديفولت — ابدأ مشروعك البرمجي",
    privacy: "سياسة الخصوصية",
    terms: "شروط الاستخدام",
  },
};
