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
import { CV_SECTIONS, CyberScene } from "./scene/CyberScene";
import { CvFooter, CvHud, CvLoader, CvNav } from "./sections/Chrome";
import { CvHero } from "./sections/Hero";
import { CvAbout, CvFaq, CvJudges, CvManifesto, CvPartners, CvPrizes, CvSchedule, CvTracks } from "./sections/Content";
import { CvRegister } from "./sections/Register";
import { useCyberMotion } from "./useCyberMotion";
import "./cyberverse.css";
import "../../mobile.css";

const FONTS =
  "https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&display=swap";

const SECTIONS = [...CV_SECTIONS];

export default function CyberversePage() {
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
    document.title = `Cyberverse · ${event.name}`;
    // Never trap visitors behind the loader if the GPU is slow to respond.
    const t = window.setTimeout(() => setReady(true), 6000);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => window.clearTimeout(t);
  }, []);

  useCyberMotion(root, scrim, ready, reduced);
  useLayoutRefresh(root);

  return (
    <div className="cv" ref={root}>
      <SceneCanvas
        className={`cv-canvas ${ready ? "is-ready" : ""}`}
        camera={{ fov: 55, position: [6, 24, 50] }}
        onReady={onReady}
        fallback={<div className="cv-canvas__fallback" />}
      >
        {(quality) => <CyberScene quality={quality} progress={progress} stops={stops} reduced={reduced} />}
      </SceneCanvas>
      <div className="cv-scrim" ref={scrim} aria-hidden />
      <div className="cv-scanlines" aria-hidden />
      <CvHud active={active} />
      <CvNav active={active} />

      <main>
        <CvHero />
        <CvAbout />
        <CvTracks />
        <CvManifesto />
        <CvSchedule />
        <CvPrizes />
        <CvJudges />
        <CvPartners />
        <CvFaq />
        <CvRegister />
      </main>
      <CvFooter />

      <CvLoader ready={ready} />
      <VersionSwitcher current="cyberverse" />
    </div>
  );
}
