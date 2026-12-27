import { daysUntilStart, event } from "../../../shared/content/event";
import { pad, useCountdown } from "../../../shared/hooks";
import { scrollToId } from "../../../shared/components/utils";
import { startRegistration } from "../../../shared/registration/start";
import { CollaborationBrand } from "../../../shared/components/CollaborationBrand";
import { Button } from "../../../shared/ui/Button";

export function DfHero() {
  const c = useCountdown(event.startISO);
  return (
    <section id="top" className="df-hero" data-scrim="0" aria-labelledby="df-hero-title">
      <div className="df-container df-hero__inner">
        <CollaborationBrand className="df-hero__collab" />
        <p className="df-hero__eyebrow" data-df-hero="fade">
          <span className="df-rule-mark" aria-hidden />
          {event.name} — {event.kind}
        </p>
        <h1 id="df-hero-title" className="df-hero__title" aria-label={`Digital Frontier — ${event.name}`}>
          <span className="df-hero__line df-hero__line--light" data-df-hero="title">
            Digital
          </span>
          <span className="df-hero__line" data-df-hero="title">
            Frontier
          </span>
        </h1>
        <div className="df-hero__foot">
          <p className="df-hero__tagline" data-df-hero="fade">
            {event.tagline}
          </p>
          <dl className="df-hero__meta" data-df-hero="fade">
            <div>
              <dt>Dates</dt>
              <dd>{event.dateLabel}</dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>{event.location.hub}</dd>
            </div>
            <div>
              <dt>{event.prizeLabel}</dt>
              <dd>{event.prizePool}</dd>
            </div>
          </dl>
          <div className="df-hero__actions" data-df-hero="fade">
            <Button variant="primary" onClick={() => startRegistration(() => scrollToId("register"))}>
              Claim your pass
            </Button>
            <button type="button" className="df-link" onClick={() => scrollToId("about")}>
              Discover the event
              <svg viewBox="0 0 24 12" width="22" height="11" aria-hidden>
                <path d="M0 6h22M17 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {event.dateAnnounced && (
      <div className="df-hero__countdown" data-df-hero="fade" aria-label="Time until hacking begins">
        <span className="df-micro">{event.timeAnnounced ? "Doors open in" : `${event.name.split(" ")[0]} begins in`}</span>
        {event.timeAnnounced ? (
          <span className="df-hero__clock" role="timer" aria-live="off">
            {pad(c.days, 3)}
            <i>d</i> {pad(c.hours)}
            <i>h</i> {pad(c.minutes)}
            <i>m</i> {pad(c.seconds)}
            <i>s</i>
          </span>
        ) : (
          <span className="df-hero__clock">
            {daysUntilStart()}
            <i> days</i>
          </span>
        )}
      </div>
      )}
    </section>
  );
}
