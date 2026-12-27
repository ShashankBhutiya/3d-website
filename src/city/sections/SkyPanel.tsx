import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { moonName, nextPass, sunAt, sunTimes } from "../live/astro";
import { clock, timeOf } from "../live/clock";
import { gaze, named } from "../live/gaze";
import { heavens, onSky } from "../live/heavens";
import { inWords } from "../live/weather";
import { monthOf } from "../live/words";
import { useReducedMotion } from "../../shared/hooks";
import { lockScroll } from "../../shared/scroll";
import { PostcardButton } from "./Postcard";
import { Button } from "../../shared/ui/Button";
import { WeatherCredit } from "./WeatherCredit";

const HOUR = 3600000;
const DAY = 24 * HOUR;

let version = 0;
/** Re-renders about once a second, with the sky the city is showing. */
export function useSky() {
  useSyncExternalStore(
    (told) =>
      onSky(() => {
        version++;
        told();
      }),
    () => version,
    () => 0,
  );
  return heavens;
}

/** The next 24 hours as a strip of sky colours. */
function stripOf(from: number) {
  const tone = (alt: number) => (alt > 14 ? "#8fb2d6" : alt > 4 ? "#d9b48a" : alt > -3 ? "#e8784a" : alt > -9 ? "#6a3d86" : "#12123a");
  return `linear-gradient(90deg, ${Array.from({ length: 49 }, (_, i) => `${tone(sunAt(from + (i / 48) * DAY).alt)} ${((i / 48) * 100).toFixed(1)}%`).join(", ")})`;
}

const compass = (az: number) => ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"][Math.round(az / 45) % 8];

