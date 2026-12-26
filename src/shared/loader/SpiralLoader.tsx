import { useEffect, useRef, useState, type ReactNode } from "react";
import { cityShown, leaveSpiral, watchSpiral, type LoaderPhase } from "./gate";
import type { SpiralId } from "./shuffle";
import type { SpiralEvent } from "./spirals/canvas";
import { createSpiral } from "./spirals/create";
import { useSpiralWatching } from "./useLoader";
import type { SpiralSize, SpiralWorkerIn } from "./spiral.worker";
import "./spiral-loader.css";

type Driver = { resize: (s: SpiralSize) => void; finish: () => void; stop: () => void };

/** The words around each spiral: its name (for screen readers), its formula, and the readout until the first one arrives. */
const ABOUT: Record<SpiralId, { name: string; formula: ReactNode; waiting: string }> = {
  zeta: { name: "The Riemann zeta spiral", formula: "ζ(½ + it)", waiting: "finding zeros" },
  primes: { name: "The prime number spiral", formula: "r = p, θ = p", waiting: "finding primes" },
  sunflower: { name: "The sunflower spiral", formula: "360°(1 − 1/φ)", waiting: "planting seeds" },
  pi: {
    name: "Is π really 22/7?",
    formula: (
      <>
        e<sup>iθ</sup> + e<sup>iπθ</sup>
      </>
    ),
    waiting: "first turn",
  },
  venus: { name: "The Venus rose", formula: "Venus 13 : 8 Earth", waiting: "year 0.0" },
  times: { name: "The times tables circle", formula: "n → kn mod 200", waiting: "k = 2" },
  circles: {
    name: "Circles drawing a Y",
    formula: (
      <>
        Σ c<sub>k</sub> e<sup>ikt</sup>
      </>
    ),
    waiting: "60 circles",
  },
};

const FADE_FALLBACK_MS = 1600;
const epochNow = () => performance.timeOrigin + performance.now();

/** Off the main thread when the browser can hand a canvas to a worker; null otherwise. */
function driveInWorker(spiral: SpiralId, canvas: HTMLCanvasElement, size: SpiralSize, startEpoch: number, reduced: boolean, onEvent: (e: SpiralEvent) => void, onFail: () => void): Driver | null {
  if (!("transferControlToOffscreen" in HTMLCanvasElement.prototype)) return null;
  let worker: Worker;
  try {
    worker = new Worker(new URL("./spiral.worker.ts", import.meta.url), { type: "module" });
  } catch {
    return null;
  }
  const send = (msg: SpiralWorkerIn, transfer: Transferable[] = []) => worker.postMessage(msg, transfer);
  const offscreen = canvas.transferControlToOffscreen();
  send({ type: "init", spiral, canvas: offscreen, startEpoch, reduced, ...size }, [offscreen]);
  worker.onmessage = (e: MessageEvent<SpiralEvent>) => onEvent(e.data);
  worker.onerror = () => {
    worker.terminate();
    onFail();
  };
  return { resize: (s) => send({ type: "resize", ...s }), finish: () => send({ type: "finish" }), stop: () => worker.terminate() };
}

function driveOnMain(spiral: SpiralId, canvas: HTMLCanvasElement, size: SpiralSize, startEpoch: number, reduced: boolean, onEvent: (e: SpiralEvent) => void): Driver {
  const ctx = canvas.getContext("2d");
  if (!ctx) return { resize() {}, finish() {}, stop() {} };
  const r = createSpiral(spiral, ctx, { reduced, onEvent });
  r.resize(size.w, size.h, size.dpr);
  let id = 0;
  const loop = () => {
    r.frame((epochNow() - startEpoch) / 1000);
    id = requestAnimationFrame(loop);
  };
  if (!reduced) id = requestAnimationFrame(loop);
  return { resize: (s) => r.resize(s.w, s.h, s.dpr), finish: () => r.finish(), stop: () => cancelAnimationFrame(id) };
}

