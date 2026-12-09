"use client";

import { useEffect, useState, type ReactNode } from "react";

/** FAQ accordion: one answer open at a time. */
export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="stack gap-12">
      {items.map((it, i) => {
        const isOpen = open === i;
        return (
          <div key={it.q} className="faq">
            <button type="button" aria-expanded={isOpen} aria-controls={`faq-${i}`} onClick={() => setOpen(isOpen ? -1 : i)}>
              {it.q}
              <span className="plus" aria-hidden="true">+</span>
            </button>
            <p id={`faq-${i}`} hidden={!isOpen}>
              {it.a}
            </p>
          </div>
        );
      })}
    </div>
  );
}

/** Work page filter: shows the projects whose categories include the selected key. */
export function WorkFilter({
  label,
  filters,
  projects,
}: {
  label: string;
  filters: { key: string; label: string }[];
  projects: { cats: string[]; node: ReactNode }[];
}) {
  const [active, setActive] = useState("all");
  return (
    <>
      <div role="group" aria-label={label} className="in d3" style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 40 }}>
        {filters.map((f) => (
          <button key={f.key} type="button" className="chip" aria-pressed={active === f.key} onClick={() => setActive(f.key)}>
            {f.label}
          </button>
        ))}
      </div>
      <div className="row" style={{ gap: 28 }}>
        {projects
          .filter((p) => active === "all" || p.cats.includes(active) || p.cats.includes("*"))
          .map((p, i) => (
            <div key={i} style={{ flex: "1 1 480px", minWidth: 0, display: "flex" }}>
              {p.node}
            </div>
          ))}
      </div>
    </>
  );
}

/** Screenshot gallery: a click opens the picture in a viewer on the same page, with previous / next. */
export function Gallery({ images, alt, wide, labels }: { images: string[]; alt: string; wide?: boolean; labels: { close: string; prev: string; next: string } }) {
  const [open, setOpen] = useState<number | null>(null);
  const [touchX, setTouchX] = useState<number | null>(null);
  // Full-page website screenshots are shown at reading width and scroll; everything else fits the screen.
  const [scroll, setScroll] = useState(false);
  const count = images.length;
  const go = (step: number) => {
    setScroll(false);
    setOpen((i) => (i === null ? i : (i + step + count) % count));
  };

  useEffect(() => {
    if (open === null) return;
    const rtl = document.documentElement.dir === "rtl";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") go(rtl ? -1 : 1);
      if (e.key === "ArrowLeft") go(rtl ? 1 : -1);
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <>
      <div className={`gallery${wide ? " wide" : ""}`}>
        {images.map((src, i) => (
          <button key={src} type="button" className="rv" onClick={() => { setScroll(false); setOpen(i); }} aria-label={`${alt} — ${i + 1}`}>
            <img src={src} alt={`${alt} — ${i + 1}`} loading="lazy" />
          </button>
        ))}
      </div>
      {open !== null && (
        <div className={`lightbox${scroll ? " scroll" : ""}`} role="dialog" aria-modal="true" aria-label={alt} onClick={() => setOpen(null)}>
          <img
            key={images[open]}
            src={images[open]}
            onLoad={(e) => {
              const im = e.currentTarget;
              setScroll(im.naturalWidth >= 900 && im.naturalHeight > im.naturalWidth * 1.2);
            }}
            alt={`${alt} — ${open + 1}`}
            onClick={(e) => e.stopPropagation()}
            onTouchStart={(e) => setTouchX(e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (touchX === null) return;
              const dx = e.changedTouches[0].clientX - touchX;
              const rtl = document.documentElement.dir === "rtl";
              if (Math.abs(dx) > 40) go((dx < 0) !== rtl ? 1 : -1);
              setTouchX(null);
            }}
          />
          <button type="button" className="lb-btn lb-close" aria-label={labels.close} onClick={() => setOpen(null)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
          {count > 1 && (
            <>
              <button type="button" className="lb-btn lb-prev" aria-label={labels.prev} onClick={(e) => { e.stopPropagation(); go(-1); }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
              </button>
              <button type="button" className="lb-btn lb-next" aria-label={labels.next} onClick={(e) => { e.stopPropagation(); go(1); }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
              </button>
              <div className="lb-count" dir="ltr">{open + 1} / {count}</div>
            </>
          )}
        </div>
      )}
    </>
  );
}
