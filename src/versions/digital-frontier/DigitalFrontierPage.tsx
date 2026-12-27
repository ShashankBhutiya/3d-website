import { useCallback, useEffect, useRef, useState } from "react";
import { event } from "../../shared/content/event";

import { SceneCanvas } from "../../shared/three/SceneCanvas";
import { VersionSwitcher } from "../../shared/components/VersionSwitcher";
import {
  useActiveSection,
  useFontStylesheet,
  useLayoutRefresh,
  useReducedMotion,
  useScrollProgress,
  useSectionStops,
} from "../../shared/hooks";
import { ScrollTrigger } from "../../shared/gsap";
import { DF_SECTIONS, FrontierScene } from "./scene/FrontierScene";
import { DfFooter, DfLetterbox, DfLoader, DfNav } from "./sections/Chrome";
import { DfHero } from "./sections/Hero";
import { DfAbout, DfFaq, DfJudges, DfManifesto, DfPartners, DfPrizes, DfSchedule, DfTracks } from "./sections/Content";
import { DfRegister } from "./sections/Register";
import { useFrontierMotion } from "./useFrontierMotion";
import "./digital-frontier.css";
import "../../mobile.css";

const FONTS =
  "https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,200..800&family=Instrument+Serif:ital@0;1&display=swap";

const SECTIONS = [...DF_SECTIONS];

export default function DigitalFrontierPage() {
  useFontStylesheet(FONTS);
  const root = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const progress = useScrollProgress();
  const stops = useSectionStops(SECTIONS, root);
  const active = useActiveSection(SECTIONS);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    document.title = `Digital Frontier · ${event.name}`;
    const t = window.setTimeout(() => setReady(true), 6000);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => window.clearTimeout(t);
  }, []);

  useFrontierMotion(root, scrim, ready, reduced);
  useLayoutRefresh(root);

  return (
    <div className="df" ref={root}>
      <SceneCanvas
        className={`df-canvas ${ready ? "is-ready" : ""}`}
        camera={{ fov: 40, position: [0, 4.2, 66] }}
        onReady={onReady}
        toneMappingExposure={1.1}
        fallback={<div className="df-canvas__fallback" />}
      >
        {(quality) => <FrontierScene quality={quality} progress={progress} stops={stops} reduced={reduced} />}
      </SceneCanvas>
      <div className="df-scrim" ref={scrim} aria-hidden />
      <DfLetterbox />
      <DfNav active={active} />

      <main>
        <DfHero />
        <DfAbout />
        <DfTracks />
        <DfManifesto />
        <DfSchedule />
        <DfPrizes />
        <DfJudges />
        <DfPartners />
        <DfFaq />
        <DfRegister />
      </main>
      <DfFooter />

      <DfLoader ready={ready} />
      <VersionSwitcher current="digital-frontier" />
    </div>
  );
}
