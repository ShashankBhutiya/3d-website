import { useEffect, useRef } from "react";
import { daysUntilStart, event } from "../../shared/content/event";
import { pad, useCountdown } from "../../shared/hooks";
import { goTo } from "../scroll";
import { startRegistration } from "../../shared/registration/tally";
import { world } from "../scene/world";
import { Arrow } from "./Chrome";
import { CollaborationBrand } from "../../shared/components/CollaborationBrand";

/**
 * The title is split by the monolith: the scene publishes the monolith's
 * on-screen footprint every frame and the two halves of the name sit either side.
 */
function useSeamLayout(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    let raf = 0;
    let lx = -1;
    let lh = -1;
    const loop = () => {
      const el = ref.current;
      const s = world.heroSeam;
      if (el && s.valid && (Math.abs(s.x - lx) > 0.4 || Math.abs(s.half - lh) > 0.4)) {
        lx = s.x;
        lh = s.half;
        el.style.setProperty("--seam-x", `${s.x.toFixed(1)}px`);
        el.style.setProperty("--mono-half", `${s.half.toFixed(1)}px`);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [ref]);
}

/** Portrait: the vertical name fills exactly the height the info block leaves free. */
function useFootHeight(hero: React.RefObject<HTMLElement | null>, foot: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = foot.current;
    if (!el) return;
    const ro = new ResizeObserver(() => hero.current?.style.setProperty("--foot-h", `${Math.ceil(el.offsetHeight)}px`));
    ro.observe(el);
    return () => ro.disconnect();
  }, [hero, foot]);
}

/** The brand name in title case, parted by the monolith (Yug | ma — a name that means a pair). */
const BRAND = event.name.split(" ")[0];
const CUT = Math.ceil(BRAND.length / 2);

/** Whole days while the start time is unannounced; the full clock once it is. */
function useCountdownLabel() {
  const c = useCountdown(event.startISO);
  return event.timeAnnounced ? `${pad(c.days, 3)}d ${pad(c.hours)}:${pad(c.minutes)}:${pad(c.seconds)}` : `${daysUntilStart()} days`;
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  useSeamLayout(ref);
  useFootHeight(ref, foot);
  const countdown = useCountdownLabel();
  const lead = event.timeAnnounced ? "Doors open in" : `${BRAND} begins in`;

  return (
    <section id="top" ref={ref} className="mx-hero" aria-labelledby="mx-title">
      <h1 id="mx-title" className="sr-only">
        {event.name} — {event.kind}. {event.tagline}
      </h1>
      <CollaborationBrand className="mx-hero__collab" targetId="sponsors" />

      {/* Desktop/tablet: the name parted by the monolith. */}
      <p className="mx-hero__name" aria-hidden>
        <span className="mx-hero__half mx-hero__half--l" data-hero="l">
          <span>{BRAND.slice(0, CUT)}</span>
        </span>
        <span className="mx-hero__half mx-hero__half--r" data-hero="r">
          <span>{BRAND.slice(CUT)}</span>
        </span>
      </p>
      {/* Portrait: the name stands vertically beside the tower. */}
      <p className="mx-hero__vertical" aria-hidden data-hero="v">
        <span>{BRAND}</span>
      </p>

      <div className="mx-hero__top" data-hero="fade">
        <p className="mx-label">
          {event.kind} <span className="mx-dim">/</span> {event.edition}
        </p>
        {event.dateAnnounced && (
          <p className="mx-label mx-hero__count" aria-label={`${lead} ${countdown}`}>
            <span className="mx-dim">{lead}</span> <span className="mx-tabular">{countdown}</span>
          </p>
        )}
      </div>

      <div className="mx-hero__foot" ref={foot}>
        <div className="mx-hero__info" data-hero="fade">
          <p className="mx-hero__tagline">{event.tagline}</p>
          <dl className="mx-hero__meta">
            <div>
              <dt className="mx-label">Dates</dt>
              <dd>{event.dateLabel}</dd>
            </div>
            <div>
              <dt className="mx-label">Where</dt>
              <dd>
                {event.location.hub}
                <span className="mx-dim"> · {event.location.venue}</span>
              </dd>
            </div>
            {event.dateAnnounced && (
              <div className="mx-hero__meta-count" aria-hidden>
                <dt className="mx-label">{lead}</dt>
                <dd className="mx-tabular">{countdown}</dd>
              </div>
            )}
          </dl>
        </div>
        <p className="mx-hero__coords mx-label" data-hero="fade" aria-hidden>
          {event.coordinates}
        </p>
        <div className="mx-hero__actions" data-hero="fade">
          <button type="button" className="mx-btn mx-btn--signal mx-btn--lg" onClick={() => startRegistration(() => goTo("register"))}>
            Register now
            <Arrow />
          </button>
          <button type="button" className="mx-link" onClick={() => goTo("intro")}>
            Explore the event
          </button>
        </div>
      </div>
    </section>
  );
}
