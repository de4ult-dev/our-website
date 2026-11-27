import en, { type Dict } from "./en";
import ar from "./ar";

export const locales = ["en", "ar"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

const dictionaries: Record<Locale, Dict> = { en, ar };

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export function getDict(locale: Locale): Dict {
  return dictionaries[locale];
}

export function dirOf(locale: Locale): "rtl" | "ltr" {
  return locale === "ar" ? "rtl" : "ltr";
}

/** Path for a page in the given language, e.g. href("ar", "/services") -> "/ar/services". */
export function href(locale: Locale, path = ""): string {
  return `/${locale}${path}`;
}

export type { Dict };

export type PageProps = { params: Promise<{ lang: string }> };

/** Reads the [lang] route param and returns the locale with its copy. */
export async function load(params: PageProps["params"]): Promise<{ locale: Locale; t: Dict }> {
  const { lang } = await params;
  const locale: Locale = isLocale(lang) ? lang : defaultLocale;
  return { locale, t: getDict(locale) };
}
