import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cta, Eyebrow } from "@/components/blocks";
import { Gallery } from "@/components/interactive";
import { tr } from "@/content/projects";
import { getContent } from "@/lib/content";
import { load, locales } from "@/i18n";
import { breadcrumbs, jsonLd, pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ lang: string; slug: string }> };

export const dynamicParams = true; // unknown projects show the site's 404 page

export async function generateStaticParams() {
  const { projects } = await getContent();
  return locales.flatMap((lang) => projects.filter((p) => p.caseStudy).map((p) => ({ lang, slug: p.slug })));
}

async function get(params: Props["params"]) {
  const { slug } = await params;
  const { locale, t } = await load(params);
  const { projects } = await getContent();
  const project = projects.find((p) => p.slug === slug && p.caseStudy);
  if (!project?.caseStudy) notFound();
  return { locale, t, p: project, cs: project.caseStudy };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, p, cs } = await get(params);
  const image = p.cover || p.gallery?.[0];
  return pageMeta(locale, `/work/${p.slug}`, tr(p.name, locale), tr(cs.lead, locale), image);
}

const screenColors = [
  { bg: "var(--cream)", fg: "var(--burgundy)" },
  { bg: "var(--burgundy)", fg: "#FFD9A8" },
  { bg: "var(--peach)", fg: "var(--burgundy)" },
];

