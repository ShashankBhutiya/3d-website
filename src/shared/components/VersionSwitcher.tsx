import { useState } from "react";
import { Link } from "react-router";
import "./version-switcher.css";

export type VersionId = "cyberverse" | "digital-frontier";

const versions: { id: VersionId; code: string; name: string; path: string }[] = [
  { id: "cyberverse", code: "A", name: "Cyberverse", path: "/cyberverse" },
  { id: "digital-frontier", code: "B", name: "Digital Frontier", path: "/digital-frontier" },
];

/**
 * Review-only control for comparing the design directions. Deliberately
 * neutral so it doesn't bias either design system.
 */
export function VersionSwitcher({ current }: { current: VersionId }) {
  const [open, setOpen] = useState(false);
  const active = versions.find((v) => v.id === current)!;

  return (
    <nav className={`vs ${open ? "vs--open" : ""}`} aria-label="Design versions">
      <button
        type="button"
        className="vs__toggle"
        aria-expanded={open}
        aria-controls="vs-panel"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="vs__dot" aria-hidden />
        <span className="vs__toggle-label">
          Design {active.code}
          <span className="vs__toggle-sub"> · Switch</span>
        </span>
      </button>
      <div className="vs__panel" id="vs-panel">
        <Link className="vs__item vs__item--all" to="/design-preview" onClick={() => setOpen(false)}>
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
            <rect x="1" y="1" width="6" height="6" rx="1" fill="currentColor" />
            <rect x="9" y="1" width="6" height="6" rx="1" fill="currentColor" opacity=".5" />
            <rect x="1" y="9" width="6" height="6" rx="1" fill="currentColor" opacity=".5" />
            <rect x="9" y="9" width="6" height="6" rx="1" fill="currentColor" />
          </svg>
          <span>Compare</span>
        </Link>
        <Link className="vs__item vs__item--all" to="/" onClick={() => setOpen(false)}>
          <span className="vs__code">M</span>
          <span>Main site</span>
        </Link>
        <Link className="vs__item vs__item--all" to="/meridian" onClick={() => setOpen(false)}>
          <span className="vs__code">R</span>
          <span>The Meridian</span>
        </Link>
        {versions.map((v) => (
          <Link
            key={v.id}
            to={v.path}
            className={`vs__item ${v.id === current ? "is-active" : ""}`}
            aria-current={v.id === current ? "page" : undefined}
            onClick={() => setOpen(false)}
          >
            <span className="vs__code">{v.code}</span>
            <span>{v.name}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
