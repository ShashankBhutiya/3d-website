import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { site } from "../shared/content/site";
import { SceneCanvas } from "../shared/three/SceneCanvas";
import { detectQuality, isIntegratedGPU, type Quality } from "../shared/three/quality";
import { useActiveSection, useFontStylesheet, useIsPhone, useLayoutRefresh, useReducedMotion } from "../shared/hooks";
import { gsap, ScrollTrigger } from "../shared/gsap";
import { useLenis, useScrollWorld } from "../shared/scroll";
import { CityScene } from "./scene/CityScene";
import { DIRECTOR_ANCHORS } from "./scene/director";
import { resetWorld, world } from "./scene/world";
import { smooth } from "./live/astro";
import { heavens, onSky } from "./live/heavens";
import { canPhotograph } from "./live/shot";
import { useCityMotion } from "./motion";
import { StandIn } from "./StandIn";
import { Curtain, Footer, Nav } from "./sections/Chrome";
import { useLoaderReveal } from "../shared/loader/useLoader";
import { Hero } from "./sections/Hero";
import { Intro, Why } from "./sections/Story";
import { Rewards, Timeline, Tracks } from "./sections/Program";
import { Judges, Organizers, Partners } from "./sections/People";
import { More } from "./sections/More";
import { Faq } from "./sections/Info";
import { Register } from "./sections/Register";

import { lockScroll } from "../shared/scroll";
import { useSpiralWatching } from "../shared/loader/useLoader";
import "./city.css";
import "../mobile.css";

const FONTS =
  "https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=JetBrains+Mono:wght@400;500&family=Onest:wght@400;500;600&display=swap";
const SECTIONS = ["top", "intro", "why", "tracks", "timeline", "rewards", "judges", "partners", "organizers", "more", "register", "faq"];

/** The film pipeline balances speed and sharpness by itself (`pace` in Film.tsx). */
const cityLadder = (q: Quality) => q;

export default function CityPage() {
  useFontStylesheet(FONTS);
  const reduced = useReducedMotion();
  const phone = useIsPhone();
  const root = useRef<HTMLDivElement>(null);
  // The scene can be shown (first picture drawn, or the 9 s safety cap: the city then fades in when it
  // is done; its shaders are built in the background on a first visit); `ready` additionally waits
  // out the loader's minimum hold, so the reveal never happens behind it.
  const [sceneReady, setSceneReady] = useState(false);
  const [drawn, setDrawn] = useState(false);
  const onDrawn = useCallback(() => {
    setDrawn(true);
    setSceneReady(true);
  }, []);
  const ready = useLoaderReveal(sceneReady);
  // Endless spiral viewing covers the page: pause the city once it has drawn, and hold the scroll
  // (the lock effect sits after useLenis below, so Lenis exists when it runs).
  const watching = useSpiralWatching();
  const [sceneActive, setSceneActive] = useState(true);
  const active = useActiveSection(SECTIONS);
  // Phones keep what quality.ts gives them (their graphics are "integrated" too, but their pixels are far smaller).
  const qualityOverride = useMemo<Partial<Quality>>(() => (detectQuality().isMobile ? {} : isIntegratedGPU() ? { dpr: [1, 1.25], samples: 0, tier: "medium" } : { dpr: [1, 1.5] }), []);

  useEffect(() => {
    resetWorld();
    // Same keyword-led title as the static HTML, so Google's rendered pass doesn't swap it out.
    document.title = site.title;
    const t = window.setTimeout(() => setSceneReady(true), 9000);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => window.clearTimeout(t);
  }, []);

  // Still building after a few seconds: have the photograph ready under the loader. The live picture
  // fades in over it, already lit; seen from the start, the city lights up instead.
  const [standIn, setStandIn] = useState(false);
  const stoodIn = useRef(false);
  useEffect(() => {
    const t = window.setTimeout(() => setStandIn(!drawn), drawn ? 1400 : 4500);
    return () => window.clearTimeout(t);
  }, [drawn]);
  useEffect(() => {
    if (ready && !drawn) stoodIn.current = true;
    if (!ready || !drawn) return;
    const still = reduced || stoodIn.current;
    gsap.to(world, { ignition: 1, duration: still ? 0 : 3.4, delay: still ? 0 : 0.3, ease: "power2.inOut" });
  }, [ready, drawn, reduced]);

  // How light it is out there, 0–1: the page puts more shade behind its words by day (--day in city.css)
  useEffect(() => {
    const root = document.documentElement;
    const tell = () => root.style.setProperty("--day", smooth(-8, 4, heavens.sun.alt).toFixed(2));
    tell();
    const off = onSky(tell);
    return () => {
      off();
      root.style.removeProperty("--day");
    };
  }, []);

  useLenis(!reduced);
  useEffect(() => {
    if (!watching) return;
    lockScroll(true);
    return () => lockScroll(false);
  }, [watching, reduced]);
  useScrollWorld(DIRECTOR_ANCHORS, world);
  useLayoutRefresh(root);
  const onSceneActive = useCallback((on: boolean) => setSceneActive((p) => (p === on ? p : on)), []);
  useCityMotion(root, { ready, reduced, phone, onSceneActive });

  return (
    <div className="cy" ref={root}>
      <SceneCanvas
        className={drawn ? "cy-canvas is-on" : "cy-canvas"}
        camera={{ fov: 42, position: [1.2, 65.7, 8] }}
        onReady={onDrawn}
        selfReady
        ladder={cityLadder}
        active={sceneActive && !(watching && sceneReady)}
        qualityOverride={qualityOverride}
        fallback={<StandIn />}
      >
        {(q, up) => <CityScene quality={q} reduced={reduced} onReady={up} />}
      </SceneCanvas>
      {standIn && <StandIn />}
      <div className="cy-shade" aria-hidden />
      <Curtain />
      <Nav active={active} />
      <main>
        <Hero live={drawn && canPhotograph()} />
        <Intro />
        <Why />
        <Tracks />
        <Timeline />
        <Rewards />
        <Judges />
        <Partners />
        <Organizers />
        <More />
        <Register />
        <Faq />
      </main>
      <Footer />
    </div>
  );
}
