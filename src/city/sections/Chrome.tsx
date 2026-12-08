import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { event } from "../../shared/content/event";
import { business, phoneHref, policies } from "../../shared/content/policies";
import { useScrolled } from "../../shared/hooks";
import { seeded } from "../../shared/three/random";
import { goTo, lockScroll } from "../../shared/scroll";
import { startRegistration } from "../../shared/registration/tally";
import { watchSpiral } from "../../shared/loader/gate";

const NAV = [
  { id: "intro", label: "Event" },
  { id: "tracks", label: "Tracks" },
  { id: "timeline", label: "Timeline" },
  { id: "rewards", label: "Rewards" },
  { id: "evaluation", label: "Judging" },
  { id: "judges", label: "Judges" },
  { id: "organizers", label: "Organizers" },
  { id: "sponsor", label: "Sponsor" },
  { id: "join", label: "Join" },
  { id: "faq", label: "FAQ" },
];

export function Arrow() {
  return (
    <svg className="cy-arrow" viewBox="0 0 20 12" width="18" height="11" aria-hidden>
      <path d="M0 6h18M13 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="cy-mark">
      {event.shortName}
      <i aria-hidden>·</i>
      <span>{event.edition}</span>
    </span>
  );
}

export function Nav({ active }: { active: string }) {
  const [open, setOpen] = useState(false);
  const scrolled = useScrolled(60);
  useEffect(() => {
    lockScroll(open);
    return () => lockScroll(false);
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
    <header className={`cy-nav ${scrolled ? "is-scrolled" : ""} ${open ? "is-open" : ""}`}>
      <a
        href="#top"
        className="cy-nav__brand"
        aria-label={`${event.name} — back to top`}
        onClick={(e) => {
          e.preventDefault();
          go("top");
        }}
      >
        <Wordmark />
      </a>
      <nav className="cy-nav__links" aria-label="Sections">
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
      <button type="button" className="cy-btn cy-btn--warm cy-nav__cta" onClick={register}>
        Register <Arrow />
      </button>
      <button type="button" className="cy-nav__menu" aria-expanded={open} aria-controls="cy-menu" onClick={() => setOpen((o) => !o)}>
        <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        <i aria-hidden />
        <i aria-hidden />
      </button>
      <div className="cy-menu" id="cy-menu" hidden={!open}>
        <ul>
          {NAV.map((l) => (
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
        <button type="button" className="cy-btn cy-btn--warm cy-btn--block" onClick={register}>
          Register for {event.name} <Arrow />
        </button>
      </div>
    </header>
  );
}

/** Dims the city behind editorial sections; the renderer pauses when it is fully covered. */
export function Curtain() {
  return <div className="cy-curtain" aria-hidden />;
}

/** Honest fallback when WebGL is unavailable: a flat skyline with the builder. */
export function SkylineFallback() {
  const rects = useMemo(() => {
    const rnd = seeded(7);
    const out: { x: number; w: number; h: number; o: number }[] = [];
    let x = 0;
    while (x < 1600) {
      const w = 30 + rnd() * 70;
      out.push({ x, w, h: 120 + Math.pow(rnd(), 1.8) * 520, o: 0.55 + rnd() * 0.45 });
      x += w + 4;
    }
    return out;
  }, []);
  return (
    <div className="cy-fallback" aria-hidden>
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="cyfb-sky" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#06071a" />
            <stop offset="1" stopColor="#3a2470" />
          </linearGradient>
        </defs>
        <rect width="1600" height="900" fill="url(#cyfb-sky)" />
        <circle cx="560" cy="300" r="120" fill="#cfe6ff" opacity="0.9" />
        {rects.map((r, i) => (
          <rect key={i} x={r.x} y={900 - r.h} width={r.w} height={r.h} fill="#0e1440" opacity={r.o} />
        ))}
        <rect x="1060" y="830" width="420" height="70" fill="#070920" />
        <g transform="translate(1180 790)">
          <rect x="-5" y="0" width="10" height="26" rx="5" fill="#ff7a3c" />
          <circle cx="0" cy="-6" r="6" fill="#ff7a3c" />
          <rect x="-5" y="24" width="4" height="16" fill="#141631" />
          <rect x="1" y="24" width="4" height="16" fill="#141631" />
        </g>
      </svg>
    </div>
  );
}

export function Footer() {
  return (
    <footer id="footer" className="cy-footer">
      <div className="cy-wrap">
        <p className="cy-footer__mark" aria-hidden>
          {event.shortName}
        </p>
        <div className="cy-footer__grid">
          <div>
            <p className="cy-footer__tag">{event.tagline}</p>
            <p className="cy-label">
              {event.dateLabel} · {event.location.format} · {event.location.hub}
            </p>
            <p className="cy-footer__org">
              <span className="cy-label">Organised by</span>
              <strong>{event.organiser.legalName}</strong>
            </p>
            {/* Reopens the loader's ζ(½ + it) spiral, full-screen and endless. */}
            <button type="button" className="cy-footer__zeta" onClick={watchSpiral}>
              <span className="cy-footer__zeta-glyph" aria-hidden>
                ζ
              </span>
              <span>
                Watch the zeta spiral <span aria-hidden>∞</span>
              </span>
            </button>
          </div>
          <div>
            <span className="cy-label">Contact</span>
            <a href={`mailto:${event.contactEmail}`}>{event.contactEmail}</a>
            {business.phone && <a href={phoneHref()}>{business.phone}</a>}
            {event.community.href && (
              <a href={event.community.href} target="_blank" rel="noopener noreferrer">
                Join the {event.community.label}
              </a>
            )}
            <a
              href="#sponsor"
              onClick={(e) => {
                e.preventDefault();
                goTo("sponsor");
              }}
            >
              Become a sponsor
            </a>
            <a
              href="#join"
              onClick={(e) => {
                e.preventDefault();
                goTo("join");
              }}
            >
              Volunteer or join the core team
            </a>
          </div>
          <div>
            <span className="cy-label">Before you build</span>
            <ul>
              <li>
                <Link to="/guidelines">Guidelines</Link>
              </li>
              <li>
                <Link to="/code-of-conduct">Code of conduct</Link>
              </li>
              <li>
                <Link to="/travel">Travel together</Link>
              </li>
              <li>
                <Link to="/join">Join the team</Link>
              </li>
            </ul>
          </div>
          {event.socials.length > 0 && (
            <div>
              <span className="cy-label">Follow</span>
              <ul>
                {event.socials.map((s) => (
                  <li key={s.label}>
                    <a href={s.href}>{s.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <span className="cy-label">Earlier explorations</span>
            <ul>
              <li>
                <Link to="/meridian">The Meridian</Link>
              </li>
              <li>
                <Link to="/cyberverse">Cyberverse (v1)</Link>
              </li>
              <li>
                <Link to="/digital-frontier">Digital Frontier</Link>
              </li>
              <li>
                <Link to="/design-preview">Compare directions</Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="cy-footer__base">
          <span>© {event.name}</span>
          <nav className="cy-footer__legal" aria-label="Policies">
            {policies.map((p) => (
              <Link key={p.id} to={p.path}>
                {p.title}
              </Link>
            ))}
          </nav>
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              goTo("top");
            }}
          >
            Back to the rooftop ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
