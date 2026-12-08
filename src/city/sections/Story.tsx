import { event, stats } from "../../shared/content/event";
import { REASONS, reasonFigure } from "../../shared/content/derived";

/* 2 · Introduction — told over the scale reveal. */
export function Intro() {
  const [hours, team, fee] = stats;
  return (
    <section id="intro" className="cy-section cy-intro" data-dim="0" aria-labelledby="cy-intro-title">
      <div className="cy-wrap cy-intro__grid">
        <div className="cy-panel cy-intro__panel" data-reveal="r">
          <p className="cy-label cy-plate">The event</p>
          <h2 id="cy-intro-title" className="cy-h2" data-chars>
            One person.
            <br />A city-sized idea.
          </h2>
          <p className="cy-lead">{event.description}</p>
          <dl className="cy-facts">
            <div>
              <dt className="cy-label">Build time</dt>
              <dd>
                {hours.value}
                {hours.suffix}
              </dd>
            </div>
            <div>
              <dt className="cy-label">Per team</dt>
              <dd>
                {team.prefix}
                {team.value}
              </dd>
            </div>
            <div>
              <dt className="cy-label">Early bird</dt>
              <dd>
                {fee.prefix}
                {fee.value}
              </dd>
            </div>
            <div>
              <dt className="cy-label">Format</dt>
              <dd>{event.location.format}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}

/* 3 · Why — pinned while the pod flies down the billboard avenue; captions follow the billboards. */
export function Why() {
  return (
    <section id="why" className="cy-why" data-dim="0" aria-labelledby="cy-why-title">
      <div className="cy-why__stage">
        <h2 id="cy-why-title" className="cy-label cy-plate cy-why__kicker">
          Why {event.name.split(" ")[0]}
        </h2>
        <ol className="cy-why__captions">
          {REASONS.map((r, i) => (
            <li key={r.title} className="cy-why__cap" data-cap={i}>
              <p className="cy-why__fig">{reasonFigure(r)}</p>
              <h3 className="cy-why__title">{r.title}</h3>
              <p className="cy-why__body">{r.body}</p>
            </li>
          ))}
        </ol>
        <ol className="cy-why__ticks" aria-hidden>
          {REASONS.map((r) => (
            <li key={r.title} />
          ))}
        </ol>
      </div>
    </section>
  );
}
