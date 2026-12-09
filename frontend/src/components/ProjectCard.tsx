import Link from "next/link";
import type { Dict, Locale } from "@/i18n";
import { tr, type Project } from "@/content/projects";
import { Arrow } from "./icons";

/** The picture area of a project: its cover image, or a placeholder mockup in the project colours. */
export function ProjectVisual({ p, ratio, locale, t }: { p: Project; ratio: string; locale: Locale; t: Dict["common"] }) {
  // Phone products show their first portrait screenshots; screen products their first screenshot.
  const shots = (p.gallery || []).filter(Boolean);
  return (
    <div className="shot-box" style={{ aspectRatio: ratio, position: "relative" }}>
      {p.cover ? (
        <img className="shot" src={p.cover} alt={tr(p.name, locale)} style={{ objectFit: "cover" }} />
      ) : shots.length && p.mockup === "phone" ? (
        <div className="shot shot-phones" style={{ background: p.color }}>
          {shots.slice(0, 3).map((src, i) => (
            <div key={src} className={`mini-phone mp${i + 1}`}>
              <img src={src} alt={i === 0 ? tr(p.name, locale) : ""} loading="lazy" />
            </div>
          ))}
        </div>
      ) : shots.length ? (
        <img className="shot" src={shots[0]} alt={tr(p.name, locale)} loading="lazy" style={{ objectFit: "cover", objectPosition: "top left" }} />
      ) : p.mockup === "phone" ? (
        <div className="shot" style={{ background: p.color, color: p.textColor }}>
          <div style={{ width: "30%", aspectRatio: "1 / 2", borderRadius: 22, border: `5px solid ${p.textColor}`, display: "flex", alignItems: "center", justifyContent: "center" }}>[SCREEN]</div>
        </div>
      ) : (
        <div className="shot" style={{ background: p.color, color: p.textColor, padding: 24, flexDirection: "column", alignItems: "stretch", gap: 14 }}>
          <div style={{ height: 16, width: "40%", borderRadius: 6, background: "rgba(58,18,32,0.25)", alignSelf: "flex-end" }} />
          <div style={{ flex: 1, display: "flex", gap: 14 }}>
            <div style={{ flex: 1, borderRadius: 12, background: "rgba(255,244,230,0.55)" }} />
            <div style={{ flex: 2, borderRadius: 12, background: "rgba(255,244,230,0.75)", display: "flex", alignItems: "center", justifyContent: "center" }}>[SCREENSHOT]</div>
          </div>
        </div>
      )}
      {p.status === "soon" && <span className="badge">{t.launchingSoon}</span>}
    </div>
  );
}

/** Card for the Home page (compact) and the Work page (large). */
export default function ProjectCard({ p, locale, t, large = false }: { p: Project; locale: Locale; t: Dict["common"]; large?: boolean }) {
  const href = p.caseStudy ? `/${locale}/work/${p.slug}` : null;
  const body = (
    <>
      <ProjectVisual p={p} ratio={large ? "16 / 10" : "4 / 3"} locale={locale} t={t} />
      <div className="stack gap-12" style={large ? { padding: "0 12px 12px" } : undefined}>
        {large ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{p.tags.map((x) => <span key={x.en} className="pill">{tr(x, locale)}</span>)}</div>
        ) : (
          <div className="tag">{p.tags.map((x) => tr(x, locale)).join(" · ")}</div>
        )}
        <h3 className={large ? "h2" : "h3"} style={{ fontSize: large ? 30 : 22 }}>{tr(p.name, locale)}</h3>
        <p className={large ? "p" : "p sm"}>{tr(p.summary, locale)}</p>
        {href ? (
          <span className="link" style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "var(--burgundy)" }}>{p.type === "product" ? t.viewProduct : p.type === "concept" ? t.viewConcept : t.viewCaseStudy} <Arrow /></span>
        ) : (
          p.soonNote && <span style={{ fontWeight: 700, fontSize: 15, color: "var(--muted)" }}>{tr(p.soonNote, locale)}</span>
        )}
      </div>
    </>
  );
  const style = large
    ? { background: "#fff", border: "1px solid var(--line-soft)", borderRadius: 28, padding: 20, gap: 18, width: "100%", textDecoration: "none", color: "inherit" }
    : { textDecoration: "none", color: "inherit" };
  const cls = large ? "card" : "card plain rv";
  return href ? (
    <Link href={href} className={cls} style={style}>{body}</Link>
  ) : (
    <div className={cls} style={style}>{body}</div>
  );
}
