"use client";

import { useState, type FormEvent } from "react";
import type { Dict, Locale } from "@/i18n";
import { Arrow, Icon } from "./icons";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
type Status = "idle" | "sending" | "sent" | "error" | "invalid";

/** Contact form. Sends the message to the backend: POST {API_URL}/api/contact */
export default function ContactForm({ locale, t, compact = false }: { locale: Locale; t: Dict["contact"]; compact?: boolean }) {
  const [status, setStatus] = useState<Status>("idle");
  const [needs, setNeeds] = useState<string[]>([]);

  const toggleNeed = (n: string) => setNeeds((cur) => (cur.includes(n) ? cur.filter((x) => x !== n) : [...cur, n]));

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: String(data.get("name") || "").trim(),
      email: String(data.get("email") || "").trim(),
      phone: String(data.get("phone") || "").trim() || undefined,
      company: String(data.get("company") || "").trim() || undefined,
      budget: String(data.get("budget") || "").trim() || undefined,
      services: compact ? [String(data.get("need") || "").trim()].filter(Boolean) : needs,
      message: String(data.get("message") || "").trim(),
      website: String(data.get("website") || ""), // honeypot: real people leave this empty
      locale,
    };
    if (payload.name.length < 2 || !/^\S+@\S+\.\S+$/.test(payload.email) || payload.message.length < 10) {
      setStatus("invalid");
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch(`${API_URL}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      setNeeds([]);
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="stack" style={{ minHeight: compact ? 360 : 520, alignItems: "center", justifyContent: "center", gap: 18, textAlign: "center", color: "var(--ink)" }}>
        <div style={{ width: 84, height: 84, borderRadius: "50%", background: "var(--burgundy)", color: "var(--amber)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon name="check" size={40} stroke={2.6} />
        </div>
        <h2 className="h2 sm">{t.sentTitle}</h2>
        <p className="p" style={{ maxWidth: 420 }}>{t.sentText}</p>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setStatus("idle")}>
          {t.sendAnother}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="stack" style={{ gap: 20, color: "var(--ink)" }}>
      <div className="row" style={{ gap: 18 }}>
        <label className="field" style={{ flexBasis: 200 }}>
          {t.name}
          <input className="input" name="name" type="text" autoComplete="name" placeholder={t.namePh} required />
        </label>
        <label className="field" style={{ flexBasis: 200 }}>
          {t.email}
          <input className="input" name="email" type="email" autoComplete="email" placeholder="you@company.com" required dir="ltr" />
        </label>
      </div>

      {compact ? (
        <label className="field">
          {t.need}
          <input className="input" name="need" type="text" placeholder={t.needs.slice(0, 3).join("، ")} />
        </label>
      ) : (
        <>
          <div className="row" style={{ gap: 18 }}>
            <label className="field" style={{ flexBasis: 200 }}>
              {t.phone}
              <input className="input" name="phone" type="tel" autoComplete="tel" placeholder="+20" dir="ltr" />
            </label>
            <label className="field" style={{ flexBasis: 200 }}>
              {t.company}
              <input className="input" name="company" type="text" autoComplete="organization" placeholder={t.companyPh} />
            </label>
          </div>
          <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
            <legend className="field" style={{ marginBottom: 10 }}>
              <span>
                {t.need} <span style={{ fontWeight: 500, color: "var(--muted)" }}>{t.needHint}</span>
              </span>
            </legend>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              {t.needs.map((n) => (
                <button key={n} type="button" className="chip" aria-pressed={needs.includes(n)} onClick={() => toggleNeed(n)}>
                  {n}
                </button>
              ))}
            </div>
          </fieldset>
          <label className="field">
            {t.budget}
            <select className="input" name="budget" defaultValue={t.budgets[0]}>
              {t.budgets.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </label>
        </>
      )}

      <label className="field">
        {t.details}
        <textarea className="input" name="message" rows={compact ? 4 : 5} placeholder={t.detailsPh} required minLength={10} />
      </label>

      {/* Spam trap, hidden from people */}
      <label className="hp" aria-hidden="true">
        Website
        <input name="website" type="text" tabIndex={-1} autoComplete="off" />
      </label>

      {status === "invalid" && <p className="form-error" role="alert">{t.required}</p>}
      {status === "error" && <p className="form-error" role="alert">{t.error}</p>}

      <button type="submit" className="btn btn-primary" disabled={status === "sending"} style={{ alignSelf: "flex-start" }}>
        {status === "sending" ? t.sending : t.send} <Arrow />
      </button>
    </form>
  );
}
