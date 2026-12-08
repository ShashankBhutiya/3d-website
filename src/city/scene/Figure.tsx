import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { pointer } from "../../shared/hooks";
import { C } from "./world";
import { live } from "./director";

/**
 * The builder: an original, stylized hooded figure (~1.8 m) built from primitives.
 * Toon-shaded with a cool rim from the city, and the ONLY warm colour in the world
 * (jacket + scarf). Idle breathing, weight shift, scarf in the wind, an occasional
 * glance at a wrist device, head turning toward the cursor, and a walk cycle.
 */
function toon(color: THREE.Color, emissive = 0) {
  const grad = new THREE.DataTexture(new Uint8Array([60, 150, 255]), 3, 1, THREE.RedFormat);
  grad.minFilter = THREE.NearestFilter;
  grad.magFilter = THREE.NearestFilter;
  grad.needsUpdate = true;
  const m = new THREE.MeshToonMaterial({ color, gradientMap: grad, emissive: color.clone().multiplyScalar(emissive) });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uRim = { value: C.cyan };
    shader.uniforms.uRim2 = { value: C.magenta };
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform vec3 uRim; uniform vec3 uRim2;")
      .replace(
        "#include <opaque_fragment>",
        `float fres = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 2.6);
         vec3 rimCol = mix(uRim, uRim2, step(0.0, normal.x));
         outgoingLight += rimCol * fres * 0.9;
         #include <opaque_fragment>`,
      );
  };
  return { m, grad };
}

