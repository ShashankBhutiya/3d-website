import { daysUntilStart, event } from "../../shared/content/event";
import { pad, useCountdown } from "../../shared/hooks";
import { goTo } from "../../shared/scroll";
import { startRegistration } from "../../shared/registration/tally";
import { Arrow } from "./Chrome";
import skillfulLogo from "../assets/partners/skillful.jpg";
import osenLogo from "../assets/partners/osen-name.png";

function Countdown() {
  const c = useCountdown(event.startISO);
  if (!event.dateAnnounced) return null;
  // Until the start time is announced, count whole days to the date — never a made-up hour.
  if (!event.timeAnnounced) {
    const days = daysUntilStart();
    return (
      <p className="cy-hero__count cy-label" data-hero aria-label={`${days} days until ${event.name}`}>
        <span>{event.shortName} begins in</span>
        <strong className="cy-tabular">{days} days</strong>
      </p>
    );
  }
  return (
    <p className="cy-hero__count cy-label" data-hero aria-label="Time until hacking begins">
      <span>Doors open in</span>
      <strong className="cy-tabular">
        {pad(c.days, 3)}d {pad(c.hours)}:{pad(c.minutes)}:{pad(c.seconds)}
      </strong>
    </p>
  );
}

/* Counts down to registration close (15 Jan 2027, 23:59 IST; event.registrationDeadlineISO).
   The ticking digits are hidden from screen readers; the static line says the deadline once. */
function RegCountdown() {
  const c = useCountdown(event.registrationDeadlineISO);
  if (c.done)
    return (
      <p className="cy-hero__reg cy-hero__reg--closed cy-label" data-hero role="status">
        Registrations closed
      </p>
    );
  return (
    <p className="cy-hero__reg cy-label" data-hero>
      <span>Registration closes in</span>
      <strong className="cy-tabular" aria-hidden>
        {pad(c.days, 2)}d {pad(c.hours)}h {pad(c.minutes)}m {pad(c.seconds)}s
      </strong>
      <span className="sr-only">Registration closes on {event.registrationDeadline} at 23:59 IST.</span>
    </p>
  );
}

export function Hero() {
  return (
    <section id="top" className="cy-hero" aria-labelledby="cy-title">
      {/* The visible title stands in the skyline as 3D lettering; this is its accessible twin. */}
      <h1 id="cy-title" className="sr-only">
        {event.name} — {event.kind} in {event.location.city}. {event.tagline}
      </h1>
      <a className="cy-hero__partner" href="#partners" aria-label="Skillful × OSEN official collaboration partner">
        <span className="cy-hero__partner-label">In collaboration with</span>
        <span className="cy-hero__partner-brand">
          <img src={skillfulLogo} alt="Skillful" />
          <span aria-hidden>×</span>
          <img src={osenLogo} alt="OSEN" />
        </span>
      </a>
      <Countdown />
      <div className="cy-hero__block">
        <p className="cy-label cy-hero__kicker" data-hero>
          {event.kind} · {event.dateLabel}
        </p>
        <p className="cy-hero__tagline" data-hero>
          {event.tagline}
        </p>
        <p className="cy-hero__venue" data-hero>
          {event.location.hub} <span className="cy-dim">· {event.location.format} · {event.location.venue}</span>
        </p>
        <RegCountdown />
        <div className="cy-hero__actions" data-hero>
          <button type="button" className="cy-btn cy-btn--warm cy-btn--lg" onClick={() => startRegistration(() => goTo("register"))}>
            Register now <Arrow />
          </button>
          <button type="button" className="cy-link" onClick={() => goTo("intro")}>
            See the city
          </button>
        </div>
      </div>
      <p className="cy-hero__cue cy-label" data-hero aria-hidden>
        <i /> Scroll to step back
      </p>
    </section>
  );
}
