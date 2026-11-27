import type { Dict } from "@/i18n";
import { Eyebrow } from "./blocks";

type Section = Dict["legal"]["privacy"][number];

export default function Legal({ t, title, intro, sections }: { t: Dict["legal"]; title: string; intro: string; sections: Section[] }) {
  return (
    <>
      <section className="wrap stack" style={{ paddingBlock: "80px 44px", gap: 18 }}>
        <Eyebrow>{t.eyebrow}</Eyebrow>
        <h1 className="h1 in d1" style={{ fontSize: "clamp(38px, 5vw, 60px)" }}>{title}</h1>
        <p className="in d2" style={{ margin: 0, fontSize: 15, color: "var(--muted)" }}>{t.updated}</p>
      </section>
      <div className="wrap" style={{ paddingBottom: 112, display: "flex", flexWrap: "wrap", gap: 48, alignItems: "flex-start" }}>
        <nav aria-label={t.onThisPage} className="in d3 stack" style={{ flex: "1 1 240px", background: "#fff", border: "1px solid var(--line-soft)", borderRadius: 20, padding: 24 }}>
          <span className="tag" style={{ marginBottom: 10 }}>{t.onThisPage}</span>
          {sections.map((s, i) => (
            <a key={s.title} href={`#s${i + 1}`} style={{ textDecoration: "none", fontSize: 15, color: "var(--muted)", padding: "6px 0" }}>
              {i + 1}. {s.title}
            </a>
          ))}
        </nav>
        <article className="in d3" style={{ flex: "999 1 560px", minWidth: 0, maxWidth: 780 }}>
          <p className="p" style={{ marginBottom: 16 }}>{intro}</p>
          {sections.map((s, i) => (
            <section key={s.title} id={`s${i + 1}`} className="stack gap-12" style={{ padding: "30px 0", borderTop: "1px solid var(--line)" }}>
              <h2 className="h3" style={{ fontSize: 24 }}>{i + 1}. {s.title}</h2>
              {s.body?.map((b) => <p key={b} className="p">{b}</p>)}
              {s.list && (
                <ul className="p stack" style={{ margin: 0, paddingInlineStart: 22, gap: 8 }}>
                  {s.list.map((x) => <li key={x}>{x}</li>)}
                </ul>
              )}
              {s.after && <p className="p">{s.after}</p>}
            </section>
          ))}
        </article>
      </div>
    </>
  );
}