/** Everything about the real sky over the city, in the corner of the opening view. */
export function SkyPanel() {
  const sky = useSky();
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [looking, setLooking] = useState(false);
  const [playing, setPlaying] = useState(false);
  const chip = useRef<HTMLButtonElement>(null);
  const { ms, sun, moon, weather, reported } = sky;
  const day = sun.alt > -4;
  const now = Math.floor((ms - clock.shift) / (10 * 60000)) * 10 * 60000;
  const strip = useMemo(() => stripOf(now), [now]);
  const times = useMemo(() => sunTimes(ms), [Math.floor(ms / HOUR)]);
  const pass = useMemo(() => (sky.station ? nextPass(sky.station, now) : null), [sky.station, now]);
  const live = clock.live;

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function run(t) {
      clock.shift += Math.min(t - last, 100) * 3600; // an hour a second
      last = t;
      if (clock.shift >= DAY) {
        clock.shift = 0;
        setPlaying(false);
      } else frame = requestAnimationFrame(run);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const line = reported ? `${Math.round(weather.temp)}°C, ${inWords(weather, day)}` : moon.alt > 3 && !day ? moonName(moon) : day ? "daylight" : "night";
  return (
    <div className={`cy-sky${open ? " is-open" : ""}`}>
      {open && (
        <div className="cy-sky__card" id="cy-sky-card">
          <p className="cy-sky__title">{live ? "This is Indore, right now." : `Indore at ${timeOf(ms)}.`}</p>
          <p className="cy-sky__body">
            {reported ? "The sun, moon, stars and clouds here are the ones over Indore." : `The sun, moon and stars here are the ones over Indore. The clouds are the usual ones for ${monthOf(ms)}.`}
            {!!sky.lights && " Every orange window is somebody who has registered."}
          </p>
          <label className="cy-sky__time">
            <span>Move the time</span>
            <input
              type="range"
              min={0}
              max={DAY / 60000}
              step={5}
              value={Math.round(clock.shift / 60000)}
              aria-valuetext={timeOf(ms)}
              style={{ backgroundImage: strip }}
              onChange={(e) => {
                setPlaying(false);
                clock.shift = Number(e.target.value) * 60000;
              }}
            />
          </label>
          <div className="cy-sky__row">
            <button type="button" className="cy-link" onClick={() => setLooking(true)}>
              Look up
            </button>
            {!reduced && (
              <button type="button" className="cy-link" onClick={() => setPlaying((p) => !p)}>
                {playing ? "Stop" : "Play a day"}
              </button>
            )}
            <PostcardButton>Take a postcard</PostcardButton>
            {!live && !playing && clock.shift > 0 && (
              <button type="button" className="cy-link" onClick={() => (clock.shift = 0)}>
                Back to now
              </button>
            )}
          </div>
          <dl className="cy-sky__facts">
            <dt>Sun</dt>
            <dd>
              up {timeOf(times.rise)}, down {timeOf(times.set)}
            </dd>
            <dt>Moon</dt>
            <dd>
              {moonName(moon)}, {moon.alt > 0 ? `in the ${compass(moon.az)}` : "below the horizon"}
            </dd>
            {sky.station && (
              <>
                <dt>Space station</dt>
                <dd>{pass ? `crosses the sky at ${timeOf(pass.top)}` : "no visible pass in the next 24 hours"}</dd>
              </>
            )}
          </dl>
          {reported && (
            <p className="cy-sky__credit">
              <WeatherCredit />
            </p>
          )}
        </div>
      )}
      <button ref={chip} type="button" className="cy-sky__chip" aria-expanded={open} aria-controls="cy-sky-card" onClick={() => setOpen((o) => !o)}>
        <i aria-hidden className={live ? "is-live" : undefined} />
        <span>
          <span className="cy-sky__place">{live ? "Indore now" : "Indore"} · </span>
          {timeOf(ms)} · {line}
        </span>
        <svg viewBox="0 0 12 8" width="11" height="8" aria-hidden>
          <path d="M1 7l5-5 5 5" fill="none" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      </button>
      {looking && (
        <LookUp
          onClose={() => {
            setLooking(false);
            chip.current?.focus({ preventScroll: true });
          }}
        />
      )}
    </div>
  );
}

/** The camera tips up to the sky; drag to look around. Names are drawn by the page, so they stay sharp and readable. */
function LookUp({ onClose }: { onClose: () => void }) {
  const { ms, sun, moon, planets } = useSky();
  const names = useRef<HTMLDivElement>(null);
  const day = sun.alt > -6;
  useEffect(() => {
    // Start where there is something to see: the moon, else the brightest planet, else the south
    const best = moon.alt > 12 ? moon : [...planets].filter((p) => p.alt > 14).sort((a, b) => a.mag - b.mag)[0];
    gaze.az = best?.az ?? 180;
    gaze.alt = Math.max(24, Math.min(58, best?.alt ?? 40));
    gaze.on = true;
    lockScroll(true);
    document.documentElement.classList.add("is-gazing");
    return () => {
      gaze.on = false;
      lockScroll(false);
      document.documentElement.classList.remove("is-gazing");
    };
  }, []);
  useEffect(() => {
    const pool = new Map<string, HTMLSpanElement>();
    let frame = requestAnimationFrame(function run() {
      const box = names.current;
      if (box) {
        const { clientWidth: w, clientHeight: h } = box;
        for (const n of named) {
          let el = pool.get(n.name);
          if (!el) {
            if (!n.seen) continue;
            el = document.createElement("span");
            el.className = `is-${n.kind}`;
            el.textContent = n.name;
            box.append(el);
            pool.set(n.name, el);
          }
          el.style.opacity = n.seen ? String(gaze.k) : "0";
          if (n.seen) el.style.transform = `translate(${(n.x * w).toFixed(1)}px, ${(n.y * h).toFixed(1)}px)`;
        }
      }
      frame = requestAnimationFrame(run);
    });
    return () => {
      cancelAnimationFrame(frame);
      pool.forEach((el) => el.remove());
    };
  }, []);
  const layer = useRef<HTMLDivElement>(null);
  useEffect(() => layer.current?.focus(), []);
  const from = useRef<{ x: number; y: number } | null>(null);
  const up = [moon.alt > 2 && `the ${moonName(moon)} in the ${compass(moon.az)}`, ...planets.filter((p) => p.alt > 5).map((p) => `${p.name} in the ${compass(p.az)}`)].filter(Boolean);
  return createPortal(
    <div
      ref={layer}
      className="cy cy-look"
      role="dialog"
      aria-modal
      aria-label={`The sky above Indore at ${timeOf(ms)}`}
      tabIndex={-1}
      onKeyDown={(e) => {
        const step: Record<string, [number, number]> = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] };
        if (e.key === "Escape") onClose();
        else if (step[e.key]) gaze.turn(...step[e.key]);
        else return;
        e.preventDefault();
      }}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest("button")) return;
        from.current = { x: e.clientX, y: e.clientY };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!from.current) return;
        const k = 68 / window.innerHeight;
        gaze.turn((from.current.x - e.clientX) * k, (e.clientY - from.current.y) * k);
        from.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={() => (from.current = null)}
      onPointerCancel={() => (from.current = null)}
    >
      <div className="cy-look__names" ref={names} aria-hidden />
      <p className="sr-only">{up.length ? `Up now: ${up.join(", ")}.` : "No moon or planets are up now."} Use the arrow keys to look around.</p>
      <div className="cy-look__bar">
        <p>
          <strong>Above Indore, {timeOf(ms)}</strong>
          <span>{day ? "The stars are up there by day too, behind the light. Drag to look around." : "Drag to look around."}</span>
        </p>
        <Button variant="primary" onClick={onClose}>
          Back to the city
        </Button>
      </div>
    </div>,
    document.body,
  );
}
