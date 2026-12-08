import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "./gsap";
import { prefersReducedMotion } from "./hooks";

let lenis: Lenis | null = null;

/**
 * Lenis smooth scrolling driven by GSAP's ticker, so ScrollTrigger, pinning and
 * Lenis read the same scroll position on the same frame.
 */
export function useLenis(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const instance = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.95, touchMultiplier: 1.2 });
    lenis = instance;
    instance.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      instance.destroy();
      lenis = null;
    };
  }, [enabled]);
}

export function lockScroll(locked: boolean) {
  if (lenis) {
    if (locked) lenis.stop();
    else lenis.start();
  }
  document.documentElement.style.overflow = locked ? "hidden" : "";
}

/** Scroll to a section (smoothly unless reduced motion) and move focus to it. */
export function goTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduced = prefersReducedMotion();
  if (lenis && !reduced) {
    const l = lenis;
    // If the layout shifted while travelling (a collapsing row, a late font), land precisely.
    l.scrollTo(el, {
      duration: 1.8,
      easing: (t) => 1 - Math.pow(1 - t, 4),
      onComplete: () => {
        if (Math.abs(el.getBoundingClientRect().top) > 2) l.scrollTo(el, { duration: 0.5 });
      },
    });
  }
  else el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
  history.replaceState(null, "", id === "top" ? location.pathname : `#${id}`);
}

/**
 * Global scroll progress + camera keyframe stops measured from the real layout
 * (pin spacers included), written into a scene's mutable world object.
 */
export function useScrollWorld(anchors: { id: string; frac: number }[], sink: { progress: number; stops: number[] }) {
  useEffect(() => {
    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        sink.progress = self.progress;
      },
    });
    const measure = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max <= 0) return;
      sink.stops = anchors.map(({ id, frac }, i) => {
        const el = document.getElementById(id);
        if (!el) return i / (anchors.length - 1);
        const box = el.parentElement?.classList.contains("pin-spacer") ? el.parentElement : el;
        const top = box.getBoundingClientRect().top + window.scrollY;
        return Math.min(1, Math.max(0, (top + frac * box.offsetHeight) / max));
      });
      sink.progress = st.progress;
    };
    measure();
    ScrollTrigger.addEventListener("refresh", measure);
    return () => {
      ScrollTrigger.removeEventListener("refresh", measure);
      st.kill();
    };
  }, [anchors, sink]);
}
