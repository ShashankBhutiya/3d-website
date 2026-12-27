import { useId, useState } from "react";
import { event, faqs, judges, partners, schedule, sealed, stats, tracks } from "../../../shared/content/event";
import { initials } from "../../../shared/components/utils";
import { Cipher, Redacted, SealStamp } from "../../../shared/components/Sealed";
import { Button } from "../../../shared/ui/Button";
import { useIsPhone } from "../../../shared/hooks";

/** An encrypted holo-panel for anything the organisers are keeping secret. */
function CvSealed({ label, body, bars = [88, 64, 76] }: { label: string; body?: string; bars?: number[] }) {
  return (
    <div className="cv-sealed cv-frame" data-cv-reveal>
      <p className="cv-label cv-sealed__label">{label}</p>
      {body && <p className="cv-sealed__body">{body}</p>}
      <Cipher p="cv" length={22} />
      <Redacted p="cv" widths={bars} />
      <SealStamp p="cv" />
    </div>
  );
}

function SectionHead({ label, title, intro, id }: { label: string; title: string; intro?: string; id: string }) {
  return (
    <header className="cv-head">
      <p className="cv-eyebrow" data-cv-reveal>
        <span className="cv-eyebrow__tick" aria-hidden />
        {label}
      </p>
      <h2 id={id} className="cv-h2" data-cv-scramble>
        {title}
      </h2>
      {intro && (
        <p className="cv-head__intro" data-cv-reveal>
          {intro}
        </p>
      )}
    </header>
  );
}

