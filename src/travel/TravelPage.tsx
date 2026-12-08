import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { event, travel } from "../shared/content/event";
import { travelPage } from "../shared/content/site";
import { useFontStylesheet } from "../shared/hooks";
import { goTo } from "../shared/scroll";
import { startRegistration, tallyIdFrom } from "../shared/registration/tally";
import { Arrow, Footer, SkylineFallback, Wordmark } from "../city/sections/Chrome";
import "../city/city.css";
import "../rules/rules.css";
import "./travel.css";

/*
 * /travel — "Travel together". Yugma's only travel offer: put participants from the same city in
 * touch so they can plan the trip as a group. Sign-ups go through a separate Tally form, embedded
 * inline (travel.tallyUrl). Until that link exists, the page offers email instead.
 */

const FONTS =
  "https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=JetBrains+Mono:wght@400;500&family=Onest:wght@400;500;600&display=swap";

const TALLY_EMBED_JS = "https://tally.so/widgets/embed.js";
const FORM_ID = tallyIdFrom(travel.tallyUrl);

const pad = (n: number) => String(n).padStart(2, "0");

declare global {
  interface Window {
    Tally?: { loadEmbeds: () => void };
  }
}

/** In-page jump that keeps the URL shareable. */
function Jump({ to, className, children }: { to: string; className?: string; children: React.ReactNode }) {
  return (
    <a
      href={`#${to}`}
      className={className}
      onClick={(e) => {
        e.preventDefault();
        goTo(to);
      }}
    >
      {children}
    </a>
  );
}

/* ---------- Route map: lines from every direction meeting at Indore. No origin cities are named. ---- */
const C = { x: 260, y: 262 };
const ROUTES = Array.from({ length: 9 }, (_, i) => {
  const a = (i / 9) * Math.PI * 2 + 0.42;
  const r = 236 + (i % 3) * 22;
  const sx = C.x + Math.cos(a) * r;
  const sy = C.y + Math.sin(a) * r;
  // Bow each route a little, alternating sides, so they read as journeys rather than spokes.
  const bow = (i % 2 ? 1 : -1) * (34 + (i % 4) * 9);
  const mx = (sx + C.x) / 2 - Math.sin(a) * bow;
  const my = (sy + C.y) / 2 + Math.cos(a) * bow;
  return { d: `M${sx.toFixed(1)} ${sy.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${C.x} ${C.y}`, sx, sy };
});

function RouteMap() {
  return (
    <svg className="cy-travel-map" viewBox="0 0 520 520" aria-hidden focusable="false">
      <defs>
        <radialGradient id="cy-travel-glow">
          <stop offset="0" stopColor="#3be8f7" stopOpacity="0.32" />
          <stop offset="1" stopColor="#3be8f7" stopOpacity="0" />
        </radialGradient>
      </defs>
      {[70, 140, 210].map((r) => (
        <circle key={r} className="cy-travel-map__ring" cx={C.x} cy={C.y} r={r} />
      ))}
      <circle cx={C.x} cy={C.y} r={120} fill="url(#cy-travel-glow)" />
      {ROUTES.map((r, i) => (
        <g key={i} style={{ "--i": i } as React.CSSProperties}>
          <path className={`cy-travel-map__route ${i % 3 === 1 ? "is-violet" : ""}`} d={r.d} pathLength={1} />
          <path className="cy-travel-map__flow" d={r.d} pathLength={100} />
          <circle className="cy-travel-map__origin" cx={r.sx} cy={r.sy} r={3.5} />
        </g>
      ))}
      <circle className="cy-travel-map__pulse" cx={C.x} cy={C.y} r={9} />
      <circle className="cy-travel-map__hub" cx={C.x} cy={C.y} r={6} />
      <text className="cy-travel-map__name" x={C.x + 18} y={C.y - 8}>
        {event.location.city.toUpperCase()}
      </text>
      <text className="cy-travel-map__coords" x={C.x + 18} y={C.y + 12}>
        {event.coordinates}
      </text>
    </svg>
  );
}

/* ---------- Sign-up ------------------------------------------------------------------------- */

/** The travel Tally form, inline. Tally's embed script sizes it to its content; without it, a fixed height. */
function TravelForm({ id }: { id: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const load = () => {
      if (window.Tally) window.Tally.loadEmbeds();
      else if (frame.current && !frame.current.src) frame.current.src = frame.current.dataset.tallySrc ?? "";
    };
    if (window.Tally) {
      load();
      return;
    }
    let script = document.querySelector<HTMLScriptElement>(`script[src="${TALLY_EMBED_JS}"]`);
    if (!script) {
      script = document.createElement("script");
      script.src = TALLY_EMBED_JS;
      script.async = true;
      document.body.appendChild(script);
    }
    script.addEventListener("load", load);
    script.addEventListener("error", load);
    // If the script never answers, show the form anyway.
    const t = window.setTimeout(load, 4000);
    return () => {
      script.removeEventListener("load", load);
      script.removeEventListener("error", load);
      window.clearTimeout(t);
    };
  }, []);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== "https://tally.so" || typeof e.data !== "string" || !e.data.includes("Tally.FormSubmitted")) return;
      if (frame.current && e.source === frame.current.contentWindow) setDone(true);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return (
    <div className="cy-travel-form">
      {done && (
        <p className="cy-travel-form__done" role="status">
          You're signed up. We'll introduce you to others travelling from your city.
        </p>
      )}
      <div className="cy-travel-form__card">
        <iframe
          ref={frame}
          data-tally-src={`https://tally.so/embed/${id}?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1`}
          loading="lazy"
          width="100%"
          height="560"
          title={`${event.name} travel together sign-up form`}
        />
      </div>
      <p className="cy-travel-form__alt">
        Trouble with the form?{" "}
        <a href={`https://tally.so/r/${id}`} target="_blank" rel="noopener noreferrer">
          Open it in a new tab
        </a>
      </p>
    </div>
  );
}

