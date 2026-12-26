import { useEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode } from "react";
import { Link } from "react-router";
import { useFrame } from "@react-three/fiber";
import { SceneCanvas } from "../shared/three/SceneCanvas";
import { useFontStylesheet, useReducedMotion } from "../shared/hooks";
import { event } from "../shared/content/event";
import { CyberScene, CV_SECTIONS } from "../versions/cyberverse/scene/CyberScene";
import { FrontierScene, DF_SECTIONS } from "../versions/digital-frontier/scene/FrontierScene";
import type { Quality } from "../shared/three/quality";
import "./design-preview.css";

/** The city's colours: a cool world, and one warm accent that belongs to the builder. */
const CITY_PALETTE = [
  { hex: "#06071a", name: "Night" },
  { hex: "#1d4472", name: "Facade" },
  { hex: "#3be8f7", name: "Cyan" },
  { hex: "#8f6bff", name: "Violet" },
  { hex: "#ff3d9a", name: "Magenta" },
  { hex: "#ff7a3c", name: "Builder warm" },
];

const FONTS =
  "https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@600;700&family=IBM+Plex+Mono:wght@500&family=Archivo:wdth,wght@62..125,200..700&family=Instrument+Serif:ital@1&display=swap";

/** Drives a preview camera through the whole flight path and back, slowly. */
function AutoFlight({ progress, hover, reduced }: { progress: MutableRefObject<number>; hover: MutableRefObject<boolean>; reduced: boolean }) {
  const t = useRef(0);
  useFrame((_, dt) => {
    if (reduced) {
      progress.current = 0;
      return;
    }
    t.current += Math.min(dt, 0.05) * (hover.current ? 3 : 1);
    progress.current = 0.5 - 0.5 * Math.cos(t.current * 0.045);
  });
  return null;
}

function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(true);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.05 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return [ref, inView] as const;
}

interface Direction {
  id: "cyberverse" | "digital-frontier";
  code: "A" | "B";
  name: string;
  path: string;
  summary: string;
  palette: { hex: string; name: string }[];
  type: string;
  motion: string;
  title: ReactNode;
  sections: readonly string[];
  render: (q: Quality, progress: MutableRefObject<number>, stops: MutableRefObject<number[]>, reduced: boolean) => ReactNode;
  camera: { fov: number; position: [number, number, number] };
}

const directions: Direction[] = [
  {
    id: "cyberverse",
    code: "A",
    name: "Cyberverse",
    path: "/cyberverse",
    summary:
      "A neon city you fly through. Holographic panels, a live grid and glitch-decoded type give the event a fast, high-energy, maker-first voice.",
    palette: [
      { hex: "#00f0ff", name: "Neon cyan" },
      { hex: "#2d6bff", name: "Electric blue" },
      { hex: "#8a3ffc", name: "Violet" },
      { hex: "#ff2bd6", name: "Magenta" },
      { hex: "#04050d", name: "Void" },
    ],
    type: "Chakra Petch · IBM Plex Sans · IBM Plex Mono",
    motion: "Street-level flight, scan-line wipes, scrambled headlines",
    title: (
      <span className="dp-title dp-title--cv" aria-hidden>
        CYBER<span>VERSE</span>
      </span>
    ),
    sections: CV_SECTIONS,
    render: (q, progress, stops, reduced) => <CyberScene quality={q} progress={progress} stops={stops} reduced={reduced} />,
    camera: { fov: 55, position: [6, 24, 50] },
  },
  {
    id: "digital-frontier",
    code: "B",
    name: "Digital Frontier",
    path: "/digital-frontier",
    summary:
      "A monumental colonnade leading to an illuminated portal. Dark metal, amber light and slow cinematic camera moves give the event a premium, global-stage presence.",
    palette: [
      { hex: "#f5b26b", name: "Portal amber" },
      { hex: "#ff7a3d", name: "Ember" },
      { hex: "#ece8e1", name: "Platinum" },
      { hex: "#5fb3b8", name: "Teal haze" },
      { hex: "#06070a", name: "Obsidian" },
    ],
    type: "Archivo Expanded · Instrument Serif",
    motion: "Letterbox title sequence, masked type reveals, slow dolly",
    title: (
      <span className="dp-title dp-title--df" aria-hidden>
        <span>Digital</span> Frontier
      </span>
    ),
    sections: DF_SECTIONS,
    render: (q, progress, stops, reduced) => <FrontierScene quality={q} progress={progress} stops={stops} reduced={reduced} />,
    camera: { fov: 40, position: [0, 4.2, 66] },
  },
];

