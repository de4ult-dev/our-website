import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import Script from "next/script";
import Nav from "@/components/Nav";
import { Footer } from "@/components/blocks";
import { dirOf, getDict, isLocale, locales } from "@/i18n";
import { getContent } from "@/lib/content";
import "@/styles/globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const UMAMI_URL = process.env.NEXT_PUBLIC_UMAMI_URL;
const UMAMI_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;

// Unknown languages are turned away by isLocale() below.

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = { themeColor: "#701F36", width: "device-width", initialScale: 1 };

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = getDict(isLocale(lang) ? lang : "en");
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `${t.meta.siteName} — ${t.home.eyebrow}`, template: `%s · ${t.meta.siteName}` },
    description: t.meta.description,
    alternates: { languages: { en: "/en", ar: "/ar" } },
    openGraph: { siteName: t.meta.siteName, type: "website", locale: lang === "ar" ? "ar_EG" : "en_US", images: ["/brand/logo.png"] },
  };
}

export default async function LangLayout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang);
  const { contact } = await getContent();
  return (
    <html lang={lang} dir={dirOf(lang)}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href={
            lang === "ar"
              ? "https://fonts.googleapis.com/css2?family=Alexandria:wght@600;700;800&family=IBM+Plex+Sans+Arabic:wght@400;500;700&family=Sora:wght@800&family=JetBrains+Mono:wght@500&display=swap"
              : "https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=DM+Sans:wght@400;500;700&family=JetBrains+Mono:wght@500&display=swap"
          }
        />
      </head>
      <body>
        <Nav locale={lang} t={t.nav} />
        <main>{children}</main>
        <Footer locale={lang} t={t.common} nav={t.nav} contact={contact} />
        {UMAMI_URL && UMAMI_ID ? (
          <Script src={`${UMAMI_URL}/script.js`} data-website-id={UMAMI_ID} strategy="afterInteractive" />
        ) : null}
      </body>
    </html>
  );
}
