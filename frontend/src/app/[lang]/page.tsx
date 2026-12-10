import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import ProjectCard from "@/components/ProjectCard";
import { tr } from "@/content/projects";
import { getContent } from "@/lib/content";
import { ArrowLink, Eyebrow, SectionHead } from "@/components/blocks";
import { Arrow, CheckRow, Icon, IconBox } from "@/components/icons";
import type { Metadata } from "next";
import { load, type PageProps } from "@/i18n";
import { pageMeta } from "@/lib/seo";
import { serviceSlugs, type ServiceKey } from "@/content/servicePages";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, t } = await load(params);
  const m = pageMeta(locale, "", t.meta.title, t.meta.description);
  // The home title is complete on its own, without the "| DEFAULT" suffix.
  return { ...m, title: { absolute: t.meta.title } };
}

export default async function HomePage({ params }: PageProps) {
  const { locale, t } = await load(params);
  const { projects, contact } = await getContent();
  const h = t.home;
  const words = [...h.rotating, h.rotating[0]];
  const sep = locale === "ar" ? "، " : ", ";
  const heading = `${h.titleStart} ${h.rotating[0]} ${h.titleEnd.replace(/[.。]\s*$/, "")}: ${h.rotating.slice(1).join(sep)}.`;
  // Each half of the strip repeats the words enough to be wider than any screen.
  const strip = [...h.marquee, ...h.marquee, ...h.marquee];

  return (
    <>
      {/* Hero */}
      <section className="wrap hero split">
        <div className="main stack" style={{ gap: 28 }}>
          <Eyebrow>{h.eyebrow}</Eyebrow>
          {/* Search engines and screen readers get one clear sentence; the rotating heading is for the eye only. */}
          <h1 className="sr-only">{heading}</h1>
          <div className="hero-title in d1" aria-hidden="true" role="presentation">
            <span>
            {h.titleStart}{" "}
            <span className="rot-box">
              <span className="rot">
                {words.map((w, i) => (
                  <span key={i}>{w}</span>
                ))}
              </span>
            </span>
            {h.titleEnd}
            </span>
          </div>
          <p className="lead in d2" style={{ maxWidth: 560 }}>{h.lead}</p>
          <div className="in d3" style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 8 }}>
            <a href="#contact" className="btn btn-primary">
              {t.nav.cta} <Arrow />
            </a>
            <Link href={`/${locale}/work`} className="btn btn-outline">
              {h.seeWork}
            </Link>
          </div>
        </div>
        <div className="side hero-art in d4">
          <div className="blob" />
          <img className="hero-img" src="/brand/icon.png" alt="" aria-hidden="true" width={360} height={322} />
        </div>
      </section>

      {/* Marquee */}
      <div className="marquee" aria-hidden="true">
        <div className="track">
          {[0, 1].map((half) => (
            <div key={half} className="track-half">
              {strip.map((w, i) => (
                <span key={i} style={{ display: "contents" }}>
                  <span>{w}</span>
                  <span className={i % 7 === 2 || i % 7 === 6 ? "d a" : "d"} />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Services */}
      <section id="services" className="wrap sec">
        <SectionHead eyebrow={h.servicesEyebrow} title={h.servicesTitle} extra={<ArrowLink href={`/${locale}/services`} locale={locale}>{t.common.allServices}</ArrowLink>} />
        <div className="row">
          {t.services.map((s) => (
            <div key={s.key} className="card rv">
              <IconBox name={s.key} />
              <h3 className="h3">
                <Link href={`/${locale}/services/${serviceSlugs[s.key as ServiceKey]}`} style={{ color: "inherit", textDecoration: "none" }}>{s.name}</Link>
              </h3>
              <p className="p sm">{s.short}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Process */}
      <section className="band">
        <div className="wrap sec">
          <SectionHead eyebrow={h.processEyebrow} title={h.processTitle} />
          <div className="progress" aria-hidden="true"><div /></div>
          <div className="row">
            {h.process.map((s, i) => (
              <div key={s.title} className="step rv" style={{ flexBasis: 230 }}>
                <div className="num">0{i + 1}</div>
                <h3 className="h3" style={{ fontSize: 20 }}>{s.title}</h3>
                <p className="p sm">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Work */}
      <section className="wrap sec">
        <SectionHead eyebrow={h.workEyebrow} title={h.workTitle} extra={<ArrowLink href={`/${locale}/work`} locale={locale}>{t.common.seeAllWork}</ArrowLink>} />
        <div className="row" style={{ gap: 24 }}>
          {projects.slice(0, 2).map((p) => (
            <ProjectCard key={p.slug} p={p} locale={locale} t={t.common} />
          ))}
          <a href="#contact" className="card dashed rv">
            <IconBox name="plus" round />
            <h3 className="h3" style={{ fontSize: 24 }}>{t.common.nextProjectTitle}</h3>
            <p className="p sm">{t.common.nextProjectText}</p>
          </a>
        </div>
      </section>

      {/* About */}
      <section className="wrap" style={{ paddingBlock: "32px 112px" }}>
        <div className="split rv" style={{ background: "#fff", border: "1px solid var(--line-soft)", borderRadius: 28, padding: "clamp(28px, 5vw, 64px)", gap: 48 }}>
          <div className="main stack" style={{ gap: 20 }}>
            <p className="eyebrow">{h.aboutEyebrow}</p>
            <h2 className="h2" style={{ fontSize: "clamp(28px, 3.4vw, 42px)" }}>{h.aboutTitle}</h2>
            <p className="p">{h.aboutText}</p>
            <ArrowLink href={`/${locale}/about`} locale={locale}>{t.common.moreAboutUs}</ArrowLink>
          </div>
          <div className="side stack" style={{ gap: 14 }}>
            {h.aboutPoints.map((p) => (
              <CheckRow key={p}>{p}</CheckRow>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="band-dark">
        <div className="wrap sec" style={{ display: "flex", flexWrap: "wrap", gap: 56 }}>
          <div className="stack rv" style={{ flex: "1 1 380px", gap: 24 }}>
            <p className="eyebrow on-dark">{t.common.letsTalk}</p>
            <h2 className="h2 on-dark" style={{ fontSize: "clamp(34px, 4.5vw, 56px)" }}>
              {t.common.ctaTitle} <span className="accent">{t.common.ctaAccent}</span>
            </h2>
            <p style={{ margin: 0, fontSize: 18, lineHeight: 1.7, color: "var(--blush)", maxWidth: 460 }}>{t.common.ctaText}</p>
            <div className="stack" style={{ gap: 16, marginTop: 12, fontSize: 17 }}>
              <span style={{ display: "flex", gap: 14, alignItems: "center" }}><Icon name="mail" size={22} color="var(--amber)" />{contact.email}</span>
              <span style={{ display: "flex", gap: 14, alignItems: "center" }}><Icon name="phone" size={22} color="var(--amber)" /><span dir="ltr">{contact.phone}</span></span>
              <span style={{ display: "flex", gap: 14, alignItems: "center" }}><Icon name="pin" size={22} color="var(--amber)" />{tr(contact.city, locale)}</span>
            </div>
          </div>
          <div className="rv" style={{ flex: "1 1 380px", minWidth: 0, background: "var(--cream)", borderRadius: 24, padding: "clamp(24px, 4vw, 36px)" }}>
            <ContactForm locale={locale} t={t.contact} compact />
          </div>
        </div>
      </section>
    </>
  );
}