function PreviewCard({ d, reduced }: { d: Direction; reduced: boolean }) {
  const [stageRef, inView] = useInView<HTMLAnchorElement>();
  const progress = useRef(0);
  const hover = useRef(false);
  const stops = useRef(d.sections.map((_, i) => i / (d.sections.length - 1)));
  const [ready, setReady] = useState(false);
  const override = useMemo<Partial<Quality>>(() => ({ dpr: [1, 1.25], density: 0.5, reflections: false, samples: 0 }), []);

  return (
    <article
      className={`dp-card dp-card--${d.id}`}
      onPointerEnter={() => (hover.current = true)}
      onPointerLeave={() => (hover.current = false)}
      aria-labelledby={`dp-${d.id}`}
    >
      <Link to={d.path} className="dp-card__stage" ref={stageRef} tabIndex={-1} aria-hidden>
        <SceneCanvas
          className={`dp-card__canvas ${ready ? "is-ready" : ""}`}
          camera={d.camera}
          active={inView}
          qualityOverride={override}
          onReady={() => setReady(true)}
          toneMappingExposure={d.id === "digital-frontier" ? 1.1 : 1}
          fallback={<div className={`dp-card__fallback dp-card__fallback--${d.id}`} />}
        >
          {(q) => (
            <>
              <AutoFlight progress={progress} hover={hover} reduced={reduced} />
              {d.render(q, progress, stops, reduced)}
            </>
          )}
        </SceneCanvas>
        <span className="dp-card__shade" />
        <span className="dp-card__badge">{d.code}</span>
        {d.title}
        <span className="dp-card__live">
          <i /> Live 3D preview
        </span>
      </Link>

      <div className="dp-card__body">
        <p className="dp-kicker">Direction {d.code}</p>
        <h2 id={`dp-${d.id}`} className="dp-card__name">
          {d.name}
        </h2>
        <p className="dp-card__summary">{d.summary}</p>
        <dl className="dp-specs">
          <div>
            <dt>Palette</dt>
            <dd>
              <ul className="dp-swatches">
                {d.palette.map((p) => (
                  <li key={p.hex} style={{ background: p.hex }} title={`${p.name} ${p.hex}`}>
                    <span className="sr-only">
                      {p.name} {p.hex}
                    </span>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
          <div>
            <dt>Type</dt>
            <dd>{d.type}</dd>
          </div>
          <div>
            <dt>Motion</dt>
            <dd>{d.motion}</dd>
          </div>
        </dl>
        <Link to={d.path} className="dp-btn">
          Enter experience
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
            <path d="M2 8h11M9 3.5 13.5 8 9 12.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </Link>
      </div>
    </article>
  );
}

export default function DesignPreviewPage() {
  useFontStylesheet(FONTS);
  const reduced = useReducedMotion();

  useEffect(() => {
    document.title = `Design preview · ${event.name}`;
  }, []);

  return (
    <div className="dp">
      <header className="dp-header">
        <p className="dp-kicker">{event.name} · Design review</p>
        <h1 className="dp-h1">One person, one city.</h1>
        <p className="dp-lede">
          The main site is the city at the root. Every earlier direction is still live for comparison, and all of them carry the same event
          content, schedule, prizes and registration. Only the world around them changes.
        </p>
      </header>

      <main>
        <article className="dp-feature" aria-labelledby="dp-main">
          <Link to="/" className="dp-feature__stage" tabIndex={-1} aria-hidden>
            <img src="/previews/city.jpg" alt="" width={1600} height={1000} loading="eager" />
            <span className="dp-card__shade" />
            <span className="dp-card__badge dp-feature__badge">Main</span>
          </Link>
          <div className="dp-card__body">
            <p className="dp-kicker">Main site · /</p>
            <h2 id="dp-main" className="dp-card__name">
              Cyberverse: One person, one city
            </h2>
            <p className="dp-card__summary">
              A lone builder on a rooftop faces a colossal neon city. The first scroll pulls back until they are a dot, then follows them by
              pod through the avenues, up the tallest tower and onto its crown, where registering lights the whole city up.
            </p>
            <dl className="dp-specs">
              <div>
                <dt>Palette</dt>
                <dd>
                  <ul className="dp-swatches">
                    {CITY_PALETTE.map((p) => (
                      <li key={p.hex} style={{ background: p.hex }} title={`${p.name} ${p.hex}`}>
                        <span className="sr-only">
                          {p.name} {p.hex}
                        </span>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
              <div>
                <dt>Type</dt>
                <dd>Dela Gothic One · Onest · JetBrains Mono</dd>
              </div>
              <div>
                <dt>Motion</dt>
                <dd>Scale reveal, pod flight, spire climb, light cascade on registration</dd>
              </div>
            </dl>
            <div className="dp-feature__actions">
              <Link to="/" className="dp-btn dp-current">
                Enter the city
                <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
                  <path d="M2 8h11M9 3.5 13.5 8 9 12.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
                </svg>
              </Link>
              <Link to="/meridian" className="dp-link">
                The Meridian (previous main site) →
              </Link>
            </div>
          </div>
        </article>

        <h2 className="dp-kicker dp-section-title">Earlier directions</h2>
        <div className="dp-grid">
          {directions.map((d) => (
            <PreviewCard key={d.id} d={d} reduced={reduced} />
          ))}
        </div>
      </main>

      <section className="dp-shared" aria-labelledby="dp-shared-title">
        <h2 id="dp-shared-title" className="dp-kicker">
          Shared by every direction
        </h2>
        <ul>
          <li>
            <strong>One content source</strong>
            <span>
              {event.name} in {event.location.city}, {event.dateLabel}: the {event.prizePool} {event.prizeLabel}, the FAQ, and the same sealed sections until the
              reveal.
            </span>
          </li>
          <li>
            <strong>One registration backend</strong>
            <span>Same form logic, validation rules and API endpoint for every site.</span>
          </li>
          <li>
            <strong>Switch any time</strong>
            <span>Directions A and B have a switcher in the bottom-left corner; every site links back here from its footer.</span>
          </li>
        </ul>
      </section>
    </div>
  );
}
