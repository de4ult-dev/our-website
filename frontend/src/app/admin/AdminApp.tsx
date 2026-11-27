"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
const TOKEN_KEY = "default-admin-token";
const PAGE = 50;

type Status = "new" | "read" | "replied" | "archived";
type Message = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  services: string[];
  budget: string | null;
  message: string;
  locale: string;
  status: Status;
  emailed: boolean;
  created_at: string;
};
type Stats = Record<Status | "total" | "week", number>;

const TABS: { key: "" | Status; label: string }[] = [
  { key: "", label: "All" },
  { key: "new", label: "New" },
  { key: "read", label: "Read" },
  { key: "replied", label: "Replied" },
  { key: "archived", label: "Archived" },
];

const storage = {
  get: () => {
    try {
      return localStorage.getItem(TOKEN_KEY) || "";
    } catch {
      return "";
    }
  },
  set: (v: string) => {
    try {
      if (v) localStorage.setItem(TOKEN_KEY, v);
      else localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* private mode: stay logged in until the page closes */
    }
  },
};

function when(iso: string) {
  const d = new Date(iso);
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} h ago`;
  if (diff < 7 * 86400) return `${Math.floor(diff / 86400)} d ago`;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

const fullDate = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

function toCsv(rows: Message[]) {
  const cols: (keyof Message)[] = ["created_at", "status", "name", "email", "phone", "company", "services", "budget", "locale", "message"];
  const cell = (v: unknown) => `"${String(Array.isArray(v) ? v.join("; ") : v ?? "").replace(/"/g, '""')}"`;
  return "﻿" + [cols.join(","), ...rows.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\r\n");
}

export default function AdminApp() {
  const [token, setToken] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setToken(storage.get());
    setReady(true);
  }, []);

  const logout = useCallback(() => {
    storage.set("");
    setToken("");
  }, []);

  if (!ready) return null;
  return token ? <Dashboard token={token} onLogout={logout} /> : <Login onLogin={(t) => { storage.set(t); setToken(t); }} />;
}