/**
 * The home page's loader: one of the mathematical spirals (shuffle.ts picks which), drawn live
 * with a readout of what it has found so far and the formula behind it.
 */
export function SpiralLoader({ spiral, phase, onFaded }: { spiral: SpiralId; phase: LoaderPhase; onFaded: () => void }) {
  const about = ABOUT[spiral];
  const host = useRef<HTMLDivElement>(null);
  const driver = useRef<Driver | null>(null);
  const [reduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [readout, setReadout] = useState(about.waiting);
  const watching = useSpiralWatching();
  const action = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const leaving = phase !== "loading";

  // Endless viewing: Esc goes back; opened from the footer, focus moves in and returns after.
  useEffect(() => {
    if (!watching) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") leaveSpiral();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [watching]);
  useEffect(() => {
    if (!watching) return;
    const active = document.activeElement;
    const opener = active instanceof HTMLElement && !root.current?.contains(active) ? active : null;
    action.current?.focus({ preventScroll: true });
    return () => {
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [watching]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const startEpoch = epochNow();
    const measure = (): SpiralSize => {
      const r = el.getBoundingClientRect();
      return { w: r.width, h: r.height, dpr: Math.min(window.devicePixelRatio || 1, 2) };
    };
    const onEvent = (e: SpiralEvent) => setReadout(e.text);
    // The canvas is created here, not in JSX: a canvas can be handed to a worker only once,
    // and StrictMode runs this effect twice.
    let canvas = document.createElement("canvas");
    const mount = () => {
      canvas.className = "zl__canvas";
      el.appendChild(canvas);
    };
    mount();
    const fallBack = () => {
      canvas.remove();
      canvas = document.createElement("canvas");
      mount();
      driver.current = driveOnMain(spiral, canvas, measure(), startEpoch, reduced, onEvent);
    };
    driver.current = driveInWorker(spiral, canvas, measure(), startEpoch, reduced, onEvent, fallBack) ?? driveOnMain(spiral, canvas, measure(), startEpoch, reduced, onEvent);
    const ro = new ResizeObserver(() => driver.current?.resize(measure()));
    ro.observe(el);
    return () => {
      ro.disconnect();
      driver.current?.stop();
      driver.current = null;
      canvas.remove();
    };
  }, [spiral, reduced]);

  useEffect(() => {
    if (!leaving) return;
    driver.current?.finish();
    const t = window.setTimeout(onFaded, FADE_FALLBACK_MS);
    return () => window.clearTimeout(t);
  }, [leaving, onFaded]);

  // A still image has nothing to keep watching, so the loader offers it only with motion.
  const showAction = !leaving && (watching || !reduced);

  return (
    <div
      ref={root}
      className={`zl ${leaving ? "is-ready" : ""} ${watching ? "is-watching" : ""}`}
      role={watching ? "dialog" : undefined}
      aria-modal={watching || undefined}
      aria-label={watching ? about.name : undefined}
      onTransitionEnd={(e) => {
        if (leaving && e.target === e.currentTarget && e.propertyName === "opacity") onFaded();
      }}
    >
      <span className="zl__sr" role="status">
        {leaving ? "Ready" : watching ? "" : "Loading"}
      </span>
      <div className="zl__stage" aria-hidden>
        <div className="zl__curve" ref={host} />
        <p className="zl__meta">
          <span className="zl__readout">{readout}</span>
          <span className="zl__caption">{about.formula}</span>
        </p>
      </div>
      <button
        ref={action}
        type="button"
        className={`zl__action ${showAction ? "" : "is-hidden"}`}
        aria-hidden={!showAction || undefined}
        tabIndex={showAction ? undefined : -1}
        onClick={showAction ? (watching ? leaveSpiral : watchSpiral) : undefined}
      >
        {watching ? (cityShown() ? "back to the city" : "enter the city") : "keep watching"}
        <span aria-hidden>{watching ? " →" : " ∞"}</span>
      </button>
    </div>
  );
}
