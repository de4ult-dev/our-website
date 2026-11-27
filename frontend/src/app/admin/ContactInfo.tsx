"use client";

import { useEffect, useState } from "react";
import { explain, emptyL, type Call, type L10n } from "./api";
import { BiField, Section, TextField } from "./fields";

type Info = {
  email: string;
  phone: string;
  whatsapp: string;
  address: L10n;
  city: L10n;
  hours: L10n;
  linkedin: string;
  facebook: string;
  instagram: string;
};

const blank: Info = { email: "", phone: "", whatsapp: "", address: emptyL(), city: emptyL(), hours: emptyL(), linkedin: "", facebook: "", instagram: "" };

export default function ContactInfo({ call }: { call: Call }) {
  const [info, setInfo] = useState<Info | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const set = (patch: Partial<Info>) => setInfo((cur) => ({ ...(cur || blank), ...patch }));

  useEffect(() => {
    call("/settings/contact")
      .then((r) => setInfo({ ...blank, ...r.value }))
      .catch((e) => setError(explain(e)));
  }, [call]);

  async function save() {
    if (!info) return;
    setBusy(true);
    setError("");
    try {
      await call("/settings/contact", { method: "PUT", body: JSON.stringify(info) });
      setNotice("Saved. The site updates in a few seconds.");
      setTimeout(() => setNotice(""), 3000);
    } catch (e) {
      setError(explain(e));
    } finally {
      setBusy(false);
    }
  }

  if (!info) return <p className="ad-empty">{error || "Loading…"}</p>;

  return (
    <>
      <div className="ad-head">
        <h1 className="ad-h1">Contact info</h1>
        <p className="ad-muted">Used in the footer, on the Contact page and on the Home page.</p>
      </div>
      {notice && <p className="ad-notice" role="status">{notice}</p>}

      <Section title="How to reach you">
        <div className="ad-grid2">
          <TextField label="Email" dir="ltr" value={info.email} onChange={(email) => set({ email })} placeholder="hello@yourdomain.com" />
          <TextField label="Phone (as shown on the site)" dir="ltr" value={info.phone} onChange={(phone) => set({ phone })} placeholder="+20 100 123 4567" />
        </div>
        <TextField
          label="WhatsApp number"
          hint="digits only with country code, no + or spaces, e.g. 201001234567"
          dir="ltr"
          value={info.whatsapp}
          onChange={(whatsapp) => set({ whatsapp: whatsapp.replace(/\D/g, "") })}
        />
      </Section>

      <Section title="Where and when">
        <BiField label="Office address" value={info.address} onChange={(address) => set({ address })} />
        <BiField label="City (short)" hint="shown in the footer" value={info.city} onChange={(city) => set({ city })} />
        <BiField label="Working hours" value={info.hours} onChange={(hours) => set({ hours })} />
      </Section>

      <Section title="Social media" aside={<span className="ad-hint">leave empty to hide</span>}>
        <TextField label="LinkedIn page" dir="ltr" value={info.linkedin} onChange={(linkedin) => set({ linkedin })} placeholder="https://www.linkedin.com/company/…" />
        <TextField label="Facebook page" dir="ltr" value={info.facebook} onChange={(facebook) => set({ facebook })} placeholder="https://www.facebook.com/…" />
        <TextField label="Instagram" dir="ltr" value={info.instagram} onChange={(instagram) => set({ instagram })} placeholder="https://www.instagram.com/…" />
      </Section>

      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="ad-savebar">
        <button className="btn btn-primary" onClick={save} disabled={busy}>{busy ? "Saving…" : "Save changes"}</button>
      </div>
    </>
  );
}