function Login({ onLogin }: { onLogin: (token: string) => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`${API}/api/admin/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      if (res.status === 429) throw new Error("Too many attempts. Wait 15 minutes and try again.");
      if (!res.ok) throw new Error("Wrong password.");
      onLogin((await res.json()).token);
    } catch (err) {
      setError(err instanceof Error && err.message !== "Failed to fetch" ? err.message : "Can't reach the server. Is the backend running?");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="ad-login">
      <form onSubmit={submit} className="ad-login-card">
        <img src="/brand/logo.png" alt="DEFAULT" width={168} height={40} style={{ height: 40, width: "auto", alignSelf: "flex-start" }} />
        <div>
          <h1 className="ad-h1">Admin</h1>
          <p className="ad-muted">Sign in to read messages from the website.</p>
        </div>
        <label className="field">
          Password
          <input className="input" type="password" autoComplete="current-password" autoFocus value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn btn-primary" disabled={busy || !password}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </main>
  );
}

function Dashboard({ token, onLogout }: { token: string; onLogout: () => void }) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [items, setItems] = useState<Message[]>([]);
  const [total, setTotal] = useState(0);
  const [tab, setTab] = useState<"" | Status>("");
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [copied, setCopied] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  const call = useCallback(
    async (path: string, init: RequestInit = {}) => {
      const res = await fetch(`${API}/api/admin${path}`, { ...init, headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, ...(init.headers || {}) } });
      if (res.status === 401) {
        onLogout();
        throw new Error("Session expired");
      }
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      return res.json();
    },
    [token, onLogout],
  );

  const params = useCallback(
    (skip: number, take = PAGE) => {
      const p = new URLSearchParams({ take: String(take), skip: String(skip) });
      if (tab) p.set("status", tab);
      if (query) p.set("q", query);
      return p.toString();
    },
    [tab, query],
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [s, list] = await Promise.all([call("/stats"), call(`/messages?${params(0)}`)]);
      setStats(s.stats);
      setItems(list.items);
      setTotal(list.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [call, params]);

  useEffect(() => {
    load();
  }, [load]);

  // Search as you type, after a short pause.
  useEffect(() => {
    const id = setTimeout(() => setQuery(q.trim()), 300);
    return () => clearTimeout(id);
  }, [q]);

  async function loadMore() {
    const list = await call(`/messages?${params(items.length)}`);
    setItems((cur) => [...cur, ...list.items]);
  }

  const open = useMemo(() => items.find((m) => m.id === openId) || null, [items, openId]);

  async function setStatus(m: Message, status: Status) {
    await call(`/messages/${m.id}`, { method: "PATCH", body: JSON.stringify({ status }) });
    setItems((cur) => cur.map((x) => (x.id === m.id ? { ...x, status } : x)).filter((x) => !tab || x.status === tab || x.id === m.id));
    const s = await call("/stats");
    setStats(s.stats);
  }

  async function openMessage(m: Message) {
    setOpenId(m.id);
    setConfirmDelete(false);
    if (m.status === "new") await setStatus(m, "read");
  }

  async function remove(m: Message) {
    await call(`/messages/${m.id}`, { method: "DELETE" });
    setItems((cur) => cur.filter((x) => x.id !== m.id));
    setTotal((t) => t - 1);
    setOpenId(null);
    const s = await call("/stats");
    setStats(s.stats);
  }

  async function exportCsv() {
    const list = await call(`/messages?${params(0, 500)}`);
    const blob = new Blob([toCsv(list.items)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `default-messages-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function copy(text: string, what: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      setTimeout(() => setCopied(""), 1500);
    } catch {
      /* clipboard blocked */
    }
  }

  const cards: { label: string; value: number | undefined; tone?: string }[] = [
    { label: "New", value: stats?.new, tone: "hot" },
    { label: "This week", value: stats?.week },
    { label: "Replied", value: stats?.replied },
    { label: "All messages", value: stats?.total },
  ];

  return (
    <div className="ad-shell">
      <header className="ad-top">
        <div className="ad-wrap ad-top-row">
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <img src="/brand/logo.png" alt="DEFAULT" width={140} height={34} style={{ height: 34, width: "auto" }} />
            <span className="ad-tag">Admin</span>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <a href="/en" className="btn btn-outline btn-sm" target="_blank" rel="noreferrer">View site</a>
            <button className="btn btn-outline btn-sm" onClick={onLogout}>Sign out</button>
          </div>
        </div>
      </header>

      <main className="ad-wrap ad-main">
        <div className="ad-head">
          <h1 className="ad-h1">Messages</h1>
          <p className="ad-muted">Everything sent through the contact form on the website.</p>
        </div>

        <div className="ad-stats">
          {cards.map((c) => (
            <div key={c.label} className={`ad-stat ${c.tone || ""}`}>
              <span className="ad-stat-n">{c.value ?? "–"}</span>
              <span className="ad-stat-l">{c.label}</span>
            </div>
          ))}
        </div>

        <div className="ad-toolbar">
          <div className="ad-tabs" role="tablist" aria-label="Filter by status">
            {TABS.map((t) => (
              <button
                key={t.key}
                role="tab"
                aria-selected={tab === t.key}
                className="ad-tabbtn"
                onClick={() => {
                  setTab(t.key);
                  setOpenId(null);
                }}
              >
                {t.label}
                <span className="ad-count">{t.key ? stats?.[t.key] ?? 0 : stats?.total ?? 0}</span>
              </button>
            ))}
          </div>
          <div className="ad-tools">
            <input ref={searchRef} className="input ad-search" type="search" placeholder="Search name, email, company or text" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search messages" />
            <button className="btn btn-outline btn-sm" onClick={load} disabled={loading}>Refresh</button>
            <button className="btn btn-outline btn-sm" onClick={exportCsv} disabled={!total}>Export CSV</button>
          </div>
        </div>

        {error && <p className="form-error" role="alert">{error}</p>}

        <div className={`ad-body ${open ? "has-open" : ""}`}>
          <section className="ad-list" aria-label="Messages">
            {loading && !items.length ? (
              <p className="ad-empty">Loading…</p>
            ) : !items.length ? (
              <div className="ad-empty">
                <strong>No messages here yet.</strong>
                <span>{query ? "Try another search." : "New messages from the contact form will show up here."}</span>
              </div>
            ) : (
              <>
                <ul>
                  {items.map((m) => (
                    <li key={m.id}>
                      <button className={`ad-row ${m.id === openId ? "on" : ""} ${m.status === "new" ? "unread" : ""}`} onClick={() => openMessage(m)}>
                        <span className="ad-row-top">
                          <span className="ad-name">{m.status === "new" && <span className="ad-dot" aria-label="New" />}{m.name}</span>
                          <span className="ad-when">{when(m.created_at)}</span>
                        </span>
                        <span className="ad-row-mid">{m.company ? `${m.company} · ` : ""}{m.email}</span>
                        <span className="ad-row-txt" dir="auto">{m.message}</span>
                        <span className="ad-row-tags">
                          <span className={`ad-status s-${m.status}`}>{m.status}</span>
                          {m.services.slice(0, 3).map((s) => (
                            <span key={s} className="pill" dir="auto">{s}</span>
                          ))}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                {items.length < total && (
                  <button className="btn btn-outline btn-sm" style={{ margin: "16px auto", display: "flex" }} onClick={loadMore}>
                    Load more ({total - items.length})
                  </button>
                )}
              </>
            )}
          </section>

          {open && (
            <aside className="ad-detail" aria-label="Message">
              <div className="ad-detail-head">
                <button className="ad-back" onClick={() => setOpenId(null)} aria-label="Close">← Back</button>
                <span className={`ad-status s-${open.status}`}>{open.status}</span>
              </div>
              <h2 className="ad-h2" dir="auto">{open.name}</h2>
              <p className="ad-muted">{fullDate(open.created_at)} · {open.locale === "ar" ? "Arabic site" : "English site"}{open.emailed ? " · emailed" : ""}</p>

              <dl className="ad-fields">
                <div><dt>Email</dt><dd><a href={`mailto:${open.email}`}>{open.email}</a> <button className="ad-copy" onClick={() => copy(open.email, "email")}>{copied === "email" ? "Copied" : "Copy"}</button></dd></div>
                {open.phone && <div><dt>Phone</dt><dd dir="ltr" style={{ textAlign: "start" }}>{open.phone} <button className="ad-copy" onClick={() => copy(open.phone!, "phone")}>{copied === "phone" ? "Copied" : "Copy"}</button></dd></div>}
                {open.company && <div><dt>Company</dt><dd dir="auto">{open.company}</dd></div>}
                {!!open.services.length && <div><dt>Needs</dt><dd style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{open.services.map((s) => <span key={s} className="pill" dir="auto">{s}</span>)}</dd></div>}
                {open.budget && <div><dt>Budget</dt><dd dir="auto">{open.budget}</dd></div>}
              </dl>

              <div className="ad-msg" dir="auto">{open.message}</div>

              <div className="ad-actions">
                <a className="btn btn-primary btn-sm" href={`mailto:${open.email}?subject=${encodeURIComponent("Re: your message to DEFAULT")}`} onClick={() => open.status !== "replied" && setStatus(open, "replied")}>
                  Reply by email
                </a>
                {open.phone && (
                  <a className="btn btn-outline btn-sm" href={`https://wa.me/${open.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">WhatsApp</a>
                )}
                {open.status !== "replied" && <button className="btn btn-outline btn-sm" onClick={() => setStatus(open, "replied")}>Mark replied</button>}
                {open.status !== "new" && <button className="btn btn-outline btn-sm" onClick={() => setStatus(open, "new")}>Mark unread</button>}
                {open.status !== "archived" ? (
                  <button className="btn btn-outline btn-sm" onClick={() => setStatus(open, "archived")}>Archive</button>
                ) : (
                  <button className="btn btn-outline btn-sm" onClick={() => setStatus(open, "read")}>Unarchive</button>
                )}
              </div>

              <div className="ad-danger">
                {confirmDelete ? (
                  <>
                    <span>Delete this message for good? This can&apos;t be undone.</span>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button className="btn btn-sm ad-del" onClick={() => remove(open)}>Delete</button>
                      <button className="btn btn-outline btn-sm" onClick={() => setConfirmDelete(false)}>Cancel</button>
                    </div>
                  </>
                ) : (
                  <button className="ad-link-del" onClick={() => setConfirmDelete(true)}>Delete message</button>
                )}
              </div>
            </aside>
          )}
        </div>
      </main>
    </div>
  );
}
