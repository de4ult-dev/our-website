"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Dict, Locale } from "@/i18n";
import { Icon } from "./icons";

export default function Nav({ locale, t }: { locale: Locale; t: Dict["nav"] }) {
  const pathname = usePathname() || `/${locale}`;
  const [open, setOpen] = useState(false);

  // Close the mobile menu after navigating.
  useEffect(() => setOpen(false), [pathname]);

  const rest = pathname.replace(/^\/(en|ar)(?=\/|$)/, "");
  const otherLocale: Locale = locale === "en" ? "ar" : "en";
  const switchHref = `/${otherLocale}${rest}`;

  const items = [
    { path: "", label: t.home },
    { path: "/services", label: t.services },
    { path: "/work", label: t.work },
    { path: "/about", label: t.about },
  ];
  const isActive = (p: string) => (p === "" ? rest === "" : rest.startsWith(p));

  return (
    <header className="header">
      <nav className="wrap nav" aria-label="Main">
        <Link href={`/${locale}`} className="nav-logo" aria-label="DEFAULT">
          <img src="/brand/logo.png" alt="DEFAULT" width={168} height={40} />
        </Link>
        <div className="nav-links">
          {items.map((it) => (
            <Link key={it.path} href={`/${locale}${it.path}`} className="nl" aria-current={isActive(it.path) ? "page" : undefined}>
              {it.label}
            </Link>
          ))}
          <Link href={switchHref} className="nl bold" lang={otherLocale} hrefLang={otherLocale}>
            {t.switchLang}
          </Link>
          <Link href={`/${locale}/contact`} className="btn btn-primary btn-sm">
            {t.cta}
          </Link>
        </div>
        <button type="button" className="burger" aria-label={t.menu} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((o) => !o)}>
          <Icon name={open ? "close" : "menu"} size={22} stroke={2} />
        </button>
      </nav>
      <div id="mobile-menu" className="wrap mmenu" hidden={!open}>
        {items.map((it) => (
          <Link key={it.path} href={`/${locale}${it.path}`} className="m">
            {it.label}
          </Link>
        ))}
        <Link href={switchHref} className="lang" lang={otherLocale}>
          {t.switchLang}
        </Link>
        <Link href={`/${locale}/contact`} className="btn btn-primary">
          {t.cta}
        </Link>
      </div>
    </header>
  );
}
