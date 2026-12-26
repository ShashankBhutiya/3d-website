import { event } from "../../../shared/content/event";
import { Kit, M, type Look, type V3 } from "./kit";
import type { Lamp } from "./plan";

/**
 * An Indore auto-rickshaw that lost its wheels and gained three rings of thrust.
 * Nose towards +z, sills at y = 0; about 2.7 m long, 1.35 m wide, 1.75 m tall.
 */
const L = (m: number, c: V3, seed = 0, e = 0): Look => ({ m, c, seed, e });
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Where the thrust rings sit: nose, then the two at the back. */
export const RINGS: V3[] = [
  [0, -0.1, 1.02],
  [0.56, -0.1, -0.78],
  [-0.56, -0.1, -0.78],
];
export const HEADLIGHT: V3 = [0, 0.46, 1.33];
export const PLATE = { at: [0, 0.3, -1.292] as V3, size: [0.42, 0.13] as const };
export const METER = { at: [0.27, 0.86, 0.71] as V3, size: [0.15, 0.075] as const };
/** Painted on the back and shown on the meter. No real registration follows this pattern. */
export const LETTERING = { plate: `MP 09 · 00${event.durationHours}`, meter: event.fee.amount, place: "इंदौर" };

/** Its own lamps, for the baker: cabin light, and the glow of the rings on the belly. */
export const RIDE_LAMPS: Lamp[] = [
  { at: [0, 1.51, -0.5], power: [2.1, 1.18, 0.5], r: 0.08 },
  ...RINGS.map(([x, y, z]): Lamp => ({ at: [x, y - 0.12, z], power: [0.34, 0.12, 0.034], r: 0.1 })),
];

