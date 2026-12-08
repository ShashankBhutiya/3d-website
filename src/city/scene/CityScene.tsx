import { useMemo } from "react";
import { Bloom, EffectComposer, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import type { Quality } from "../../shared/three/quality";
import { useDirector } from "./director";
import { buildCity } from "./layout";
import { Beacons, Signage, Towers } from "./Towers";
import { Landmarks, Spire, TitlePlinth } from "./Landmarks";
import { Figure, Pod } from "./Figure";
import { Rooftop } from "./Rooftop";
import { CascadeBurst, Drones, Ground, Sky, Traffic } from "./Atmosphere";
import { CitySigns } from "./Signs";
import { C } from "./world";

// Dev-only profiling: /?off=towers,signage,beacons,landmarks,spire,rooftop,figure,traffic,drones,signs,post,sky,ground,plinth
const OFF = new Set(import.meta.env.DEV ? (new URLSearchParams(location.search).get("off") ?? "").split(",") : []);

export function CityScene({ quality, reduced }: { quality: Quality; reduced: boolean }) {
  useDirector({ reduced });
  const city = useMemo(() => buildCity(quality.density), [quality.density]);
  const fog = quality.isMobile ? 0.00078 : 0.00062;
  const lite = quality.isMobile || quality.tier === "low";

  return (
    <>
      <color attach="background" args={[C.night]} />
      <fogExp2 attach="fog" args={[C.hazeLow, 0.0009]} />
      {/* Lighting for the few physically-shaded things (builder, rooftop props):
          a cool moon from across the city rims the builder from behind. */}
      <hemisphereLight args={[C.haze, C.night, 0.55]} />
      <directionalLight position={[-350, 450, -820]} intensity={1.6} color={C.moon} />
      <directionalLight position={[120, 80, 260]} intensity={0.25} color={C.violet} />

      {!OFF.has("sky") && <Sky />}
      {!OFF.has("ground") && <Ground fogDensity={fog} />}
      {!OFF.has("towers") && <Towers city={city} fogDensity={fog} />}
      {!OFF.has("signage") && <Signage city={city} fogDensity={fog} />}
      {!OFF.has("beacons") && <Beacons city={city} />}
      {!OFF.has("plinth") && <TitlePlinth />}
      {!OFF.has("landmarks") && <Landmarks />}
      {!OFF.has("spire") && <Spire />}
      {!OFF.has("rooftop") && <Rooftop lite={lite} />}
      {!OFF.has("figure") && <Figure />}
      {!OFF.has("figure") && <Pod />}
      {!OFF.has("traffic") && <Traffic density={quality.density} fogDensity={fog} />}
      {!OFF.has("drones") && <Drones density={quality.density} />}
      <CascadeBurst />
      {!OFF.has("signs") && <CitySigns city={city} />}

      {quality.postfx && !OFF.has("post") && (
        <EffectComposer multisampling={quality.samples}>
          {/* Integrated GPUs bloom from a half-resolution pyramid: same glow, far fewer fragments. */}
          <Bloom mipmapBlur luminanceThreshold={0.62} luminanceSmoothing={0.25} intensity={1.15} radius={0.72} resolutionScale={quality.tier === "high" ? 1 : 0.5} />
          <Vignette offset={0.25} darkness={0.62} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      )}
    </>
  );
}
