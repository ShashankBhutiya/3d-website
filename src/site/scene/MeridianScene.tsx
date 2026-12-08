import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { Bloom, EffectComposer, Noise, ToneMapping, Vignette } from "@react-three/postprocessing";
import { BlendFunction, ToneMappingMode } from "postprocessing";
import type { Quality } from "../../shared/three/quality";
import { useDirector } from "./director";
import { Monolith } from "./Monolith";
import { Atmosphere, DistantMonoliths, Ground, Sky } from "./Environment";
import { MONO, PALETTE } from "./world";

/** Shadows only change as the strata move slowly — refresh them every few frames, not every frame. */
function ShadowThrottle({ every }: { every: number }) {
  const gl = useThree((s) => s.gl);
  const n = useRef(0);
  useEffect(() => {
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    return () => {
      gl.shadowMap.autoUpdate = true;
    };
  }, [gl]);
  useFrame(() => {
    if (++n.current % every === 0) gl.shadowMap.needsUpdate = true;
  });
  return null;
}

// Dev-only profiling switches: /?off=post,reflect,shadow,atmo,distant,mono,ground
const OFF = new Set(import.meta.env.DEV ? (new URLSearchParams(location.search).get("off") ?? "").split(",") : []);

export function MeridianScene({ quality: q0, reduced }: { quality: Quality; reduced: boolean }) {
  useDirector({ reduced });
  const quality = { ...q0, postfx: q0.postfx && !OFF.has("post") };
  const shadows = !quality.isMobile && quality.tier !== "low" && !OFF.has("shadow");
  const shadowRes = quality.tier === "high" ? 2048 : 1024;

  // A static studio environment for the metal: overhead strip + cool horizon band. Rendered once.
  const env = useMemo(
    () => (
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={0.9} color="#e6ebf2" position={[0, 80, -40]} rotation-x={Math.PI / 2.2} scale={[60, 10, 1]} />
        <Lightformer form="rect" intensity={0.25} color="#2ff5a0" position={[0, 30, 40]} scale={[2, 80, 1]} />
        {/* Dim graded wall in front, so the cladding catches a soft reflection toward camera. */}
        <Lightformer form="rect" intensity={0.22} color="#b9c0c9" position={[0, 26, 150]} rotation-y={Math.PI} scale={[220, 70, 1]} />
      </Environment>
    ),
    [],
  );

  return (
    <>
      <color attach="background" args={[PALETTE.void]} />
      <fogExp2 attach="fog" args={[PALETTE.fog, quality.isMobile ? 0.0062 : 0.0055]} />
      {!OFF.has("env") && env}
      <ambientLight intensity={0.05} color="#9aa3ad" />
      {/* Backlight: rims the silhouette and throws the monolith's shadow toward the viewer,
          split down the middle by the meridian on the water. */}
      <directionalLight
        position={[-14, 70, -95]}
        intensity={0.95}
        color={PALETTE.moon}
        castShadow={shadows}
        shadow-mapSize-width={shadowRes}
        shadow-mapSize-height={shadowRes}
        shadow-camera-left={-40}
        shadow-camera-right={40}
        shadow-camera-top={80}
        shadow-camera-bottom={-40}
        shadow-camera-near={20}
        shadow-camera-far={260}
        shadow-bias={-0.0004}
        shadow-normalBias={0.05}
      />
      {/* Soft frontal fill so the cladding reads — kept low to preserve the silhouette. */}
      <directionalLight position={[24, 40, 90]} intensity={0.95} color="#c7ced8" />
      {shadows && <ShadowThrottle every={3} />}

      {!OFF.has("sky") && <Sky />}
      {!OFF.has("ground") && <Ground shadows={shadows} />}
      {!OFF.has("distant") && <DistantMonoliths density={quality.density} />}
      {!OFF.has("mono") && <Monolith shadows={shadows} />}
      {!OFF.has("atmo") && <Atmosphere density={quality.density} reduced={reduced} />}

      {quality.postfx && (
        <EffectComposer multisampling={quality.samples}>
          <Bloom mipmapBlur luminanceThreshold={0.82} luminanceSmoothing={0.18} intensity={1.05} radius={0.74} />
          <Vignette offset={0.22} darkness={0.72} />
          <Noise premultiply blendFunction={BlendFunction.SCREEN} opacity={0.035} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      )}
    </>
  );
}

export { MONO };
