import { pageMeta, pageTitles } from "@/lib/seo";
import type { Metadata } from "next";
import { Cta, Eyebrow, SectionHead } from "@/components/blocks";
import { CheckRow } from "@/components/icons";
import { load, type PageProps } from "@/i18n";
import { tr } from "@/content/projects";
import { getContent } from "@/lib/content";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, t } = await load(params);
  return pageMeta(locale, "/about", pageTitles[locale].about, t.about.lead);
}

const photoColors = [
  ["var(--burgundy)", "#FFD9A8"],
  ["var(--orange)", "var(--ink)"],
  ["var(--amber)", "var(--ink)"],
  ["var(--peach)", "var(--burgundy)"],
];

export default async function AboutPage({ params }: PageProps) {
  const { locale, t } = await load(params);
  const a = t.about;
  const { team } = await getContent();

  return (
    <>
      <section className="wrap split" style={{ paddingBlock: "88px 72px", gap: 48 }}>
        <div className="main stack gap-22">
          <Eyebrow>{a.eyebrow}</Eyebrow>
          <h1 className="h1 in d1">{a.title}</h1>
          <p className="lead in d2" style={{ maxWidth: 600 }}>{a.lead}</p>
        </div>
        <div className="side hero-art in d3">
          <div className="blob" style={{ width: 340, height: 340 }} />
          <img className="hero-img" src="/brand/icon.png" alt="" aria-hidden="true" width={300} height={268} style={{ maxWidth: 300 }} />
        </div>
      </section>

      <section className="wrap" style={{ paddingBlock: "24px 88px" }}>
        {a.rows.map((r) => (
          <div key={r.title} className="divided rv">
            <div className="side">
              <p className="eyebrow">{r.eyebrow}</p>
              <h2 className="h2 sm">{r.title}</h2>
            </div>
            <p className="p main">{r.text}</p>
          </div>
        ))}
      </section>

      <section className="band">
        <div className="wrap sec">
          <SectionHead eyebrow={a.valuesEyebrow} title={a.valuesTitle} />
          <div className="row">
            {a.values.map((v, i) => (
              <div key={v.title} className="card rv" style={{ flexBasis: 280, padding: 36, borderRadius: 24 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span className="dot" style={{ width: 12, height: 12 }} />
                  <span className="tag">0{i + 1}</span>
                </div>
                <h3 className="h3" style={{ fontSize: 30, fontWeight: 800 }}>{v.title}</h3>
                <p className="p sm">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The whole team section disappears when every member is hidden in the admin */}
      {team.length > 0 && (
      <section className="wrap sec">
        <SectionHead eyebrow={a.teamEyebrow} title={a.teamTitle} />
        <div className="row" style={{ gap: 24 }}>
          {team.map((m, i) => (
            <div key={i} className="card plain rv" style={{ flexBasis: 220, maxWidth: 300 }}>
              {m.photo ? (
                <img src={m.photo} alt={tr(m.name, locale)} style={{ width: "100%", aspectRatio: "1", objectFit: "cover", borderRadius: 24, display: "block" }} />
              ) : (
                <div style={{ aspectRatio: "1", borderRadius: 24, background: photoColors[i % 4][0], color: photoColors[i % 4][1], display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--font-mono)", fontSize: 14 }}>[PHOTO]</div>
              )}
              <div className="stack" style={{ gap: 4 }}>
                <span style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: 20, color: "var(--burgundy)" }}>{tr(m.name, locale)}</span>
                <span style={{ fontSize: 15, color: "var(--muted)" }}>{tr(m.role, locale)}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
      )}

      <section className="wrap" style={{ paddingBottom: 112 }}>
        <div className="rv" style={{ background: "var(--burgundy-dark)", color: "var(--cream)", borderRadius: 28, padding: "clamp(28px, 5vw, 64px)", display: "flex", flexWrap: "wrap", gap: 40 }}>
          <div className="stack" style={{ flex: "1 1 300px", gap: 16 }}>
            <p className="eyebrow on-dark">{a.expectEyebrow}</p>
            <h2 className="h2 on-dark" style={{ fontSize: "clamp(28px, 3.4vw, 42px)" }}>{a.expectTitle}</h2>
          </div>
          <div className="stack" style={{ flex: "999 1 440px", minWidth: 0 }}>
            {a.expect.map((x) => (
              <div key={x} style={{ padding: "18px 0", borderBottom: "1px solid rgba(255,244,230,0.18)", fontSize: 18 }}>
                <CheckRow color="var(--amber)">{x}</CheckRow>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Cta locale={locale} t={t.common} cta={t.nav.cta} />
    </>
  );
}
