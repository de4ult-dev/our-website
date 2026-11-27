"use client";

import { useState, type ReactNode } from "react";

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
