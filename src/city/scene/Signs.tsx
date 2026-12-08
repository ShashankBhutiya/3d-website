import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Billboard, Text } from "@react-three/drei";
import * as THREE from "three";
import fontUrl from "@fontsource/dela-gothic-one/files/dela-gothic-one-latin-400-normal.woff?url";
import { event, partners, tracks } from "../../shared/content/event";
import { REASONS, reasonFigure } from "../../shared/content/derived";
import type { CityLayout } from "./layout";
import { C, DISTRICT_COLORS, DISTRICTS, SPIRE, TITLE, titleBaseY, titleScale, world } from "./world";
import { live, PLAZA } from "./director";

/**
 * Typography that lives IN the city: the event name standing on a plinth
 * between the towers (so buildings genuinely occlude it), fact billboards on
 * the avenue, district names over their landmarks, the prize pool as a
 * hologram over the plaza, and partner names on rooftop signs.
 * All of it is mirrored in accessible HTML.
 */
function useTextMats() {
  const mats = useMemo(
    () => ({
      title: new THREE.MeshBasicMaterial({ color: C.ice.clone().multiplyScalar(1.15), toneMapped: false, fog: false }),
      ice: new THREE.MeshBasicMaterial({ color: C.ice.clone().multiplyScalar(1.6), toneMapped: false, fog: false }),
      cyan: new THREE.MeshBasicMaterial({ color: C.cyan.clone().multiplyScalar(2.2), toneMapped: false, fog: false }),
      magenta: new THREE.MeshBasicMaterial({ color: C.magenta.clone().multiplyScalar(2.2), toneMapped: false, fog: false }),
      panel: new THREE.MeshBasicMaterial({ color: new THREE.Color("#070920"), transparent: true, opacity: 0.88, fog: false }),
      frame: new THREE.MeshBasicMaterial({ color: C.cyan.clone().multiplyScalar(2), toneMapped: false, fog: false }),
      frameM: new THREE.MeshBasicMaterial({ color: C.magenta.clone().multiplyScalar(2), toneMapped: false, fog: false }),
      back: new THREE.MeshBasicMaterial({ color: new THREE.Color("#05061a") }),
    }),
    [],
  );
  useLayoutEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats]);
  return mats;
}

type Mats = ReturnType<typeof useTextMats>;

function Panel({ w, h, frame, panel, back }: { w: number; h: number; frame: THREE.Material; panel: THREE.Material; back: THREE.Material }) {
  const t = Math.max(0.25, w * 0.008);
  return (
    <group>
      {/* Solid back plate: seen from behind, a sign is a dark slab, never mirrored lettering. */}
      <mesh material={back} position={[0, 0, -0.4]} rotation-y={Math.PI}>
        <planeGeometry args={[w, h]} />
      </mesh>
      <mesh material={panel} position={[0, 0, -0.2]}>
        <planeGeometry args={[w, h]} />
      </mesh>
      {[
        [0, h / 2, w, t],
        [0, -h / 2, w, t],
        [-w / 2, 0, t, h],
        [w / 2, 0, t, h],
      ].map(([x, y, a, b], i) => (
        <mesh key={i} position={[x, y, 0]} material={frame}>
          <planeGeometry args={[a, b]} />
        </mesh>
      ))}
    </group>
  );
}

export function SkylineTitle({ mats }: { mats: Mats }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ size }) => {
    const k = 0.7 + 0.3 * world.ignition + world.cascade * 0.5;
    // Phones see a narrow slice of the skyline: the name shrinks (and lifts clear of the rooftops) to stay whole.
    const s = titleScale(size.width / Math.max(1, size.height));
    if (ref.current) {
      ref.current.scale.setScalar(s);
      ref.current.position.y = titleBaseY(s);
    }
    mats.title.color.copy(C.ice).multiplyScalar(0.82 * k);
    // From straight above (the districts shot) the upright lettering only reads as a smear.
    if (ref.current) ref.current.visible = live.f < 3.6 || (live.f > 6.9 && live.f < 10.6);
  });
  return (
    <group ref={ref} position={[TITLE.position.x, TITLE.plinthHeight - 4, TITLE.position.z]}>
      <Text
        font={fontUrl}
        fontSize={TITLE.size}
        anchorX="center"
        anchorY="bottom"
        letterSpacing={0.015}
        material={mats.title}
        outlineWidth={TITLE.size * 0.01}
        outlineColor={C.cyan}
        outlineOpacity={1}
      >
        {event.shortName}
      </Text>
      {/* Facade lettering on the plinth below the name. */}
      <Text font={fontUrl} fontSize={13} anchorX="center" anchorY="top" position={[0, -10, 18]} letterSpacing={0.25} material={mats.cyan}>
        {`${event.edition}  ·  ${event.kind.toUpperCase()}  ·  ${event.location.hub.toUpperCase()}`}
      </Text>
    </group>
  );
}

