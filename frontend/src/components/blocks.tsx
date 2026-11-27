import Link from "next/link";
import type { ReactNode } from "react";
import type { Dict, Locale } from "@/i18n";
import { tr, type ContactInfo } from "@/content/projects";
import { Arrow } from "./icons";

export function Eyebrow({ children, className = "in", onDark = false }: { children: ReactNode; className?: string; onDark?: boolean }) {
  return (
    <p className={`eyebrow ${onDark ? "on-dark" : ""} ${className}`}>
      <span className="dot" />
      {children}
    </p>
  );
}

export function PageHero({ eyebrow, title, lead }: { eyebrow: string; title: string; lead: string }) {
  return (
    <section className="wrap stack gap-22" style={{ paddingBlock: "88px 64px" }}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h1 className="h1 in d1">{title}</h1>
      <p className="lead in d2">{lead}</p>
    </section>
  );
}

export function SectionHead({ eyebrow, title, extra, onDark = false }: { eyebrow: string; title: string; extra?: ReactNode; onDark?: boolean }) {
  return (
    <div className="section-head rv">
      <div className="stack">
        <p className={`eyebrow ${onDark ? "on-dark" : ""}`}>{eyebrow}</p>
        <h2 className={`h2 ${onDark ? "on-dark" : ""}`}>{title}</h2>
      </div>
      {extra}
    </div>
  );
}

export function ArrowLink({ href, children, locale }: { href: string; children: ReactNode; locale: Locale }) {
  return (
    <Link href={href} className="link">
      {children} {locale === "ar" ? "←" : "→"}
    </Link>
  );
}

export function Cta({ locale, t, cta }: { locale: Locale; t: Dict["common"]; cta: string }) {
  return (
    <section className="band-dark" style={{ position: "relative", overflow: "hidden" }}>
      <img src="/brand/icon.png" alt="" aria-hidden="true" style={{ position: "absolute", insetInlineEnd: -60, bottom: -80, width: 340, height: "auto", opacity: 0.16 }} />
      <div className="wrap sec" style={{ position: "relative", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 32 }}>
        <div className="stack rv" style={{ gap: 18, maxWidth: 680 }}>
          <p className="eyebrow on-dark">{t.letsTalk}</p>
          <h2 className="h2 on-dark" style={{ fontSize: "clamp(34px, 4.5vw, 56px)" }}>
            {t.ctaTitle} <span className="accent">{t.ctaAccent}</span>
          </h2>
          <p style={{ margin: 0, fontSize: 18, lineHeight: 1.7, color: "var(--blush)" }}>{t.ctaText}</p>
        </div>
        <Link href={`/${locale}/contact`} className="btn btn-amber">
          {cta} <Arrow />
        </Link>
      </div>
    </section>
  );
}

export function Footer({ locale, t, nav, contact }: { locale: Locale; t: Dict["common"]; nav: Dict["nav"]; contact: ContactInfo }) {
  const links = [
    ["", nav.home],
    ["/services", nav.services],
    ["/work", nav.work],
    ["/about", nav.about],
    ["/contact", nav.contact],
  ];
  return (
    <footer className="footer">
      <div className="wrap stack" style={{ paddingBlock: "56px 28px", gap: 36 }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 28 }}>
          <img src="/brand/logo-white.png" alt="DEFAULT" width={168} height={40} style={{ height: 40, width: "auto" }} />
          <nav aria-label="Footer" style={{ display: "flex", flexWrap: "wrap", gap: "24px 28px", fontSize: 15 }}>
            {links.map(([p, l]) => (
              <Link key={p} href={`/${locale}${p}`}>
                {l}
              </Link>
            ))}
          </nav>
        </div>
        <div className="bottom">
          <span style={{ display: "flex", flexWrap: "wrap", gap: "12px 20px" }}>
            {t.rights}
            <Link href={`/${locale}/privacy`} style={{ textDecoration: "underline" }}>{t.privacy}</Link>
            <Link href={`/${locale}/terms`} style={{ textDecoration: "underline" }}>{t.terms}</Link>
          </span>
          <span style={{ display: "flex", flexWrap: "wrap", gap: "8px 14px" }}>
            {contact.email && <a href={`mailto:${contact.email}`}>{contact.email}</a>}
            <span>{tr(contact.city, locale)}</span>
            {[["LinkedIn", contact.linkedin], ["Facebook", contact.facebook], ["Instagram", contact.instagram]]
              .filter(([, url]) => url)
              .map(([label, url]) => (
                <a key={label} href={url} style={{ color: "var(--amber)" }} target="_blank" rel="noreferrer">{label}</a>
              ))}
          </span>
        </div>
      </div>
    </footer>
  );
}
