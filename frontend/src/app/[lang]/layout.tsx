import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import Script from "next/script";
import Nav from "@/components/Nav";
import { Footer } from "@/components/blocks";
import { dirOf, getDict, isLocale, locales } from "@/i18n";
import { getContent } from "@/lib/content";
import type { ContactInfo } from "@/content/projects";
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
    title: { default: t.meta.title, template: `%s | ${t.meta.siteName}` },
    description: t.meta.description,
    applicationName: "DEFAULT",
    formatDetection: { telephone: false },
    openGraph: {
      siteName: t.meta.siteName,
      type: "website",
      locale: lang === "ar" ? "ar_EG" : "en_US",
      images: [{ url: `/brand/og-${lang === "ar" ? "ar" : "en"}.png`, width: 1200, height: 630, alt: "DEFAULT" }],
    },
    twitter: { card: "summary_large_image" },
    verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } : undefined,
  };
}

/** Real values only: skips empty fields and template placeholders like "[City]". */
const real = (v?: string) => (v && !v.includes("[") ? v.trim() : undefined);

/** Structured data so search engines know the brand name, logo, contact and social profiles. */
function siteJsonLd(contact: ContactInfo) {
  const sameAs = [contact.linkedin, contact.facebook, contact.instagram].map(real).filter(Boolean);
  const org = {
    "@context": "https://schema.org",
    "@type": ["Organization", "ProfessionalService"],
    "@id": `${SITE_URL}/#organization`,
    name: "DEFAULT",
    alternateName: ["DEFAULT Software", "DEFAULT Egypt", "DEFAULT EG", "ديفولت", "ديفولت للبرمجيات"],
    url: SITE_URL,
    logo: `${SITE_URL}/brand/logo.png`,
    description: "Software development and tech solutions company in Egypt: websites, mobile apps, UI/UX, ERP systems and SaaS products.",
    email: real(contact.email),
    telephone: real(contact.phone),
    image: `${SITE_URL}/brand/og-en.png`,
    address: {
      "@type": "PostalAddress",
      streetAddress: real(contact.address.en),
      addressLocality: "Giza",
      addressRegion: "Giza Governorate",
      addressCountry: "EG",
    },
    areaServed: [{ "@type": "Country", name: "Egypt" }, "Middle East"],
    knowsAbout: ["Website development", "Mobile app development", "iOS", "Android", "UI/UX design", "ERP systems", "SaaS development", "Technical support"],
    knowsLanguage: ["ar", "en"],
    sameAs: sameAs.length ? sameAs : undefined,
  };
  const site = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: "DEFAULT",
    alternateName: ["DEFAULT Software", "default-eg.com"],
    url: SITE_URL,
    publisher: { "@id": `${SITE_URL}/#organization` },
    inLanguage: ["en", "ar"],
  };
  return JSON.stringify([org, site]).replace(/</g, "\\u003c");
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
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: siteJsonLd(contact) }} />
        {UMAMI_URL && UMAMI_ID ? (
          <Script src={`${UMAMI_URL}/script.js`} data-website-id={UMAMI_ID} strategy="afterInteractive" />
        ) : null}
      </body>
    </html>
  );
}
