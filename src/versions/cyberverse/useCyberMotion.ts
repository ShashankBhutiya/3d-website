import type { RefObject } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "../../shared/gsap";

const GLYPHS = "01<>/\\[]{}#$%&*+=ABCDEFX";

/**
 * Cyberverse motion language: fast, digital, decoded. Headlines scramble in,
 * panels wipe on like a scan line, numbers count up like telemetry.
 */
export function useCyberMotion(root: RefObject<HTMLElement | null>, scrim: RefObject<HTMLElement | null>, ready: boolean, reduced: boolean) {
  useGSAP(
    () => {
      const q = gsap.utils.selector(root);

      // Scrim: the city dims behind dense sections and clears for interludes.
      q("[data-scrim]").forEach((section) => {
        const value = parseFloat((section as HTMLElement).dataset.scrim ?? "0.6");
        ScrollTrigger.create({
          trigger: section,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => {
            if (self.isActive) gsap.to(scrim.current, { opacity: value, duration: reduced ? 0 : 0.9, ease: "power2.out", overwrite: true });
          },
        });
      });

      if (reduced) return;

      // Panel wipes.
      gsap.set(q("[data-cv-reveal]"), { clipPath: "inset(0 100% 0 0)", opacity: 0 });
      ScrollTrigger.batch(q("[data-cv-reveal]"), {
        start: "top 88%",
        once: true,
        onEnter: (els) => {
          // After a jump (nav click), panels scrolled past appear instantly;
          // only what's on screen animates, with a capped total stagger.
          const onScreen = els.filter((e) => e.getBoundingClientRect().bottom > 0);
          const passed = els.filter((e) => !onScreen.includes(e));
          if (passed.length) gsap.set(passed, { opacity: 1, clipPath: "none" });
          gsap.to(onScreen, {
            clipPath: "inset(0 0% 0 0)",
            opacity: 1,
            duration: 0.85,
            ease: "power3.out",
            stagger: Math.min(0.08, 0.5 / Math.max(1, onScreen.length)),
            clearProps: "clipPath",
          });
        },
      });

      // Headings decode.
      q("[data-cv-scramble]").forEach((el) => {
        const text = el.textContent ?? "";
        gsap.from(el, {
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
          duration: 1.1,
          scrambleText: { text, chars: GLYPHS, revealDelay: 0.25, speed: 0.6 },
          onStart: () => el.setAttribute("aria-label", text),
        });
      });

      // Manifesto: word-by-word ignition.
      const manifesto = q("[data-cv-manifesto]")[0];
      if (manifesto) {
        const split = SplitText.create(manifesto, { type: "words" });
        gsap.from(split.words, {
          scrollTrigger: { trigger: manifesto, start: "top 75%", end: "bottom 45%", scrub: 0.6 },
          opacity: 0.08,
          color: "#00f0ff",
          stagger: 0.12,
          ease: "none",
        });
      }

      // Telemetry counters.
      q("[data-count]").forEach((el) => {
        const end = Number((el as HTMLElement).dataset.count);
        const obj = { v: 0 };
        gsap.to(obj, {
          v: end,
          duration: 1.6,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
          onUpdate: () => {
            el.textContent = Math.round(obj.v).toLocaleString("en-US");
          },
        });
      });
    },
    { scope: root, dependencies: [reduced] },
  );

  // Hero intro plays once the city has rendered its first frames.
  useGSAP(
    () => {
      if (!ready) return;
      const q = gsap.utils.selector(root);
      if (reduced) {
        gsap.set(q("[data-hero]"), { opacity: 1, clearProps: "all" });
        return;
      }
      const eyebrowText = q("[data-scramble-text]")[0];
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(".cv-hud__corner", { scale: 0.2, opacity: 0, duration: 0.7, stagger: 0.05 }, 0)
        .from(q("[data-hero='title']"), { yPercent: 40, opacity: 0, skewX: -12, duration: 0.9, stagger: 0.12 }, 0.1)
        .from(q("[data-hero='eyebrow']"), { opacity: 0, duration: 0.3 }, 0.15);
      if (eyebrowText) {
        tl.to(eyebrowText, { duration: 1.2, scrambleText: { text: eyebrowText.textContent ?? "", chars: GLYPHS, speed: 0.7 } }, 0.15);
      }
      tl.from(q("[data-hero='fade']"), { y: 24, opacity: 0, duration: 0.8, stagger: 0.1 }, 0.45)
        .from(q("[data-hero='countdown']"), { clipPath: "inset(0 0 100% 0)", opacity: 0, duration: 0.9, clearProps: "clipPath" }, 0.6)
        .from(".cv-nav", { y: -20, opacity: 0, duration: 0.6 }, 0.3);
    },
    { scope: root, dependencies: [ready, reduced] },
  );
}
