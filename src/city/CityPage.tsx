import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { site } from "../shared/content/site";
import { SceneCanvas } from "../shared/three/SceneCanvas";
import { isIntegratedGPU, type Quality } from "../shared/three/quality";
import { useActiveSection, useFontStylesheet, useLayoutRefresh, useReducedMotion } from "../shared/hooks";
import { gsap, ScrollTrigger } from "../shared/gsap";
import { useLenis, useScrollWorld } from "../shared/scroll";
import { CityScene } from "./scene/CityScene";
import { DIRECTOR_ANCHORS } from "./scene/director";
import { resetWorld, world } from "./scene/world";
import { useCityMotion } from "./motion";
import { Curtain, Footer, Nav, SkylineFallback } from "./sections/Chrome";
import { useLoaderReveal } from "../shared/loader/useLoader";
import { Hero } from "./sections/Hero";
import { Intro, Why } from "./sections/Story";
import { Rewards, Timeline, Tracks } from "./sections/Program";
import { Judges, Organizers, Partners } from "./sections/People";
import { Evaluation } from "./sections/Evaluation";
import { Sponsor } from "./sections/Sponsor";
import { Crew } from "./sections/Crew";
import { Faq, Schedule } from "./sections/Info";
import { Register } from "./sections/Register";

import { lockScroll } from "../shared/scroll";
import { useSpiralWatching } from "../shared/loader/useLoader";
import "./city.css";

const FONTS =
  "https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=JetBrains+Mono:wght@400;500&family=Onest:wght@400;500;600&display=swap";
const SECTIONS = ["top", "intro", "why", "tracks", "timeline", "rewards", "evaluation", "judges", "partners", "organizers", "sponsor", "join", "schedule", "register", "faq"];

export default function CityPage() {
  useFontStylesheet(FONTS);
  const reduced = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  // The scene can be shown (first frame drawn, or the 5 s safety cap); `ready` additionally waits
  // out the ζ loader's minimum hold, so the reveal never happens behind it.
  const [sceneReady, setSceneReady] = useState(false);
  const ready = useLoaderReveal(sceneReady);
  // Endless spiral viewing covers the page: pause the city once it has drawn, and hold the scroll
  // (the lock effect sits after useLenis below, so Lenis exists when it runs).
  const watching = useSpiralWatching();
  const [sceneActive, setSceneActive] = useState(true);
  const active = useActiveSection(SECTIONS);
  const qualityOverride = useMemo<Partial<Quality>>(() => (isIntegratedGPU() ? { dpr: [1, 1.25], samples: 0, tier: "medium" } : { dpr: [1, 1.5] }), []);

  useEffect(() => {
    resetWorld();
    // Same keyword-led title as the static HTML, so Google's rendered pass doesn't swap it out.
    document.title = site.title;
    const t = window.setTimeout(() => setSceneReady(true), 5000);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (ready) gsap.to(world, { ignition: 1, duration: reduced ? 0 : 3.4, delay: reduced ? 0 : 0.3, ease: "power2.inOut" });
  }, [ready, reduced]);

  useLenis(!reduced);
  useEffect(() => {
    if (!watching) return;
    lockScroll(true);
    return () => lockScroll(false);
  }, [watching, reduced]);
  useScrollWorld(DIRECTOR_ANCHORS, world);
  useLayoutRefresh(root);
  const onSceneActive = useCallback((on: boolean) => setSceneActive((p) => (p === on ? p : on)), []);
  useCityMotion(root, { ready, reduced, onSceneActive });

  return (
    <div className="cy" ref={root}>
      <SceneCanvas
        className="cy-canvas"
        camera={{ fov: 42, position: [1.2, 65.7, 8] }}
        onReady={() => setSceneReady(true)}
        active={sceneActive && !(watching && sceneReady)}
        qualityOverride={qualityOverride}
        fallback={<SkylineFallback />}
      >
        {(q) => <CityScene quality={q} reduced={reduced} />}
      </SceneCanvas>
      <div className="cy-shade" aria-hidden />
      <Curtain />
      <Nav active={active} />
      <main>
        <Hero />
        <Intro />
        <Why />
        <Tracks />
        <Timeline />
        <Rewards />
        <Evaluation />
        <Judges />
        <Partners />
        <Organizers />
        <Sponsor />
        <Crew />
        <Schedule />
        <Register />
        <Faq />
      </main>
      <Footer />
    </div>
  );
}
