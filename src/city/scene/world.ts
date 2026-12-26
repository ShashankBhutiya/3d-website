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
  /** Goes up by one for a few seconds of fireworks (Flyers.tsx). */
  cheer: 0,
  /** Holds the flight at one of its keys while a postcard is taken (Shutter.tsx); −1 lets go. */
  hold: -1,
  /** Current timeline milestone lit on the spire (floors), 0..n. */
  milestone: 0,
};

export function resetWorld() {
  world.progress = 0;
  world.district = -1;
  world.ignition = 0;
  world.milestone = 0;
  world.hold = -1;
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
  /** Where the flying auto waits, just past the open gate. */
  podAt: new THREE.Vector3(5.55, 64, -0.12),
};

/** The terrace itself: its open front edge looks at the city. */
export const ROOF = { x0: -17, x1: 17, z0: 1.5, z1: 39, /** gap in the railing where the ride waits */ gate: [5.0, 6.6] as const };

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

/** Kept free of towers when the skyline is drawn. */
/** Low lamps along the sky-bridge's walkways: how far apart, and how far from the middle line. */
export const POST_GAP = 8;
export const POST_Z = 6.9;

export const AVENUE = { x: 320, z0: -40, z1: -560 };

/** The boulevard flown down in "Why": houses stand back from it, and four of them carry a big screen. */
export const BOULEVARD = {
  x: 320,
  /** Half the gap between the house fronts. */
  half: 24,
  z0: -229,
  z1: -780,
  /** The flight: height, first and last camera position. */
  y: 42,
  from: -240,
  to: -520,
  /** Side of the street and front wall of each screen's building, in flight order. */
  hosts: [
    { side: -1, z: -415, h: 118 },
    { side: 1, z: -495, h: 142 },
    { side: -1, z: -575, h: 164 },
    { side: 1, z: -655, h: 190 },
  ],
  /** Screens bend around the street corner: metres along the front, along the side, height, lower edge. */
  screen: { front: 42, side: 18, h: 28, y: 33 },
};

/** Rajwada stands at the back of its square, in line with the rooftop and the parked auto. */
export const PALACE = {
  /** Middle of its front. */
  x: 40,
  square: { x0: 11, x1: 69, z0: -331, z1: -469 },
  /** Its front, facing the rooftop. */
  front: { x0: 12, x1: 68, z: -428 },
  /** Where the flight to the boulevard passes it. */
  flyBy: new THREE.Vector3(86, 25, -303),
};

/** The partners' screens stand on three roofs in a row; behind them the event's own name and the spire. */
export const PARTNER_VIEW = {
  eye: new THREE.Vector3(-900, 200, -100),
  target: new THREE.Vector3(-631.7, 110, -382.8),
  plots: [
    { x: -640, z: -360, roof: 139, w: 60 },
    { x: -640, z: -280, roof: 137, w: 56 },
    { x: -640, z: -200, roof: 143, w: 52 },
  ],
};

/** Street grid: tower blocks are centred on (80i+40, 80j+40); streets run along multiples of 80. */
export const GRID = { step: 80, block: 58 };
