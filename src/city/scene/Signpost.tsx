import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { farFromIndore } from "../live/astro";
import { whereFrom } from "../live/visitor";
import { live } from "./director";
import { city, CITY_GLSL } from "./light";
import { castSun } from "./SunShadow";
import { HOME } from "./world";
import { useFrame } from "@react-three/fiber";

/**
 * A road sign on the terrace: how far it is to a few cities, and to the visitor's own. Distances are straight lines
 * from Indore, and the arms point the real way (a little turned when that would hide the writing).
 */
const AT = new THREE.Vector3(0.05, HOME.roofY, 2.75);
const TOP = 2.36;
const ROWS = 4;
const PX = { w: 1024, h: 172 };
const L = 1.36, H = 0.2286;

interface Arm {
  name: string;
  km: number;
  bearing: number;
  own?: boolean;
}
const fixed = ([["Delhi", 28.61, 77.21], ["Mumbai", 19.08, 72.88], ["Bengaluru", 12.97, 77.59]] as const).map(([name, lat, lon]): Arm => {
  const { km, az } = farFromIndore(lat, lon);
  return { name, km: Math.round(km), bearing: az };
});

function paint(sheet: THREE.CanvasTexture, arms: Arm[]) {
  const c = sheet.image as HTMLCanvasElement;
  const g = c.getContext("2d")!;
  g.fillStyle = "#0d5a3c";
  g.fillRect(0, 0, c.width, c.height);
  arms.forEach((a, i) => {
    const y = i * PX.h;
    const right = pointsRight(a.bearing);
    g.fillStyle = a.own ? "#d8571b" : "#0b5539";
    g.fillRect(0, y, PX.w, PX.h);
    g.save();
    // White border with the arrow's shape
    const tip = 96;
    g.beginPath();
    const m = 13;
    if (right) [[m, m], [PX.w - tip - 4, m], [PX.w - m - 6, PX.h / 2], [PX.w - tip - 4, PX.h - m], [m, PX.h - m]].forEach(([x, v], k) => (k ? g.lineTo(x, y + v) : g.moveTo(x, y + v)));
    else [[PX.w - m, m], [tip + 4, m], [m + 6, PX.h / 2], [tip + 4, PX.h - m], [PX.w - m, PX.h - m]].forEach(([x, v], k) => (k ? g.lineTo(x, y + v) : g.moveTo(x, y + v)));
    g.closePath();
    g.lineWidth = 7;
    g.strokeStyle = g.fillStyle = "#f3f6f1";
    g.stroke();
    g.textBaseline = "middle";
    const km = `${a.km.toLocaleString("en-IN")} km`;
    const [x0, x1] = right ? [48, PX.w - tip - 16] : [tip + 16, PX.w - 48];
    g.font = "600 88px Onest, 'Segoe UI', sans-serif";
    const kmW = g.measureText(km).width;
    let size = 96;
    const fit = () => (g.font = `600 ${size}px Onest, 'Segoe UI', sans-serif`);
    fit();
    while (size > 44 && g.measureText(a.name).width > x1 - x0 - kmW - 40) {
      size -= 4;
      fit();
    }
    g.textAlign = "left";
    g.fillText(a.name, x0, y + PX.h / 2 + 5, x1 - x0 - kmW - 30);
    g.font = "600 88px Onest, 'Segoe UI', sans-serif";
    g.textAlign = "right";
    g.fillText(km, x1, y + PX.h / 2 + 5);
    g.restore();
  });
  sheet.needsUpdate = true;
}

/** Seen from the opening view, north is to the right. */
const pointsRight = (bearing: number) => Math.cos((bearing * Math.PI) / 180) >= 0;
/** How far an arm is turned away from facing the opening view, radians. */
function yawOf(bearing: number) {
  const a = (bearing * Math.PI) / 180;
  const off = Math.atan2(-Math.sin(a), Math.abs(Math.cos(a))) * (pointsRight(bearing) ? 1 : -1);
  return Math.max(-0.72, Math.min(0.72, off)) + 0.2;
}

