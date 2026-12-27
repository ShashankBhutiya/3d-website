import { useState } from "react";
import { event, faqs, judges, partners, schedule, sealed, stats, tracks } from "../../../shared/content/event";
import { initials } from "../../../shared/components/utils";
import { Cipher, Redacted, SealStamp } from "../../../shared/components/Sealed";
import { Button } from "../../../shared/ui/Button";
import { useIsPhone } from "../../../shared/hooks";

/** A sealed plaque in the colonnade: what's kept back, and why. */
function DfSealed({ label, body, bars = [86, 62, 74] }: { label: string; body?: string; bars?: number[] }) {
  return (
    <div className="df-sealed" data-df-reveal>
      <p className="df-micro df-sealed__label">{label}</p>
      {body && <p className="df-sealed__body">{body}</p>}
      <Cipher p="df" length={20} />
      <Redacted p="df" widths={bars} />
      <SealStamp p="df" />
    </div>
  );
}

function Head({ label, title, id, intro, align = "left" }: { label: string; title: string; id: string; intro?: string; align?: "left" | "center" }) {
  return (
    <header className={`df-head df-head--${align}`}>
      <p className="df-micro df-head__label" data-df-reveal>
        <span className="df-rule-mark" aria-hidden />
        {label}
      </p>
      <h2 id={id} className="df-h2" data-df-lines>
        {title}
      </h2>
      {intro && (
        <p className="df-head__intro" data-df-reveal>
          {intro}
        </p>
      )}
    </header>
  );
}

