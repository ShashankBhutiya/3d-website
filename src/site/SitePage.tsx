import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { event } from "../shared/content/event";
import { SceneCanvas } from "../shared/three/SceneCanvas";
import { isIntegratedGPU, type Quality } from "../shared/three/quality";
import { useActiveSection, useFontStylesheet, useLayoutRefresh, useReducedMotion } from "../shared/hooks";
import { gsap, ScrollTrigger } from "../shared/gsap";
import { MeridianScene } from "./scene/MeridianScene";
import { resetWorld, world } from "./scene/world";
import { useLenis, useWorldScroll } from "./scroll";

import { useSiteMotion } from "./useSiteMotion";
import { Curtain, Footer, Loader, Nav, Rail } from "./sections/Chrome";
import { Hero } from "./sections/Hero";
import { Intro, Why } from "./sections/Story";
import { Rewards, Timeline, Tracks } from "./sections/Program";
import { Judges, Sponsors } from "./sections/People";
import { Faq, Schedule } from "./sections/Info";
import { Register } from "./sections/Register";
import "./site.css";
import "../mobile.css";

const FONTS =
  "https://fonts.googleapis.com/css2?family=Anybody:ital,wdth,wght@0,50..150,100..900;1,50..150,100..900&family=Martian+Mono:wdth,wght@75..112.5,300..600&family=Schibsted+Grotesk:ital,wght@0,400..700;1,400..700&display=swap";

const SECTIONS = ["top", "intro", "why", "tracks", "timeline", "rewards", "judges", "sponsors", "schedule", "faq", "register"];

export default function SitePage() {
  useFontStylesheet(FONTS);
  const reduced = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [sceneActive, setSceneActive] = useState(true);
  const active = useActiveSection(SECTIONS);

  // Integrated GPUs start one rung lower: capped DPR, no MSAA (bloom hides the difference).
  const qualityOverride = useMemo<Partial<Quality>>(
    () => (isIntegratedGPU() ? { dpr: [1, 1.25], samples: 0, tier: "medium" } : { dpr: [1, 1.5] }),
    [],
  );

  useEffect(() => {
    resetWorld();
    document.title = `${event.name} — The Meridian`;
    // Content must never wait on the GPU: reveal after 5 s regardless.
    const t = window.setTimeout(() => setReady(true), 5000);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!ready) return;
    gsap.to(world, { ignition: 1, duration: reduced ? 0 : 3.2, delay: reduced ? 0 : 0.8, ease: "power3.inOut" });
  }, [ready, reduced]);

  useLenis(!reduced);
  useWorldScroll();
  useLayoutRefresh(root);
  const onSceneActive = useCallback((on: boolean) => setSceneActive((prev) => (prev === on ? prev : on)), []);
  useSiteMotion(root, { ready, reduced, onSceneActive });

  return (
    <div className="mx" ref={root}>
      <SceneCanvas
        className="mx-canvas"
        camera={{ fov: 36, position: [0, 1.2, 86] }}
        onReady={() => setReady(true)}
        active={sceneActive}
        shadows
        qualityOverride={qualityOverride}
        fallback={<div className="mx-canvas__fallback" />}
      >
        {(q) => <MeridianScene quality={q} reduced={reduced} />}
      </SceneCanvas>
      <div className="mx-shade" aria-hidden />
      <Curtain />
      <Rail />
      <Nav active={active} />

      <main>
        <Hero />
        <Intro />
        <Why />
        <Tracks />
        <Timeline />
        <Rewards />
        <Judges />
        <Sponsors />
        <Schedule />
        <Faq />
        <Register />
      </main>
      <Footer />

      <Loader ready={ready} />
    </div>
  );
}
