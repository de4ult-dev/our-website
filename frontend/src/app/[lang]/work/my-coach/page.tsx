import type { Metadata } from "next";
import Link from "next/link";
import { Cta, Eyebrow } from "@/components/blocks";
import { load, type PageProps } from "@/i18n";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { t } = await load(params);
  return { title: "My Coach", description: t.coach.lead };
}

const screens = [
  { cls: "s1", label: "[SCREEN 1]", bg: "var(--cream)", fg: "var(--burgundy)" },
  { cls: "s2", label: "[SCREEN 2]", bg: "var(--burgundy)", fg: "#FFD9A8" },
  { cls: "s3", label: "[SCREEN 3]", bg: "var(--peach)", fg: "var(--burgundy)" },
];

export default async function MyCoachPage({ params }: PageProps) {
  const { locale, t } = await load(params);
  const c = t.coach;

  const sectionBody = (i: number) => {
    if (i === 2) {
      return (
        <div className="stack" style={{ gap: 24 }}>
          <p className="p">{c.sections[2].text}</p>
          <div className="row" style={{ gap: 16 }}>
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="card" style={{ flexBasis: 220, padding: 24, gap: 10, borderRadius: 18 }}>
                <div className="ic" style={{ width: 44, height: 44, borderRadius: 12, fontFamily: "Sora, sans-serif", fontWeight: 800 }}>{n}</div>
                <h3 className="h3" style={{ fontSize: 18 }}>{c.feature.replace("]", ` ${n}]`)}</h3>
                <p className="p" style={{ fontSize: 15 }}>{c.featureText}</p>
              </div>
            ))}
          </div>
        </div>
      );
    }
    if (i === 3) {
      return (
        <div dir="ltr" style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: locale === "ar" ? "flex-end" : "flex-start" }}>
          {c.tech.map((x) => (
            <span key={x} style={{ background: "#fff", border: "1px solid rgba(112,31,54,0.2)", color: "var(--burgundy)", fontFamily: "var(--font-mono)", fontSize: 13, padding: "8px 14px", borderRadius: 999 }}>{x}</span>
          ))}
        </div>
      );
    }
    return <p className="p">{c.sections[i].text}</p>;
  };

  return (
    <>
      <section className="wrap split" style={{ paddingBlock: "64px 72px", gap: 48 }}>
        <div className="main stack gap-22">
          <Link href={`/${locale}/work`} className="in" style={{ fontWeight: 700, fontSize: 15, textDecoration: "none" }}>
            {locale === "ar" ? "→ " : "← "}{c.back}
          </Link>
          <Eyebrow>{c.eyebrow}</Eyebrow>
          <h1 className="in d1" style={{ margin: 0, fontFamily: "Sora, sans-serif", fontWeight: 800, fontSize: "clamp(48px, 7vw, 88px)", lineHeight: 1, letterSpacing: "-0.03em", color: "var(--burgundy)" }}>My Coach</h1>
          <p className="lead in d2" style={{ fontSize: 20, maxWidth: 560 }}>{c.lead}</p>
          <dl className="in d3" style={{ display: "flex", flexWrap: "wrap", gap: "24px 40px", margin: 0, paddingTop: 8 }}>
            {c.meta.map((m) => (
              <div key={m.label} className="stack" style={{ gap: 6 }}>
                <dt className="tag">{m.label}</dt>
                <dd style={{ margin: 0, fontWeight: 700, fontSize: 17 }}>{m.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="side hero-art in d4" style={{ paddingBlock: 10 }}>
          <div className="blob" style={{ width: 420, height: 420 }} />
          <div style={{ position: "relative", animation: "float 6s ease-in-out infinite" }}>
            <div className="phone">
              <div className="phone-screen">
                {screens.map((s) => (
                  <div key={s.cls} className={`scr ${s.cls}`} style={{ background: s.bg, color: s.fg }}>
                    <div className="bar" />
                    <div className="box">{s.label}</div>
                    <div className="btnbar" />
                  </div>
                ))}
                <div className="notch" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 56 }}>
        {c.sections.map((s, i) => (
          <div key={s.title} className="divided rv">
            <div className="side">
              <p className="eyebrow">0{i + 1} — {s.eyebrow}</p>
              <h2 className="h2 sm">{s.title}</h2>
            </div>
            <div className="main">{sectionBody(i)}</div>
          </div>
        ))}
      </section>

      <section className="wrap rv" style={{ paddingBottom: 112 }}>
        <figure className="stack" style={{ margin: 0, background: "var(--peach-soft)", borderRadius: 28, padding: "clamp(28px, 4vw, 56px)", gap: 20 }}>
          <svg width="40" height="40" viewBox="0 0 24 24" fill="var(--orange)" aria-hidden="true"><path d="M7 7h4v4H8c0 2 1 3 3 3v3c-4 0-6-2-6-6V7zm9 0h4v4h-3c0 2 1 3 3 3v3c-4 0-6-2-6-6V7z" /></svg>
          <blockquote style={{ margin: 0, fontFamily: "var(--font-head)", fontWeight: 600, fontSize: "clamp(22px, 2.6vw, 30px)", lineHeight: 1.5, color: "var(--burgundy)" }}>{c.quote}</blockquote>
          <figcaption style={{ fontWeight: 700, fontSize: 16 }}>{c.quoteBy}</figcaption>
        </figure>
      </section>

      <Cta locale={locale} t={t.common} cta={t.nav.cta} />
    </>
  );
}
