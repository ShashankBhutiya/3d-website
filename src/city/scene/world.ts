import * as THREE from "three";

/**
 * Mutable bridge between DOM and world (scroll, hover, registration).
 * Read every frame by the scene; never triggers React renders.
 */
export const world = {
  progress: 0,
  stops: [] as number[],
  /** Hovered track (−1 none) → its district lights up. */
  district: -1,
  /** Entrance 0 → 1 after load. */
  ignition: 0,
  /** Registration success: the city lights up in a wave, 0 → 1. */
  cascade: 0,
  /** Current timeline milestone lit on the spire (floors), 0..n. */
  milestone: 0,
};

export function resetWorld() {
  world.progress = 0;
  world.district = -1;
  world.ignition = 0;
  world.milestone = 0;
  // cascade persists for the session on purpose: once you've registered, your city stays lit.
}

/* -------------------------------------------------------------------------- */
/* Palette — cool city; the builder is the only warm thing in it.             */
/* -------------------------------------------------------------------------- */
export const C = {
  night: new THREE.Color("#06071a"),
  indigo: new THREE.Color("#0c0e2c"),
  haze: new THREE.Color("#2b2266"),
  hazeLow: new THREE.Color("#4a2f86"),
  facadeLow: new THREE.Color("#0b0f2e"),
  facadeHigh: new THREE.Color("#1d4472"),
  cyan: new THREE.Color("#3be8f7"),
  teal: new THREE.Color("#1fd1b9"),
  magenta: new THREE.Color("#ff3d9a"),
  violet: new THREE.Color("#8f6bff"),
  blue: new THREE.Color("#3d7bff"),
  aqua: new THREE.Color("#5cf2d6"),
  ice: new THREE.Color("#e9f1ff"),
  moon: new THREE.Color("#cfe6ff"),
  warm: new THREE.Color("#ff7a3c"),
  warmDeep: new THREE.Color("#e2531f"),
};

/** One accent per track/district (same order as tracks in event.ts). */
export const DISTRICT_COLORS = [C.cyan, C.teal, C.blue, C.aqua, C.violet, C.magenta];

/* -------------------------------------------------------------------------- */
/* World layout (metres). The builder is 1.8 m tall; the city is ~3 km wide.   */
/* -------------------------------------------------------------------------- */
export const HOME = {
  /** The rooftop the story starts on. */
  roofY: 64,
  center: new THREE.Vector3(0, 0, 22),
  size: 34,
  /** Where the builder stands at the roof edge, facing the city (−z). */
  standAt: new THREE.Vector3(2, 64, 6.4),
  /** The pod's parking spot on the roof. */
  podAt: new THREE.Vector3(9, 64.9, 9),
};

export const SPIRE = {
  center: new THREE.Vector3(0, 0, -1150),
  height: 720,
  radius: 34,
  /** Crown platform the builder ends on. */
  crown: new THREE.Vector3(0, 722, -1150),
  /** Sky-bridge to the rewards plaza. */
  bridgeY: 470,
  bridgeTo: new THREE.Vector3(190, 0, -1150),
};

/** Where the opening shot looks from: a few steps behind the figure. */
export const HERO_EYE = new THREE.Vector3(HOME.standAt.x + 0.3, HOME.standAt.y + 2.3, HOME.standAt.z + 8.5);

export const TITLE = {
  /** The event name stands on a long plinth-building mid-city. */
  position: new THREE.Vector3(-215, 150, -640),
  size: 88,
  plinthHeight: 150,
  /** Corridor in front of the title where towers stay low enough to read it. */
  corridor: { x0: -580, x1: 170, z0: -625, z1: -10 },
  /** From the hero eye, towers may rise to this height at the title's depth (≈ the lower fifth of the letters). */
  sightY: 163,
};

/** Vertical field of view per aspect: narrow screens get a wider lens. */
export const cameraFov = (aspect: number) => (aspect < 1 ? Math.min(42 / Math.pow(aspect, 0.6), 76) : 42);

/** How much the skyline name shrinks so it stays whole inside a narrow screen's horizontal view. */
export function titleScale(aspect: number) {
  const hfov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(cameraFov(aspect) / 2)) * aspect));
  return THREE.MathUtils.clamp((hfov - 5) / 46, 0.62, 1);
}
/** Base height of the skyline name (it lifts a little when shrunk, to clear the rooftops). */
export const titleBaseY = (s: number) => TITLE.plinthHeight - 4 + (1 - s) * 26;

/**
 * Camera stations the director flies through (mirrors its keyframes): no tower may
 * stand there, so a reshuffled skyline can never swallow a shot.
 */
export const CAMERA_CLEAR = [
  { x: 130, z: -990, y: 140, r: 75 }, // spire climb
  { x: 150, z: -1000, y: 480, r: 60 }, // rewards, beside the sky-bridge
  { x: -575, z: -328, y: 360, r: 55 }, // partners
  { x: 420, z: -520, y: 440, r: 55 }, // schedule
  { x: 260, z: -820, y: 620, r: 55 }, // judges
];

/** District landmark centres, in a ring around the spire. */
export const DISTRICTS = [0, 1, 2, 3, 4, 5].map((i) => {
  const a = (i / 6) * Math.PI * 2 + Math.PI * 0.08;
  const r = 470;
  return new THREE.Vector3(SPIRE.center.x + Math.cos(a) * r, 0, SPIRE.center.z + Math.sin(a) * r);
});

/** Billboard avenue the pod flies down in "Why". */
export const AVENUE = { x: 320, z0: -40, z1: -560, y: 150 };

/** Street grid: tower blocks are centred on (80i+40, 80j+40); streets run along multiples of 80. */
export const GRID = { step: 80, block: 58 };
