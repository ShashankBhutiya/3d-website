import { useCallback, useMemo } from "react";
import { event, sealed, tracks } from "../../shared/content/event";
import { milestones } from "../../shared/content/derived";
import { Cipher, Redacted, SealStamp, useScanWhileVisible } from "../../shared/components/Sealed";
import { world } from "../scene/world";

const STRATA = 6; // lit rows on the monolith face

/* ------------------------------------------------------------------ */
/* 4 · Tracks — an index that crosses the meridian; hovering a track    */
/*     lights its stratum in the monolith                               */
/* ------------------------------------------------------------------ */
export function Tracks() {
  const set = (i: number) => () => (world.highlight = i);
  const clear = () => (world.highlight = -1);
  const scan = useCallback((i: number) => (world.highlight = i), []);
  const ref = useScanWhileVisible<HTMLElement>(STRATA, scan, tracks.length === 0);

  if (!tracks.length) {
    return (
      <section id="tracks" ref={ref} className="mx-section mx-tracks" data-scene="on" aria-labelledby="mx-tracks-title">
        <div className="mx-wrap">
          <header className="mx-hemi mx-head">
            <div className="mx-hemi__l">
              <p className="mx-label" data-reveal="l">
                <span className="mx-tick" aria-hidden />
                Problem statements
              </p>
              <h2 id="mx-tracks-title" className="mx-h2" data-lines>
                Sealed for now
              </h2>
            </div>
            <div className="mx-hemi__r">
              <p className="mx-lead mx-lead--sm" data-reveal="r">
                {sealed.tracks.body}
              </p>
            </div>
          </header>
          <div className="mx-sealed" data-reveal>
            <p className="mx-label mx-sealed__label">Decrypting</p>
            <Cipher p="mx" length={24} className="mx-sealed__cipher" />
            <Redacted p="mx" widths={[92, 70, 84, 60]} />
            <SealStamp p="mx" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="tracks" className="mx-section mx-tracks" data-scene="on" aria-labelledby="mx-tracks-title">
      <div className="mx-wrap">
        <header className="mx-hemi mx-head">
          <div className="mx-hemi__l">
            <p className="mx-label" data-reveal="l">
              <span className="mx-tick" aria-hidden />
              {tracks.length} tracks
            </p>
            <h2 id="mx-tracks-title" className="mx-h2" data-lines>
              Tracks &amp; challenges
            </h2>
          </div>
          <div className="mx-hemi__r">
            <p className="mx-lead mx-lead--sm" data-reveal="r">
              Every team competes in one track.
            </p>
          </div>
        </header>
        <ol className="mx-index" onMouseLeave={clear}>
          {tracks.map((t, i) => (
            <li key={t.id} className="mx-index__row" data-reveal="row">
              <button
                type="button"
                className="mx-index__hit"
                onMouseEnter={set(i)}
                onFocus={set(i)}
                onBlur={clear}
                aria-describedby={`mx-track-${t.id}`}
              >
                <span className="mx-index__code">{t.code}</span>
                <span className="mx-index__name">{t.name}</span>
              </button>
              <div className="mx-index__detail" id={`mx-track-${t.id}`}>
                <p>{t.summary}</p>
                <ul aria-label="Challenge areas">
                  {t.focus.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 5 · Timeline — the meridian is the axis; milestones alternate sides  */
/* ------------------------------------------------------------------ */
export function Timeline() {
  const items = useMemo(() => milestones(), []);

  return (
    <section id="timeline" className="mx-section mx-timeline" data-scene="on" aria-labelledby="mx-timeline-title">
      <div className="mx-wrap">
        <header className="mx-timeline__head">
          <p className="mx-label" data-reveal>
            <span className="mx-tick" aria-hidden />
            {event.dateLabel}
          </p>
          <h2 id="mx-timeline-title" className="mx-h2 mx-h2--center" data-lines>
            The road to the finale
          </h2>
        </header>
        <ol className="mx-axis">
          <span className="mx-axis__fill" aria-hidden />
          {items.map((it, i) => (
            <li key={it.title} className={`mx-axis__item ${i % 2 ? "is-r" : "is-l"} ${it.now ? "is-now" : ""}`} data-axis>
              <span className="mx-axis__node" aria-hidden />
              <div className="mx-axis__card">
                <time className="mx-label mx-axis__when">
                  {it.now && <span className="mx-live" aria-hidden />}
                  {it.when}
                </time>
                <h3 className="mx-axis__title">{it.title}</h3>
                <p className="mx-axis__detail">{it.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 6 · Rewards — the pool as a monument, the prizes as a ledger         */
/* ------------------------------------------------------------------ */
function Odometer({ value }: { value: string }) {
  return (
    <span className="mx-odo" aria-label={value}>
      {value.split("").map((ch, i) =>
        /\d/.test(ch) ? (
          <span key={i} className="mx-odo__col" aria-hidden data-digit={ch}>
            <span className="mx-odo__strip">
              {Array.from({ length: 10 }, (_, d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
        ) : (
          <span key={i} className="mx-odo__sep" aria-hidden>
            {ch}
          </span>
        ),
      )}
    </span>
  );
}

export function Rewards() {
  return (
    <section id="rewards" className="mx-section mx-rewards" data-scene="on" aria-labelledby="mx-rewards-title">
      <div className="mx-wrap">
        <p className="mx-label mx-rewards__kicker" data-reveal>
          <span className="mx-tick" aria-hidden />
          Rewards
        </p>
        <h2 id="mx-rewards-title" className="mx-pool">
          <Odometer value={event.prizePool} />
          <span className="mx-pool__caption mx-label">{event.prizeLabel}</span>
        </h2>
        <div className="mx-hemi mx-rewards__body">
          <div className="mx-hemi__l">
            <p className="mx-rewards__grand" data-reveal="l">
              <span className="mx-label">The range</span>
              <strong>{event.prizePoolLong}</strong>
              <span>{event.prizeNote}.</span>
            </p>
          </div>
          <div className="mx-hemi__r">
            <div className="mx-sealed mx-sealed--ledger" data-reveal="r">
              <p className="mx-label mx-sealed__label">{sealed.prizes.title}</p>
              <p className="mx-sealed__body">{sealed.prizes.body}</p>
              <Redacted p="mx" widths={[96, 74, 88, 66, 80]} />
              <SealStamp p="mx" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
