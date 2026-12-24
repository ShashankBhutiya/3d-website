import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { smooth, type V3 } from "../live/astro";
import { season, tricolour } from "../live/calendar";
import { Air, daylight, SKY_H, SKY_W, type Day, rosy } from "../live/daylight";
import { heavens, readSky, startSky, step } from "../live/heavens";
import { air } from "./air";
import { meter } from "./fx/Film";
import { city } from "./light";
import { opening } from "./opening";
import { skyUniforms } from "./Sky";
import { world } from "./world";

/** What changed enough to be worth a new picture for the reflections and new shadows. */
export const changes = { photo: 0 };

/** The night's own colours, as drawn before the sky was real. Fog and rain thicken them. */
const MIST = { street: 0.0016, everywhere: 0.0003 };
/** Full moonlight on a white wall. */
const MOONLIGHT: V3 = [0.05, 0.064, 0.098];

const set = (c: THREE.Color, v: V3, k = 1) => c.setRGB(v[0] * k, v[1] * k, v[2] * k);
const grey = (v: V3) => 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];

/** Cloud cover to the height of a noise hill that lets that share of the sky through (the noise is close to a bell curve). */
function cut(cover: number, mid = 0.484, spread = 0.124) {
  if (cover < 0.015) return 9;
  const p = Math.min(0.995, cover);
  // Inverse normal, good to a percent
  const t = Math.sqrt(-2 * Math.log(Math.min(p, 1 - p)));
  const z = t - (2.30753 + 0.27061 * t) / (1 + 0.99229 * t + 0.04481 * t * t);
  return mid + spread * (p < 0.5 ? z : -z);
}

