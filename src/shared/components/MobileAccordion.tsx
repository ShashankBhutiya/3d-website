import { useState } from "react";

/** A closed accordion list for phones. Desktop keeps its own list markup. */
export function MobileAccordion({ items, idPrefix }: { items: { q: string; a: string }[]; idPrefix: string }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="m-accordion">
      {items.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f.q} className={`m-accordion__item${isOpen ? " is-open" : ""}`}>
            <h3>
              <button
                type="button"
                id={`${idPrefix}-btn-${i}`}
                aria-expanded={isOpen}
                aria-controls={`${idPrefix}-panel-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
              >
                <span>{f.q}</span>
                <i aria-hidden />
              </button>
            </h3>
            <div id={`${idPrefix}-panel-${i}`} className="m-accordion__panel" role="region" aria-labelledby={`${idPrefix}-btn-${i}`} hidden={!isOpen}>
              <p>{f.a}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
