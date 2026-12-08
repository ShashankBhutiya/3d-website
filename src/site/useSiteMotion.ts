import type { RefObject } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "../shared/gsap";

/**
 * Motion grammar: everything opens from the meridian. Left-hemisphere content
 * emerges leftward from the line, right-hemisphere content rightward; headlines
 * rise out of masks; the world recedes behind editorial pages and returns.
 */
export function useSiteMotion(
  root: RefObject<HTMLElement | null>,
  { ready, reduced, onSceneActive }: { ready: boolean; reduced: boolean; onSceneActive: (on: boolean) => void },
) {
  // Scroll choreography (independent of loading).
  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const curtain = q(".mx-curtain")[0];
      const rail = q(".mx-rail")[0];

      // NOTE: pins must be created before any trigger further down the page,
      // so those triggers account for the pin spacing when they refresh.
      // Why: pinned sequence of four frames.
      const why = q("#why")[0];
      const frames = q(".mx-why__frame");
      const ticks = q(".mx-why__ticks li");
      if (why && frames.length && !reduced) {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: why, start: "top top", end: `+=${frames.length * 95}%`, pin: true, scrub: 0.6, anticipatePin: 1 },
        });
        frames.forEach((f, i) => {
          const num = f.querySelector(".mx-why__figure");
          const copy = f.querySelector(".mx-why__copy");
          if (i > 0) {
            tl.fromTo(f, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, i)
              .fromTo(num, { clipPath: "inset(100% 0 0 0)", yPercent: 18 }, { clipPath: "inset(0% 0 0 0)", yPercent: 0, duration: 0.45, ease: "power3.out" }, i)
              .fromTo(copy, { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.35, ease: "power2.out" }, i + 0.12);
          }
          if (ticks[i]) tl.fromTo(ticks[i], { "--k": 0 }, { "--k": 1, duration: 0.6, ease: "none" }, i);
          if (i < frames.length - 1) {
            tl.to(num, { clipPath: "inset(0 0 100% 0)", yPercent: -18, duration: 0.4, ease: "power3.in" }, i + 0.62)
              .to(copy, { opacity: 0, x: 40, duration: 0.3, ease: "power2.in" }, i + 0.62)
              .set(f, { autoAlpha: 0 }, i + 1);
          }
        });
        tl.to({}, { duration: 0.4 });
      }

      // World curtain: the 3D layer recedes behind the editorial pages (judges → FAQ)
      // and returns for the finale. Cover = into × (1 − out), so it can't get stuck.
      // While fully covered the renderer pauses entirely.
      let into = 0;
      let out = 0;
      const apply = () => {
        const v = into * (1 - out);
        gsap.set(curtain, { opacity: v });
        onSceneActive(v < 0.995);
      };
      ScrollTrigger.create({
        trigger: "#judges",
        start: "top bottom",
        end: "top 25%",
        onUpdate: (s) => {
          into = s.progress;
          apply();
        },
        onRefresh: (s) => {
          into = s.progress;
          apply();
        },
      });
      ScrollTrigger.create({
        trigger: "#register",
        start: "top bottom",
        end: "top 15%",
        onUpdate: (s) => {
          out = s.progress;
          apply();
        },
        onRefresh: (s) => {
          out = s.progress;
          apply();
        },
      });

      // The meridian rail appears once the hero's own seam has left the frame.
      gsap.fromTo(rail, { opacity: 0 }, { opacity: 1, ease: "none", scrollTrigger: { trigger: "#tracks", start: "top 80%", end: "top 30%", scrub: true } });
      gsap.to(".mx-rail__pulse", {
        top: "100%",
        ease: "none",
        scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
      });

      // Timeline axis fill + node activation.
      const axis = q(".mx-axis")[0];
      if (axis) {
        gsap.fromTo(".mx-axis__fill", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: axis, start: "top 65%", end: "bottom 65%", scrub: true } });
        q("[data-axis]").forEach((el) =>
          ScrollTrigger.create({ trigger: el, start: "top 65%", onToggle: (s) => el.classList.toggle("is-passed", s.isActive || s.progress > 0) }),
        );
      }

      if (reduced) return;

      // Hemisphere reveals: open away from the meridian.
      const reveal = (sel: string, from: gsap.TweenVars) => {
        const els = q(sel);
        if (!els.length) return;
        gsap.set(els, from);
        ScrollTrigger.batch(els, {
          start: "top 88%",
          once: true,
          onEnter: (batch) => {
            const onScreen = batch.filter((e) => e.getBoundingClientRect().bottom > 0);
            const passed = batch.filter((e) => !onScreen.includes(e));
            if (passed.length) gsap.set(passed, { clearProps: "all" });
            gsap.to(onScreen, {
              x: 0,
              y: 0,
              opacity: 1,
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.15,
              ease: "expo.out",
              stagger: Math.min(0.08, 0.5 / Math.max(1, onScreen.length)),
              clearProps: "clipPath,transform",
            });
          },
        });
      };
      reveal('[data-reveal="l"]', { x: 60, opacity: 0, clipPath: "inset(0% 0% 0% 100%)" });
      reveal('[data-reveal="r"]', { x: -60, opacity: 0, clipPath: "inset(0% 100% 0% 0%)" });
      reveal('[data-reveal="row"]', { opacity: 0, clipPath: "inset(0% 50% 0% 50%)" });
      reveal("[data-reveal]:not([data-reveal=l]):not([data-reveal=r]):not([data-reveal=row])", { y: 24, opacity: 0 });

      // Headlines rise out of line masks.
      q("[data-lines]").forEach((el) => {
        SplitText.create(el, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 105,
              duration: 1.25,
              ease: "expo.out",
              stagger: 0.1,
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            }),
        });
      });

      // Intro statement: words light up as you read.
      q("[data-words]").forEach((el) => {
        const split = SplitText.create(el, { type: "words" });
        gsap.fromTo(
          split.words,
          { opacity: 0.14 },
          { opacity: 1, ease: "none", stagger: 0.08, scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: 0.6 } },
        );
      });

      // Prize pool: odometer digits roll into place.
      const odo = q(".mx-odo__col");
      if (odo.length) {
        ScrollTrigger.create({
          trigger: ".mx-pool",
          start: "top 80%",
          once: true,
          onEnter: () =>
            odo.forEach((col, i) => {
              const d = Number((col as HTMLElement).dataset.digit);
              gsap.fromTo(col.firstElementChild, { yPercent: 0 }, { yPercent: -d * 10, duration: 1.8 + i * 0.18, ease: "expo.out", delay: i * 0.05 });
            }),
        });
      }
    },
    { scope: root, dependencies: [reduced] },
  );

  // Entrance: the loader's meridian splits open and the name parts around the tower.
  useGSAP(
    () => {
      if (!ready) return;
      const q = gsap.utils.selector(root);
      if (reduced) {
        gsap.set(".mx-loader", { autoAlpha: 0 });
        q(".mx-odo__col").forEach((col) => gsap.set(col.firstElementChild, { yPercent: -Number((col as HTMLElement).dataset.digit) * 10 }));
        return;
      }
      const tl = gsap.timeline({ defaults: { ease: "expo.inOut" } });
      tl.to(".mx-loader__line", { scaleY: 1, duration: 0.7, ease: "power2.inOut" }, 0)
        .to(".mx-loader__label", { opacity: 0, duration: 0.3 }, 0.5)
        .to(".mx-loader__half--l", { xPercent: -100, duration: 1.3 }, 0.75)
        .to(".mx-loader__half--r", { xPercent: 100, duration: 1.3 }, 0.75)
        .to(".mx-loader__line", { opacity: 0, duration: 0.6, ease: "power1.out" }, 1.5)
        .set(".mx-loader", { autoAlpha: 0 }, 2.1)
        .from(q('[data-hero="l"] > span'), { xPercent: 105, duration: 1.6, ease: "expo.out" }, 1.15)
        .from(q('[data-hero="r"] > span'), { xPercent: -105, duration: 1.6, ease: "expo.out" }, 1.15)
        .from(q('[data-hero="v"] > span'), { yPercent: 100, duration: 1.6, ease: "expo.out" }, 1.15)
        .from(q('[data-hero="fade"]'), { opacity: 0, y: 16, duration: 1.1, stagger: 0.08, ease: "power3.out" }, 1.6)
        .from(".mx-nav", { opacity: 0, y: -10, duration: 1, ease: "power3.out" }, 1.7);
    },
    { scope: root, dependencies: [ready, reduced] },
  );
}
