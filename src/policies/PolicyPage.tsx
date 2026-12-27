import { Fragment, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { event } from "../shared/content/event";
import {
  contactDetails,
  linkParts,
  policies,
  policiesApproved,
  policiesUpdated,
  policyByPath,
  terms,
  type Policy,
} from "../shared/content/policies";
import { useFontStylesheet } from "../shared/hooks";
import { goTo } from "../shared/scroll";
import { startRegistration } from "../shared/registration/start";
import { Footer, SkylineFallback, Wordmark } from "../city/sections/Chrome";
import { Button } from "../shared/ui/Button";
import "../city/city.css";
import "../rules/rules.css";
import "./policies.css";
import "../mobile.css";

const FONTS =
  "https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=JetBrains+Mono:wght@400;500&family=Onest:wght@400;500;600&display=swap";

const pad = (n: number) => String(n).padStart(2, "0");

/** Text with [label](href) links: site paths become router links, the rest plain anchors. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {linkParts(text).map((part, i) =>
        !("href" in part) ? (
          <Fragment key={i}>{part.text}</Fragment>
        ) : part.href.startsWith("/") ? (
          <Link key={i} to={part.href}>
            {part.text}
          </Link>
        ) : (
          <a key={i} href={part.href}>
            {part.text}
          </a>
        ),
      )}
    </>
  );
}

function useActiveSection(ids: string[]) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)), {
      rootMargin: "-25% 0px -65% 0px",
    });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids]);
  return active;
}

function ContactCard() {
  return (
    <section className="cy-panel cy-policy-card" aria-labelledby="cy-policy-card-t">
      <p className="cy-label cy-plate" id="cy-policy-card-t">
        Get in touch
      </p>
      <dl>
        {contactDetails().map((d) => (
          <div key={d.label}>
            <dt className="cy-label">{d.label}</dt>
            <dd className={d.missing ? "is-missing" : undefined}>{d.href ? <a href={d.href}>{d.value}</a> : d.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function PolicyDoc({ policy }: { policy: Policy }) {
  return (
    <article className="cy-rules-doc" aria-labelledby="cy-policy-title">
      {policy.id === "contact" && <ContactCard />}
      {policy.sections.map((s, i) => (
        <section key={s.id} id={s.id} className="cy-rules-group" aria-labelledby={`${s.id}-t`}>
          <h2 id={`${s.id}-t`} className="cy-rules-group__title">
            <span className="cy-label">{pad(i + 1)}</span>
            {s.title}
          </h2>
          {s.items && (
            <ul className="cy-policy-items">
              {s.items.map((item) => (
                <li key={item}>
                  <Rich text={item} />
                </li>
              ))}
            </ul>
          )}
          {s.paras?.map((p) => (
            <p key={p} className="cy-rules-prose cy-policy-prose">
              <Rich text={p} />
            </p>
          ))}
        </section>
      ))}
    </article>
  );
}

export default function PolicyPage() {
  useFontStylesheet(FONTS);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const policy = policyByPath(pathname) ?? terms;
  const sectionIds = useMemo(() => policy.sections.map((s) => s.id), [policy]);
  const active = useActiveSection(sectionIds);
  const register = () => startRegistration(() => navigate("/#register"));

  useEffect(() => {
    document.title = `${policy.title} · ${event.name}`;
  }, [policy]);

  return (
    <div className="cy cy-rules cy-policy">
      <header className="cy-nav is-scrolled cy-rules-bar">
        <Link to="/" className="cy-nav__brand" aria-label={`${event.name} home`}>
          <Wordmark />
        </Link>
        <nav className="cy-nav__links" aria-label="Policies">
          {policies.map((p) => (
            <Link key={p.id} to={p.path} className={p.id === policy.id ? "is-active" : undefined} aria-current={p.id === policy.id ? "page" : undefined}>
              {p.nav}
            </Link>
          ))}
        </nav>
        <Link to="/" className="cy-rules-bar__back">
          <span aria-hidden>←</span> The city
        </Link>
        <Button variant="primary" size="sm" className="cy-rules-bar__cta" onClick={register}>
          Register
        </Button>
      </header>

      <main>
        <section id="top" className="cy-rules-hero cy-policy-hero" aria-labelledby="cy-policy-title">
          <div className="cy-rules-hero__sky" aria-hidden>
            <SkylineFallback />
          </div>
          <div className="cy-wrap cy-rules-hero__inner">
            <p className="cy-label cy-plate">
              {event.name} · {policy.nav === "Contact" ? "Contact" : "Policies"}
            </p>
            <h1 id="cy-policy-title" className="cy-policy-hero__title">
              {policy.title}
            </h1>
            <p className="cy-lead">{policy.intro}</p>
            <p className="cy-label cy-rules-hero__meta">
              {event.organiser.legalName} · Last updated <time dateTime={policiesUpdated.iso}>{policiesUpdated.label}</time>
              {!policiesApproved && <span className="cy-policy-draft">Draft · awaiting approval</span>}
            </p>
          </div>
        </section>

        <div className="cy-wrap cy-rules-body">
          <aside className="cy-rules-toc">
            <nav aria-label="Policies and sections">
              <p className="cy-label">Policies</p>
              <ul>
                {policies.map((p, i) => (
                  <li key={p.id}>
                    <Link to={p.path} className={p.id === policy.id ? "is-active" : undefined} aria-current={p.id === policy.id ? "page" : undefined}>
                      <span aria-hidden>P{pad(i + 1)}</span>
                      {p.title}
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="cy-label">On this page</p>
              <ul>
                {policy.sections.map((s, i) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      className={active === s.id ? "is-active" : undefined}
                      onClick={(e) => {
                        e.preventDefault();
                        goTo(s.id);
                      }}
                    >
                      <span aria-hidden>{pad(i + 1)}</span>
                      {s.title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          <div className="cy-rules-docs">
            <PolicyDoc key={policy.id} policy={policy} />

            <div className="cy-rules-end cy-policy-end">
              <p>
                {event.name} is organised by {event.organiser.legalName}
              </p>
              <a className="cy-rules-report__mail" href={`mailto:${event.contactEmail}`}>
                {event.contactEmail}
              </a>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
