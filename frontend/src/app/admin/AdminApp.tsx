"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { API, ApiError, type Call } from "./api";
import ContactInfo from "./ContactInfo";
import Messages from "./Messages";
import Projects from "./Projects";
import Team from "./Team";

const TOKEN_KEY = "default-admin-token";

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

const SECTIONS = [
  { key: "messages", label: "Messages" },
  { key: "projects", label: "Projects" },
  { key: "team", label: "Team" },
  { key: "contact", label: "Contact info" },
] as const;
type SectionKey = (typeof SECTIONS)[number]["key"];

function Dashboard({ token, onLogout }: { token: string; onLogout: () => void }) {
  const [section, setSection] = useState<SectionKey>("messages");

  // Remember the open section in the address (#projects) so refresh keeps it.
  useEffect(() => {
    const read = () => {
      const h = window.location.hash.slice(1);
      if (SECTIONS.some((s) => s.key === h)) setSection(h as SectionKey);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  const go = (key: SectionKey) => {
    setSection(key);
    history.replaceState(null, "", `#${key}`);
    window.scrollTo({ top: 0 });
  };

  const call: Call = useCallback(
    async (path, init = {}) => {
      const isJson = !init.body || typeof init.body === "string";
      const res = await fetch(`${API}/api/admin${path}`, {
        ...init,
        headers: { ...(isJson ? { "Content-Type": "application/json" } : {}), Authorization: `Bearer ${token}`, ...(init.headers || {}) },
      });
      if (res.status === 401) {
        onLogout();
        throw new ApiError(401, { error: "Your login expired. Please sign in again." });
      }
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new ApiError(res.status, body);
      return body;
    },
    [token, onLogout],
  );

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
        <nav className="ad-wrap ad-nav" aria-label="Admin sections">
          {SECTIONS.map((s) => (
            <button key={s.key} className="ad-navbtn" aria-current={section === s.key ? "page" : undefined} onClick={() => go(s.key)}>
              {s.label}
            </button>
          ))}
        </nav>
      </header>
      <main className="ad-wrap ad-main">
        {section === "messages" && <Messages call={call} />}
        {section === "projects" && <Projects call={call} />}
        {section === "team" && <Team call={call} />}
        {section === "contact" && <ContactInfo call={call} />}
      </main>
    </div>
  );
}
