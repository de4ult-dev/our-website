"use client";

import { useCallback, useEffect, useState } from "react";
import { explain, emptyL, type Call, type L10n } from "./api";
import { BiField, GalleryField, ImageField, RowTools, Section, TextField, Toggle, move } from "./fields";

type Category = "web" | "mobile" | "erp" | "saas" | "design";
type CaseStudy = {
  lead: L10n;
  meta: { label: L10n; value: L10n }[];
  overview: L10n;
  challenge: L10n;
  solution: L10n;
  features: { title: L10n; text: L10n }[];
  tech: string[];
  result: L10n;
  quote?: { text: L10n; by: L10n };
  screens: string[];
};
export type Project = {
  id?: string;
  slug: string;
  published: boolean;
  name: L10n;
  categories: Category[];
  status: "live" | "soon";
  tags: L10n[];
  summary: L10n;
  cover?: string;
  type: "client" | "product" | "concept";
  gallery: string[];
  color: string;
  textColor: string;
  mockup: "phone" | "screen";
  soonNote?: L10n;
  caseStudy?: CaseStudy;
};

const CATEGORIES: { key: Category; label: string }[] = [
  { key: "web", label: "Web" },
  { key: "mobile", label: "Mobile" },
  { key: "erp", label: "ERP" },
  { key: "saas", label: "SaaS" },
  { key: "design", label: "UI/UX" },
];

const SITE = typeof window !== "undefined" ? window.location.origin : "";

const blankCaseStudy = (): CaseStudy => ({
  lead: emptyL(),
  meta: [
    { label: { en: "Client", ar: "العميل" }, value: emptyL() },
    { label: { en: "Industry", ar: "المجال" }, value: emptyL() },
    { label: { en: "Platform", ar: "المنصة" }, value: emptyL() },
    { label: { en: "Services", ar: "الخدمات" }, value: emptyL() },
  ],
  overview: emptyL(),
  challenge: emptyL(),
  solution: emptyL(),
  features: [],
  tech: [],
  result: emptyL(),
  screens: [],
});

const blankProject = (): Project => ({
  slug: "",
  published: false,
  name: emptyL(),
  categories: [],
  status: "live",
  tags: [],
  summary: emptyL(),
  cover: "",
  type: "client",
  gallery: [],
  color: "#701F36",
  textColor: "#FFD9A8",
  mockup: "screen",
  soonNote: emptyL(),
});

const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);