export function CvAbout() {
  return (
    <section id="about" className="cv-section" data-scrim="0.6" aria-labelledby="cv-about-title">
      <div className="cv-container cv-about">
        <div className="cv-about__copy">
          <SectionHead id="cv-about-title" label="Mission brief" title={`One city of builders. ${event.durationHours} hours of signal.`} />
          <p className="cv-about__body" data-cv-reveal>
            {event.description}
          </p>
          <p className="cv-about__where cv-mono" data-cv-reveal>
            {event.location.hub} · {event.location.venue}
          </p>
        </div>
        <ul className="cv-stats">
          {stats.map((s) => (
            <li key={s.label} className="cv-stat cv-frame" data-cv-reveal>
              <span className="cv-stat__value">
                {s.display ?? (
                  <>
                    {s.prefix}
                    <span data-count={s.value}>{s.value.toLocaleString("en-IN")}</span>
                    {s.suffix}
                  </>
                )}
              </span>
              <span className="cv-stat__label">{s.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function CvTracks() {
  if (!tracks.length) {
    return (
      <section id="tracks" className="cv-section" data-scrim="0.55" aria-labelledby="cv-tracks-title">
        <div className="cv-container">
          <SectionHead id="cv-tracks-title" label="Problem statements" title="Sectors sealed" intro={sealed.tracks.body} />
          <CvSealed label="Decrypting" bars={[92, 70, 84, 58]} />
        </div>
      </section>
    );
  }
  return (
    <section id="tracks" className="cv-section" data-scrim="0.55" aria-labelledby="cv-tracks-title">
      <div className="cv-container">
        <SectionHead
          id="cv-tracks-title"
          label={`${tracks.length} challenge tracks`}
          title="Choose your sector"
          intro="Every team competes in one track."
        />
        <ul className="cv-tracks">
          {tracks.map((t) => (
            <li key={t.id} className="cv-track" data-cv-reveal>
              <div className="cv-track__top">
                <span className="cv-track__code">{t.code}</span>
                <span className="cv-track__scan" aria-hidden />
              </div>
              <h3 className="cv-track__name">{t.name}</h3>
              <p className="cv-track__summary">{t.summary}</p>
              <ul className="cv-tags" aria-label={`${t.name} focus areas`}>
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

export function CvManifesto() {
  return (
    <section id="manifesto" className="cv-manifesto" data-scrim="0" aria-label="Manifesto">
      <div className="cv-container">
        <p className="cv-manifesto__line" data-cv-manifesto>
          {event.manifesto}
        </p>
        <p className="cv-manifesto__sig cv-mono" data-cv-reveal>
          — {event.name} · {event.dateShort}
        </p>
      </div>
    </section>
  );
}

const KIND_LABEL = { milestone: "Milestone", session: "Session", social: "Social" } as const;

export function CvSchedule() {
  const [day, setDay] = useState(schedule[0].id);
  const baseId = useId();
  const current = schedule.find((d) => d.id === day)!;
  return (
    <section id="schedule" className="cv-section" data-scrim="0.62" aria-labelledby="cv-schedule-title">
      <div className="cv-container">
        <SectionHead
          id="cv-schedule-title"
          label={event.dateLabel}
          title="Mission timeline"
          intro={`${sealed.schedule.body} Times will be announced in India Standard Time.`}
        />
        <div className="cv-schedule cv-frame" data-cv-reveal>
          <div className="cv-tabs" role="tablist" aria-label="Event days">
            {schedule.map((d) => (
              <button
                key={d.id}
                type="button"
                role="tab"
                id={`${baseId}-${d.id}-tab`}
                aria-controls={`${baseId}-${d.id}-panel`}
                aria-selected={d.id === day}
                tabIndex={d.id === day ? 0 : -1}
                className="cv-tab"
                onClick={() => setDay(d.id)}
                onKeyDown={(e) => {
                  if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                  const i = schedule.findIndex((s) => s.id === day);
                  const next = schedule[(i + (e.key === "ArrowRight" ? 1 : schedule.length - 1)) % schedule.length];
                  setDay(next.id);
                  document.getElementById(`${baseId}-${next.id}-tab`)?.focus();
                }}
              >
                <span className="cv-tab__label">{d.label}</span>
                <span className="cv-tab__date">{d.date}</span>
              </button>
            ))}
          </div>
          <ol
            key={current.id}
            className="cv-timeline"
            role="tabpanel"
            id={`${baseId}-${current.id}-panel`}
            aria-labelledby={`${baseId}-${current.id}-tab`}
          >
            {current.items.map((item) => (
              <li key={item.time} className={`cv-timeline__item cv-timeline__item--${item.kind}`}>
                <time className="cv-timeline__time">{item.time}</time>
                <div>
                  <h3 className="cv-timeline__title">{item.title}</h3>
                  <p className="cv-timeline__detail">{item.detail}</p>
                </div>
                <span className="cv-timeline__kind">{KIND_LABEL[item.kind]}</span>
              </li>
            ))}
            <li className="cv-timeline__item cv-timeline__item--sealed">
              <span className="cv-timeline__time">—</span>
              <div>
                <h3 className="cv-timeline__title">{sealed.schedule.title}</h3>
                <Redacted p="cv" widths={[70, 46]} />
                <Cipher p="cv" length={14} />
              </div>
              <span className="cv-timeline__kind">Sealed</span>
            </li>
          </ol>
          <SealStamp p="cv" />
        </div>
      </div>
    </section>
  );
}

export function CvPrizes() {
  return (
    <section id="prizes" className="cv-section" data-scrim="0.5" aria-labelledby="cv-prizes-title">
      <div className="cv-container">
        <SectionHead id="cv-prizes-title" label="Prize pool" title="Rewards unlocked" />
        <div className="cv-prizes">
          <article className="cv-prize cv-prize--grand cv-frame" data-cv-reveal>
            <p className="cv-label">{event.prizeLabel}</p>
            <p className="cv-prize__amount">{event.prizePool}</p>
            <p className="cv-prize__note">
              {event.prizePoolLong}. {event.prizeNote}.
            </p>
          </article>
        </div>
        <CvSealed label={sealed.prizes.title} body={sealed.prizes.body} bars={[90, 72, 82, 60]} />
      </div>
    </section>
  );
}

export function CvJudges() {
  if (!judges.length) {
    return (
      <section id="judges" className="cv-section" data-scrim="0.6" aria-labelledby="cv-judges-title">
        <div className="cv-container">
          <SectionHead id="cv-judges-title" label="Judges & mentors" title="Identities classified" intro={sealed.judges.body} />
          <ul className="cv-judges" aria-hidden>
            {[0, 1, 2].map((i) => (
              <li key={i} className="cv-judge cv-judge--sealed" data-cv-reveal>
                <span className={`cv-judge__avatar cv-judge__avatar--${i % 3}`}>?</span>
                <div>
                  <Redacted p="cv" widths={[78, 54]} />
                  <Cipher p="cv" length={10} />
                </div>
              </li>
            ))}
          </ul>
          <SealStamp p="cv" />
        </div>
      </section>
    );
  }
  return (
    <section id="judges" className="cv-section" data-scrim="0.6" aria-labelledby="cv-judges-title">
      <div className="cv-container">
        <SectionHead
          id="cv-judges-title"
          label="Judges & mentors"
          title="The people reading your code"
          intro={`The ${event.name} judging and mentor panel.`}
        />
        <ul className="cv-judges">
          {judges.map((j, i) => (
            <li key={j.name} className="cv-judge" data-cv-reveal>
              <span className={`cv-judge__avatar cv-judge__avatar--${i % 3}`} aria-hidden>
                {initials(j.name)}
              </span>
              <div>
                <h3 className="cv-judge__name">{j.name}</h3>
                <p className="cv-judge__role">
                  {j.role}, {j.org}
                </p>
                <p className="cv-judge__focus cv-mono">{j.focus}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function CvPartners() {
  const all = partners.length ? partners.flatMap((t) => t.names) : ["Under wraps", "Revealing soon", "Classified", "Stay tuned"];
  if (!partners.length) {
    return (
      <section id="partners" className="cv-section cv-section--tight" data-scrim="0.55" aria-labelledby="cv-partners-title">
        <div className="cv-marquee" aria-hidden>
          <div className="cv-marquee__track">
            {[...all, ...all, ...all].map((n, i) => (
              <span key={i}>
                {n}
                <i>◆</i>
              </span>
            ))}
          </div>
        </div>
        <div className="cv-container">
          <SectionHead id="cv-partners-title" label="Partners" title="Under wraps" intro={sealed.partners.body} />
          <Button href={`mailto:${event.contactEmail}?subject=${encodeURIComponent(`Partnering with ${event.name}`)}`} variant="secondary">
            {sealed.partners.cta}
          </Button>
          <SealStamp p="cv" />
        </div>
      </section>
    );
  }
  return (
    <section id="partners" className="cv-section cv-section--tight" data-scrim="0.55" aria-labelledby="cv-partners-title">
      <div className="cv-marquee" aria-hidden>
        <div className="cv-marquee__track">
          {[...all, ...all].map((n, i) => (
            <span key={i}>
              {n}
              <i>◆</i>
            </span>
          ))}
        </div>
      </div>
      <div className="cv-container">
        <SectionHead id="cv-partners-title" label="Partners" title="Powering the grid" />
        <div className="cv-tiers">
          {partners.map((t) => (
            <div key={t.tier} className="cv-tier" data-cv-reveal>
              <h3 className="cv-label">{t.tier}</h3>
              <ul>
                {t.names.map((n) => (
                  <li key={n} className={t.tier === "Title partner" ? "is-title" : undefined}>
                    {n}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CvFaq() {
  const phone = useIsPhone();
  const [open, setOpen] = useState<number | null>(phone ? null : 0);
  return (
    <section id="faq" className="cv-section" data-scrim="0.66" aria-labelledby="cv-faq-title">
      <div className="cv-container cv-faq-wrap">
        <SectionHead id="cv-faq-title" label="Intel" title="Questions, answered" intro={`Still stuck? Email ${event.contactEmail}.`} />
        <div className="cv-faq cv-frame" data-cv-reveal>
          <div className="cv-faq__bar cv-mono" aria-hidden>
            <span />
            <span />
            <span />
            {event.shortName.toLowerCase()}@grid:~/faq
          </div>
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q} className={`cv-faq__item ${isOpen ? "is-open" : ""}`}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`cv-faq-${i}`}
                    id={`cv-faq-btn-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                  >
                    <span className="cv-faq__prompt" aria-hidden>
                      &gt;
                    </span>
                    {f.q}
                    <span className="cv-faq__icon" aria-hidden>
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                </h3>
                <div className="cv-faq__panel" id={`cv-faq-${i}`} role="region" aria-labelledby={`cv-faq-btn-${i}`} hidden={!isOpen}>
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
