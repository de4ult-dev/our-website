"use client";

import { useRef, useState, type ReactNode } from "react";
import type { Call, L10n } from "./api";

/** One text in English and Arabic, side by side. */
export function BiField({ label, value, onChange, multiline = false, rows = 3, hint }: { label: string; value: L10n; onChange: (v: L10n) => void; multiline?: boolean; rows?: number; hint?: string }) {
  const Input = multiline ? "textarea" : "input";
  return (
    <fieldset className="ad-bi">
      <legend>{label}{hint && <span className="ad-hint"> — {hint}</span>}</legend>
      <div className="ad-bi-row">
        <label>
          <span className="ad-lang">EN</span>
          <Input className="input" value={value.en} rows={multiline ? rows : undefined} onChange={(e) => onChange({ ...value, en: e.target.value })} />
        </label>
        <label>
          <span className="ad-lang">ع</span>
          <Input className="input" dir="rtl" value={value.ar} rows={multiline ? rows : undefined} onChange={(e) => onChange({ ...value, ar: e.target.value })} />
        </label>
      </div>
    </fieldset>
  );
}

export function TextField({ label, value, onChange, hint, dir, placeholder }: { label: string; value: string; onChange: (v: string) => void; hint?: string; dir?: string; placeholder?: string }) {
  return (
    <label className="field">
      <span>{label}{hint && <span className="ad-hint"> — {hint}</span>}</span>
      <input className="input" value={value} dir={dir} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <label className="ad-toggle">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="ad-switch" aria-hidden="true" />
      <span>{label}{hint && <span className="ad-hint"> — {hint}</span>}</span>
    </label>
  );
}

/** Picks an image from the computer, uploads it, and shows a preview. */
export function ImageField({ label, value, onChange, call, hint, ratio = "16 / 10" }: { label: string; value: string; onChange: (url: string) => void; call: Call; hint?: string; ratio?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function pick(file: File | undefined) {
    if (!file) return;
    setError("");
    if (!/^image\/(png|jpeg|webp|gif)$/.test(file.type)) return setError("Use a PNG, JPG, WebP or GIF image.");
    if (file.size > 8 * 1024 * 1024) return setError("The image is bigger than 8 MB. Make it smaller first.");
    setBusy(true);
    try {
      const res = await call("/uploads", { method: "POST", headers: { "Content-Type": file.type }, body: file });
      onChange(res.url);
    } catch {
      setError("Upload failed. Try again.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="ad-img">
      <span className="ad-label">{label}{hint && <span className="ad-hint"> — {hint}</span>}</span>
      <div className="ad-img-row">
        <div className="ad-img-box" style={{ aspectRatio: ratio }}>
          {value ? <img src={value} alt="" /> : <span>No image</span>}
        </div>
        <div className="stack" style={{ gap: 8 }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => input.current?.click()} disabled={busy}>
            {busy ? "Uploading…" : value ? "Change image" : "Upload image"}
          </button>
          {value && <button type="button" className="ad-link-del" onClick={() => onChange("")}>Remove</button>}
        </div>
        <input ref={input} type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={(e) => pick(e.target.files?.[0])} />
      </div>
      {error && <p className="form-error">{error}</p>}
    </div>
  );
}

/** A list of screenshots: upload several at once, reorder, remove. */
export function GalleryField({ label, hint, value, onChange, call, max = 24 }: { label: string; hint?: string; value: string[]; onChange: (urls: string[]) => void; call: Call; max?: number }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  async function pick(files: FileList | null) {
    if (!files?.length) return;
    setError("");
    const list = Array.from(files).slice(0, max - value.length);
    const added: string[] = [];
    for (const [i, file] of list.entries()) {
      if (!/^image\/(png|jpeg|webp|gif)$/.test(file.type)) { setError(`${file.name}: use a PNG, JPG, WebP or GIF image.`); continue; }
      if (file.size > 8 * 1024 * 1024) { setError(`${file.name} is bigger than 8 MB.`); continue; }
      setBusy(`Uploading ${i + 1} of ${list.length}…`);
      try {
        const res = await call("/uploads", { method: "POST", headers: { "Content-Type": file.type }, body: file });
        added.push(res.url);
      } catch {
        setError(`Upload of ${file.name} failed. Try again.`);
      }
    }
    onChange([...value, ...added]);
    setBusy("");
    if (input.current) input.current.value = "";
  }

  return (
    <div className="ad-img">
      <span className="ad-label">{label}{hint && <span className="ad-hint"> — {hint}</span>}</span>
      {!!value.length && (
        <div className="ad-gallery">
          {value.map((src, i) => (
            <figure key={src + i} className="ad-gallery-item">
              <img src={src} alt="" />
              <RowTools onUp={() => onChange(move(value, i, -1))} onDown={() => onChange(move(value, i, 1))} onDelete={() => onChange(value.filter((_, j) => j !== i))} upDisabled={i === 0} downDisabled={i === value.length - 1} />
            </figure>
          ))}
        </div>
      )}
      <button type="button" className="btn btn-outline btn-sm" style={{ alignSelf: "flex-start" }} onClick={() => input.current?.click()} disabled={Boolean(busy) || value.length >= max}>
        {busy || "+ Add screenshots"}
      </button>
      <input ref={input} type="file" accept="image/png,image/jpeg,image/webp,image/gif" multiple hidden onChange={(e) => pick(e.target.files)} />
      {error && <p className="form-error">{error}</p>}
    </div>
  );
}

export function Section({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="ad-sec">
      <div className="ad-sec-head">
        <h3>{title}</h3>
        {aside}
      </div>
      <div className="stack" style={{ gap: 16 }}>{children}</div>
    </section>
  );
}

/** Up / down / delete controls for a row in a list. */
export function RowTools({ onUp, onDown, onDelete, upDisabled, downDisabled }: { onUp?: () => void; onDown?: () => void; onDelete?: () => void; upDisabled?: boolean; downDisabled?: boolean }) {
  return (
    <span className="ad-rowtools">
      {onUp && <button type="button" onClick={onUp} disabled={upDisabled} aria-label="Move up" title="Move up">↑</button>}
      {onDown && <button type="button" onClick={onDown} disabled={downDisabled} aria-label="Move down" title="Move down">↓</button>}
      {onDelete && <button type="button" onClick={onDelete} aria-label="Remove" title="Remove">✕</button>}
    </span>
  );
}

export const move = <T,>(arr: T[], i: number, d: -1 | 1): T[] => {
  const j = i + d;
  if (j < 0 || j >= arr.length) return arr;
  const out = arr.slice();
  [out[i], out[j]] = [out[j], out[i]];
  return out;
};
