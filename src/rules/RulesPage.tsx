import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { event } from "../shared/content/event";
import { conduct, conductSections, guidelines, rulesUpdated, type Rule } from "../shared/content/rules";
import { useFontStylesheet } from "../shared/hooks";
import { goTo } from "../shared/scroll";
import { startRegistration } from "../shared/registration/start";
import { Arrow, Footer, SkylineFallback, Wordmark } from "../city/sections/Chrome";
import { Button } from "../shared/ui/Button";
import "../city/city.css";
import "./rules.css";
import "../mobile.css";

const FONTS =
  "https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=JetBrains+Mono:wght@400;500&family=Onest:wght@400;500;600&display=swap";

const pad = (n: number) => String(n).padStart(2, "0");
const groupId = (id: string) => `g-${id}`;
const TRACKED = [...guidelines.map((g) => groupId(g.id)), ...conductSections.map((s) => s.id)];

/** In-page jump that keeps the URL shareable and moves focus for keyboard users. */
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

function RuleList({ rules, start = 1 }: { rules: Rule[]; start?: number }) {
  return (
    <ol className="cy-rules-list">
      {rules.map((r, i) => (
        <li key={r.title}>
          <span className="cy-rules-list__num" aria-hidden>
            {pad(start + i)}
          </span>
          <div>
            <h4>{r.title}</h4>
            <p>{r.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function useActiveGroup() {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const els = TRACKED.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-25% 0px -65% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return active;
}

export default function RulesPage() {
  useFontStylesheet(FONTS);
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();
  const active = useActiveGroup();
  const register = () => startRegistration(() => navigate("/#register"));

  useEffect(() => {
    document.title = `Guidelines & Code of Conduct · ${event.name}`;
  }, []);

  // /code-of-conduct is the same page, opened at the code of conduct.
  useEffect(() => {
    if (hash || pathname !== "/code-of-conduct") return;
    const raf = requestAnimationFrame(() => document.getElementById("conduct")?.scrollIntoView({ block: "start" }));
    return () => cancelAnimationFrame(raf);
  }, [pathname, hash]);

  return (
    <div className="cy cy-rules">
      <header className="cy-nav is-scrolled cy-rules-bar">
        <Link to="/" className="cy-nav__brand" aria-label={`${event.name} home`}>
          <Wordmark />
        </Link>
        <nav className="cy-nav__links" aria-label="This page">
          <Jump to="guidelines">Guidelines</Jump>
          <Jump to="conduct">Code of conduct</Jump>
          <Jump to="report">Report a concern</Jump>
        </nav>
        <Link to="/" className="cy-rules-bar__back">
          <span aria-hidden>←</span> The city
        </Link>
        <Button variant="primary" size="sm" className="cy-rules-bar__cta" onClick={register}>
          Register
        </Button>
      </header>

      <main>
        <section id="top" className="cy-rules-hero" aria-labelledby="cy-rules-title">
          <div className="cy-rules-hero__sky" aria-hidden>
            <SkylineFallback />
          </div>
          <div className="cy-wrap cy-rules-hero__inner">
            <p className="cy-label cy-plate">Guidelines · Code of conduct</p>
            <h1 id="cy-rules-title" className="cy-rules-hero__title">
              <span>Build hard.</span>
              <span className="cy-rules-hero__outline">Play fair.</span>
            </h1>
            <p className="cy-lead">
              Everyone at {event.name} agrees to two things: guidelines that keep the competition fair, and a code of conduct that keeps the event
              safe for everyone. Read both before you register.
            </p>
            <p className="cy-label cy-rules-hero__meta">
              Applies to everyone at {event.name} · Last updated <time dateTime={rulesUpdated.iso}>{rulesUpdated.label}</time>
            </p>
            <nav className="cy-rules-doors" aria-label="Documents">
              <Jump to="guidelines" className="cy-rules-door">
                <span className="cy-rules-door__code">01</span>
                <span className="cy-rules-door__title">Guidelines</span>
                <span className="cy-rules-door__desc">Eligibility, teams, building, submitting and judging.</span>
                <Arrow />
              </Jump>
              <Jump to="conduct" className="cy-rules-door">
                <span className="cy-rules-door__code">02</span>
                <span className="cy-rules-door__title">Code of conduct</span>
                <span className="cy-rules-door__desc">How we treat each other, and how to report a problem.</span>
                <Arrow />
              </Jump>
            </nav>
          </div>
        </section>

        <div className="cy-wrap cy-rules-body">
          <aside className="cy-rules-toc">
            <nav aria-label="On this page">
              <p className="cy-label">01 · Guidelines</p>
              <ul>
                {guidelines.map((g, i) => (
                  <li key={g.id}>
                    <Jump to={groupId(g.id)} className={active === groupId(g.id) ? "is-active" : undefined}>
                      <span aria-hidden>G{pad(i + 1)}</span>
                      {g.title}
                    </Jump>
                  </li>
                ))}
              </ul>
              <p className="cy-label">02 · Code of conduct</p>
              <ul>
                {conductSections.map((s, i) => (
                  <li key={s.id}>
                    <Jump to={s.id} className={active === s.id ? "is-active" : undefined}>
                      <span aria-hidden>C{pad(i + 1)}</span>
                      {s.title}
                    </Jump>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          <div className="cy-rules-docs">
            <section id="guidelines" className="cy-rules-doc" aria-labelledby="cy-guidelines-title">
              <header className="cy-rules-doc__head">
                <span className="cy-rules-doc__code" aria-hidden>
                  01
                </span>
                <h2 id="cy-guidelines-title" className="cy-h2">
                  Guidelines
                </h2>
                <p className="cy-lead">
                  How {event.name} works: who can take part, how teams form, and what counts when the {event.durationHours}-hour clock stops.
                </p>
              </header>

              {guidelines.map((g, i) => (
                <section key={g.id} id={groupId(g.id)} className="cy-rules-group" aria-labelledby={`${groupId(g.id)}-t`}>
                  <h3 id={`${groupId(g.id)}-t`} className="cy-rules-group__title">
                    <span className="cy-label">G{pad(i + 1)}</span>
                    {g.title}
                  </h3>
                  <RuleList rules={g.rules} />
                </section>
              ))}
            </section>

            <section id="conduct" className="cy-rules-doc" aria-labelledby="cy-conduct-title">
              <header className="cy-rules-doc__head">
                <span className="cy-rules-doc__code" aria-hidden>
                  02
                </span>
                <h2 id="cy-conduct-title" className="cy-h2">
                  Code of conduct
                </h2>
              </header>

              <blockquote className="cy-rules-pledge">
                <p>{conduct.pledge}</p>
              </blockquote>
              <p className="cy-rules-commit">{conduct.commitment}</p>

              <section id="conduct-scope" className="cy-rules-group" aria-labelledby="conduct-scope-t">
                <h3 id="conduct-scope-t" className="cy-rules-group__title">
                  <span className="cy-label">C01</span>
                  Where it applies
                </h3>
                <p className="cy-rules-prose">{conduct.scope}</p>
              </section>

              <section id="conduct-expected" className="cy-rules-group" aria-labelledby="conduct-expected-t">
                <h3 id="conduct-expected-t" className="cy-rules-group__title">
                  <span className="cy-label">C02</span>
                  What we expect
                </h3>
                <RuleList rules={conduct.expected} />
              </section>

              <section id="conduct-unacceptable" className="cy-rules-group" aria-labelledby="conduct-unacceptable-t">
                <h3 id="conduct-unacceptable-t" className="cy-rules-group__title">
                  <span className="cy-label">C03</span>
                  Not tolerated
                </h3>
                <ul className="cy-rules-nots">
                  {conduct.unacceptable.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>

              <section id="conduct-consequences" className="cy-rules-group" aria-labelledby="conduct-consequences-t">
                <h3 id="conduct-consequences-t" className="cy-rules-group__title">
                  <span className="cy-label">C04</span>
                  If someone breaks it
                </h3>
                <ol className="cy-rules-steps">
                  {conduct.consequences.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ol>
              </section>

              <section id="report" className="cy-panel cy-rules-report" aria-labelledby="report-t">
                <p className="cy-label cy-plate">C05 · Report a concern</p>
                <h3 id="report-t" className="cy-rules-report__title">
                  Tell an organiser, or write to us.
                </h3>
                <p className="cy-rules-report__body">{conduct.report.body}</p>
                <a className="cy-rules-report__mail" href={`mailto:${event.contactEmail}?subject=${encodeURIComponent(`${event.name}: code of conduct report`)}`}>
                  {event.contactEmail}
                </a>
                <p className="cy-rules-report__body">{conduct.report.promise}</p>
                <p className="cy-rules-report__sos">
                  <span className="cy-label">Emergency</span>
                  <span>
                    Call <a href={`tel:${conduct.report.emergency.number}`}>{conduct.report.emergency.number}</a> first, {conduct.report.emergency.label}.
                  </span>
                </p>
              </section>
            </section>

            <div className="cy-rules-end">
              <p>
                By registering for {event.name}, you agree to these guidelines and this code of conduct.
              </p>
              <Button variant="primary" onClick={register}>
                Register for {event.name}
              </Button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
