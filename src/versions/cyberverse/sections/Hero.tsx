import { daysUntilStart, event } from "../../../shared/content/event";
import { pad, useCountdown } from "../../../shared/hooks";
import { scrollToId } from "../../../shared/components/utils";
import { startRegistration } from "../../../shared/registration/tally";
import { CollaborationBrand } from "../../../shared/components/CollaborationBrand";

export function CvHero() {
  const c = useCountdown(event.startISO);
  // Until the start time is announced, only whole days are honest.
  const units = event.timeAnnounced
    ? [
        { v: c.days, l: "Days" },
        { v: c.hours, l: "Hrs" },
        { v: c.minutes, l: "Min" },
        { v: c.seconds, l: "Sec" },
      ]
    : [{ v: daysUntilStart(), l: "Days to go" }];
  return (
    <section id="top" className="cv-hero" data-scrim="0.05" aria-labelledby="cv-hero-title">
      <div className="cv-container cv-hero__inner">
        <CollaborationBrand className="cv-hero__collab" />
        <p className="cv-eyebrow cv-hero__eyebrow" data-hero="eyebrow">
          <span className="cv-pulse" aria-hidden />
          <span data-scramble-text>{`${event.name} · ${event.kind}`}</span>
        </p>
        <h1 id="cv-hero-title" className="cv-hero__title" aria-label={`Cyberverse — ${event.name}`}>
          <span className="cv-glitch" data-text="CYBER" data-hero="title">
            CYBER
          </span>
          <span className="cv-glitch cv-glitch--alt" data-text="VERSE" data-hero="title">
            VERSE
          </span>
        </h1>
        <p className="cv-hero__lede" data-hero="fade">
          {event.tagline}
        </p>
        <dl className="cv-hero__meta" data-hero="fade">
          <div>
            <dt>Dates</dt>
            <dd>{event.dateLabel}</dd>
          </div>
          <div>
            <dt>{event.location.format}</dt>
            <dd>{event.location.hub}</dd>
          </div>
          <div>
            <dt>{event.prizeLabel}</dt>
            <dd>{event.prizePool}</dd>
          </div>
        </dl>
        <div className="cv-hero__ctas" data-hero="fade">
          <button type="button" className="cv-btn cv-btn--primary cv-btn--lg" onClick={() => startRegistration(() => scrollToId("register"))}>
            Register now
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
              <path d="M2 8h11M9 3.5 13.5 8 9 12.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
            </svg>
          </button>
          <button type="button" className="cv-btn cv-btn--ghost cv-btn--lg" onClick={() => scrollToId("tracks")}>
            Explore tracks
          </button>
        </div>
      </div>

      <aside className="cv-countdown cv-frame" data-hero="countdown" aria-label="Time until hacking begins">
        <p className="cv-label">
          <span className="cv-pulse cv-pulse--magenta" aria-hidden /> {event.dateAnnounced ? "T-minus to launch" : "Date coming soon"}
        </p>
        {event.dateAnnounced && (
          <div className="cv-countdown__grid" role="timer" aria-live="off">
            {units.map((u, i) => (
              <div key={u.l} className="cv-countdown__unit">
                <span className="cv-countdown__num">{i === 0 ? pad(u.v, 3) : pad(u.v)}</span>
                <span className="cv-countdown__lbl">{u.l}</span>
              </div>
            ))}
          </div>
        )}
        <p className="cv-countdown__foot cv-mono">
          Registration closes {event.registrationDeadline}
          {!event.timeAnnounced && " · Date and start time TBA"}
        </p>
      </aside>

      <div className="cv-hero__scroll cv-mono" aria-hidden>
        <span />
        Scroll to enter the grid
      </div>
    </section>
  );
}
