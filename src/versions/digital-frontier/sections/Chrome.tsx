import { useState } from "react";
import { event, navLinks } from "../../../shared/content/event";
import { useBodyLock, useScrolled } from "../../../shared/hooks";
import { scrollToId } from "../../../shared/components/utils";
import { startRegistration } from "../../../shared/registration/tally";

export function DfWordmark({ compact = false }: { compact?: boolean }) {
  return (
    <span className={`df-wordmark ${compact ? "df-wordmark--compact" : ""}`}>
      <svg viewBox="0 0 32 32" width="22" height="22" aria-hidden>
        <circle cx="16" cy="16" r="12.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="16" cy="16" r="7" fill="none" stroke="var(--df-amber)" strokeWidth="1.4" />
        <path d="M16 1.5v29" stroke="currentColor" strokeWidth="1.1" />
      </svg>
      <span className="df-wordmark__name">{event.shortName}</span>
      <span className="df-wordmark__year">{event.edition}</span>
    </span>
  );
}

export function DfNav({ active }: { active: string }) {
  const [open, setOpen] = useState(false);
  const scrolled = useScrolled(60);
  useBodyLock(open);
  const go = (id: string) => {
    setOpen(false);
    scrollToId(id);
  };
  const register = () => {
    setOpen(false);
    startRegistration(() => scrollToId("register"));
  };
  return (
    <header className={`df-nav ${scrolled ? "is-scrolled" : ""} ${open ? "is-open" : ""}`}>
      <a
        href="#top"
        className="df-nav__brand"
        aria-label={`${event.name} home`}
        onClick={(e) => {
          e.preventDefault();
          go("top");
        }}
      >
        <DfWordmark />
      </a>
      <nav className="df-nav__links" aria-label="Sections">
        {navLinks.map((l) => (
          <a
            key={l.id}
            href={`#${l.id}`}
            className={active === l.id ? "is-active" : undefined}
            aria-current={active === l.id ? "true" : undefined}
            onClick={(e) => {
              e.preventDefault();
              go(l.id);
            }}
          >
            {l.label}
          </a>
        ))}
      </nav>
      <button type="button" className="df-btn df-btn--outline df-nav__cta" onClick={register}>
        Register
      </button>
      <button
        type="button"
        className="df-nav__menu-btn"
        aria-expanded={open}
        aria-controls="df-mobile-menu"
        onClick={() => setOpen((o) => !o)}
      >
        {open ? "Close" : "Menu"}
      </button>
      <div className="df-menu" id="df-mobile-menu" hidden={!open}>
        <ul>
          {navLinks.map((l) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  go(l.id);
                }}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <button type="button" className="df-btn df-btn--primary df-btn--block" onClick={register}>
          Claim your pass
        </button>
      </div>
    </header>
  );
}

/** Cinematic 2.39:1 letterbox — opens on load, retracts as you leave the hero. */
export function DfLetterbox() {
  return (
    <div className="df-letterbox" aria-hidden>
      <span className="df-letterbox__bar df-letterbox__bar--top" />
      <span className="df-letterbox__bar df-letterbox__bar--bottom" />
    </div>
  );
}

export function DfLoader({ ready }: { ready: boolean }) {
  return (
    <div className={`df-loader ${ready ? "is-done" : ""}`} role="status" aria-live="polite" aria-hidden={ready}>
      <div className="df-loader__inner">
        <DfWordmark />
        <span className="df-loader__line">
          <span />
        </span>
        <p>{ready ? "Ready" : "Raising the frontier"}</p>
      </div>
    </div>
  );
}

export function DfFooter() {
  return (
    <footer className="df-footer">
      <div className="df-container">
        <p className="df-footer__giant" aria-hidden>
          {event.shortName}
        </p>
        <div className="df-footer__grid">
          <div>
            <DfWordmark />
            <p className="df-footer__tag">{event.tagline}</p>
          </div>
          <div>
            <h3 className="df-micro">Contact</h3>
            <a href={`mailto:${event.contactEmail}`}>{event.contactEmail}</a>
          </div>
          <div>
            <h3 className="df-micro">Venue</h3>
            <p>
              {event.location.hub}
              <br />
              {event.location.venue}
            </p>
          </div>
          {event.socials.length > 0 && (
            <div>
              <h3 className="df-micro">Follow</h3>
              <ul className="df-footer__social">
                {event.socials.map((s) => (
                  <li key={s.label}>
                    <a href={s.href}>{s.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div className="df-footer__base">
          <span>© {event.name}</span>
          <span>{event.dateLabel} · All times IST</span>
          <span className="df-footer__collab">In collaboration with <strong>Skillful × OSEN</strong></span>
        </div>
      </div>
    </footer>
  );
}