export function Figure() {
  const root = useRef<THREE.Group>(null);
  const hips = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Group>(null);
  const legR = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const foreL = useRef<THREE.Group>(null);
  const scarf = useRef<THREE.Mesh>(null);
  const aura = useRef<THREE.Sprite>(null);

  const mats = useMemo(() => {
    const jacket = toon(C.warm, 0.18);
    const scarfM = toon(C.warmDeep, 0.22);
    // The scarf tail flutters in the wind (patched once, here — effects can run twice in dev).
    {
      const sm = scarfM.m;
      sm.side = THREE.DoubleSide;
      const base = sm.onBeforeCompile;
      sm.onBeforeCompile = (shader, r) => {
        base.call(sm, shader, r);
        shader.uniforms.uTime = { value: 0 };
        sm.userData.shader = shader;
        shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nuniform float uTime;").replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
           float k = clamp(-position.y / 1.05, 0.0, 1.0);
           transformed.z += k * k * (0.55 + 0.12 * sin(uTime * 3.1));
           transformed.x += k * k * 0.18 * sin(uTime * 5.3 + k * 6.0);
           transformed.y += k * k * 0.25;`,
        );
      };
    }
    const dark = toon(new THREE.Color("#141631"));
    const pack = toon(new THREE.Color("#1d2147"));
    const skin = toon(new THREE.Color("#3a3352"));
    const device = new THREE.MeshBasicMaterial({ color: C.cyan.clone().multiplyScalar(2.2), toneMapped: false });
    const packLight = new THREE.MeshBasicMaterial({ color: C.cyan.clone().multiplyScalar(2.6), toneMapped: false });
    // Soft warm halo so the builder stays findable when they are a few pixels tall.
    const glowTex = (() => {
      const c = document.createElement("canvas");
      c.width = c.height = 64;
      const g = c.getContext("2d")!;
      const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      grd.addColorStop(0, "rgba(255,170,110,1)");
      grd.addColorStop(0.25, "rgba(255,122,60,0.55)");
      grd.addColorStop(1, "rgba(255,122,60,0)");
      g.fillStyle = grd;
      g.fillRect(0, 0, 64, 64);
      return new THREE.CanvasTexture(c);
    })();
    const auraM = new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: false, opacity: 0 });
    return { jacket, scarfM, dark, pack, skin, device, packLight, glowTex, auraM };
  }, []);

  // A ribbon scarf: a strip of quads whose tail flutters in the vertex shader.
  const scarfGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.19, 1.05, 1, 14);
    g.translate(0, -0.52, 0);
    return g;
  }, []);


  useLayoutEffect(
    () => () => {
      Object.values(mats).forEach((v) => {
        const anyV = v as { m?: THREE.Material; grad?: THREE.Texture; dispose?: () => void };
        anyV.m?.dispose();
        anyV.grad?.dispose();
        anyV.dispose?.();
      });
      scarfGeo.dispose();
    },
    [mats, scarfGeo],
  );

  const s = useRef({ walk: 0, glance: 0, nextGlance: 6, headY: 0, headX: 0 });

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const t = state.clock.elapsedTime;
    const g = root.current;
    if (!g) return;
    const st = s.current;
    g.visible = live.figureVisible;
    if (!g.visible) return;
    g.position.copy(live.figurePos);
    g.rotation.y = live.figureYaw;

    const sh = mats.scarfM.m.userData.shader as { uniforms: { uTime: { value: number } } } | undefined;
    if (sh) sh.uniforms.uTime.value = t;

    const walking = live.figureWalk;
    if (walking > 0.01) st.walk += dt * 7.5 * walking;
    const sw = Math.sin(st.walk) * walking;

    // Breathing + weight shift when idle; stride when walking.
    if (torso.current) torso.current.scale.y = 1 + Math.sin(t * 1.6) * 0.012;
    if (hips.current) {
      hips.current.position.x = Math.sin(t * 0.45) * 0.025 * (1 - walking);
      hips.current.position.y = 0.92 + Math.abs(Math.cos(st.walk)) * 0.035 * walking;
      hips.current.rotation.z = Math.sin(t * 0.45) * 0.02 * (1 - walking);
    }
    if (legL.current) legL.current.rotation.x = sw * 0.55;
    if (legR.current) legR.current.rotation.x = -sw * 0.55;

    // Occasional glance at the wrist device.
    st.nextGlance -= dt;
    if (st.nextGlance < 0 && walking < 0.1) {
      st.glance = 1;
      st.nextGlance = 7 + Math.random() * 6;
    }
    st.glance = Math.max(0, st.glance - dt / 2.4);
    const gl = Math.sin(Math.min(1, st.glance) * Math.PI);
    if (armL.current) {
      armL.current.rotation.x = -sw * 0.45 - gl * 1.1;
      armL.current.rotation.z = 0.08 + gl * 0.35;
    }
    if (foreL.current) foreL.current.rotation.x = -gl * 1.2;
    if (armR.current) armR.current.rotation.x = sw * 0.45;

    // Head follows the cursor (gently), or dips to the device during a glance.
    const wantY = pointer.moved && pointer.fine && walking < 0.1 ? THREE.MathUtils.clamp(-pointer.x * 0.6, -0.6, 0.6) : 0;
    const wantX = pointer.moved && pointer.fine ? THREE.MathUtils.clamp(-pointer.y * 0.2, -0.2, 0.25) : 0;
    st.headY = THREE.MathUtils.lerp(st.headY, wantY + gl * 0.35, 1 - Math.exp(-3 * dt));
    st.headX = THREE.MathUtils.lerp(st.headX, wantX + gl * 0.5, 1 - Math.exp(-3 * dt));
    if (head.current) {
      head.current.rotation.y = st.headY;
      head.current.rotation.x = st.headX;
    }

    // Halo: invisible up close, a steady warm dot from afar.
    if (aura.current) {
      const d = state.camera.position.distanceTo(g.position);
      mats.auraM.opacity = THREE.MathUtils.smoothstep(d, 18, 60) * 0.9;
      const px = 0.035 + Math.sin(t * 2) * 0.004;
      aura.current.scale.set(px, px, 1);
    }
  });

  const { jacket, scarfM, dark, pack, skin } = mats;
  return (
    <group ref={root}>
      <group ref={hips} position={[0, 0.92, 0]}>
        {/* Legs: slim tapered trousers and boots */}
        {[
          { ref: legL, x: -0.085 },
          { ref: legR, x: 0.085 },
        ].map((l, i) => (
          <group key={i} ref={l.ref} position={[l.x, 0, 0]}>
            <mesh position={[0, -0.42, 0]} material={dark.m}>
              <cylinderGeometry args={[0.068, 0.052, 0.8, 10]} />
            </mesh>
            <mesh position={[0, -0.86, -0.04]} material={pack.m}>
              <boxGeometry args={[0.1, 0.09, 0.22]} />
            </mesh>
          </group>
        ))}
        <group ref={torso} position={[0, 0.02, 0]}>
          {/* A long warm coat: tapered body flaring to the hem */}
          <mesh position={[0, 0.3, 0]} material={jacket.m}>
            <cylinderGeometry args={[0.165, 0.235, 0.66, 14]} />
          </mesh>
          <mesh position={[0, 0.62, 0]} rotation-z={Math.PI / 2} material={jacket.m}>
            <capsuleGeometry args={[0.082, 0.24, 4, 10]} />
          </mesh>
          {/* A slim pack */}
          <mesh position={[0, 0.42, 0.16]} scale={[1, 1, 0.55]} material={pack.m}>
            <capsuleGeometry args={[0.11, 0.2, 4, 10]} />
          </mesh>
          {/* Arms */}
          <group ref={armL} position={[-0.23, 0.6, 0]}>
            <mesh position={[0, -0.16, 0]} material={jacket.m}>
              <capsuleGeometry args={[0.054, 0.24, 4, 8]} />
            </mesh>
            <group ref={foreL} position={[0, -0.32, 0]}>
              <mesh position={[0, -0.13, 0]} material={jacket.m}>
                <capsuleGeometry args={[0.049, 0.2, 4, 8]} />
              </mesh>
              <mesh position={[0, -0.27, 0]} material={skin.m}>
                <sphereGeometry args={[0.042, 10, 8]} />
              </mesh>
              <mesh position={[0, -0.22, -0.05]} material={mats.device}>
                <boxGeometry args={[0.05, 0.04, 0.015]} />
              </mesh>
            </group>
          </group>
          <group ref={armR} position={[0.23, 0.6, 0]}>
            <mesh position={[0, -0.28, 0]} material={jacket.m}>
              <capsuleGeometry args={[0.054, 0.48, 4, 8]} />
            </mesh>
            <mesh position={[0, -0.58, 0]} material={skin.m}>
              <sphereGeometry args={[0.042, 10, 8]} />
            </mesh>
          </group>
          {/* Scarf wrapped at the neck, its tail streaming in the wind */}
          <mesh position={[0, 0.7, 0]} rotation-x={Math.PI / 2} material={scarfM.m}>
            <torusGeometry args={[0.105, 0.05, 8, 18]} />
          </mesh>
          <mesh ref={scarf} position={[0.05, 0.7, 0.1]} geometry={scarfGeo} material={scarfM.m} />
          {/* Head under a peaked hood (open at the front) */}
          <group ref={head} position={[0, 0.86, 0]}>
            <mesh material={skin.m}>
              <sphereGeometry args={[0.1, 16, 12]} />
            </mesh>
            <mesh position={[0, 0.015, 0.015]} scale={[1, 1.12, 1.15]} material={jacket.m}>
              <sphereGeometry args={[0.128, 18, 14, 5.6, 4.5, 0, Math.PI * 0.86]} />
            </mesh>
          </group>
        </group>
      </group>
      <sprite ref={aura} position={[0, 1.1, 0]} material={mats.auraM} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* The hover-pod that carries the builder through the city              */
/* ------------------------------------------------------------------ */
export function Pod() {
  const root = useRef<THREE.Group>(null);
  const trail = useRef<THREE.Mesh>(null);
  const aura = useRef<THREE.Sprite>(null);
  const prev = useRef(new THREE.Vector3());
  const res = useMemo(() => {
    const body = toon(new THREE.Color("#1a1d44"));
    const glass = new THREE.MeshPhysicalMaterial({ color: C.cyan, transparent: true, opacity: 0.35, roughness: 0.1, metalness: 0.2 });
    const warm = new THREE.MeshBasicMaterial({ color: C.warm.clone().multiplyScalar(3), toneMapped: false });
    const trailM = new THREE.MeshBasicMaterial({ color: C.warm.clone().multiplyScalar(1.6), transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d")!;
    const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, "rgba(255,170,110,1)");
    grd.addColorStop(1, "rgba(255,122,60,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    const auraM = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: false, opacity: 0.8 });
    return { body, glass, warm, trailM, tex, auraM };
  }, []);
  useLayoutEffect(
    () => () => {
      res.body.m.dispose();
      res.body.grad.dispose();
      res.glass.dispose();
      res.warm.dispose();
      res.trailM.dispose();
      res.tex.dispose();
      res.auraM.dispose();
    },
    [res],
  );

  const tmp = useMemo(() => ({ dir: new THREE.Vector3(), look: new THREE.Vector3() }), []);
  useFrame((state, dt) => {
    const g = root.current;
    if (!g) return;
    g.visible = live.podVisible;
    if (!g.visible) return;
    g.position.copy(live.podPos);
    tmp.dir.subVectors(live.podPos, prev.current);
    const speed = tmp.dir.length() / Math.max(dt, 1e-3);
    if (speed > 0.5) {
      tmp.look.copy(live.podPos).add(tmp.dir.normalize());
      g.lookAt(tmp.look);
    }
    g.position.y += Math.sin(state.clock.elapsedTime * 1.8) * 0.12;
    prev.current.copy(live.podPos);
    if (trail.current) {
      const k = THREE.MathUtils.clamp(speed / 40, 0, 1);
      const len = 0.2 + k * 14;
      trail.current.scale.set(1, 1, len);
      trail.current.position.z = -2.2 - len / 2;
      trail.current.visible = k > 0.05;
    }
    if (aura.current) {
      const d = state.camera.position.distanceTo(g.position);
      res.auraM.opacity = THREE.MathUtils.smoothstep(d, 30, 120) * 0.95;
      aura.current.scale.set(0.04, 0.04, 1);
    }
  });

  return (
    <group ref={root}>
      <mesh rotation-x={Math.PI / 2} material={res.body.m}>
        <capsuleGeometry args={[0.9, 2.4, 6, 14]} />
      </mesh>
      <mesh position={[0, 0.55, 0.3]} scale={[0.75, 0.55, 1.1]} material={res.glass}>
        <sphereGeometry args={[1, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      {/* Warm light strip + thruster: the builder's colour travels with them. */}
      <mesh position={[0, 0, -0.95]} rotation-x={Math.PI / 2} material={res.warm}>
        <torusGeometry args={[0.92, 0.06, 6, 32]} />
      </mesh>
      <mesh position={[0, 0, -2.05]} material={res.warm}>
        <sphereGeometry args={[0.32, 12, 10]} />
      </mesh>
      <mesh ref={trail} position={[0, 0, -2.2]} material={res.trailM}>
        <boxGeometry args={[0.3, 0.3, 1]} />
      </mesh>
      <sprite ref={aura} material={res.auraM} />
    </group>
  );
}
