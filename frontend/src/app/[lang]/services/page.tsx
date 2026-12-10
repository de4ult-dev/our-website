import { pageMeta, pageTitles } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { Cta, PageHero, SectionHead } from "@/components/blocks";
import { CheckRow, Icon } from "@/components/icons";
import { load, type PageProps } from "@/i18n";
import { serviceLabels, serviceSlugs, type ServiceKey } from "@/content/servicePages";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, t } = await load(params);
  return pageMeta(locale, "/services", pageTitles[locale].services, t.servicesPage.lead);
}

export default async function ServicesPage({ params }: PageProps) {
  const { locale, t } = await load(params);
  const s = t.servicesPage;
  const arrow = locale === "ar" ? "←" : "→";

  return (
    <>
      <PageHero eyebrow={s.eyebrow} title={s.title} lead={s.lead} />
      <div className="wrap in d3" style={{ marginTop: -24, paddingBottom: 56, display: "flex", flexWrap: "wrap", gap: 10 }}>
        {t.services.map((sv) => (
          <a key={sv.key} href={`#${sv.key}`} className="chip" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center" }}>
            {sv.name}
          </a>
        ))}
      </div>

      <section className="wrap stack" style={{ gap: 24, paddingBottom: 96 }}>
        {t.services.map((sv, i) => (
          <div
            key={sv.key}
            id={sv.key}
            className="split rv"
            style={{ background: i % 2 ? "var(--peach-soft)" : "#fff", border: "1px solid rgba(112,31,54,0.1)", borderRadius: 28, padding: "clamp(24px, 4vw, 56px)", gap: 36 }}
          >
            <div className="main stack" style={{ gap: 18 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ width: 60, height: 60, borderRadius: 16, background: "var(--burgundy)", color: "var(--amber)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon name={sv.key} size={28} />
                </div>
                <span style={{ fontFamily: "Sora, sans-serif", fontWeight: 800, fontSize: 44, color: "rgba(112,31,54,0.16)" }}>0{i + 1}</span>
              </div>
              <h2 className="h2" style={{ fontSize: "clamp(26px, 3vw, 38px)" }}>
                <Link href={`/${locale}/services/${serviceSlugs[sv.key as ServiceKey]}`} style={{ color: "inherit", textDecoration: "none" }}>{sv.name}</Link>
              </h2>
              <p className="p" style={{ maxWidth: 560 }}>{sv.long}</p>
              <div style={{ display: "flex", gap: 28, flexWrap: "wrap" }}>
                <Link href={`/${locale}/services/${serviceSlugs[sv.key as ServiceKey]}`} className="link">{serviceLabels[locale].more}: {sv.name} {arrow}</Link>
                <Link href={`/${locale}/contact`} className="link">{sv.cta} {arrow}</Link>
              </div>
            </div>
            <div className="side stack" style={{ gap: 14 }}>
              <p className="tag" style={{ margin: 0 }}>{s.whatYouGet}</p>
              {sv.points.map((p) => (
                <CheckRow key={p}>{p}</CheckRow>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="wrap" style={{ paddingBlock: "32px 112px" }}>
        <SectionHead eyebrow={s.modelsEyebrow} title={s.modelsTitle} />
        <div className="row">
          {s.models.map((m) => (
            <div key={m.title} className="card rv" style={{ flexBasis: 280 }}>
              <h3 className="h3">{m.title}</h3>
              <p className="p sm">{m.text}</p>
            </div>
          ))}
        </div>
      </section>

      <Cta locale={locale} t={t.common} cta={t.nav.cta} />
    </>
  );
}
