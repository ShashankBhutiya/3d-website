import { useEffect, useMemo, useRef } from "react";
import { Link } from "react-router";
import { event, sealed, tracks } from "../../shared/content/event";
import { milestones } from "../../shared/content/derived";
import { criteriaPage } from "../../shared/content/site";
import { prefersReducedMotion } from "../../shared/hooks";
import { world } from "../scene/world";
import { Arrow } from "./Chrome";
import { Cipher, Redacted, SealStamp } from "./Sealed";

const DISTRICT_NAMES = ["Helix", "Turbine Crown", "Ledger Needle", "Pulse Ring", "Floating Stack", "Antenna Crown"];
const DISTRICT_COUNT = DISTRICT_NAMES.length;

/* 4 · Tracks — each track is a district; hovering lights its landmark.
   While the problem statements are sealed, the districts glow one after another
   like a scan that never decodes, and the panel says why nothing is listed. */
export function Tracks() {
  const set = (i: number) => () => (world.district = i);
  const clear = () => (world.district = -1);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (tracks.length || !ref.current || prefersReducedMotion()) return;
    let timer = 0;
    let i = 0;
    const io = new IntersectionObserver(([e]) => {
      window.clearInterval(timer);
      if (!e.isIntersecting) {
        world.district = -1;
        return;
      }
      timer = window.setInterval(() => (world.district = i++ % DISTRICT_COUNT), 1400);
    });
    io.observe(ref.current);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
      world.district = -1;
    };
  }, []);

  if (!tracks.length) {
    return (
      <section id="tracks" ref={ref} className="cy-section cy-tracks" data-dim="0" aria-labelledby="cy-tracks-title">
        <div className="cy-wrap">
          <div className="cy-tracks__col">
            <p className="cy-label cy-plate" data-reveal="l">
              Problem statements
            </p>
            <h2 id="cy-tracks-title" className="cy-h2" data-chars>
              Sealed for now
            </h2>
            <p className="cy-lead cy-lead--sm" data-reveal="l">
              {sealed.tracks.body}
            </p>
            <div className="cy-sealed" data-reveal="l">
              <p className="cy-label cy-sealed__label">Decrypting</p>
              <Cipher length={22} className="cy-sealed__cipher" />
              <Redacted widths={[86, 64, 74]} />
              <SealStamp />
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="tracks" ref={ref} className="cy-section cy-tracks" data-dim="0" aria-labelledby="cy-tracks-title">
      <div className="cy-wrap">
        <div className="cy-tracks__col">
          <p className="cy-label cy-plate" data-reveal="l">
            {tracks.length} tracks
          </p>
          <h2 id="cy-tracks-title" className="cy-h2" data-chars>
            Pick your district
          </h2>
          <ul className="cy-districts" onMouseLeave={clear}>
            {tracks.map((t, i) => (
              <li key={t.id} className={`cy-district cy-district--${i % DISTRICT_COUNT}`} data-reveal="l">
                <button type="button" className="cy-district__hit" onMouseEnter={set(i)} onFocus={set(i)} onBlur={clear} aria-describedby={`cy-d-${t.id}`}>
                  <span className="cy-district__code">{t.code}</span>
                  <span className="cy-district__name">{t.name}</span>
                  <span className="cy-district__landmark cy-label">{DISTRICT_NAMES[i % DISTRICT_COUNT]}</span>
                </button>
                <div className="cy-district__detail" id={`cy-d-${t.id}`}>
                  <p>{t.summary}</p>
                  <p className="cy-label">{t.focus.join(" · ")}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* 5 · Timeline — the pod climbs the spire; a level lights up per milestone. */
export function Timeline() {
  const items = useMemo(() => milestones(), []);
  return (
    <section id="timeline" className="cy-section cy-timeline" data-dim="0" aria-labelledby="cy-timeline-title">
      <div className="cy-wrap cy-timeline__grid">
        <div className="cy-timeline__col">
          <p className="cy-label cy-plate" data-reveal="r">
            {event.dateLabel}
          </p>
          <h2 id="cy-timeline-title" className="cy-h2" data-chars>
            The climb
          </h2>
          <ol className="cy-levels">
            {[...items].reverse().map((it, idx) => {
              const level = items.length - idx;
              return (
                <li key={it.title} className={`cy-level ${it.now ? "is-now" : ""}`} data-level={level}>
                  <span className="cy-level__num cy-label">L{String(level).padStart(2, "0")}</span>
                  <div>
                    <time className="cy-label cy-level__when">
                      {it.now && <i className="cy-live" aria-hidden />}
                      {it.when}
                    </time>
                    <h3 className="cy-level__title">{it.title}</h3>
                    <p className="cy-level__detail">{it.detail}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* 6 · Rewards — revealed on the sky-bridge plaza. The range is confirmed; the split is sealed. */
export function Rewards() {
  return (
    <section id="rewards" className="cy-section cy-rewards" data-dim="0" aria-labelledby="cy-rewards-title">
      <div className="cy-wrap cy-rewards__grid">
        <div className="cy-panel cy-rewards__panel" data-reveal="r">
          <p className="cy-label cy-plate">{event.prizeLabel}</p>
          <h2 id="cy-rewards-title" className="cy-rewards__pool">
            <span className="sr-only">{event.prizeLabel}: </span>
            {event.prizePool}
          </h2>
          <p className="cy-rewards__grand">
            <strong>{event.prizePoolLong}</strong>
            <span>{event.prizeNote}.</span>
          </p>
          <div className="cy-sealed cy-sealed--ledger">
            <p className="cy-label cy-sealed__label">{sealed.prizes.title}</p>
            <p className="cy-sealed__body">{sealed.prizes.body}</p>
            <Redacted widths={[92, 70, 80, 58]} />
            <SealStamp />
          </div>
          <Link to={criteriaPage.path} className="cy-link cy-rewards__how">
            How winners are picked <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}
