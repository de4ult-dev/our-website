import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cta, Eyebrow, SectionHead } from "@/components/blocks";
import { CheckRow, Icon } from "@/components/icons";
import { Faq } from "@/components/interactive";
import ProjectCard from "@/components/ProjectCard";
import { getContent } from "@/lib/content";
import { load, locales } from "@/i18n";
import { breadcrumbs, jsonLd, pageMeta, SITE_URL } from "@/lib/seo";
import { serviceBySlug, serviceCategories, serviceKeys, serviceLabels, servicePages, serviceSlugs } from "@/content/servicePages";

type Props = { params: Promise<{ lang: string; slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((lang) => serviceKeys.map((k) => ({ lang, slug: serviceSlugs[k] })));
}

async function get(params: Props["params"]) {
  const { slug } = await params;
  const { locale, t } = await load(params);
  const key = serviceBySlug(slug);
  const sv = key && t.services.find((s) => s.key === key);
  if (!key || !sv) notFound();
  return { locale, t, key, sv, copy: servicePages[key][locale], slug };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, copy, slug } = await get(params);
  return pageMeta(locale, `/services/${slug}`, copy.metaTitle, copy.metaDescription);
}

export default async function ServicePage({ params }: Props) {
  const { locale, t, key, sv, copy, slug } = await get(params);
  const L = serviceLabels[locale];
  const { projects } = await getContent();
  const cats = serviceCategories[key];
  const related = projects.filter((p) => (p.categories as string[]).some((c) => cats.includes(c))).slice(0, 3);
  const others = t.services.filter((s) => s.key !== key);
  const arrow = locale === "ar" ? "←" : "→";
  const url = `${SITE_URL}/${locale}/services/${slug}`;

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: copy.h1,
      serviceType: sv.name,
      description: copy.metaDescription,
      url,
      provider: { "@id": `${SITE_URL}/#organization` },
      areaServed: { "@type": "Country", name: "Egypt" },
      inLanguage: locale,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: copy.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    breadcrumbs([
      { name: L.home, path: `/${locale}` },
      { name: L.services, path: `/${locale}/services` },
      { name: sv.name, path: `/${locale}/services/${slug}` },
    ]),
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />

      <section className="wrap split" style={{ paddingBlock: "88px 64px", gap: 48, alignItems: "flex-start" }}>
        <div className="main stack gap-22">
          <nav aria-label="Breadcrumb" className="in" style={{ fontSize: 14, color: "var(--muted, #6b5a60)" }}>
            <Link href={`/${locale}`} style={{ color: "inherit" }}>{L.home}</Link>
            {" / "}
            <Link href={`/${locale}/services`} style={{ color: "inherit" }}>{L.services}</Link>
            {" / "}
            <span aria-current="page">{sv.name}</span>
          </nav>
          <Eyebrow>{sv.name}</Eyebrow>
          <h1 className="h1 in d1">{copy.h1}</h1>
          {copy.intro.map((para, i) => (
            <p key={i} className={i === 0 ? "lead in d2" : "p in d3"} style={{ maxWidth: 680 }}>{para}</p>
          ))}
          <div className="in d3" style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
            <Link href={`/${locale}/contact`} className="btn btn-primary">{sv.cta}</Link>
          </div>
        </div>
        <div className="side stack rv" style={{ gap: 14, background: "#fff", border: "1px solid rgba(112,31,54,0.1)", borderRadius: 28, padding: "clamp(24px, 3vw, 40px)" }}>
          <div style={{ width: 60, height: 60, borderRadius: 16, background: "var(--burgundy)", color: "var(--amber)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon name={sv.key} size={28} />
          </div>
          <h2 className="h3" style={{ margin: "8px 0 0" }}>{L.whatYouGet}</h2>
          {sv.points.map((p) => (
            <CheckRow key={p}>{p}</CheckRow>
          ))}
        </div>
      </section>

      <section className="wrap" style={{ paddingBlock: "24px 72px" }}>
        <SectionHead eyebrow={sv.name} title={L.forWho} />
        <div className="row">
          {copy.forWho.map((w) => (
            <div key={w} className="card rv" style={{ flexBasis: 240 }}>
              <p className="p">{w}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap" style={{ paddingBlock: "24px 72px" }}>
        <SectionHead eyebrow={t.home.processEyebrow} title={L.process} />
        <div className="row">
          {t.home.process.map((s, i) => (
            <div key={s.title} className="step rv" style={{ flexBasis: 230 }}>
              <div className="num">0{i + 1}</div>
              <h3 className="h3" style={{ fontSize: 20 }}>{s.title}</h3>
              <p className="p sm">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {related.length > 0 && (
        <section className="wrap" style={{ paddingBlock: "24px 72px" }}>
          <SectionHead eyebrow={t.nav.work} title={L.related} />
          <div className="row" style={{ gap: 24 }}>
            {related.map((p) => (
              <ProjectCard key={p.slug} p={p} locale={locale} t={t.common} />
            ))}
          </div>
        </section>
      )}

      <section className="wrap" style={{ paddingBlock: "24px 72px", maxWidth: 900 }}>
        <SectionHead eyebrow="FAQ" title={L.faq} />
        <Faq items={copy.faqs} />
      </section>

      <section className="wrap" style={{ paddingBlock: "8px 96px" }}>
        <p className="tag" style={{ marginBottom: 14 }}>{L.others}</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {others.map((o) => (
            <Link key={o.key} href={`/${locale}/services/${serviceSlugs[o.key as keyof typeof serviceSlugs]}`} className="chip" style={{ textDecoration: "none" }}>
              {o.name} {arrow}
            </Link>
          ))}
        </div>
      </section>

      <Cta locale={locale} t={t.common} cta={t.nav.cta} />
    </>
  );
}
