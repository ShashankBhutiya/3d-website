import type { RefObject } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "../../shared/gsap";

/**
 * Digital Frontier motion language: slow, weighted, cinematic. Letterbox bars
 * open like a title sequence, type rises from behind masks, numbers settle.
 */
export function useFrontierMotion(root: RefObject<HTMLElement | null>, scrim: RefObject<HTMLElement | null>, ready: boolean, reduced: boolean) {
  useGSAP(
    () => {
      const q = gsap.utils.selector(root);

      q("[data-scrim]").forEach((section) => {
        const value = parseFloat((section as HTMLElement).dataset.scrim ?? "0.6");
        ScrollTrigger.create({
          trigger: section,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => {
            if (self.isActive) gsap.to(scrim.current, { opacity: value, duration: reduced ? 0 : 1.4, ease: "power2.inOut", overwrite: true });
          },
        });
      });

      if (reduced) {
        gsap.set(".df-letterbox__bar", { height: 0 });
        return;
      }

      // Letterbox retracts as the hero leaves the frame.
      gsap.to(".df-letterbox__bar", {
        height: 0,
        ease: "none",
        immediateRender: false,
        scrollTrigger: { trigger: q(".df-hero")[0], start: "top top", end: "bottom 40%", scrub: true },
      });

      q("[data-df-lines]").forEach((el) => {
        SplitText.create(el, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 110,
              duration: 1.4,
              ease: "expo.out",
              stagger: 0.12,
              scrollTrigger: { trigger: el, start: "top 86%", once: true },
            }),
        });
      });

      gsap.set(q("[data-df-reveal]"), { y: 36, opacity: 0 });
      ScrollTrigger.batch(q("[data-df-reveal]"), {
        start: "top 90%",
        once: true,
        onEnter: (els) => {
          const onScreen = els.filter((e) => e.getBoundingClientRect().bottom > 0);
          const passed = els.filter((e) => !onScreen.includes(e));
          if (passed.length) gsap.set(passed, { y: 0, opacity: 1 });
          gsap.to(onScreen, {
            y: 0,
            opacity: 1,
            duration: 1.3,
            ease: "power3.out",
            stagger: Math.min(0.1, 0.6 / Math.max(1, onScreen.length)),
          });
        },
      });

      const manifesto = q("[data-df-manifesto]")[0];
      if (manifesto) {
        const split = SplitText.create(manifesto, { type: "words" });
        gsap.from(split.words, {
          opacity: 0.12,
          ease: "none",
          stagger: 0.1,
          scrollTrigger: { trigger: manifesto, start: "top 78%", end: "bottom 50%", scrub: 0.8 },
        });
      }

      q("[data-count]").forEach((el) => {
        const end = Number((el as HTMLElement).dataset.count);
        const obj = { v: 0 };
        gsap.to(obj, {
          v: end,
          duration: 2.4,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
          onUpdate: () => {
            el.textContent = Math.round(obj.v).toLocaleString("en-US");
          },
        });
      });
    },
    { scope: root, dependencies: [reduced] },
  );

  // Title sequence.
  useGSAP(
    () => {
      if (!ready || reduced) return;
      const q = gsap.utils.selector(root);
      const lines = q("[data-df-hero='title']");
      const split = SplitText.create(lines, { type: "chars", mask: "chars" });
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.fromTo(".df-letterbox__bar", { height: "50vh" }, { height: "7vh", duration: 1.8, ease: "expo.inOut" }, 0)
        .from(split.chars, { yPercent: 115, duration: 1.8, stagger: 0.045 }, 0.7)
        .from(q("[data-df-hero='fade']"), { y: 24, opacity: 0, duration: 1.4, stagger: 0.12 }, 1.3)
        .from(".df-nav", { opacity: 0, y: -12, duration: 1.2 }, 1.5);
    },
    { scope: root, dependencies: [ready, reduced] },
  );
}
