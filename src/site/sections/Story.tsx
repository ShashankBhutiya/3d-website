import { event } from "../../shared/content/event";
import { REASONS } from "../../shared/content/derived";

/* ------------------------------------------------------------------ */
/* 2 · Introduction — an editorial statement built from the event facts */
/* ------------------------------------------------------------------ */
export function Intro() {
  return (
    <section id="intro" className="mx-section mx-intro" data-scene="on" aria-labelledby="mx-intro-title">
      <div className="mx-wrap">
        <p className="mx-label mx-intro__kicker" data-reveal>
          <span className="mx-tick" aria-hidden />
          {event.name} — the event
        </p>
        <h2 id="mx-intro-title" className="mx-statement" data-words>
          {event.shortName} is a <em>{event.durationHours}-hour</em> hackathon in <em>{event.location.city}</em> where students and professionals
          build in teams of <em>up to {event.team.max}</em>.
        </h2>
        <div className="mx-hemi mx-intro__body">
          <div className="mx-hemi__l">
            <dl className="mx-facts" data-reveal="l">
              <div>
                <dt className="mx-label">Format</dt>
                <dd>{event.location.format}</dd>
              </div>
              <div>
                <dt className="mx-label">Hub</dt>
                <dd>{event.location.hub}</dd>
              </div>
              <div>
                <dt className="mx-label">Dates</dt>
                <dd>{event.dateLabel}</dd>
              </div>
              <div>
                <dt className="mx-label">Registration closes</dt>
                <dd>{event.registrationDeadline}</dd>
              </div>
            </dl>
          </div>
          <div className="mx-hemi__r">
            <p className="mx-lead" data-reveal="r">
              {event.description}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 3 · Why — four reasons, pinned while the camera enters the seam      */
/* ------------------------------------------------------------------ */
export function Why() {
  return (
    <section id="why" className="mx-why" data-scene="on" aria-labelledby="mx-why-title">
      <div className="mx-why__stage">
        <header className="mx-why__head">
          <p className="mx-label">
            <span className="mx-tick" aria-hidden />
            Why {event.name.split(" ")[0]}
          </p>
          <h2 id="mx-why-title" className="sr-only">
            Why take part in {event.name}
          </h2>
          <ol className="mx-why__ticks" aria-hidden>
            {REASONS.map((r) => (
              <li key={r.title} />
            ))}
          </ol>
        </header>
        <ol className="mx-why__frames">
          {REASONS.map((r, i) => (
            <li key={r.title} className="mx-why__frame" data-frame={i}>
              <p className={`mx-why__figure ${r.figure.length > 5 ? "mx-why__figure--long" : ""}`} aria-hidden>
                <span className="mx-why__num">{r.figure}</span>
              </p>
              <div className="mx-why__copy">
                <h3 className="mx-why__title">
                  <span className="sr-only">{r.figure} </span>
                  {r.title}
                </h3>
                <p className="mx-why__body">{r.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
