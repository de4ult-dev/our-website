import type { Metadata } from "next";
import Link from "next/link";
import { Cta, PageHero } from "@/components/blocks";
import { Arrow, IconBox } from "@/components/icons";
import { WorkFilter } from "@/components/interactive";
import { load, type PageProps } from "@/i18n";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { t } = await load(params);
  return { title: t.nav.work, description: t.workPage.lead };
}

const box = { background: "#fff", border: "1px solid var(--line-soft)", borderRadius: 28, padding: 20, gap: 18, width: "100%" } as const;

export default async function WorkPage({ params }: PageProps) {
  const { locale, t } = await load(params);
  const w = t.workPage;

  const projects = [
    {
      cats: ["mobile"],
      node: (
        <Link href={`/${locale}/work/my-coach`} className="card" style={{ ...box, textDecoration: "none", color: "inherit" }}>
          <div className="shot-box" style={{ aspectRatio: "16 / 10" }}>
            <div className="shot" style={{ background: "var(--burgundy)", color: "#FFD9A8" }}>
              <div style={{ width: "34%", aspectRatio: "1 / 2", borderRadius: 24, border: "5px solid #FFD9A8", display: "flex", alignItems: "center", justifyContent: "center" }}>[SCREEN]</div>
            </div>
          </div>
          <div className="stack gap-12" style={{ padding: "0 12px 12px" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{w.coachTags.map((x) => <span key={x} className="pill">{x}</span>)}</div>
            <h2 className="h2" style={{ fontSize: 30 }}>My Coach</h2>
            <p className="p">{w.coachText}</p>
            <span className="link" style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "var(--burgundy)" }}>{t.common.viewCaseStudy} <Arrow /></span>
          </div>
        </Link>
      ),
    },
    {
      cats: ["erp", "web"],
      node: (
        <div className="card" style={box}>
          <div className="shot-box" style={{ aspectRatio: "16 / 10", position: "relative" }}>
            <div className="shot" style={{ background: "var(--orange)", color: "var(--ink)", padding: 24, flexDirection: "column", alignItems: "stretch", gap: 14 }}>
              <div style={{ height: 16, width: "40%", borderRadius: 6, background: "rgba(58,18,32,0.25)" }} />
              <div style={{ flex: 1, display: "flex", gap: 14 }}>
                <div style={{ flex: 1, borderRadius: 12, background: "rgba(255,244,230,0.55)" }} />
                <div style={{ flex: 2, borderRadius: 12, background: "rgba(255,244,230,0.75)", display: "flex", alignItems: "center", justifyContent: "center" }}>[ERP DASHBOARD]</div>
              </div>
            </div>
            <span className="badge" style={{ insetInlineStart: "auto", insetInlineEnd: 16 }}>{t.common.launchingSoon}</span>
          </div>
          <div className="stack gap-12" style={{ padding: "0 12px 12px" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{w.erpTags.map((x) => <span key={x} className="pill">{x}</span>)}</div>
            <h2 className="h2" style={{ fontSize: 30 }}>{t.home.erpName}</h2>
            <p className="p">{w.erpText}</p>
            <span style={{ fontWeight: 700, fontSize: 16, color: "var(--muted)" }}>{w.erpSoon}</span>
          </div>
        </div>
      ),
    },
    {
      cats: ["*"],
      node: (
        <Link href={`/${locale}/contact`} className="card dashed" style={{ width: "100%", minHeight: 300 }}>
          <IconBox name="plus" round />
          <h2 className="h2" style={{ fontSize: 30 }}>{t.common.nextProjectTitle}</h2>
          <p className="p">{t.common.nextProjectText}</p>
        </Link>
      ),
    },
  ];

  return (
    <>
      <PageHero eyebrow={w.eyebrow} title={w.title} lead={w.lead} />
      <section className="wrap" style={{ paddingBottom: 112 }}>
        <WorkFilter label={w.filterLabel} filters={w.filters} projects={projects} />
      </section>
      <Cta locale={locale} t={t.common} cta={t.nav.cta} />
    </>
  );
}
