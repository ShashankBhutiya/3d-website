import * as THREE from "three";

/**
 * Mutable bridge between the DOM (scroll, hover, loader) and the 3D world.
 * Written by the page, read every frame by the scene — never triggers React renders.
 */
export const world = {
  /** Global scroll progress 0–1. */
  progress: 0,
  /** Scroll positions (0–1) for each director keyframe. */
  stops: [] as number[],
  /** Track index hovered in the Tracks section (−1 = none). */
  highlight: -1,
  /** Loader → scene ignition, animated 0 → 1 once on entry. */
  ignition: 0,
  /** Hero title layout, written by the scene for the DOM (px). */
  heroSeam: { x: 0, half: 0, top: 0, valid: false },
};

export function resetWorld() {
  world.progress = 0;
  world.highlight = -1;
  world.ignition = 0;
  world.heroSeam.valid = false;
}

/** The single electric accent: Prime-Meridian laser green. Mirrors --signal in site.css. */
export const SIGNAL = new THREE.Color("#2ff5a0");
export const PALETTE = {
  void: new THREE.Color("#09090a"),
  fog: new THREE.Color("#0c0c0d"),
  horizon: new THREE.Color("#17181a"),
  graphite: new THREE.Color("#141518"),
  graphiteDeep: new THREE.Color("#0d0e10"),
  bone: new THREE.Color("#f2eee6"),
  moon: new THREE.Color("#dbe2ec"),
};

/** Monolith dimensions (world units). */
export const MONO = {
  height: 62,
  base: 2.2,
  halfWidth: 7,
  depth: 9,
  slabs: 34,
};
