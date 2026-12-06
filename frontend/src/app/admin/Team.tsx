"use client";

import { useCallback, useEffect, useState } from "react";
import { explain, emptyL, type Call, type L10n } from "./api";
import { BiField, ImageField, RowTools, Toggle, move } from "./fields";

type Member = { id?: string; published: boolean; name: L10n; role: L10n; photo?: string };

export default function Team({ call }: { call: Call }) {
  const [items, setItems] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Member | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems((await call("/team")).items);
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
    await call("/team/reorder", { method: "POST", body: JSON.stringify({ ids: next.map((m) => m.id) }) });
  }

  async function save() {
    if (!editing) return;
    setError("");
    if (!editing.name.en.trim()) return setError("Add the name in English.");
    setBusy(true);
    const { id, ...body } = editing;
    try {
      await call(id ? `/team/${id}` : "/team", { method: id ? "PUT" : "POST", body: JSON.stringify({ ...body, photo: body.photo || undefined }) });
      setEditing(null);
      flash(id ? "Saved." : "Added to the team.");
      load();
    } catch (e) {
      setError(explain(e));
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    await call(`/team/${id}`, { method: "DELETE" });
    setConfirmId(null);
    setEditing(null);
    flash("Removed.");
    load();
  }

  return (
    <>
      <div className="ad-head ad-head-row">
        <div>
          <h1 className="ad-h1">Team</h1>
          <p className="ad-muted">Shown on the About page in this order. Square photos look best. Hide everyone to remove the team section from the site.</p>
        </div>
        {!editing && <button className="btn btn-primary btn-sm" onClick={() => setEditing({ published: true, name: emptyL(), role: emptyL(), photo: "" })}>+ Add person</button>}
      </div>
      {notice && <p className="ad-notice" role="status">{notice}</p>}

      {editing && (
        <div className="ad-sec">
          <div className="ad-sec-head"><h3>{editing.id ? "Edit person" : "New person"}</h3></div>
          <div className="ad-team-form">
            <ImageField label="Photo" ratio="1 / 1" value={editing.photo || ""} onChange={(photo) => setEditing({ ...editing, photo })} call={call} />
            <div className="stack" style={{ gap: 14, flex: 1, minWidth: 0 }}>
              <BiField label="Name" value={editing.name} onChange={(name) => setEditing({ ...editing, name })} />
              <BiField label="Job title" value={editing.role} onChange={(role) => setEditing({ ...editing, role })} />
              <Toggle label="Visible on the website" checked={editing.published} onChange={(published) => setEditing({ ...editing, published })} />
            </div>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
            <button className="btn btn-primary" onClick={save} disabled={busy}>{busy ? "Saving…" : "Save"}</button>
            <button className="btn btn-outline" onClick={() => { setEditing(null); setError(""); }} disabled={busy}>Cancel</button>
          </div>
        </div>
      )}

      <div className="ad-list">
        {loading ? (
          <p className="ad-empty">Loading…</p>
        ) : !items.length ? (
          <div className="ad-empty"><strong>No team members yet.</strong></div>
        ) : (
          <ul>
            {items.map((m, i) => (
              <li key={m.id} className="ad-item">
                <div className="ad-thumb round">{m.photo ? <img src={m.photo} alt="" /> : m.name.en.slice(0, 1)}</div>
                <div className="ad-item-main">
                  <strong>{m.name.en} <span dir="rtl" className="ad-muted">· {m.name.ar}</span></strong>
                  <span className="ad-muted" style={{ margin: 0 }}>{m.role.en}</span>
                  {!m.published && <span className="ad-row-tags"><span className="ad-status s-archived">Hidden</span></span>}
                </div>
                <div className="ad-item-actions">
                  <RowTools onUp={() => reorder(i, -1)} onDown={() => reorder(i, 1)} upDisabled={i === 0} downDisabled={i === items.length - 1} />
                  {confirmId === m.id ? (
                    <>
                      <button className="btn btn-sm ad-del" onClick={() => remove(m.id!)}>Remove</button>
                      <button className="btn btn-outline btn-sm" onClick={() => setConfirmId(null)}>Cancel</button>
                    </>
                  ) : (
                    <>
                      <button className="ad-link-del" onClick={() => setConfirmId(m.id!)}>Remove</button>
                      <button className="btn btn-primary btn-sm" onClick={() => { setEditing(structuredClone(m)); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
