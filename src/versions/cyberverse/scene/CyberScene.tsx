import { useMemo, type MutableRefObject } from "react";
import * as THREE from "three";
import { Bloom, ChromaticAberration, EffectComposer, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { useCameraRig, type CameraShot } from "../../../shared/three/cameraRig";
import type { Quality } from "../../../shared/three/quality";
import { Billboards, Buildings, Traffic } from "./City";
import { DataParticles, GridFloor, Sky } from "./Atmosphere";
import { HoloCore } from "./HoloCore";
import { CV } from "./palette";

/** Section ids in scroll order — one camera shot per section. */
export const CV_SECTIONS = [
  "top",
  "about",
  "tracks",
  "manifesto",
  "schedule",
  "prizes",
  "judges",
  "partners",
  "faq",
  "register",
] as const;

const SHOTS: CameraShot[] = [
  { position: [6, 24, 50], target: [-21, 14.5, 0] }, // hero: skyline, core sits right of the headline
  { position: [26, 13, 42], target: [-2, 8, 0], roll: 0.04 },
  { position: [0, 2.6, 30], target: [0, 10, 0] }, // street level, looking up the avenue
  { position: [-4, 3.5, 8], target: [0, 14, 0], roll: -0.05 }, // beneath the core
  { position: [-1.2, 2.6, -18], target: [0, 3.5, -50] }, // racing north along the avenue
  { position: [-14, 16, -30], target: [0, 9, 0] },
  { position: [-30, 9, -4], target: [0, 10, 0], roll: 0.03 },
  { position: [-22, 28, 22], target: [0, 4, 0] },
  { position: [8, 46, 36], target: [0, 0, -6] }, // aerial over the grid
  { position: [0, 12, 34], target: [0, 11, 0] }, // back to the core for registration
];

interface Props {
  quality: Quality;
  progress: MutableRefObject<number>;
  stops: MutableRefObject<number[]>;
  reduced: boolean;
}

export function CyberScene({ quality, progress, stops, reduced }: Props) {
  const fog = useMemo(() => ({ color: CV.fog, density: quality.isMobile ? 0.016 : 0.0135 }), [quality.isMobile]);

  useCameraRig({
    shots: SHOTS,
    progress,
    stops,
    baseFov: 55,
    damping: reduced ? 6 : 2.2,
    parallax: reduced ? [0, 0] : [1.4, 0.7],
    portraitPullback: 7,
  });

  const caOffset = useMemo(() => new THREE.Vector2(0.0007, 0.0004), []);

  return (
    <>
      <color attach="background" args={[CV.void]} />
      <Sky />
      <GridFloor fog={fog} />
      <Buildings density={quality.density} fog={fog} />
      <Traffic density={quality.density} />
      <Billboards density={quality.density} />
      <HoloCore reduced={reduced} />
      <DataParticles density={quality.density} />

      {quality.postfx && (
        <EffectComposer multisampling={quality.samples}>
          <Bloom mipmapBlur luminanceThreshold={0.4} luminanceSmoothing={0.3} intensity={1.1} radius={0.72} />
          <ChromaticAberration offset={caOffset} radialModulation={false} modulationOffset={0} />
          <Vignette offset={0.25} darkness={0.6} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      )}
    </>
  );
}