export default function Projects({ call }: { call: Call }) {
  const [items, setItems] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Project | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems((await call("/projects")).items);
    } catch (e) {
      setError(explain(e));
    } finally {
      setLoading(false);
    }
  }, [call]);

  useEffect(() => {
    load();
  }, [load]);

  const flash = (m: string) => {
    setNotice(m);
    setTimeout(() => setNotice(""), 3000);
  };

  async function reorder(i: number, d: -1 | 1) {
    const next = move(items, i, d);
    setItems(next);
    await call("/projects/reorder", { method: "POST", body: JSON.stringify({ ids: next.map((p) => p.id) }) });
  }

  async function togglePublished(p: Project) {
    const { id, ...body } = p;
    await call(`/projects/${id}`, { method: "PUT", body: JSON.stringify({ ...body, published: !p.published }) });
    setItems((cur) => cur.map((x) => (x.id === id ? { ...x, published: !p.published } : x)));
    flash(p.published ? "Hidden from the site." : "Now visible on the site.");
  }

  if (editing) {
    return (
      <ProjectEditor
        call={call}
        initial={editing}
        onCancel={() => setEditing(null)}
        onSaved={(msg) => {
          setEditing(null);
          flash(msg);
          load();
        }}
      />
    );
  }

  return (
    <>
      <div className="ad-head ad-head-row">
        <div>
          <h1 className="ad-h1">Projects</h1>
          <p className="ad-muted">Shown on the Work page in this order. The first two also appear on the Home page.</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setEditing(blankProject())}>+ Add project</button>
      </div>
      {notice && <p className="ad-notice" role="status">{notice}</p>}
      {error && <p className="form-error">{error}</p>}
      <div className="ad-list">
        {loading ? (
          <p className="ad-empty">Loading…</p>
        ) : !items.length ? (
          <div className="ad-empty"><strong>No projects yet.</strong><span>Add your first one.</span></div>
        ) : (
          <ul>
            {items.map((p, i) => (
              <li key={p.id} className="ad-item">
                <div className="ad-thumb" style={{ background: p.color, color: p.textColor }}>
                  {p.cover ? <img src={p.cover} alt="" /> : p.name.en.slice(0, 2)}
                </div>
                <div className="ad-item-main">
                  <strong>{p.name.en || "(no name)"}</strong>
                  <span className="ad-muted" style={{ margin: 0 }}>
                    /{p.slug} · {p.categories.join(", ") || "no category"} · {p.caseStudy ? "has case study" : "card only"}
                  </span>
                  <span className="ad-row-tags">
                    <span className={`ad-status ${p.published ? "s-replied" : "s-archived"}`}>{p.published ? "Visible" : "Hidden"}</span>
                    {p.status === "soon" && <span className="ad-status s-new">Launching soon</span>}
                  </span>
                </div>
                <div className="ad-item-actions">
                  <RowTools onUp={() => reorder(i, -1)} onDown={() => reorder(i, 1)} upDisabled={i === 0} downDisabled={i === items.length - 1} />
                  <button className="btn btn-outline btn-sm" onClick={() => togglePublished(p)}>{p.published ? "Hide" : "Show"}</button>
                  <button className="btn btn-primary btn-sm" onClick={() => setEditing(structuredClone(p))}>Edit</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

function ProjectEditor({ call, initial, onCancel, onSaved }: { call: Call; initial: Project; onCancel: () => void; onSaved: (msg: string) => void }) {
  const [p, setP] = useState<Project>(() => ({ ...blankProject(), ...initial, soonNote: initial.soonNote || emptyL() }));
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.id));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const isNew = !initial.id;
  const set = (patch: Partial<Project>) => setP((cur) => ({ ...cur, ...patch }));
  const cs = p.caseStudy;
  const setCs = (patch: Partial<CaseStudy>) => setP((cur) => ({ ...cur, caseStudy: { ...(cur.caseStudy || blankCaseStudy()), ...patch } }));

  async function save() {
    setError("");
    if (!p.name.en.trim()) return setError("Add the project name in English.");
    if (!p.slug) return setError("Add a web address (slug).");
    setBusy(true);
    const { id, ...body } = p;
    const payload = {
      ...body,
      cover: body.cover || undefined,
      soonNote: body.soonNote && (body.soonNote.en || body.soonNote.ar) ? body.soonNote : undefined,
      caseStudy: body.caseStudy
        ? { ...body.caseStudy, screens: body.caseStudy.screens.filter(Boolean), quote: body.caseStudy.quote && (body.caseStudy.quote.text.en || body.caseStudy.quote.text.ar) ? body.caseStudy.quote : undefined }
        : undefined,
    };
    try {
      await call(isNew ? "/projects" : `/projects/${id}`, { method: isNew ? "POST" : "PUT", body: JSON.stringify(payload) });
      onSaved(isNew ? `“${p.name.en}” added.` : "Saved. The site updates in a few seconds.");
    } catch (e) {
      setError(explain(e));
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    try {
      await call(`/projects/${initial.id}`, { method: "DELETE" });
      onSaved(`“${initial.name.en}” deleted.`);
    } catch (e) {
      setError(explain(e));
      setBusy(false);
    }
  }

  return (
    <div className="ad-editor">
      <div className="ad-head ad-head-row">
        <div>
          <button className="ad-back" onClick={onCancel}>← All projects</button>
          <h1 className="ad-h1">{isNew ? "New project" : p.name.en || "Edit project"}</h1>
          {!isNew && p.published && p.caseStudy && (
            <a className="ad-muted" href={`${SITE}/en/work/${p.slug}`} target="_blank" rel="noreferrer">View on the site ↗</a>
          )}
        </div>
      </div>

      <Section title="Basics">
        <BiField
          label="Project name"
          value={p.name}
          onChange={(name) => {
            set({ name });
            if (!slugTouched) set({ name, slug: slugify(name.en) });
          }}
        />
        <TextField
          label="Web address (slug)"
          hint={`the page will be /en/work/${p.slug || "…"}`}
          value={p.slug}
          dir="ltr"
          onChange={(v) => {
            setSlugTouched(true);
            set({ slug: slugify(v) });
          }}
        />
        <div className="ad-grid2">
          <fieldset className="ad-bi">
            <legend>Categories <span className="ad-hint">— used by the filter on the Work page</span></legend>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {CATEGORIES.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  className="chip"
                  aria-pressed={p.categories.includes(c.key)}
                  onClick={() => set({ categories: p.categories.includes(c.key) ? p.categories.filter((x) => x !== c.key) : [...p.categories, c.key] })}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </fieldset>
          <label className="field">
            Kind
            <select className="input" value={p.type} onChange={(e) => set({ type: e.target.value as Project["type"] })}>
              <option value="client">Client project (case study)</option>
              <option value="product">Our own product</option>
              <option value="concept">Concept project (self-initiated, no client)</option>
            </select>
          </label>
          <label className="field">
            Status
            <select className="input" value={p.status} onChange={(e) => set({ status: e.target.value as Project["status"] })}>
              <option value="live">Launched</option>
              <option value="soon">Launching soon (shows a badge)</option>
            </select>
          </label>
        </div>
        <BiField label="Short description" hint="one or two lines for the card" value={p.summary} onChange={(summary) => set({ summary })} multiline rows={2} />
        <Toggle label="Visible on the website" checked={p.published} onChange={(published) => set({ published })} hint="turn off to keep it as a draft" />
      </Section>

      <Section
        title="Tags"
        aside={<button type="button" className="btn btn-outline btn-sm" onClick={() => set({ tags: [...p.tags, emptyL()] })} disabled={p.tags.length >= 6}>+ Add tag</button>}
      >
        {!p.tags.length && <p className="ad-muted">Small labels on the card, e.g. “Mobile app”, “UI/UX”.</p>}
        {p.tags.map((tag, i) => (
          <div key={i} className="ad-inline">
            <BiField label={`Tag ${i + 1}`} value={tag} onChange={(v) => set({ tags: p.tags.map((x, j) => (j === i ? v : x)) })} />
            <RowTools onUp={() => set({ tags: move(p.tags, i, -1) })} onDown={() => set({ tags: move(p.tags, i, 1) })} onDelete={() => set({ tags: p.tags.filter((_, j) => j !== i) })} upDisabled={i === 0} downDisabled={i === p.tags.length - 1} />
          </div>
        ))}
      </Section>

      <Section title="Pictures">
        <GalleryField
          label="Screenshots"
          hint="the first ones fill the card (3 phone screens, or 1 wide screen), all of them show in a gallery on the project page"
          value={p.gallery}
          onChange={(gallery) => set({ gallery })}
          call={call}
        />
        <ImageField label="Cover image (optional)" hint="replaces the screenshots on the card; wide images (16:10) look best" value={p.cover || ""} onChange={(cover) => set({ cover })} call={call} />
        <div className="ad-grid3">
          <label className="field">
            Placeholder style
            <select className="input" value={p.mockup} onChange={(e) => set({ mockup: e.target.value as Project["mockup"] })}>
              <option value="screen">Screen / dashboard</option>
              <option value="phone">Phone</option>
            </select>
          </label>
          <label className="field">
            Background colour
            <input className="input ad-color" type="color" value={p.color} onChange={(e) => set({ color: e.target.value.toUpperCase() })} />
          </label>
          <label className="field">
            Text colour
            <input className="input ad-color" type="color" value={p.textColor} onChange={(e) => set({ textColor: e.target.value.toUpperCase() })} />
          </label>
        </div>
        <p className="ad-muted" style={{ margin: 0 }}>The colours are used when there is no cover image, and behind the phone mockup on the case study page.</p>
      </Section>

      <Section title="Case study page" aside={<Toggle label="This project has its own page" checked={Boolean(cs)} onChange={(on) => set({ caseStudy: on ? initial.caseStudy || blankCaseStudy() : undefined })} />}>
        {!cs ? (
          <BiField label="Note on the card instead" hint="e.g. “Case study coming after launch”" value={p.soonNote || emptyL()} onChange={(soonNote) => set({ soonNote })} />
        ) : (
          <>
            <BiField label="Intro sentence" value={cs.lead} onChange={(lead) => setCs({ lead })} multiline rows={2} />
            <div className="stack" style={{ gap: 10 }}>
              <span className="ad-label">Facts under the title</span>
              {cs.meta.map((m, i) => (
                <div key={i} className="ad-inline ad-meta">
                  <BiField label="Label" value={m.label} onChange={(label) => setCs({ meta: cs.meta.map((x, j) => (j === i ? { ...x, label } : x)) })} />
                  <BiField label="Value" value={m.value} onChange={(value) => setCs({ meta: cs.meta.map((x, j) => (j === i ? { ...x, value } : x)) })} />
                  <RowTools onDelete={() => setCs({ meta: cs.meta.filter((_, j) => j !== i) })} />
                </div>
              ))}
              <button type="button" className="btn btn-outline btn-sm" style={{ alignSelf: "flex-start" }} onClick={() => setCs({ meta: [...cs.meta, { label: emptyL(), value: emptyL() }] })} disabled={cs.meta.length >= 8}>+ Add fact</button>
            </div>
            <BiField label="01 — The project" value={cs.overview} onChange={(overview) => setCs({ overview })} multiline rows={4} />
            <BiField label="02 — What we had to solve" value={cs.challenge} onChange={(challenge) => setCs({ challenge })} multiline rows={4} />
            <BiField label="03 — What we built" value={cs.solution} onChange={(solution) => setCs({ solution })} multiline rows={4} />
            <div className="stack" style={{ gap: 10 }}>
              <span className="ad-label">Features</span>
              {cs.features.map((f, i) => (
                <div key={i} className="ad-inline ad-feature">
                  <div className="stack" style={{ gap: 10, flex: 1, minWidth: 0 }}>
                    <BiField label={`Feature ${i + 1} — title`} value={f.title} onChange={(title) => setCs({ features: cs.features.map((x, j) => (j === i ? { ...x, title } : x)) })} />
                    <BiField label="Description" value={f.text} onChange={(text) => setCs({ features: cs.features.map((x, j) => (j === i ? { ...x, text } : x)) })} multiline rows={2} />
                  </div>
                  <RowTools onUp={() => setCs({ features: move(cs.features, i, -1) })} onDown={() => setCs({ features: move(cs.features, i, 1) })} onDelete={() => setCs({ features: cs.features.filter((_, j) => j !== i) })} upDisabled={i === 0} downDisabled={i === cs.features.length - 1} />
                </div>
              ))}
              <button type="button" className="btn btn-outline btn-sm" style={{ alignSelf: "flex-start" }} onClick={() => setCs({ features: [...cs.features, { title: emptyL(), text: emptyL() }] })} disabled={cs.features.length >= 12}>+ Add feature</button>
            </div>
            <TextField label="04 — Built with" hint="separate with commas, e.g. Flutter, Laravel, MySQL" dir="ltr" value={cs.tech.join(", ")} onChange={(v) => setCs({ tech: v.split(",").map((x) => x.trim()).filter(Boolean) })} />
            <BiField label="05 — The outcome" hint="use real numbers only" value={cs.result} onChange={(result) => setCs({ result })} multiline rows={3} />
            <BiField label="Client quote (optional)" value={cs.quote?.text || emptyL()} onChange={(text) => setCs({ quote: { by: cs.quote?.by || emptyL(), text } })} multiline rows={2} />
            <BiField label="Quote by" hint="name and role" value={cs.quote?.by || emptyL()} onChange={(by) => setCs({ quote: { text: cs.quote?.text || emptyL(), by } })} />
            <div className="ad-grid3">
              {[0, 1, 2].map((i) => (
                <ImageField
                  key={i}
                  label={`Phone screen ${i + 1}`}
                  ratio="9 / 19"
                  value={cs.screens[i] || ""}
                  onChange={(url) => {
                    const screens = [0, 1, 2].map((j) => (j === i ? url : cs.screens[j] || ""));
                    setCs({ screens });
                  }}
                  call={call}
                />
              ))}
            </div>
          </>
        )}
      </Section>

      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="ad-savebar">
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn btn-primary" onClick={save} disabled={busy}>{busy ? "Saving…" : isNew ? "Add project" : "Save changes"}</button>
          <button className="btn btn-outline" onClick={onCancel} disabled={busy}>Cancel</button>
        </div>
        {!isNew &&
          (confirmDelete ? (
            <span className="ad-danger-inline">
              Delete this project for good?
              <button className="btn btn-sm ad-del" onClick={remove} disabled={busy}>Delete</button>
              <button className="btn btn-outline btn-sm" onClick={() => setConfirmDelete(false)}>Cancel</button>
            </span>
          ) : (
            <button className="ad-link-del" onClick={() => setConfirmDelete(true)}>Delete project</button>
          ))}
      </div>
    </div>
  );
}