export function AvenueBillboards({ city, mats }: { city: CityLayout; mats: Mats }) {
  return (
    <group>
      {city.avenue.map((b, i) => {
        const r = REASONS[i];
        if (!r) return null;
        const accent = i % 2 ? mats.frameM : mats.frame;
        return (
          <group key={i} position={b.position} rotation-y={b.rotY}>
            <Panel w={44} h={30} frame={accent} panel={mats.panel} back={mats.back} />
            <Text font={fontUrl} fontSize={Math.min(13, 36 / (reasonFigure(r).length * 0.74))} anchorX="center" anchorY="middle" position={[0, 4, 0.1]} material={i % 2 ? mats.magenta : mats.cyan}>
              {reasonFigure(r)}
            </Text>
            <Text font={fontUrl} fontSize={3.2} anchorX="center" anchorY="middle" position={[0, -7.5, 0.1]} letterSpacing={0.12} material={mats.ice}>
              {r.title.toUpperCase()}
            </Text>
          </group>
        );
      })}
    </group>
  );
}

export function DistrictLabels({ mats }: { mats: Mats }) {
  const groups = useRef<(THREE.Group | null)[]>([]);
  const colorMats = useMemo(() => DISTRICT_COLORS.map((c) => new THREE.MeshBasicMaterial({ color: c.clone().multiplyScalar(2.2), toneMapped: false, fog: false })), []);
  useLayoutEffect(() => () => colorMats.forEach((m) => m.dispose()), [colorMats]);
  const ndc = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera }, dt) => {
    const show = live.f > 5.2 && live.f < 6.9;
    const wide = (camera as THREE.PerspectiveCamera).aspect > 1;
    groups.current.forEach((g, i) => {
      if (!g) return;
      const on = live.districtTarget === i ? live.districtAmt : 0;
      // On wide screens the left half belongs to the district list: labels there stay quiet unless chosen.
      ndc.set(DISTRICTS[i].x, tops[i], DISTRICTS[i].z).project(camera);
      g.visible = show && (!wide || ndc.x > -0.02 || on > 0.2);
      const s = THREE.MathUtils.lerp(g.scale.x, 1 + on * 0.35, 1 - Math.exp(-6 * dt));
      g.scale.setScalar(s);
    });
  });
  const tops = [300, 380, 470, 420, 330, 380];
  return (
    <group>
      {tracks.map((t, i) => (
        <Billboard key={t.id} position={[DISTRICTS[i].x, tops[i], DISTRICTS[i].z]}>
          <group ref={(el) => (groups.current[i] = el)}>
            <Text font={fontUrl} fontSize={34} anchorX="center" anchorY="bottom" material={colorMats[i]}>
              {t.code}
            </Text>
            <Text font={fontUrl} fontSize={8} anchorX="center" anchorY="top" position={[0, -4, 0]} letterSpacing={0.12} material={mats.ice}>
              {t.name.toUpperCase()}
            </Text>
          </group>
        </Billboard>
      ))}
    </group>
  );
}

export function PrizeHologram({ mats }: { mats: Mats }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.position.y = PLAZA.y + 24 + Math.sin(state.clock.elapsedTime * 0.8) * 0.6;
    ref.current.visible = live.f > 7.6 && live.f < 9.6;
  });
  return (
    <group ref={ref} position={[PLAZA.x, PLAZA.y + 24, PLAZA.z]}>
      <Text font={fontUrl} fontSize={8} anchorX="center" anchorY="bottom" material={mats.cyan}>
        {event.prizePool}
      </Text>
      <Text font={fontUrl} fontSize={1.4} anchorX="center" anchorY="top" position={[0, -1.1, 0]} letterSpacing={0.3} material={mats.ice}>
        {`PRIZE POOL  ·  ${event.prizeNote.toUpperCase()}`}
      </Text>
    </group>
  );
}

/** Until partners are announced, the skyline billboards say exactly that — and one is up for grabs (see the Sponsor section). */
const TEASERS = ["UNDER WRAPS", "REVEALING SOON", "CLASSIFIED", "UNDER WRAPS", "STAY TUNED", "YOUR NAME HERE"];

export function PartnerSigns({ city, mats }: { city: CityLayout; mats: Mats }) {
  const names = partners.length
    ? partners.flatMap((t) => t.names.map((n) => ({ n, tier: t.tier })))
    : TEASERS.map((n, i) => ({ n, tier: i === 0 ? "lead" : "rest" }));
  return (
    <group>
      {city.partnerSlots.slice(0, names.length).map((slot, i) => {
        const { n, tier } = names[i];
        const big = tier === (partners[0]?.tier ?? "lead");
        const w = Math.max(46, n.length * (big ? 8.6 : 6.2) + 20);
        return (
          <group key={i} position={slot.position} rotation-y={slot.rotY}>
            <Panel w={w} h={big ? 28 : 19} frame={i % 3 === 0 ? mats.frameM : mats.frame} panel={mats.panel} back={mats.back} />
            <Text font={fontUrl} fontSize={big ? 11.5 : 7.8} anchorX="center" anchorY="middle" position={[0, 0, 0.1]} letterSpacing={0.06} material={mats.ice}>
              {n.toUpperCase()}
            </Text>
          </group>
        );
      })}
    </group>
  );
}

export function CitySigns({ city }: { city: CityLayout }) {
  const mats = useTextMats();
  return (
    <group>
      <SkylineTitle mats={mats} />
      <AvenueBillboards city={city} mats={mats} />
      <DistrictLabels mats={mats} />
      <PrizeHologram mats={mats} />
      <PartnerSigns city={city} mats={mats} />
    </group>
  );
}

export { SPIRE };
