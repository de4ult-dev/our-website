"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Arrow } from "@/components/icons";
import { getDict, isLocale } from "@/i18n";

export default function NotFound() {
  const params = useParams<{ lang?: string }>();
  const locale = params?.lang && isLocale(params.lang) ? params.lang : "en";
  const t = getDict(locale);
  const n = t.notFound;
  return (
    <section className="wrap" style={{ paddingBlock: "88px 112px", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 56, minHeight: 620 }}>
      <div className="in hero-art" style={{ flex: "1 1 300px", minHeight: 320, alignItems: "center" }}>
        <div className="spin" aria-hidden="true" style={{ position: "absolute", width: 340, height: 340, borderRadius: "50%", border: "2px dashed rgba(112,31,54,0.25)", top: "50%", left: "50%", margin: "-170px 0 0 -170px" }} />
        <div className="blob" style={{ width: 270, height: 270 }} />
        <img className="hero-img" src="/brand/icon.png" alt="" aria-hidden="true" width={210} height={188} style={{ maxWidth: 210 }} />
      </div>
      <div className="stack gap-22" style={{ flex: "1 1 400px", maxWidth: 560 }}>
        <div className="in d1" style={{ fontFamily: "Sora, sans-serif", fontWeight: 800, fontSize: "clamp(96px, 14vw, 168px)", lineHeight: 0.9, letterSpacing: "-0.05em", color: "var(--burgundy)" }}>404</div>
        <h1 className="h2 in d2" style={{ fontSize: "clamp(28px, 3.4vw, 40px)" }}>{n.title}</h1>
        <p className="p in d2">{n.text}</p>
        <div className="in d3" style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
          <Link href={`/${locale}`} className="btn btn-primary">{n.home} <Arrow /></Link>
          <Link href={`/${locale}/contact`} className="btn btn-outline">{n.contact}</Link>
        </div>
        <div className="in d4" style={{ display: "flex", flexWrap: "wrap", gap: 20, paddingTop: 18, borderTop: "1px solid var(--line)", fontSize: 15 }}>
          <span style={{ color: "var(--muted)" }}>{n.orTry}</span>
          <Link href={`/${locale}/services`}>{t.nav.services}</Link>
          <Link href={`/${locale}/work`}>{t.nav.work}</Link>
          <Link href={`/${locale}/about`}>{t.nav.about}</Link>
        </div>
      </div>
    </section>
  );
}
