import { useMemo, type MutableRefObject } from "react";
import { Environment, Lightformer } from "@react-three/drei";
import { Bloom, EffectComposer, Noise, ToneMapping, Vignette } from "@react-three/postprocessing";
import { BlendFunction, ToneMappingMode } from "postprocessing";
import { useCameraRig, type CameraShot } from "../../../shared/three/cameraRig";
import type { Quality } from "../../../shared/three/quality";
import { Colonnade, Floor, Monoliths } from "./Architecture";
import { Dust, LightShafts, Sky } from "./Atmosphere";
import { Portal } from "./Portal";
import { DF, PORTAL_Y, PORTAL_Z } from "./palette";

/** Section ids in scroll order — one camera shot per section. */
export const DF_SECTIONS = [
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

/** A slow processional dolly toward the portal, with cranes and Dutch angles. */
const SHOTS: CameraShot[] = [
  { position: [0, 4.2, 66], target: [0, PORTAL_Y - 2, PORTAL_Z] }, // entrance: low, symmetrical
  { position: [6.5, 10, 42], target: [-2.5, 17, PORTAL_Z], roll: -0.025 },
  { position: [-7, 1.6, 24], target: [7, 30, -50], roll: 0.04 }, // worm's-eye view up the pillars and gates
  { position: [0, 34, 2], target: [0, 15, PORTAL_Z] }, // crane above the gates
  { position: [6.5, 13, -22], target: [-4, 21, PORTAL_Z], roll: 0.05 },
  { position: [0, 4.5, -48], target: [0, PORTAL_Y + 3, PORTAL_Z] },
  { position: [-6.5, 19, -62], target: [3, 19, PORTAL_Z], roll: -0.03 },
  { position: [8, 4, -72], target: [-6, 30, PORTAL_Z], roll: 0.035 },
  { position: [0, 30, -84], target: [0, 12, PORTAL_Z] },
  { position: [5, 10, -92], target: [-15, 22, PORTAL_Z] }, // the threshold, portal glowing behind the pass
];

interface Props {
  quality: Quality;
  progress: MutableRefObject<number>;
  stops: MutableRefObject<number[]>;
  reduced: boolean;
}

export function FrontierScene({ quality, progress, stops, reduced }: Props) {
  const fogDensity = quality.isMobile ? 0.0105 : 0.0092;

  useCameraRig({
    shots: SHOTS,
    progress,
    stops,
    baseFov: 40,
    damping: reduced ? 6 : 1.6,
    settle: 0.65,
    parallax: reduced ? [0, 0] : [1.1, 0.6],
    portraitPullback: 10,
  });

  const lightformers = useMemo(
    () => (
      <Environment resolution={256} frames={1}>
        <Lightformer form="ring" intensity={7} color={DF.amber} position={[0, 20, -70]} scale={20} />
        <Lightformer form="rect" intensity={1.6} color="#ffffff" position={[0, 60, 0]} rotation-x={Math.PI / 2} scale={[24, 160, 1]} />
        <Lightformer form="rect" intensity={0.9} color={DF.teal} position={[-60, 18, 0]} rotation-y={Math.PI / 2} scale={[200, 26, 1]} />
        <Lightformer form="rect" intensity={0.9} color={DF.teal} position={[60, 18, 0]} rotation-y={-Math.PI / 2} scale={[200, 26, 1]} />
        <Lightformer form="rect" intensity={0.5} color={DF.ember} position={[0, 4, 60]} scale={[80, 6, 1]} />
      </Environment>
    ),
    [],
  );

  return (
    <>
      <color attach="background" args={[DF.background]} />
      <fogExp2 attach="fog" args={[DF.fog, fogDensity]} />
      {lightformers}
      <ambientLight intensity={0.12} color={DF.teal} />
      <hemisphereLight args={[DF.haze, "#000000", 0.35]} />
      <directionalLight position={[20, 60, 40]} intensity={0.35} color={DF.white} />

      <Sky />
      <Floor reflections={quality.reflections} />
      <Colonnade fogDensity={fogDensity} />
      <Monoliths density={quality.density} />
      <Portal reduced={reduced} />
      <LightShafts reduced={reduced} />
      <Dust density={quality.density} />

      {quality.postfx && (
        <EffectComposer multisampling={quality.samples}>
          <Bloom mipmapBlur luminanceThreshold={0.7} luminanceSmoothing={0.2} intensity={1.15} radius={0.82} />
          <Vignette offset={0.2} darkness={0.78} />
          <Noise premultiply blendFunction={BlendFunction.SCREEN} opacity={0.045} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      )}
    </>
  );
}