export function buildRide() {
  const k = new Kit();
  /** Panes are a mesh of their own, drawn after everything solid. */
  const panes = new Kit();
  const green = L(M.enamel, [0.012, 0.135, 0.06], 0.31);
  const yellow = L(M.enamel, [0.62, 0.32, 0.018], 0.62);
  const hood = L(M.canvas, [0.64, 0.36, 0.035], 0.44);
  const dark = L(M.rubber, [0.018, 0.018, 0.02], 0.2);
  const steel = L(M.steel, [0.5, 0.5, 0.52], 0.3);
  const seat = L(M.plastic, [0.13, 0.018, 0.022], 0.7);

  /* Lower shell: from the narrow nose to the full-width tail ------------------------------ */
  const halfW = (z: number) => mix(0.66, 0.17, Math.pow(smooth(0.12, 1.34, z), 1.05));
  const sill = (z: number) => 0.02 + 0.16 * smooth(0.75, 1.32, z);
  const rail = (z: number) => (z > 0.55 ? mix(0.5, 0.78, smooth(0.55, 0.95, z)) - 0.1 * smooth(1.08, 1.33, z) : z < -0.62 ? mix(0.5, 0.8, smooth(-0.62, -0.8, z)) : 0.27);
  for (const s of [-1, 1]) {
    k.sheet(
      (u, v) => {
        const z = mix(-1.26, 1.3, u);
        const y = mix(sill(z), rail(z), v);
        const belly = 1 + 0.045 * Math.sin(Math.PI * Math.min(1, v * 1.1)) - 0.1 * Math.pow(1 - v, 4);
        return [s * halfW(z) * belly, y, z];
      },
      54, 8, green, { flip: s > 0, both: true, size: [2.56, 0.6] },
    );
    // Yellow band along the waist, bright trim above it
    k.tube(Array.from({ length: 40 }, (_, i) => { const z = mix(-1.255, 1.27, i / 39); return [s * (halfW(z) * 1.035 + 0.004), mix(sill(z), rail(z), 0.72), z] as V3; }), 0.013, yellow, 6);
    k.tube(Array.from({ length: 40 }, (_, i) => { const z = mix(-1.255, 1.27, i / 39); return [s * (halfW(z) * 1.01), rail(z) + 0.004, z] as V3; }), 0.011, steel, 6);
  }
  // Nose: a rounded mudguard and the panel up to the windscreen
  k.sheet((u, v) => { const a = (u - 0.5) * Math.PI; const y = mix(0.18, 0.7, v); const r = 0.172 * (1 + 0.1 * Math.sin(v * Math.PI)); return [Math.sin(a) * r, y, 1.3 + Math.cos(a) * r * 0.42]; }, 18, 8, green, { both: true, size: [0.5, 0.5] });
  k.sheet((u, v) => { const z = mix(1.3, 0.94, v); const w = halfW(z); return [(u - 0.5) * 2 * w, rail(z) + 0.02 * Math.cos((u - 0.5) * Math.PI) + 0.006, z]; }, 12, 8, green, { flip: true, both: true });
  k.sheet((u, v) => { const a = (u - 0.5) * Math.PI * 1.1; return [Math.sin(a) * 0.19, 0.17 + 0.05 * Math.cos(a) - 0.12 * Math.pow(Math.abs(v - 0.5) * 2, 2), 1.02 + (v - 0.5) * 0.62]; }, 12, 14, yellow, { flip: true, both: true });
  // Floor, tail panel, bumper
  k.box([0, 0.03, -0.28], [1.24, 0.05, 1.9], dark, { cell: 0.3 });
  k.sheet((u, v) => [(u - 0.5) * 1.32, mix(0.02, 0.82, v), -1.262 - 0.022 * Math.sin(v * Math.PI)], 10, 8, green, { flip: true, both: true, size: [1.3, 0.8] });
  k.box([0, 0.655, -1.292], [1.22, 0.05, 0.014], yellow);
  k.pipe([-0.6, 0.1, -1.37], [0.6, 0.1, -1.37], 0.021, steel, 9, 0.2);
  for (const s of [-1, 1]) k.pipe([s * 0.42, 0.1, -1.37], [s * 0.42, 0.12, -1.25], 0.014, steel, 6);
  // Engine grille
  for (let i = 0; i < 6; i++) k.box([0, 0.42 + i * 0.033, -1.296], [0.62, 0.011, 0.012], dark, { bevel: 0.002 });

  /* Hood ----------------------------------------------------------------------------------- */
  const crown = (z: number) => 1.6 + 0.06 * Math.cos(((z + 0.28) / 1.1) * 1.35);
  k.sheet(
    (u, v) => {
      const z = mix(-1.24, 0.74, v);
      const a = (u - 0.5) * Math.PI;
      const w = 0.655 - 0.05 * smooth(0.3, 0.74, z);
      const c = Math.cos(a), s = Math.sin(a);
      const sq = 1 / Math.pow(Math.pow(Math.abs(c), 4.2) + Math.pow(Math.abs(s), 4.2), 1 / 4.2);
      const bow = 0.011 * Math.sin(v * Math.PI * 4);
      return [s * sq * w * 0.995, crown(z) - 0.5 + Math.max(0, c * sq) * 0.5 - bow * c + 0.004 * Math.sin(z * 37 + s * 9) * Math.abs(s), z];
    },
    34, 30, hood, { flip: true, both: true, size: [2.1, 2] },
  );
  // The hood's back curtain with its little window
  const back = (u: number, v: number): V3 => [(u - 0.5) * 1.3 * (1 - 0.06 * v * v), mix(0.8, 1.56, v), -1.245 + 0.01 * Math.sin(u * 23 + v * 3) + 0.03 * v];
  for (const [a, b, c, d] of [[0, 1, 0, 0.4], [0, 1, 0.78, 1], [0, 0.24, 0.4, 0.78], [0.76, 1, 0.4, 0.78]]) k.sheet((u, v) => back(mix(a, b, u), mix(c, d, v)), 12, 6, hood, { flip: true, both: true });
  panes.sheet((u, v) => { const p = back(mix(0.24, 0.76, u), mix(0.4, 0.78, v)); return [p[0], p[1], p[2] - 0.003]; }, 6, 4, L(M.glass, [0.42, 0.48, 0.46], 0.2), { flip: true });
  // Hood bows and the beading along its edge
  for (const z of [-1.23, -0.42, 0.72]) k.tube(Array.from({ length: 23 }, (_, i) => { const a = (i / 22 - 0.5) * Math.PI; const c = Math.cos(a), s = Math.sin(a); const sq = 1 / Math.pow(Math.pow(Math.abs(c), 4.2) + Math.pow(Math.abs(s), 4.2), 1 / 4.2); return [s * sq * (0.66 - 0.05 * smooth(0.3, 0.74, z)), crown(z) - 0.5 + Math.max(0, c * sq) * 0.5 + 0.004, z] as V3; }), 0.014, z === 0.72 ? yellow : dark, 7);
  for (const s of [-1, 1]) {
    k.tube([[s * 0.61, 1.12, 0.73], [s * 0.6, 0.95, 0.77], [s * 0.52, 0.72, 0.86], [s * 0.42, 0.62, 0.96]], 0.019, steel, 8);
    k.pipe([s * 0.655, 0.27, -0.46], [s * 0.655, 1.12, -0.42], 0.016, steel, 8, 0.2);
    k.pipe([s * 0.655, 1.1, -1.22], [s * 0.655, 1.1, 0.72], 0.012, dark, 6, 0.3);
  }
  // Tassels along the front of the hood
  for (let i = 0; i < 17; i++) { const x = (i / 16 - 0.5) * 1.02; const y = crown(0.72) - 0.045 - 0.03 * Math.pow(Math.abs(x) * 1.7, 3); k.pipe([x, y, 0.745], [x + 0.004 * Math.sin(i * 3), y - 0.065, 0.75], 0.008, i % 2 ? L(M.cloth, [0.5, 0.03, 0.05], 0.5) : L(M.cloth, [0.55, 0.3, 0.02], 0.5), 5); }

  /* Windscreen and what is behind it ----------------------------------------------------------- */
  const glassAt = (u: number, v: number): V3 => { const w = mix(0.4, 0.575, v); return [(u - 0.5) * 2 * w, mix(0.79, 1.53, v), 0.985 - 0.23 * v - 0.05 * Math.pow((u - 0.5) * 2, 2)]; };
  panes.sheet(glassAt, 14, 10, L(M.glass, [0.5, 0.56, 0.56], 0.6));
  for (const e of [0, 1]) k.tube(Array.from({ length: 10 }, (_, i) => glassAt(e, i / 9)), 0.014, dark, 6);
  k.tube(Array.from({ length: 12 }, (_, i) => glassAt(i / 11, 0)), 0.014, dark, 6);
  k.tube(Array.from({ length: 5 }, (_, i) => { const p = glassAt(0.36 + i * 0.05, 0.05 + i * 0.13); return [p[0], p[1], p[2] + 0.014] as V3; }), 0.0045, dark, 5);
  for (const s of [-1, 1]) { k.tube([[s * 0.5, 1.02, 0.86], [s * 0.66, 1.1, 0.9], [s * 0.74, 1.12, 0.9]], 0.007, steel, 6); k.box([s * 0.77, 1.12, 0.9], [0.1, 0.13, 0.022], dark, { bevel: 0.008 }); }
  k.tube([[-0.26, 0.93, 0.64], [-0.1, 0.9, 0.7], [0, 0.89, 0.72], [0.1, 0.9, 0.7], [0.26, 0.93, 0.64]], 0.012, steel, 8);
  k.pipe([0, 0.89, 0.72], [0, 0.4, 0.98], 0.022, dark, 8);
  k.box([0, 0.74, 0.87], [0.7, 0.09, 0.16], dark, { bevel: 0.02 });
  k.box([METER.at[0], METER.at[1], METER.at[2] + 0.028], [METER.size[0] + 0.03, METER.size[1] + 0.03, 0.05], dark, { bevel: 0.006 });
  // Marigolds on the dashboard
  for (let i = 0; i < 13; i++) { const t = i / 12; k.ball([mix(-0.3, 0.16, t), 0.81 - 0.05 * Math.sin(t * Math.PI), 0.79], 0.017, L(M.cloth, i % 4 === 2 ? [0.6, 0.1, 0.01] : [0.72, 0.27, 0.01], 0.5), 7); }

  /* Seats ------------------------------------------------------------------------------------------ */
  k.box([0, 0.4, 0.2], [0.5, 0.12, 0.34], seat, { bevel: 0.035, cell: 0.1 });
  k.box([0, 0.22, 0.2], [0.44, 0.26, 0.28], green);
  k.box([0, 0.39, -0.82], [1.18, 0.15, 0.5], seat, { bevel: 0.045, cell: 0.12 });
  k.place([0, 0.72, -1.1], 0, () => k.box([0, 0, 0], [1.18, 0.56, 0.12], seat, { bevel: 0.045, cell: 0.12 }), [-0.14, 0, 0]);
  // Cabin light under the hood: warm, the colour that follows the builder
  k.pipe([-0.15, 1.555, -0.5], [0.15, 1.555, -0.5], 0.013, L(M.lamp, [1.0, 0.56, 0.235], 0.4, 34), 7);

  /* Lamps ------------------------------------------------------------------------------------------- */
  k.place([HEADLIGHT[0], HEADLIGHT[1], HEADLIGHT[2]], 0, () => {
    k.place([0, 0, 0.03], 0, () => k.turn([[0.001, 0.06], [0.05, 0.052], [0.085, 0.03], [0.1, 0.0]], L(M.lamp, [1.0, 0.86, 0.66], 0.3, 40), 20), [Math.PI / 2, 0, 0]);
    k.place([0, 0, 0.012], 0, () => k.turn([[0.1, -0.05], [0.112, -0.03], [0.116, 0.02], [0.108, 0.034], [0.099, 0.02]], steel, 22), [Math.PI / 2, 0, 0]);
  });
  for (const s of [-1, 1]) {
    k.box([s * 0.53, 0.735, -1.297], [0.09, 0.075, 0.03], L(M.lamp, [1.0, 0.035, 0.02], 0.3, 11), { bevel: 0.01 });
    k.box([s * 0.43, 0.735, -1.297], [0.07, 0.06, 0.026], L(M.lamp, [1.0, 0.3, 0.02], 0.3, 3), { bevel: 0.01 });
    k.box([s * 0.27, 0.735, 1.18], [0.04, 0.05, 0.05], L(M.lamp, [1.0, 0.32, 0.02], 0.3, 4), { bevel: 0.01 });
  }
  k.box([PLATE.at[0], PLATE.at[1], PLATE.at[2] - 0.002], [PLATE.size[0] + 0.02, PLATE.size[1] + 0.02, 0.012], steel, { bevel: 0.004 });

  /* Thrust rings, where the wheels were --------------------------------------------------------------- */
  for (const [x, y, z] of RINGS) {
    const r = z > 0 ? 0.15 : 0.19;
    k.place([x, y, z], 0, () => {
      k.turn([[r * 0.78, 0.02], [r * 0.84, 0.075], [r * 1.02, 0.09], [r * 1.12, 0.05], [r * 1.1, -0.02], [r * 0.98, -0.055], [r * 0.86, -0.045], [r * 0.78, 0.02]], L(M.steel, [0.2, 0.2, 0.215], 0.5), 28);
      k.turn([[r * 0.8, -0.028], [r * 0.9, -0.056], [r * 0.985, -0.06], [r * 0.985, -0.06], [r * 0.9, -0.05], [r * 0.8, -0.02]], L(M.lamp, [1.0, 0.36, 0.1], 0.4, 24), 28);
      for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; k.pipe([0, 0.02, 0], [Math.cos(a) * r * 0.82, 0.01, Math.sin(a) * r * 0.82], 0.008, dark, 5); }
      k.turn([[0.001, -0.02], [0.03, -0.012], [0.035, 0.03], [0.001, 0.05]], dark, 10);
      k.pipe([0, 0.05, 0], [x ? -Math.sign(x) * 0.08 : 0, 0.2, 0], 0.024, dark, 7);
    });
  }
  return { body: k, panes };
}