export default async function CaseStudyPage({ params }: Props) {
  const { locale, t, p, cs } = await get(params);
  const L = p.type === "product" ? t.product : p.type === "concept" ? t.concept : t.caseStudy;
  const gallery = (p.gallery || []).filter(Boolean);
  const name = tr(p.name, locale);

  const sections = [
    { ...L.sections.overview, body: <p className="p">{tr(cs.overview, locale)}</p> },
    { ...L.sections.challenge, body: <p className="p">{tr(cs.challenge, locale)}</p> },
    {
      ...L.sections.solution,
      body: (
        <div className="stack" style={{ gap: 24 }}>
          <p className="p">{tr(cs.solution, locale)}</p>
          {!!cs.features.length && (
            <div className="row" style={{ gap: 16 }}>
              {cs.features.map((f, i) => (
                <div key={i} className="card" style={{ flexBasis: 220, padding: 24, gap: 10, borderRadius: 18 }}>
                  <div className="ic" style={{ width: 44, height: 44, borderRadius: 12, fontFamily: "Sora, sans-serif", fontWeight: 800 }}>{i + 1}</div>
                  <h3 className="h3" style={{ fontSize: 18 }}>{tr(f.title, locale)}</h3>
                  <p className="p" style={{ fontSize: 15 }}>{tr(f.text, locale)}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      ),
    },
    {
      ...L.sections.tech,
      body: (
        <div dir="ltr" style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: locale === "ar" ? "flex-end" : "flex-start" }}>
          {cs.tech.map((x) => (
            <span key={x} style={{ background: "#fff", border: "1px solid rgba(112,31,54,0.2)", color: "var(--burgundy)", fontFamily: "var(--font-mono)", fontSize: 13, padding: "8px 14px", borderRadius: 999 }}>{x}</span>
          ))}
        </div>
      ),
    },
    { ...L.sections.result, body: <p className="p">{tr(cs.result, locale)}</p> },
  ];

  const screens = [0, 1, 2].map((i) => cs.screens?.[i] || (p.mockup === "phone" ? gallery[i] : undefined));
  // Real screenshots already include the phone's status bar and notch, so the frame hugs them.
  const realScreens = screens.some(Boolean);
  const heroShot = p.cover || (p.mockup === "screen" ? gallery[0] : undefined);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            breadcrumbs([
              { name: t.nav.home, path: `/${locale}` },
              { name: t.nav.work, path: `/${locale}/work` },
              { name: tr(p.name, locale), path: `/${locale}/work/${p.slug}` },
            ]),
          ),
        }}
      />
      <section className="wrap split" style={{ paddingBlock: "64px 72px", gap: 48 }}>
        <div className="main stack gap-22">
          <Link href={`/${locale}/work`} className="in" style={{ fontWeight: 700, fontSize: 15, textDecoration: "none" }}>
            {locale === "ar" ? "→ " : "← "}{L.back}
          </Link>
          <Eyebrow>{L.eyebrow} · {tr(p.tags[0], locale)}</Eyebrow>
          <h1 className="in d1" style={{ margin: 0, fontFamily: "var(--font-head)", fontWeight: 800, fontSize: "clamp(44px, 7vw, 88px)", lineHeight: 1.05, letterSpacing: locale === "ar" ? 0 : "-0.03em", color: "var(--burgundy)" }}>{name}</h1>
          <p className="lead in d2" style={{ fontSize: 20, maxWidth: 560 }}>{tr(cs.lead, locale)}</p>
          <dl className="in d3" style={{ display: "flex", flexWrap: "wrap", gap: "24px 40px", margin: 0, paddingTop: 8 }}>
            {cs.meta.map((m) => (
              <div key={m.label.en} className="stack" style={{ gap: 6 }}>
                <dt className="tag">{tr(m.label, locale)}</dt>
                <dd style={{ margin: 0, fontWeight: 700, fontSize: 17 }}>{tr(m.value, locale)}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="side hero-art in d4" style={{ paddingBlock: 10 }}>
          <div className="blob lg" />
          {p.mockup === "phone" ? (
            <div style={{ position: "relative", animation: "float 6s ease-in-out infinite" }}>
              <div className={`phone${realScreens ? " real" : ""}`}>
                <div className="phone-screen">
                  {screens.map((src, i) => (
                    <div key={i} className={`scr s${i + 1}`} style={{ background: screenColors[i].bg, color: screenColors[i].fg, padding: src ? 0 : undefined }}>
                      {src ? (
                        <img src={src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top center" }} />
                      ) : (
                        <>
                          <div className="bar" />
                          <div className="box">[SCREEN {i + 1}]</div>
                          <div className="btnbar" />
                        </>
                      )}
                    </div>
                  ))}
                  {!realScreens && <div className="notch" />}
                </div>
              </div>
            </div>
          ) : (
            <div style={{ position: "relative", width: "100%", maxWidth: 520 }}>
              <div className="shot-box" style={{ aspectRatio: "16 / 10", boxShadow: "0 40px 80px -30px rgba(58,18,32,0.5)" }}>
                {heroShot ? <img className="shot" src={heroShot} alt="" style={{ objectFit: "cover", objectPosition: "top left" }} /> : <div className="shot" style={{ background: p.color, color: p.textColor }}>[SCREENSHOT]</div>}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 56 }}>
        {sections.map((s, i) => (
          <div key={s.title} className="divided rv">
            <div className="side">
              <p className="eyebrow">0{i + 1} — {s.eyebrow}</p>
              <h2 className="h2 sm">{s.title}</h2>
            </div>
            <div className="main">{s.body}</div>
          </div>
        ))}
      </section>

      {!!gallery.length && (
        <section className="wrap" style={{ paddingBottom: 96 }}>
          <div className="rv" style={{ marginBottom: 32 }}>
            <p className="eyebrow">{L.gallery.eyebrow}</p>
            <h2 className="h2 sm">{L.gallery.title}</h2>
          </div>
          <Gallery images={gallery} alt={name} wide={p.mockup === "screen"} labels={L.gallery} />
        </section>
      )}

      {cs.quote && (
        <section className="wrap rv" style={{ paddingBottom: 112 }}>
          <figure className="stack" style={{ margin: 0, background: "var(--peach-soft)", borderRadius: 28, padding: "clamp(28px, 4vw, 56px)", gap: 20 }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="var(--orange)" aria-hidden="true"><path d="M7 7h4v4H8c0 2 1 3 3 3v3c-4 0-6-2-6-6V7zm9 0h4v4h-3c0 2 1 3 3 3v3c-4 0-6-2-6-6V7z" /></svg>
            <blockquote style={{ margin: 0, fontFamily: "var(--font-head)", fontWeight: 600, fontSize: "clamp(22px, 2.6vw, 30px)", lineHeight: 1.5, color: "var(--burgundy)" }}>{tr(cs.quote.text, locale)}</blockquote>
            <figcaption style={{ fontWeight: 700, fontSize: 16 }}>{tr(cs.quote.by, locale)}</figcaption>
          </figure>
        </section>
      )}

      <Cta locale={locale} t={t.common} cta={t.nav.cta} />
    </>
  );
}
