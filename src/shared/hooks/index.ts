import { useEffect, useRef, useState, type RefObject } from "react";
import { ScrollTrigger } from "../gsap";

/* ------------------------------------------------------------------ */
/* Reduced motion                                                      */
/* ------------------------------------------------------------------ */
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
const PHONE_QUERY = "(max-width: 639.98px)";

/** Only an explicit system reduced-motion preference disables motion. Phone sizing is separate. */
export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia(REDUCED_QUERY).matches;
}

export function useIsPhone() {
  const [phone, setPhone] = useState(() => typeof window !== "undefined" && window.matchMedia(PHONE_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(PHONE_QUERY);
    const on = () => setPhone(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return phone;
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(prefersReducedMotion);
  useEffect(() => {
    const mq = window.matchMedia(REDUCED_QUERY);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

/* ------------------------------------------------------------------ */
/* Countdown                                                           */
/* ------------------------------------------------------------------ */
export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  done: boolean;
}

function diff(target: number): CountdownParts {
  const ms = Math.max(0, target - Date.now());
  const s = Math.floor(ms / 1000);
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
    done: ms === 0,
  };
}

export function useCountdown(iso: string) {
  const target = new Date(iso).getTime();
  const [parts, setParts] = useState(() => diff(target));
  useEffect(() => {
    const id = window.setInterval(() => setParts(diff(target)), 1000);
    return () => window.clearInterval(id);
  }, [target]);
  return parts;
}

export const pad = (n: number, len = 2) => String(n).padStart(len, "0");

/* ------------------------------------------------------------------ */
/* Web fonts — each design system loads only its own families          */
/* ------------------------------------------------------------------ */
export function useFontStylesheet(href: string) {
  useEffect(() => {
    if (document.querySelector(`link[data-font="${href}"]`)) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.dataset.font = href;
    document.head.appendChild(link);
  }, [href]);
}

/* ------------------------------------------------------------------ */
/* Active section (for nav highlighting / HUD readouts)                */
/* ------------------------------------------------------------------ */
export function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  const key = ids.join("|");
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return active;
}

/* ------------------------------------------------------------------ */
/* Scroll → 3D bridge. Mutable refs, so scrolling never re-renders React */
/* ------------------------------------------------------------------ */
export function useScrollProgress() {
  const progress = useRef(0);
  useEffect(() => {
    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        progress.current = self.progress;
      },
    });
    progress.current = st.progress;
    return () => st.kill();
  }, []);
  return progress;
}

/**
 * Normalised scroll position (0–1) at which each section reaches the top of
 * the viewport. Scenes use these as camera keyframe stops so every section
 * lands on its own composed shot.
 */
export function useSectionStops(ids: string[], rootRef?: RefObject<HTMLElement | null>) {
  const stops = useRef<number[]>(ids.map((_, i) => i / Math.max(1, ids.length - 1)));
  const key = ids.join("|");
  useEffect(() => {
    const measure = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max <= 0) return;
      stops.current = ids.map((id, i) => {
        if (i === 0) return 0;
        const el = document.getElementById(id);
        if (!el) return i / (ids.length - 1);
        const top = el.getBoundingClientRect().top + window.scrollY;
        return Math.min(1, Math.max(0, top / max));
      });
      // Final stop always reaches the end of the page.
      stops.current[stops.current.length - 1] = 1;
    };
    measure();
    ScrollTrigger.addEventListener("refresh", measure);
    window.addEventListener("resize", measure);
    const ro = new ResizeObserver(measure);
    if (rootRef?.current) ro.observe(rootRef.current);
    return () => {
      ScrollTrigger.removeEventListener("refresh", measure);
      window.removeEventListener("resize", measure);
      ro.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return stops;
}

/* ------------------------------------------------------------------ */
/* Pointer (window-level so it works while the canvas sits behind DOM) */
/* ------------------------------------------------------------------ */
export const pointer = { x: 0, y: 0, moved: false, fine: false };
if (typeof window !== "undefined") {
  window.addEventListener(
    "pointermove",
    (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
      pointer.moved = true;
      pointer.fine = e.pointerType === "mouse" || e.pointerType === "pen";
    },
    { passive: true },
  );
}

/* ------------------------------------------------------------------ */
/* Keep scroll-trigger positions accurate when layout shifts           */
/* (web fonts arriving, conditional form fields, accordions…)          */
/* ------------------------------------------------------------------ */
export function useLayoutRefresh(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let timer = 0;
    let last = el.offsetHeight;
    const ro = new ResizeObserver(() => {
      const h = el.offsetHeight;
      if (Math.abs(h - last) < 2) return;
      last = h;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    });
    ro.observe(el);
    const onFonts = () => ScrollTrigger.refresh();
    document.fonts?.addEventListener?.("loadingdone", onFonts);
    return () => {
      ro.disconnect();
      window.clearTimeout(timer);
      document.fonts?.removeEventListener?.("loadingdone", onFonts);
    };
  }, [root]);
}

/* ------------------------------------------------------------------ */
/* Has the page scrolled past a threshold? (nav backgrounds)           */
/* ------------------------------------------------------------------ */
export function useScrolled(threshold = 40) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > threshold);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [threshold]);
  return scrolled;
}

/* ------------------------------------------------------------------ */
/* Lock body scroll (mobile menus)                                     */
/* ------------------------------------------------------------------ */
export function useBodyLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [locked]);
}