const MAIL_HREF = `mailto:${event.contactEmail}?subject=${encodeURIComponent(`${event.name}: travel together`)}&body=${encodeURIComponent(
  [
    "Hi Yugma team,",
    "",
    `I'd like to find a travel group for ${event.name}.`,
    "",
    "Name: ",
    "City I'm travelling from: ",
    "Phone / WhatsApp: ",
    "Registered for Yugma yet (yes / not yet): ",
    "",
  ].join("\n"),
)}`;

/** Before the travel form exists: say so, and take sign-ups by email meanwhile. */
function FormSoon() {
  return (
    <div className="cy-panel cy-travel-soon">
      <p className="cy-label cy-plate">Sign-up form</p>
      <h3 className="cy-travel-soon__title">Opens shortly</h3>
      <p className="cy-travel-soon__body">
        The sign-up form isn't open yet. Until it is, email us your name, the city you're travelling from and a phone number, and we'll add you to
        your city's list.
      </p>
      <a className="cy-btn cy-btn--cool cy-btn--lg" href={MAIL_HREF}>
        Email us your city <Arrow />
      </a>
      <p className="cy-travel-soon__fine">
        Opens your email app, addressed to <a href={`mailto:${event.contactEmail}`}>{event.contactEmail}</a>.
      </p>
    </div>
  );
}

export default function TravelPage() {
  useFontStylesheet(FONTS);
  const navigate = useNavigate();
  const register = () => startRegistration(() => navigate("/#register"));

  useEffect(() => {
    document.title = travelPage.title;
  }, []);

  return (
    <div className="cy cy-rules cy-travel">
      <header className="cy-nav is-scrolled cy-rules-bar">
        <Link to="/" className="cy-nav__brand" aria-label={`${event.name} home`}>
          <Wordmark />
        </Link>
        <nav className="cy-nav__links" aria-label="This page">
          <Jump to="signup">Sign up</Jump>
          <Jump to="know">Good to know</Jump>
        </nav>
        <Link to="/" className="cy-rules-bar__back">
          <span aria-hidden>←</span> The city
        </Link>
        <button type="button" className="cy-btn cy-btn--warm cy-rules-bar__cta" onClick={register}>
          Register <Arrow />
        </button>
      </header>

      <main>
        <section id="top" className="cy-rules-hero cy-travel-hero" aria-labelledby="cy-travel-title">
          <div className="cy-rules-hero__sky" aria-hidden>
            <SkylineFallback />
          </div>
          <div className="cy-wrap cy-travel-hero__grid">
            <div className="cy-rules-hero__inner">
              <p className="cy-label cy-plate">
                {event.name} · {travel.kicker}
              </p>
              <h1 id="cy-travel-title" className="cy-rules-hero__title cy-travel-hero__title">
                <span>{travel.title[0]}</span>
                <span className="cy-rules-hero__outline">{travel.title[1]}</span>
              </h1>
              <p className="cy-lead">{travel.lead}</p>
              <div className="cy-travel-hero__actions">
                <Jump to="signup" className="cy-btn cy-btn--cool cy-btn--lg">
                  Find your travel group <Arrow />
                </Jump>
              </div>
              <p className="cy-label cy-rules-hero__meta">
                For builders travelling to {event.location.city} · {event.dateLabel}
              </p>
            </div>
            <RouteMap />
          </div>
        </section>

        <section id="signup" className="cy-travel-signup" aria-labelledby="cy-travel-how-title">
          <div className="cy-wrap cy-travel-signup__grid">
            <div className="cy-travel-how">
              <p className="cy-label cy-plate">How it works</p>
              <h2 id="cy-travel-how-title" className="cy-h2">
                From your city to {event.location.city}
              </h2>
              <ol className="cy-travel-steps">
                {travel.steps.map((s, i) => (
                  <li key={s.title}>
                    <span className="cy-travel-steps__no" aria-hidden>
                      {pad(i + 1)}
                    </span>
                    <div>
                      <h3>{s.title}</h3>
                      <p>{s.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
              {travel.groupNote && <p className="cy-travel-bonus">{travel.groupNote}</p>}
            </div>
            {FORM_ID ? <TravelForm id={FORM_ID} /> : <FormSoon />}
          </div>
        </section>

        <section id="know" className="cy-travel-know" aria-labelledby="cy-travel-know-title">
          <div className="cy-wrap">
            <p className="cy-label cy-plate">Good to know</p>
            <h2 id="cy-travel-know-title" className="cy-h2">
              What we do, and don't
            </h2>
            <ul className="cy-travel-facts">
              {travel.facts.map((f) => (
                <li key={f.title}>
                  <h3>{f.title}</h3>
                  <p>{f.body}</p>
                </li>
              ))}
            </ul>
            <div className="cy-rules-end">
              <p>Not registered yet? Registration closes on {event.registrationDeadline}.</p>
              <button type="button" className="cy-btn cy-btn--warm cy-btn--lg" onClick={register}>
                Register for {event.name} <Arrow />
              </button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