export function DfAbout() {
  return (
    <section id="about" className="df-section" data-scrim="0.55" aria-labelledby="df-about-title">
      <div className="df-container">
        <div className="df-about">
          <Head id="df-about-title" label="The mission" title="Where the next era of software is drawn" />
          <div className="df-about__body">
            <p className="df-lead" data-df-reveal>
              {event.description}
            </p>
            <p className="df-about__venue" data-df-reveal>
              <em>{event.location.format}</em> — {event.location.hub}. {event.location.venue}.
            </p>
          </div>
        </div>
        <dl className="df-stats">
          {stats.map((s) => (
            <div key={s.label} className="df-stat" data-df-reveal>
              <dt>{s.label}</dt>
              <dd>
                {s.display ?? (
                  <>
                    {s.prefix}
                    <span data-count={s.value}>{s.value.toLocaleString("en-IN")}</span>
                    <small>{s.suffix}</small>
                  </>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function DfTracks() {
  if (!tracks.length) {
    return (
      <section id="tracks" className="df-section" data-scrim="0.6" aria-labelledby="df-tracks-title">
        <div className="df-container">
          <Head id="df-tracks-title" label="Problem statements" title="The frontiers are sealed" intro={sealed.tracks.body} />
          <DfSealed label="Behind the portal" bars={[92, 70, 82, 58]} />
        </div>
      </section>
    );
  }
  return (
    <section id="tracks" className="df-section" data-scrim="0.6" aria-labelledby="df-tracks-title">
      <div className="df-container">
        <Head
          id="df-tracks-title"
          label={`${tracks.length} tracks`}
          title="Frontiers to cross"
          intro="Every team competes in one track."
        />
        <ul className="df-tracks">
          {tracks.map((t) => (
            <li key={t.id} className="df-track" data-df-reveal>
              <span className="df-track__code" aria-hidden>
                {t.code}
              </span>
              <h3 className="df-track__name">{t.name}</h3>
              <p className="df-track__summary">{t.summary}</p>
              <ul className="df-track__focus" aria-label={`${t.name} focus areas`}>
                {t.focus.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function DfManifesto() {
  return (
    <section id="manifesto" className="df-manifesto" data-scrim="0" aria-label="Manifesto">
      <div className="df-container">
        <p className="df-manifesto__line" data-df-manifesto>
          {event.manifesto}
        </p>
        <p className="df-micro df-manifesto__sig" data-df-reveal>
          {event.name} · {event.dateShort}
        </p>
      </div>
    </section>
  );
}

export function DfSchedule() {
  return (
    <section id="schedule" className="df-section" data-scrim="0.66" aria-labelledby="df-schedule-title">
      <div className="df-container">
        <Head
          id="df-schedule-title"
          label={event.dateLabel}
          title={`${event.durationHours} hours, one clock`}
          intro={`${sealed.schedule.body} Times will be announced in India Standard Time.`}
        />
        <div className="df-days">
          {schedule.map((d) => (
            <article key={d.id} className="df-day" data-df-reveal aria-labelledby={`df-${d.id}`}>
              <header className="df-day__head">
                <h3 id={`df-${d.id}`}>{d.label}</h3>
                <span>{d.date}</span>
              </header>
              <ol className="df-day__list">
                {d.items.map((it) => (
                  <li key={it.time} className={`df-day__item df-day__item--${it.kind}`}>
                    <time>{it.time}</time>
                    <div>
                      <h4>{it.title}</h4>
                      <p>{it.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </article>
          ))}
        </div>
        <DfSealed label={sealed.schedule.title} bars={[78, 52]} />
      </div>
    </section>
  );
}

export function DfPrizes() {
  return (
    <section id="prizes" className="df-section df-prizes-section" data-scrim="0.5" aria-labelledby="df-prizes-title">
      <div className="df-container">
        <Head id="df-prizes-title" label="Prize pool" title="The rewards" align="center" />
        <div className="df-grand" data-df-reveal>
          <p className="df-micro">{event.prizeLabel}</p>
          <p className="df-grand__amount">{event.prizePool}</p>
          <p className="df-grand__note">
            {event.prizePoolLong}. {event.prizeNote}.
          </p>
          <span className="df-grand__plinth" aria-hidden />
        </div>
        <DfSealed label={sealed.prizes.title} body={sealed.prizes.body} bars={[90, 66, 80, 56]} />
      </div>
    </section>
  );
}

export function DfJudges() {
  if (!judges.length) {
    return (
      <section id="judges" className="df-section" data-scrim="0.72" aria-labelledby="df-judges-title">
        <div className="df-container">
          <Head id="df-judges-title" label="Judges & mentors" title="The jury is classified" intro={sealed.judges.body} />
          <ul className="df-judges" aria-hidden>
            {[0, 1, 2].map((i) => (
              <li key={i} className="df-judge df-judge--sealed" data-df-reveal>
                <span className="df-judge__mono">?</span>
                <div className="df-judge__info">
                  <Cipher p="df" length={10} />
                  <Redacted p="df" widths={[80, 56]} />
                </div>
              </li>
            ))}
          </ul>
          <SealStamp p="df" />
        </div>
      </section>
    );
  }
  return (
    <section id="judges" className="df-section" data-scrim="0.72" aria-labelledby="df-judges-title">
      <div className="df-container">
        <Head
          id="df-judges-title"
          label="Judges & mentors"
          title="Judged by those who build at scale"
          intro={`The ${event.name} judging and mentor panel.`}
        />
        <ul className="df-judges">
          {judges.map((j) => (
            <li key={j.name} className="df-judge" data-df-reveal>
              <span className="df-judge__mono" aria-hidden>
                {initials(j.name)}
              </span>
              <div className="df-judge__info">
                <p className="df-micro">{j.focus}</p>
                <h3>{j.name}</h3>
                <p>
                  {j.role}
                  <br />
                  {j.org}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function DfPartners() {
  if (!partners.length) {
    return (
      <section id="partners" className="df-section" data-scrim="0.74" aria-labelledby="df-partners-title">
        <div className="df-container">
          <Head id="df-partners-title" label="Partners" title="Under wraps" intro={sealed.partners.body} align="center" />
          <div className="df-partners-sealed">
            <SealStamp p="df" />
            <Button href={`mailto:${event.contactEmail}?subject=${encodeURIComponent(`Partnering with ${event.name}`)}`} variant="secondary">
              {sealed.partners.cta}
            </Button>
          </div>
        </div>
      </section>
    );
  }
  return (
    <section id="partners" className="df-section" data-scrim="0.74" aria-labelledby="df-partners-title">
      <div className="df-container">
        <Head id="df-partners-title" label="Partners" title="Built with our partners" align="center" />
        <div className="df-tiers">
          {partners.map((t, i) => (
            <div key={t.tier} className={`df-tier df-tier--${i}`} data-df-reveal>
              <h3 className="df-micro">{t.tier}</h3>
              <ul>
                {t.names.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function DfFaq() {
  const phone = useIsPhone();
  const [open, setOpen] = useState<number | null>(phone ? null : 0);
  return (
    <section id="faq" className="df-section" data-scrim="0.68" aria-labelledby="df-faq-title">
      <div className="df-container df-faq">
        <Head id="df-faq-title" label="FAQ" title="Before you arrive" intro={`Anything else? Write to ${event.contactEmail}.`} />
        <div className="df-faq__list" data-df-reveal>
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q} className={`df-faq__item ${isOpen ? "is-open" : ""}`}>
                <h3>
                  <button
                    type="button"
                    id={`df-faq-btn-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`df-faq-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                  >
                    {f.q}
                    <span className="df-faq__icon" aria-hidden />
                  </button>
                </h3>
                <div id={`df-faq-${i}`} role="region" aria-labelledby={`df-faq-btn-${i}`} className="df-faq__panel" hidden={!isOpen}>
                  <p>{f.a}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
