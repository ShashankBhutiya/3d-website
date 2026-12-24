import { useEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import type { Quality } from "../../shared/three/quality";
import { useDirector } from "./director";
import { buildCity } from "./layout";
import { Towers } from "./TowerBlocks";
import { RoofClutter } from "./RoofClutter";
import { Beacons } from "./Towers";
import { WallSigns } from "./WallSigns";
import { Skyline } from "./Skyline";
import { TitleSign } from "./TitleSign";
import { PartnerRoofs } from "./PartnerRoofs";
import { Palace } from "./palace/Palace";
import { Platforms } from "./platforms/Platforms";
import { Person } from "./roof/Person";
import { Ride } from "./roof/Ride";
import { Roof } from "./roof/Roof";
import { CascadeBurst, Drones, Traffic } from "./Atmosphere";
import { Kerbside } from "./Kerbside";
import { Streets } from "./Streets";
import { Screens } from "./Screens";
import { CityLight } from "./CityLight";
import { Heavens } from "./Heavens";
import { Flyers } from "./Flyers";
import { Shutter } from "./Shutter";
import { Signpost } from "./Signpost";
import { SkyNames } from "./SkyNames";
import { TeamWindows } from "./TeamWindows";
import { SunShadow } from "./SunShadow";
import { Film } from "./fx/Film";
import { Sky } from "./Sky";
import { warmUp } from "./warmup";
import { C } from "./world";

// Dev-only profiling: /?off=towers,signage,beacons,landmarks,spire,rooftop,figure,traffic,drones,signs,partners,film,sky,ground,plinth
const OFF = new Set(import.meta.env.DEV ? (new URLSearchParams(location.search).get("off") ?? "").split(",") : []);

export function CityScene({ quality, reduced, onReady }: { quality: Quality; reduced: boolean; onReady?: () => void }) {
  useDirector({ reduced });
  const gl = useThree((s) => s.gl);
  const cool = useMemo(() => warmUp(gl), [gl]);
  useEffect(() => () => void window.setTimeout(cool), [cool]);
  const city = useMemo(() => buildCity(quality.density), [quality.density]);
  const fog = 0.00001;

  return (
    <>
      <color attach="background" args={[C.night]} />
      <Heavens />
      <CityLight layout={city} quality={quality} />

      {!OFF.has("sky") && <Sky />}
      {!OFF.has("ground") && <Streets density={quality.density} />}
      {!OFF.has("kerbs") && <Kerbside quality={quality} />}
      {!OFF.has("towers") && <Towers city={city} />}
      {!OFF.has("clutter") && <RoofClutter city={city} quality={quality} />}
      {!OFF.has("signage") && <WallSigns city={city} />}
      {!OFF.has("beacons") && <Beacons city={city} />}
      {!OFF.has("skyline") && <Skyline />}
      {!OFF.has("title") && <TitleSign />}
      {!OFF.has("palace") && <Palace />}
      {!OFF.has("rooftop") && <Roof />}
      {!OFF.has("platforms") && <Platforms />}
      {!OFF.has("signpost") && <Signpost />}
      {!OFF.has("flyers") && <Flyers city={city} />}
      {!OFF.has("windows") && <TeamWindows city={city} />}
      <SkyNames />
      <Shutter />
      {!OFF.has("figure") && <Person />}
      {!OFF.has("figure") && <Ride />}
      {!OFF.has("traffic") && <Traffic density={quality.density} fogDensity={fog} />}
      {!OFF.has("drones") && <Drones density={quality.density} />}
      <CascadeBurst />
      {!OFF.has("signs") && <Screens city={city} quality={quality} />}
      {!OFF.has("partners") && <PartnerRoofs city={city} />}
      {!OFF.has("sun") && <SunShadow quality={quality} />}
      {!OFF.has("film") && <Film quality={quality} reduced={reduced} onReady={onReady} />}
    </>
  );
}