/** Puts the real sky into every material: sun, moon, daylight, cloud, lamps, exposure. */
export function Heavens() {
  const made = useMemo(() => {
    const half = new Uint16Array(SKY_W * SKY_H * 4);
    const map = new THREE.DataTexture(half, SKY_W, SKY_H, THREE.RGBAFormat, THREE.HalfFloatType);
    map.minFilter = map.magFilter = THREE.LinearFilter;
    return { half, map, air: null as Air | null, day: null as Day | null, drift: new THREE.Vector2(), haze: 0, late: 0, seen: null as number[] | null, date: 0 };
  }, []);
  useEffect(() => {
    startSky();
    city.uSkyMap.value = made.map;
    // The first picture should already have the right clouds, but never wait long for them
    void opening.needs(Promise.race([readSky(), new Promise((r) => setTimeout(r, 2500))]));
    const again = window.setInterval(() => void readSky(), 60000);
    return () => window.clearInterval(again);
  }, [made]);
  useEffect(() => () => made.map.dispose(), [made]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    step(dt);
    const h = heavens;
    const w = h.weather;

    // Daylight is worked out again when the sun has moved a little (more often at dusk) or the air has changed
    if (!made.air || Math.abs(made.air.haze - h.haze) > 0.25) made.air = new Air(h.haze);
    const moved = made.day ? Math.abs(made.day.sunAlt - h.sun.alt) : 99;
    made.late -= dt;
    if (h.sun.alt > -18 && made.late < 0 && (moved > (Math.abs(h.sun.alt) < 8 ? 0.06 : 0.2) || made.haze !== made.air.haze)) {
      made.late = 0.05; // while somebody drags the clock
      made.day = daylight(made.air, h.sun.alt);
      for (let i = 0; i < made.half.length; i++) made.half[i] = THREE.DataUtils.toHalfFloat(Math.min(made.day.sky[i], 900));
      made.map.needsUpdate = true;
      made.haze = made.air.haze;
    }
    const day = made.day;
    // Past the end of twilight there is nothing left of it
    const on = day ? smooth(-17.5, -12, h.sun.alt) : 0;

    /* Cloud ---------------------------------------------------------- */
    const thick = 1 - (1 - w.low) * (1 - 0.85 * w.mid) * (1 - 0.25 * w.high);
    const patchy = 1 - (1 - w.low) * (1 - 0.7 * w.mid);
    const through = 1 - 0.94 * smooth(0.45, 1, thick);
    const bearing = ((w.from + 180) * Math.PI) / 180;
    // In the direction the wind really blows; hurried, so a visitor can see it move
    made.drift.x += Math.cos(bearing) * (w.wind + 0.6) * dt * 0.0011;
    made.drift.y += Math.sin(bearing) * (w.wind + 0.6) * dt * 0.0011;
    skyUniforms.uDrift.value.copy(made.drift);
    skyUniforms.uCover.value.set(cut(w.low), cut(w.mid, 0.49, 0.107), cut(w.high, 0.486, 0.123));
    skyUniforms.uWind.value.set(Math.cos(bearing), Math.sin(bearing));

    /* Sun, moon and the light they send ------------------------------- */
    air.uNight.value = h.night;
    air.uSunAt.value.set(...h.sun.dir);
    const flat = Math.hypot(h.sun.dir[0], h.sun.dir[2]) || 1;
    air.uSunFlat.value.set(h.sun.dir[0] / flat, h.sun.dir[2] / flat);
    skyUniforms.uMoonAt.value.set(...h.moon.dir);
    const key = air.uKeyCol.value;
    const sunny = h.sun.alt > -1.2;
    const from = sunny ? h.sun : h.moon;
    // Never quite level: shadows would reach across the whole plain
    air.uKeyAt.value.set(from.dir[0], Math.max(from.dir[1], 0.022), from.dir[2]).normalize();
    if (sunny && day) set(key, day.sun, through);
    else set(key, MOONLIGHT, Math.pow(h.moon.lit, 1.4) * smooth(1, 14, h.moon.alt) * (1 - smooth(-12, -7, h.sun.alt)) * through);
    set(skyUniforms.uMoonGlow.value, MOONLIGHT, sunny ? 0 : 1.6 * Math.pow(h.moon.lit, 1.4) * smooth(-2, 10, h.moon.alt) * (1 - smooth(-12, -7, h.sun.alt)));
    if (day) {
      const o = smooth(0.5, 1, thick);
      // Pale walls and dust pass light around: shade in a city is far less blue than the sky above it
      const shade = (v: V3, k: number): V3 => {
        const [r, g, b] = even(v, k);
        const y = grey([r, g, b]);
        const m = 0.62 * smooth(2, 20, h.sun.alt);
        return [r + (y * 0.98 - r) * m, g + (y - g) * m, b + (y * 1.08 - b) * m];
      };
      const even = (v: V3, k: number): V3 => {
        const g = grey(v) + grey(day.sun) * 0.1;
        return [(v[0] + (g * 0.98 - v[0]) * o) * k, (v[1] + (g - v[1]) * o) * k, (v[2] + (g * 1.06 - v[2]) * o) * k];
      };
      set(city.uDayUp.value, shade(day.up, on));
      set(city.uDayDown.value, day.down, on * (1 - 0.6 * o));
      set(city.uDayToward.value, even(day.toward, on));
      set(city.uDaySide.value, shade(day.side, on));
      set(city.uDayAway.value, shade(day.away, on));
      // Dust hangs low over the plain: whiter than the pure air of the sky model
      // Once the sun is down the streets lie in the earth's shadow: their air is lit by the sky above, not by the red rim
      const low = 1 - smooth(-1, 7, h.sun.alt);
      const around = [day.toward, day.side, day.away];
      day.near.forEach((c, i) => {
        const [r, g, b] = rosy(even(c.map((x, j) => x + ((around[i][j] + day.up[j]) * 0.55 - x) * 0.8 * low) as V3, on));
        const y = grey([r, g, b]);
        const k = 0.32 * smooth(8, 24, h.sun.alt);
        set(air.uDayNear.value[i], [r + (y * 1.03 - r) * k, g + (y * 1.0 - g) * k, b + (y * 0.98 - b) * k]);
      });
      day.sunHigh.forEach((c, i) => set(skyUniforms.uSunHigh.value[i], c, on));
      skyUniforms.uSunDisc.value.setRGB(...(day.sun.map((x) => x * through) as V3));
    }
    skyUniforms.uDayOn.value = on;
    city.uCloudShade.value.set(sunny ? 0.85 * 4 * patchy * (1 - patchy) * smooth(0.02, 0.2, patchy) * (patchy > 0.5 ? 1 : smooth(0, 0.35, patchy)) : 0, made.drift.x * 0.8, made.drift.y * 0.8);
    skyUniforms.uSeen.value = 4.9 - 9 * smooth(-13, -3, h.sun.alt) - 0.9 * h.moon.lit * smooth(0, 30, h.moon.alt);

    /* Air ------------------------------------------------------------- */
    const damp = smooth(0.7, 1, w.humid);
    const d = 1 - h.night;
    air.uAir.value.x = MIST.street * (1 - 0.74 * d) * (1 + 0.5 * damp) + 0.006 * w.fog + 0.0012 * Math.min(1, w.rain / 3);
    air.uAir.value.y = 130 - 30 * w.fog;
    air.uAir.value.z = MIST.everywhere * (1 - 0.5 * d) * (0.8 + 0.14 * h.haze) + 0.0009 * w.fog;

    /* The city's own lights ------------------------------------------- */
    const lit = world.ignition;
    const entry = 0.25 + 0.75 * lit;
    air.uGlow.value = entry * (0.02 + 0.98 * h.lamps) + world.cascade * 0.35;
    city.uMains.value = lit;
    city.uIgnite.value = lit * (0.35 + 0.65 * h.lamps);
    city.uAwake.value = h.awake;
    city.uWet.value = h.wet;
    city.uBustle.value = h.bustle;
    city.uStalls.value = h.stalls;
    const gust = Math.min(1.6, w.wind / 7) * (0.8 + 0.2 * Math.sin(city.uTime.value * 0.7) + 0.15 * Math.sin(city.uTime.value * 1.9));
    city.uBreeze.value.set(Math.cos(bearing) * gust, Math.sin(bearing) * gust);
    if (Math.abs(h.ms - made.date) > 600000) {
      made.date = h.ms;
      const s = season(h.ms);
      city.uLeaf.value.setRGB(...s.leaf);
      city.uBloom.value.set(...s.bloom, s.share);
      city.uTricolour.value = tricolour(h.ms) ? 1 : 0;
    }
    city.uRain.value = smooth(0.05, 1.5, w.rain);
    // The picture for reflections was taken with every light on; while the city is still coming on it is dimmer
    city.uEnvGain.value = 1 - 0.6 * h.night * (1 - lit);

    // The camera stops down by day
    meter.min = 0.55 + (0.075 - 0.55) * smooth(0.0, 0.9, d);
    meter.day = smooth(-7, 3, h.sun.alt);

    /* Worth a new picture? -------------------------------------------- */
    const now = [made.air.haze, grey([city.uDayUp.value.r, city.uDayUp.value.g, city.uDayUp.value.b]) + 0.02, key.r + 0.05, key.b + 0.05, h.lamps + 0.3, thick + 0.4, h.wet + 1, air.uKeyAt.value.x + 3, air.uKeyAt.value.z + 3];
    const { seen } = made;
    if (!seen || now.some((x, i) => Math.abs(x - seen[i]) > 0.09 * seen[i])) {
      made.seen = now;
      changes.photo++;
    }
  }, -2);
  return null;
}
