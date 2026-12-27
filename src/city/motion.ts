import type { RefObject } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "../shared/gsap";

/**
 * Film grammar: captions slide in like subtitles, headlines rise letter by letter,
 * the city dims behind editorial pages and comes back, two pinned sequences
 * (billboard avenue, the spire climb) sync HTML with the camera.
 */
export function useCityMotion(
  root: RefObject<HTMLElement | null>,
  { ready, reduced, phone, onSceneActive }: { ready: boolean; reduced: boolean; phone: boolean; onSceneActive: (on: boolean) => void },
) {
  useGSAP(
    () => {
      const q = gsap.utils.selector(root);

      // --- Pins first: later triggers must measure with the pin spacing included. ---
      if (!reduced && !phone) {
        // Why: one caption per billboard as the pod passes it.
        const caps = q(".cy-why__cap");
        const ticks = q(".cy-why__ticks li");
        if (caps.length) {
          const tl = gsap.timeline({ scrollTrigger: { trigger: "#why", start: "top top", end: `+=${caps.length * 60}%`, pin: true, scrub: 0.5, anticipatePin: 1 } });
          caps.forEach((c, i) => {
            if (i > 0) tl.fromTo(c, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: "power3.out" }, i);
            if (ticks[i]) tl.fromTo(ticks[i], { "--k": 0 }, { "--k": 1, duration: 0.9, ease: "none" }, i);
            if (i < caps.length - 1) tl.to(c, { autoAlpha: 0, y: -30, duration: 0.25, ease: "power2.in" }, i + 0.72);
          });
        }
        // Timeline: an elevator panel — levels light from the bottom as the pod climbs.
        const levels = q(".cy-level");
        if (levels.length) {
          const ordered = [...levels].reverse(); // L01 first
          ScrollTrigger.create({
            trigger: "#timeline",
            start: "top top",
            end: `+=${levels.length * 28}%`,
            pin: true,
            anticipatePin: 1,
            onUpdate: (s) => {
              const lit = 1 + Math.floor(s.progress * (ordered.length - 0.6));
              ordered.forEach((el, i) => {
                el.classList.toggle("is-lit", i < lit);
                el.classList.toggle("is-current", i === lit - 1);
              });
            },
          });
        }
      }

      // --- City dimming behind editorial sections (renderer pauses when fully covered). ---
      const curtain = q(".cy-curtain")[0];
      q("[data-dim]").forEach((sec) => {
        const dim = parseFloat((sec as HTMLElement).dataset.dim ?? "0");
        ScrollTrigger.create({
          trigger: sec,
          start: "top 60%",
          end: "bottom 60%",
          onToggle: (s) => {
            if (!s.isActive) return;
            if (dim < 0.95) onSceneActive(true);
            gsap.to(curtain, {
              opacity: dim,
              duration: reduced ? 0 : 0.9,
              ease: "power2.inOut",
              overwrite: true,
              onComplete: () => onSceneActive(dim < 0.95),
            });
          },
        });
      });

      // Hero copy steps aside as the camera pulls back for the scale reveal.
      gsap.to(q(".cy-hero__block, .cy-hero__cue, .cy-hero__count, .cy-sky"), {
        opacity: 0,
        y: -30,
        ease: "none",
        scrollTrigger: { trigger: "#top", start: "top top", end: "60% top", scrub: true },
      });

      if (reduced) {
        levelsAllLit(q);
        return;
      }

      // Panels slide in from the side they live on.
      const reveal = (sel: string, from: gsap.TweenVars) => {
        const els = q(sel);
        if (!els.length) return;
        gsap.set(els, from);
        ScrollTrigger.batch(els, {
          start: "top 88%",
          once: true,
          onEnter: (batch) => {
            const on = batch.filter((e) => e.getBoundingClientRect().bottom > 0);
            const off = batch.filter((e) => !on.includes(e));
            if (off.length) gsap.set(off, { clearProps: "all" });
            gsap.to(on, { x: 0, y: 0, opacity: 1, duration: 1, ease: "power3.out", stagger: Math.min(0.07, 0.45 / Math.max(1, on.length)), clearProps: "transform" });
          },
        });
      };
      reveal('[data-reveal="l"]', { x: -50, opacity: 0 });
      reveal('[data-reveal="r"]', { x: 50, opacity: 0 });
      reveal('[data-reveal=""], [data-reveal]:not([data-reveal="l"]):not([data-reveal="r"])', { y: 30, opacity: 0 });

      // Headlines rise letter by letter out of a mask.
      q("[data-chars]").forEach((el) => {
        SplitText.create(el, {
          type: "chars,words",
          mask: "chars",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.chars, { yPercent: 110, duration: 0.9, ease: "power4.out", stagger: 0.022, scrollTrigger: { trigger: el, start: "top 88%", once: true } }),
        });
      });

      // The prize pool counts up.
      q("[data-count-to]").forEach((el) => {
        const text = (el as HTMLElement).dataset.countTo ?? "";
        const target = Number(text.replace(/[^\d]/g, ""));
        const prefix = text.match(/^[^\d]*/)?.[0] ?? "";
        const o = { v: 0 };
        gsap.to(o, {
          v: target,
          duration: 2,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
          onUpdate: () => {
            el.textContent = prefix + Math.round(o.v).toLocaleString("en-US");
          },
        });
      });

      // Judges roll gently like end credits.
      gsap.fromTo(".cy-credits", { y: 80 }, { y: -80, ease: "none", scrollTrigger: { trigger: "#judges", start: "top bottom", end: "bottom top", scrub: true } });
    },
    { scope: root, dependencies: [reduced, phone] },
  );

  // Entrance once the city has rendered.
  useGSAP(
    () => {
      if (!ready) return;
      const q = gsap.utils.selector(root);
      if (reduced) return;
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .from(q("[data-hero]"), { opacity: 0, y: 24, duration: 1.1, stagger: 0.1 }, 1.2)
        .from(".cy-nav", { opacity: 0, y: -12, duration: 0.9 }, 1.4);
    },
    { scope: root, dependencies: [ready, reduced] },
  );
}

function levelsAllLit(q: (s: string) => Element[]) {
  q(".cy-level").forEach((el) => el.classList.add("is-lit"));
}
