import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router";
import { event } from "../../shared/content/event";
import { useScrolled } from "../../shared/hooks";
import { goTo, lockScroll } from "../scroll";
import { startRegistration } from "../../shared/registration/start";
import { Button } from "../../shared/ui/Button";

const NAV = [
  { id: "intro", label: "Event" },
  { id: "tracks", label: "Tracks" },
  { id: "timeline", label: "Timeline" },
  { id: "rewards", label: "Rewards" },
  { id: "judges", label: "Judges" },
  { id: "faq", label: "FAQ" },
] as const satisfies readonly { id: string; label: string }[];

/** The name parted by the meridian line, like the hero: Yug | ma. */
const BRAND = event.name.split(" ")[0];
const CUT = Math.ceil(BRAND.length / 2);

export function Wordmark() {
  return (
    <span className="mx-mark">
      <span className="mx-mark__name">
        {BRAND.slice(0, CUT)}
        <i aria-hidden />
        {BRAND.slice(CUT)}
      </span>
      <span className="mx-mark__yr">{event.edition}</span>
    </span>
  );
}

export function Nav({ active }: { active: string }) {
  const [open, setOpen] = useState(false);
  const scrolled = useScrolled(80);
  useEffect(() => {
    lockScroll(open);
    return () => lockScroll(false);
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 901px)");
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
    goTo(id);
  };
  const register = () => {
    setOpen(false);
    startRegistration(() => goTo("register"));
  };
  return (
    <header className={`mx-nav ${scrolled ? "is-scrolled" : ""} ${open ? "is-open" : ""}`}>
      <a
        href="#top"
        className="mx-nav__brand"
        aria-label={`${event.name} — back to top`}
        onClick={(e) => {
          e.preventDefault();
          go("top");
        }}
      >
        <Wordmark />
      </a>
      <nav className="mx-nav__links" aria-label="Sections">
        {NAV.map((l) => (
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
      <Button variant="primary" size="sm" className="mx-nav__cta" onClick={register}>
        Register
      </Button>
      <button
        type="button"
        className="mx-nav__menu"
        aria-expanded={open}
        aria-controls="mx-menu"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        <i aria-hidden />
        <i aria-hidden />
      </button>
      {open &&
        createPortal(
          <>
            <div className="mx-menu-backdrop" onClick={() => setOpen(false)} aria-hidden="true" />
            <div className="mx-menu" id="mx-menu" role="dialog" aria-label="Site menu">
              <ul>
                {NAV.map((l) => (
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
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
              <Button variant="primary" block onClick={register}>
                Register for {event.name}
              </Button>
              <p className="mx-label">
                {event.dateLabel} · {event.location.hub}
              </p>
            </div>
          </>,
          document.body,
        )}
    </header>
  );
}

export function Arrow() {
  return (
    <svg className="mx-arrow" viewBox="0 0 20 12" width="18" height="11" aria-hidden>
      <path d="M0 6h18M13 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

/** The meridian, carried down the whole page as the layout axis and a progress indicator. */
export function Rail() {
  return (
    <div className="mx-rail" aria-hidden>
      <span className="mx-rail__line" />
      <span className="mx-rail__pulse" />
    </div>
  );
}

/** The world recedes behind editorial pages and returns for the finale. */
export function Curtain() {
  return <div className="mx-curtain" aria-hidden />;
}

export function Loader({ ready }: { ready: boolean }) {
  return (
    <div className={`mx-loader ${ready ? "is-ready" : ""}`} role="status" aria-live="polite">
      <span className="mx-loader__half mx-loader__half--l" />
      <span className="mx-loader__half mx-loader__half--r" />
      <span className="mx-loader__line" />
      <span className="mx-loader__label">
        <span className="sr-only">{ready ? "Loaded" : "Loading"}</span>
        <span aria-hidden>{event.coordinates}</span>
      </span>
    </div>
  );
}

function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

const fmt = (d: Date, timeZone: string) =>
  d.toLocaleTimeString("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });

export function Footer() {
  const now = useClock();
  return (
    <footer id="footer" className="mx-footer">
      <p className="mx-footer__giant" aria-hidden>
        <span>{BRAND.slice(0, CUT)}</span>
        <span>{BRAND.slice(CUT)}</span>
      </p>
      <div className="mx-wrap mx-footer__grid">
        <div className="mx-footer__clocks">
          <div>
            <span className="mx-label">Prime meridian · UTC</span>
            <time className="mx-footer__time">{fmt(now, "UTC")}</time>
          </div>
          <div>
            <span className="mx-label">{event.location.hub} · IST</span>
            <time className="mx-footer__time">{fmt(now, "Asia/Kolkata")}</time>
          </div>
        </div>
        <div className="mx-footer__col">
          <span className="mx-label">Contact</span>
          <a href={`mailto:${event.contactEmail}`}>{event.contactEmail}</a>
        </div>
        {event.socials.length > 0 && (
          <div className="mx-footer__col">
            <span className="mx-label">Follow</span>
            <ul>
              {event.socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href}>{s.label}</a>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="mx-footer__col">
          <span className="mx-label">Earlier explorations</span>
          <ul>
            <li>
              <Link to="/cyberverse">Cyberverse</Link>
            </li>
            <li>
              <Link to="/digital-frontier">Digital Frontier</Link>
            </li>
            <li>
              <Link to="/design-preview">Compare directions</Link>
            </li>
          </ul>
        </div>
        <p className="mx-footer__collab">In collaboration with <strong>Skillful × OSEN</strong></p>
      </div>
      <div className="mx-wrap mx-footer__base">
        <span>© {event.name}</span>
        <span>
          {event.dateLabel} · {event.location.hub}
        </span>
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            goTo("top");
          }}
        >
          Back to the top ↑
        </a>
      </div>
    </footer>
  );
}
