import { useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router";
import { event } from "../shared/content/event";
import { crew } from "../shared/content/crew";
import { joinPage } from "../shared/content/site";
import { useFontStylesheet, useIsPhone } from "../shared/hooks";
import { MobileAccordion } from "../shared/components/MobileAccordion";
import { goTo } from "../shared/scroll";
import { seeded } from "../shared/three/random";
import { startRegistration } from "../shared/registration/start";
import { Footer, SkylineFallback, Wordmark } from "../city/sections/Chrome";
import { Button } from "../shared/ui/Button";
import { CrewForm } from "../city/sections/Crew";
import { Organizers } from "../city/sections/People";
import "../city/city.css";
import "../rules/rules.css";
import "../travel/travel.css";
import "./join.css";
import "../mobile.css";

/*
 * /join — volunteer or join the core team. The two paths in full (what it takes, what you get,
 * the teams), a side-by-side comparison, how applying works, the application and the FAQ.
 * Copy: src/shared/content/crew.ts. The home page only links here.
 */

const FONTS =
  "https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=JetBrains+Mono:wght@400;500&family=Onest:wght@400;500;600&display=swap";

const pad = (n: number) => String(n).padStart(2, "0");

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

/* ---------- The tower: every lit window is someone keeping the city running. ------------------ */
const COLS = 7;
const ROWS = 15;
function Tower() {
  const windows = useMemo(() => {
    const rnd = seeded(29);
    return Array.from({ length: COLS * ROWS }, (_, i) => {
      const r = rnd();
      // A few violet (core team), more cyan (volunteers), the rest still dark.
      const kind = r < 0.1 ? "core" : r < 0.36 ? "vol" : "off";
      return { x: i % COLS, y: Math.floor(i / COLS), kind, d: rnd() };
    });
  }, []);
  return (
    <figure className="cy-join-tower" aria-hidden>
      <svg viewBox="0 0 300 520" focusable="false">
        <defs>
          <linearGradient id="cy-join-face" x1="0" x2="1">
            <stop offset="0" stopColor="#101650" />
            <stop offset="1" stopColor="#090c30" />
          </linearGradient>
        </defs>
        <path className="cy-join-tower__mast" d="M150 0 V44" />
        <path d="M96 44 H204 L222 70 V520 H78 V70 Z" fill="url(#cy-join-face)" stroke="rgba(140,190,255,0.22)" />
        {windows.map((w, i) => (
          <rect
            key={i}
            className={`cy-join-tower__win is-${w.kind}`}
            x={92 + w.x * 17.4}
            y={86 + w.y * 28.6}
            width={10}
            height={16}
            style={{ "--d": w.d.toFixed(3) } as React.CSSProperties}
          />
        ))}
      </svg>
      <figcaption className="cy-join-tower__key">
        <span className="is-core">Core committee</span>
        <span className="is-vol">Volunteers</span>
      </figcaption>
    </figure>
  );
}

export default function JoinPage() {
  useFontStylesheet(FONTS);
  const phone = useIsPhone();
  const navigate = useNavigate();
  const register = () => startRegistration(() => navigate("/#register"));

  useEffect(() => {
    document.title = joinPage.title;
  }, []);

  return (
    <div className="cy cy-rules cy-travel cy-join">
      <header className="cy-nav is-scrolled cy-rules-bar">
        <Link to="/" className="cy-nav__brand" aria-label={`${event.name} home`}>
          <Wordmark />
        </Link>
        <nav className="cy-nav__links" aria-label="This page">
          <Jump to="paths">The two paths</Jump>
          <Jump to="apply">Apply</Jump>
          <Jump to="faq">FAQ</Jump>
        </nav>
        <Link to="/" className="cy-rules-bar__back">
          <span aria-hidden>←</span> The city
        </Link>
        <Button
          href="#apply"
          variant="primary"
          size="sm"
          className="cy-rules-bar__cta"
          onClick={(e) => {
            e.preventDefault();
            goTo("apply");
          }}
        >
          Apply
        </Button>
      </header>

      <main>
        <section id="top" className="cy-rules-hero cy-travel-hero" aria-labelledby="cy-join-title">
          <div className="cy-rules-hero__sky" aria-hidden>
            <SkylineFallback />
          </div>
          <div className="cy-wrap cy-travel-hero__grid">
            <div className="cy-rules-hero__inner">
              <p className="cy-label cy-plate">
                {event.name} · {crew.kicker}
              </p>
              <h1 id="cy-join-title" className="cy-rules-hero__title cy-travel-hero__title">
                <span>{crew.pageTitle[0]}</span>
                <span className="cy-rules-hero__outline">{crew.pageTitle[1]}</span>
              </h1>
              <p className="cy-lead">{crew.lead}</p>
              <ul className="cy-join-rewards">
                {crew.paths.map((p) => (
                  <li key={p.id} className={`is-${p.id}`}>
                    <span className="cy-label">{p.name}</span>
                    <strong>{p.reward}</strong>
                  </li>
                ))}
              </ul>
              <div className="cy-travel-hero__actions">
                <Button
                  href="#apply"
                  variant="primary"
                  onClick={(e) => {
                    e.preventDefault();
                    goTo("apply");
                  }}
                >
                  Apply now
                </Button>
              </div>
            </div>
            <Tower />
          </div>
        </section>

        <section id="paths" className="cy-join-paths" aria-labelledby="cy-join-paths-title">
          <div className="cy-wrap">
            <p className="cy-label cy-plate">The two paths</p>
            <h2 id="cy-join-paths-title" className="cy-h2">
              Core committee or volunteer
            </h2>
            <div className="cy-join-paths__grid">
              {crew.paths.map((p) => (
                <article key={p.id} id={p.id === "core" ? "core-team" : "volunteer"} className={`cy-join-path is-${p.id}`} aria-labelledby={`cy-join-${p.id}`}>
                  <header>
                    <h3 id={`cy-join-${p.id}`} className="cy-join-path__name">
                      {p.name}
                    </h3>
                    <p className="cy-join-path__reward">{p.reward}</p>
                    <p className="cy-join-path__summary">{p.summary}</p>
                  </header>
                  <div className="cy-join-path__cols">
                    <div>
                      <h4 className="cy-label">What it takes</h4>
                      <ul className="cy-path__list">
                        {p.commitment.map((c) => (
                          <li key={c}>{c}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="cy-label">What you get</h4>
                      <ul className="cy-path__list">
                        {p.gets.map((c) => (
                          <li key={c}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <h4 className="cy-label cy-join-path__teams-label">{p.id === "core" ? "Teams" : "Where you can help"}</h4>
                  <ul className="cy-join-teams">
                    {p.teams.map((t) => (
                      <li key={t.id}>
                        <strong>{t.title}</strong>
                        <span>{t.body}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>

            <div className="cy-join-compare" id="compare">
              <h2 className="cy-label">Side by side</h2>
              <table>
                <caption className="sr-only">Core team and volunteer roles at {event.name}, compared</caption>
                <thead>
                  <tr>
                    <td />
                    <th scope="col" className="is-core">
                      Core committee
                    </th>
                    <th scope="col" className="is-volunteer">
                      Volunteer
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {crew.compare.map((c) => (
                    <tr key={c.label}>
                      <th scope="row">{c.label}</th>
                      <td>{c.core}</td>
                      <td>{c.volunteer}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="cy-join-rule">{crew.rule}</p>
            </div>
          </div>
        </section>

        <section id="apply" className="cy-travel-signup cy-join-apply" aria-labelledby="cy-join-apply-title">
          <div className="cy-wrap cy-travel-signup__grid">
            <div className="cy-travel-how">
              <p className="cy-label cy-plate">How it works</p>
              <h2 id="cy-join-apply-title" className="cy-h2">
                Three steps in
              </h2>
              <ol className="cy-travel-steps">
                {crew.steps.map((s, i) => (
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
            </div>
            <div className="cy-panel cy-join-apply__panel">
              <CrewForm />
            </div>
          </div>
        </section>

        <Organizers />

        <section id="faq" className="cy-travel-know" aria-labelledby="cy-join-faq-title">
          <div className="cy-wrap">
            <p className="cy-label cy-plate">FAQ</p>
            <h2 id="cy-join-faq-title" className="cy-h2">
              Before you apply
            </h2>
            {phone ? (
              <MobileAccordion items={crew.faqs.map((f) => ({ q: f.q, a: f.a }))} idPrefix="join-faq" />
            ) : (
              <ul className="cy-travel-facts">
                {crew.faqs.map((f) => (
                  <li key={f.q}>
                    <h3>{f.q}</h3>
                    <p>{f.a}</p>
                  </li>
                ))}
              </ul>
            )}
            <div className="cy-rules-end">
              <p>Rather build than run it? Registration closes on {event.registrationDeadline}.</p>
              <Button variant="primary" onClick={register}>
                Register for {event.name}
              </Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
