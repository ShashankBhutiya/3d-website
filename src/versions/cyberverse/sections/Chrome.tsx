import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { event, navLinks } from "../../../shared/content/event";
import { useBodyLock, useScrolled } from "../../../shared/hooks";
import { scrollToId } from "../../../shared/components/utils";
import { startRegistration } from "../../../shared/registration/start";
import { Button } from "../../../shared/ui/Button";
import { CV_SECTIONS } from "../scene/CyberScene";

const SECTION_LABELS: Record<string, string> = {
  top: "Entry",
  about: "Mission",
  tracks: "Tracks",
  manifesto: "Signal",
  schedule: "Timeline",
  prizes: "Rewards",
  judges: "Judges",
  partners: "Partners",
  faq: "Intel",
  register: "Register",
};

export function CvLogo() {
  return (
    <span className="cv-logo">
      <svg viewBox="0 0 28 28" width="26" height="26" aria-hidden>
        <path d="M14 2 25 8.5v11L14 26 3 19.5v-11Z" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M14 7v14M8.5 10.2 14 14l5.5-3.8" fill="none" stroke="var(--cv-magenta)" strokeWidth="1.6" />
      </svg>
      <span>
        {event.shortName}
        <em>//{event.edition}</em>
      </span>
    </span>
  );
}

export function CvNav({ active }: { active: string }) {
  const [open, setOpen] = useState(false);
  const scrolled = useScrolled(40);
  useBodyLock(open);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 861px)");
    const onWiden = () => {
      if (desktop.matches) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onWiden);
    return () => {
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onWiden);
    };
  }, [open]);
  const go = (id: string) => {
    setOpen(false);
    scrollToId(id);
  };
  const register = () => {
    setOpen(false);
    startRegistration(() => scrollToId("register"));
  };
  return (
    <header className={`cv-nav ${open ? "is-open" : ""} ${scrolled ? "is-scrolled" : ""}`}>
      <a
        href="#top"
        className="cv-nav__brand"
        onClick={(e) => {
          e.preventDefault();
          go("top");
        }}
        aria-label={`${event.name} home`}
      >
        <CvLogo />
      </a>
      <nav className="cv-nav__links" aria-label="Sections">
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
      <Button variant="primary" size="sm" className="cv-nav__cta" onClick={register}>
        Register
      </Button>
      <button
        type="button"
        className="cv-nav__burger"
        aria-expanded={open}
        aria-controls="cv-mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((o) => !o)}
      >
        <span />
        <span />
      </button>
      {open &&
        createPortal(
          <>
            <div className="cv-menu-backdrop" onClick={() => setOpen(false)} aria-hidden="true" />
            <div className="cv-menu" id="cv-mobile-menu" role="dialog" aria-label="Site menu">
              <ul>
                {navLinks.map((l, i) => (
                  <li key={l.id}>
                    <a
                      href={`#${l.id}`}
                      className={active === l.id ? "is-active" : undefined}
                      aria-current={active === l.id ? "true" : undefined}
                      onClick={(e) => {
                        e.preventDefault();
                        go(l.id);
                      }}
                    >
                      <span className="cv-mono">0{i + 1}</span>
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
              <Button variant="primary" block onClick={register}>
                Register for {event.name}
              </Button>
            </div>
          </>,
          document.body,
        )}
    </header>
  );
}

/** Fixed HUD frame: tells you which sector of the page you're in. */
export function CvHud({ active }: { active: string }) {
  const index = Math.max(0, CV_SECTIONS.indexOf(active as (typeof CV_SECTIONS)[number]));
  return (
    <div className="cv-hud" aria-hidden>
      <span className="cv-hud__corner cv-hud__corner--tl" />
      <span className="cv-hud__corner cv-hud__corner--tr" />
      <span className="cv-hud__corner cv-hud__corner--bl" />
      <span className="cv-hud__corner cv-hud__corner--br" />
      <div className="cv-hud__sector">
        <span>Sector {String(index + 1).padStart(2, "0")}</span>
        <strong>{SECTION_LABELS[active] ?? ""}</strong>
      </div>
      <ol className="cv-hud__rail">
        {CV_SECTIONS.map((id, i) => (
          <li key={id} className={i === index ? "is-active" : i < index ? "is-past" : undefined} />
        ))}
      </ol>
      <div className="cv-hud__coords">
        <span>{event.coordinates}</span>
        <span className="cv-hud__live">Live grid</span>
      </div>
    </div>
  );
}

export function CvLoader({ ready }: { ready: boolean }) {
  return (
    <div className={`cv-loader ${ready ? "is-done" : ""}`} role="status" aria-live="polite" aria-hidden={ready}>
      <div className="cv-loader__box">
        <CvLogo />
        <p className="cv-mono">{ready ? "Grid online" : "Booting the city grid"}</p>
        <span className="cv-loader__bar">
          <span />
        </span>
      </div>
    </div>
  );
}

export function CvFooter() {
  return (
    <footer className="cv-footer">
      <div className="cv-container cv-footer__grid">
        <div>
          <CvLogo />
          <p className="cv-footer__tag">{event.tagline}</p>
        </div>
        <div>
          <h3 className="cv-label">Contact</h3>
          <a href={`mailto:${event.contactEmail}`}>{event.contactEmail}</a>
          <p>{event.location.hub} · {event.location.venue}</p>
        </div>
        {event.socials.length > 0 && (
          <div>
            <h3 className="cv-label">Follow</h3>
            <ul className="cv-footer__social">
              {event.socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href}>{s.label}</a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <div className="cv-container cv-footer__base">
        <span>© {event.name}</span>
        <span className="cv-mono">All times IST · UTC+5:30</span>
        <span className="cv-footer__collab">In collaboration with <strong>Skillful × OSEN</strong></span>
      </div>
    </footer>
  );
}