function armShape(row: number, right: boolean) {
  const tip = (96 / PX.w) * L;
  const s = new THREE.Shape();
  const pts = right ? [[0, 0], [L - tip, 0], [L, H / 2], [L - tip, H], [0, H]] : [[0, 0], [0, H], [-L + tip, H], [-L, H / 2], [-L + tip, 0]];
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.022, bevelEnabled: false });
  const [p, uv] = [g.getAttribute("position"), g.getAttribute("uv")];
  for (let i = 0; i < p.count; i++) uv.setXY(i, right ? p.getX(i) / L : 1 + p.getX(i) / L, 1 - (row + 1 - p.getY(i) / H) / ROWS);
  g.translate(right ? -0.1 : 0.1, -H / 2, 0.055);
  return g;
}

export function Signpost() {
  const made = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = PX.w;
    canvas.height = PX.h * ROWS;
    const sheet = new THREE.CanvasTexture(canvas);
    sheet.colorSpace = THREE.SRGBColorSpace;
    sheet.anisotropy = 8;
    const root = new THREE.Group();
    root.name = "signpost";
    root.position.copy(AT);
    const material = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: { ...city, uText: { value: sheet }, uPlain: { value: 0 } },
      vertexShader: "varying vec3 vWP; varying vec3 vN; varying vec2 vUv; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vWP = w.xyz; vN = mat3(modelMatrix) * normal; vUv = uv; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: /* glsl */ `
        ${CITY_GLSL}
        uniform sampler2D uText; uniform float uPlain;
        varying vec3 vWP; varying vec3 vN; varying vec2 vUv;
        void main() {
          vec3 n = normalize(vN);
          if (dot(n, cameraPosition - vWP) < 0.0) n = -n;
          vec3 alb = uPlain > 0.5 ? vec3(0.20, 0.21, 0.21) : texture2D(uText, vUv).rgb * 0.82;
          // The string of bulbs to the right, and a sheet that throws light back to whoever looks at it
          vec3 lamp = vec3(1.0, 0.56, 0.24) * uGlow * (0.16 + 0.55 * max(dot(n, normalize(vec3(0.75, 0.35, 0.55))), 0.0));
          vec3 E = cityLamps(vWP, n) + lamp + dayLight(vWP, n) + (uPlain > 0.5 ? vec3(0.0) : vec3(0.16, 0.17, 0.2) * uGlow);
          gl_FragColor = vec4(airInline(alb * E, vWP, cameraPosition), 1.0);
        }`,
    });
    const plain = material.clone();
    plain.uniforms = { ...material.uniforms, uPlain: { value: 1 } };
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, TOP + 0.12, 14).translate(0, TOP / 2 + 0.06, 0), plain);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.09, 20).translate(0, 0.045, 0), plain);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10).translate(0, TOP + 0.13, 0), plain);
    root.add(post, foot, cap);
    return { root, sheet, material, plain, arms: [] as THREE.Mesh[], still: [post, foot, cap] };
  }, []);

  useEffect(() => {
    let gone = false;
    let away: (() => void)[] = made.still.map((m) => castSun(m, { where: "near" }));
    const show = (arms: Arm[]) => {
      if (gone) return;
      paint(made.sheet, arms);
      for (const m of made.arms) {
        made.root.remove(m);
        m.geometry.dispose();
      }
      made.arms = arms.map((a, i) => {
        const m = new THREE.Mesh(armShape(i, pointsRight(a.bearing)), made.material);
        m.position.y = TOP - 0.06 - i * 0.275;
        m.rotation.y = yawOf(a.bearing);
        made.root.add(m);
        return m;
      });
      away.forEach((f) => f());
      away = [...made.still, ...made.arms].map((m) => castSun(m, { where: "near" }));
    };
    show(fixed);
    void Promise.race([document.fonts.load("600 88px Onest"), new Promise((r) => setTimeout(r, 4000))])
      .catch(() => {})
      .then(() => {
        show(fixed);
        return whereFrom();
      })
      .then((v) => v && show(v.km < 25 ? [{ name: "You're home", km: 0, bearing: 30, own: true }, ...fixed] : [{ name: v.city, km: v.km, bearing: v.bearing, own: true }, ...fixed]));
    return () => {
      gone = true;
      away.forEach((f) => f());
      for (const m of [...made.still, ...made.arms]) m.geometry.dispose();
      made.sheet.dispose();
      made.material.dispose();
      made.plain.dispose();
    };
  }, [made]);
  useFrame(() => {
    made.root.visible = live.f < 2.2;
  });
  return <primitive object={made.root} />;
}
