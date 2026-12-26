import { CITY_GLSL } from "./light";

/**
 * How a building looks, worked out per pixel: floors and bays that divide the wall evenly,
 * windows set back in their openings, rooms behind them with ceilings, lamps, curtains and
 * furniture, balconies with real depth, rain streaks, and light from the street and signs.
 *
 * `uv` is metres from the lower left corner of a wall, `rd` the view ray in the wall's own
 * axes (x along it, y up, z into the building), `px` how many metres one pixel covers.
 */
export const FACADE_GLSL = /* glsl */ `
${CITY_GLSL}
// One point of the city's skin, before light falls on it.
struct Surf {
  vec3 emit;    // light given off or seen through glass
  vec3 albedo;  // matte colour
  float gloss;  // share of mirror reflection (glass, wet metal)
  float rough;
  vec3 n;       // normal, with the small tilt of a pane or a panel
};
float box1(float x, float a, float b, float px) {
  return clamp((x - a) / px + 0.5, 0.0, 1.0) * clamp((b - x) / px + 0.5, 0.0, 1.0);
}
float box2(vec2 p, vec4 r, vec2 px) { return box1(p.x, r.x, r.z, px.x) * box1(p.y, r.y, r.w, px.y); }
// Tube white, neutral, warm; a room in twenty-five lives under LED strips.
vec3 lampColour(float r) {
  if (r < 0.40) return vec3(0.80, 0.92, 1.03);
  if (r < 0.68) return vec3(1.03, 0.93, 0.78);
  if (r < 0.96) return vec3(1.14, 0.74, 0.43);
  return r < 0.98 ? vec3(0.24, 0.90, 1.08) : vec3(1.12, 0.32, 0.70);
}
// A furnished room seen through an opening. p: where the ray enters (metres), size: room width and height.
vec3 roomAt(vec2 p, vec3 rd, vec2 size, float deep, vec3 lamp, float seed, float fine, float office) {
  vec3 r = vec3(abs(rd.x) < 1e-4 ? 1e-4 : rd.x, abs(rd.y) < 1e-4 ? 1e-4 : rd.y, max(rd.z, 1e-3));
  float tx = ((r.x > 0.0 ? size.x : 0.0) - p.x) / r.x;
  float ty = ((r.y > 0.0 ? size.y : 0.0) - p.y) / r.y;
  float tz = deep / r.z;
  float t = min(tx, min(ty, tz));
  vec3 q = vec3(p, 0.0) + r * t;
  float k = fract(seed * 17.13);
  vec3 paint = mix(vec3(0.62, 0.60, 0.56), k < 0.3 ? vec3(0.42, 0.56, 0.60) : k < 0.55 ? vec3(0.66, 0.52, 0.42) : vec3(0.56, 0.58, 0.62), office > 0.5 ? 0.2 : 0.6);
  vec3 lampAt = vec3(size.x * 0.5, size.y, deep * 0.45);
  float fall = office > 0.5 ? 0.95 - 0.055 * q.z : 1.15 / (1.0 + 0.16 * dot(q - lampAt, q - lampAt));
  vec3 c;
  if (t == ty) {
    if (r.y > 0.0) {
      // Offices: a grid of light panels in the ceiling. Homes: one tube.
      vec2 g = office > 0.5 ? (fract(q.xz / vec2(1.8, 2.1) + 0.2) - 0.5) / vec2(0.62, 0.30) : (q.xz - lampAt.xz) / vec2(1.4, 0.14);
      vec2 s = smoothstep(vec2(0.56), vec2(0.44), abs(g));
      c = paint * 0.50 * fall + s.x * s.y * 6.5;
    } else c = vec3(0.20, 0.17, 0.15) * fall;
  } else if (t == tz) {
    c = paint * fall * 0.85;
    // Doorway, shelves or a frame on the far wall
    float dx = size.x * (0.2 + 0.5 * fract(seed * 5.7));
    c *= 1.0 - 0.75 * step(abs(q.x - dx), 0.45) * step(q.y, 2.1);
    vec2 sh = vec2(q.x - size.x * fract(seed * 9.1), q.y - 1.5);
    if (fine > 0.5 && abs(sh.x) < 0.8 && abs(sh.y) < 0.75) c *= 0.25 + 0.75 * step(0.18, fract(sh.y * 2.6)) * (0.3 + 0.7 * h12(floor(vec2(sh.x * 7.0, sh.y * 2.6)) + seed));
  } else c = paint * fall * 0.62;
  c *= lamp;
  // Things standing in the room: desks, plants, screens, somebody.
  if (fine > 0.5) {
    float zf = deep * (0.28 + 0.3 * fract(seed * 3.3));
    float tf = zf / r.z;
    if (tf < t) {
      vec2 f = p + r.xy * tf;
      float cell = floor(f.x / 0.9);
      float hh = h12(vec2(cell, seed * 31.0));
      float top = 0.55 + 0.75 * hh * step(0.35, hh);
      float body = step(f.y, top) * step(0.06, fract(f.x / 0.9));
      c = mix(c, lamp * vec3(0.05, 0.045, 0.045), body * 0.92);
      if (hh > 0.80 && dot(lamp, lamp) > 0.1) {
        vec2 s = vec2(fract(f.x / 0.9) - 0.5, f.y - top - 0.24);
        c = mix(c, vec3(0.45, 0.80, 1.1) * 1.8, step(abs(s.x), 0.3) * step(abs(s.y), 0.2));
      }
    }
  }
  return c;
}
// Fabric or blinds across part of an opening, lit from behind. Offices have roller blinds, and fewer of them.
vec4 curtainAt(vec2 p, vec2 size, vec3 lamp, float seed, float px, float office) {
  float k = fract(seed * 13.7);
  if (k > (office > 0.5 ? 0.24 : 0.50)) return vec4(0.0);
  float shut = k < 0.12 ? 1.0 : 0.2 + 0.55 * fract(seed * 29.3);
  if (office > 0.5 || k > 0.36) {
    float slat = mix(0.55 + 0.45 * step(0.35, fract(p.y * 14.0)), 0.8, clamp(px * 24.0, 0.0, 1.0));
    return vec4(vec3(0.60, 0.58, 0.54) * lamp * slat * 0.42, step(1.0 - shut, p.y / size.y) * 0.96);
  }
  float x = fract(seed * 7.7) < 0.5 ? p.x / size.x : 1.0 - p.x / size.x;
  float a = 1.0 - smoothstep(shut - px / size.x, shut + px / size.x, x);
  float ck = fract(seed * 3.9);
  vec3 cloth = ck < 0.45 ? vec3(0.66, 0.60, 0.52) : ck < 0.65 ? vec3(0.42, 0.50, 0.58) : ck < 0.85 ? vec3(0.60, 0.44, 0.30) : vec3(0.52, 0.36, 0.34);
  float fold = 0.72 + 0.28 * sin(p.x * 26.0 + 2.0 * sin(p.x * 7.0 + seed * 40.0));
  return vec4(cloth * lamp * mix(fold, 0.72, clamp(px * 14.0, 0.0, 1.0)) * 0.50, a * 0.96);
}
// Where the rain has run, looked up once for whatever surface this pixel shows.
vec2 grimeAt(vec2 uv, float seed) { return uv / vec2(26.0, 38.0) + vec2(seed * 7.0, fract(seed * 7.31)); }
// style: 0 curtain-wall glass, 1 office bands, 2 flats with balconies, 3 plain punched windows, 4 lit media tower
void wallAt(inout Surf w, vec3 T, vec2 uv, vec2 size, vec3 rd, vec2 fw, vec4 gr, float seed, float style, vec3 accent, float boost, float woke) {
  float px = max(fw.x, fw.y);
  float hue = fract(seed * 7.31);
  float bayW = style < 0.5 ? 1.7 : style < 1.5 ? 3.0 : style < 2.5 ? 4.3 : style < 3.5 ? 3.1 : 2.2;
  float floorH = style < 0.5 ? 3.9 : style < 1.5 ? 3.6 : 3.15;
  float edge = style < 0.5 || style > 3.5 ? 0.25 : 0.9;
  float roofH = style < 0.5 ? 0.6 : 1.1;
  float base = 4.6;
  float nx = max(1.0, floor((size.x - edge * 2.0) / bayW));
  float ny = max(1.0, floor((size.y - roofH - base) / floorH));
  vec2 cell = vec2((size.x - edge * 2.0) / nx, (size.y - roofH - base) / ny);
  vec2 g = vec2(uv.x - edge, uv.y - base) / cell;
  vec2 id = floor(g);
  vec2 p = (g - id) * cell;
  bool inside = id.x >= 0.0 && id.x < nx && id.y >= 0.0 && id.y < ny;
  bool shop = !inside && uv.y < base;

  // Wall paint and weather
  vec3 paint = style < 0.5 ? vec3(0.055, 0.065, 0.085) : style > 3.5 ? vec3(0.07, 0.075, 0.10) : mix(vec3(0.36, 0.35, 0.36), hue < 0.25 ? vec3(0.50, 0.42, 0.36) : hue < 0.45 ? vec3(0.34, 0.42, 0.46) : hue < 0.6 ? vec3(0.52, 0.48, 0.40) : hue < 0.7 ? vec3(0.48, 0.34, 0.36) : vec3(0.30, 0.31, 0.35), 0.75);
  float dirt = gr.r * 0.75 + smoothstep(0.45, 0.8, gr.g) * 0.4;
  w.albedo = paint * (0.72 + 0.5 * gr.b) * (1.0 - 0.62 * clamp(dirt, 0.0, 1.0) * step(0.5, style) * step(style, 3.5));
  w.rough = 0.85 - 0.3 * gr.r;

  float cellPx = min(cell.x / fw.x, cell.y / fw.y);
  // Three levels: an average glow, flat lit panes, and full rooms with depth.
  float detail = smoothstep(0.42, 1.15, cellPx);
#ifdef PLAIN
  const float deepLook = 0.0;
#else
  float deepLook = smoothstep(6.5, 11.0, cellPx);
#endif
  float fine = step(26.0, cellPx);

  // Which rooms are lit: offices keep whole floors on or nearly none, homes one flat at a time.
  // Some buildings are almost empty at this hour, a few work late.
  float office = style < 1.5 || style > 3.5 ? 1.0 : 0.0;
  float busy = 0.30 + 1.35 * pow(fract(seed * 19.17), 1.5);
  float level = h12(vec2(id.y * 1.7, seed * 53.0));
  float zone = office > 0.5 ? floor(id.x / (2.0 + floor(h12(vec2(id.y, seed * 91.0)) * 7.0))) : style < 2.5 ? floor(id.x * 0.5) : id.x;
  float r = h12(vec2(zone, id.y) + seed * 137.0);
  // Late at night rooms go dark one by one.
  float share = min((office > 0.5 ? (level > 0.80 ? 0.90 : 0.12) : style < 2.5 ? 0.40 : 0.30) * busy, 0.95) * uAwake;
  // A plant floor every so often: louvres, no windows.
  float plant = step(20.0, ny) * step(mod(id.y + floor(seed * 13.0), 17.0), 0.5);
  float on = step(1.0 - share, r) * step(fract(r * 7.31), uIgnite) * (1.0 - plant);
  on = max(on, woke * step(0.28, r));
  float sx = uv.x / 4.4, sid = floor(sx), sr = h12(vec2(sid, seed * 77.0));
  vec3 lamp;
  if (shop) lamp = lampColour(fract(sr * 31.0) * 0.96) * 6.0;
  else {
    float own = fract(r * 57.3);
    lamp = lampColour(office > 0.5 ? fract(hue * 3.7) * 0.66 + step(0.88, own) * 0.28 : own) * (office > 0.5 ? 0.45 + 1.9 * pow(fract(r * 23.7), 2.2) : 0.35 + 2.6 * pow(fract(r * 23.7), 2.0));
    lamp = mix(lamp, accent * 5.0, clamp(boost * 0.8 + woke * 0.35 * step(0.6, fract(r * 11.0)), 0.0, 1.0));
    // A television or a tube about to go
    if (own > 0.965) lamp *= 0.6 + 0.4 * vnoise(vec2(uTime * 6.0, r * 90.0));
    lamp *= on;
  }
  // By day a room gets what comes in at its window
  lamp += (uDaySide + uDayAway) * 0.055;
  // Looking up one sees ceilings and their lights, looking down only floors and desks.
  float up = clamp(0.5 + 0.8 * rd.y / max(rd.z, 0.25), 0.0, 1.0);

  float meanLit = (office > 0.5 ? 0.28 * busy * 1.25 * uAwake : share * 1.2) * uIgnite * (0.45 + 0.75 * up) + woke * 0.4;
  vec3 farGlow = (office > 0.5 ? lampColour(fract(hue * 3.7) * 0.66) : vec3(1.0, 0.85, 0.66)) * meanLit * (style < 0.5 ? 0.32 : style < 1.5 ? 0.24 : style < 2.5 ? 0.13 : style < 3.5 ? 0.10 : 0.34);
  farGlow = mix(farGlow, accent * 1.6, boost * 0.6);

  // At most one room is looked into per pixel. The branches below settle which, and how much of
  // the pixel it fills; it is worked out once, at the end.
  vec2 rp = vec2(1.0), rs = vec2(3.0), cp = vec2(0.0), cs = vec2(1.0);
  float deep = 4.0, rseed = r, cseed = 0.0, cover = 0.0, through = 0.0;

  if (inside) {
    // The opening within its bay
    vec4 o = style < 0.5 ? vec4(0.035, 0.75, cell.x - 0.035, cell.y - 0.04)
           : style < 1.5 ? vec4(0.05, 0.95, cell.x - 0.05, cell.y - 0.55)
           : style < 2.5 ? vec4(0.12, 0.16, cell.x - 0.12, cell.y - 0.02)
           : style < 3.5 ? vec4(0.72, 0.85, cell.x - 0.72, cell.y - 0.62)
           : vec4(0.04, 0.35, cell.x - 0.04, cell.y - 0.08);
    vec3 near = w.albedo;
    float glass = 0.0;
    float open = box2(p, o, fw);
    vec3 seen = vec3(0.0), cloth = vec3(0.0);
    // Structure between the windows: piers up the whole wall, louvres on the plant floors.
    float every = 4.0 + floor(fract(seed * 11.3) * 4.0);
    float pier = (1.0 - step(0.5, mod(id.x, every))) * box1(p.x, 0.0, style < 0.5 ? 0.22 : 0.62, fw.x) * (abs(style - 2.0) < 0.5 ? 0.0 : 1.0);
    open *= (1.0 - pier) * (1.0 - plant);
    near = mix(near, near * 1.35 + 0.02, pier);
    near *= 1.0 - plant * mix(0.75 * step(0.42, fract(p.y / 0.34)), 0.45, clamp(px * 6.0, 0.0, 1.0));
    // From far off a lit pane is a gradient with a row of ceiling lights near its top.
    float pv = h12(id + seed * 13.0), v = clamp((p.y - o.y) / (o.w - o.y), 0.0, 1.0);
    float prof = mix(0.34, 0.26 + 0.85 * v, up);
    prof += office * up * box1(v, 0.70, 0.90, fw.y / (o.w - o.y)) * (0.25 + 1.5 * step(abs(fract(p.x / 1.7) - 0.5), 0.33));
    // Blinds: down in some panes, half way in others
    float pull = fract(pv * 17.3), blind = pull < 0.30 ? 1.0 : pull < 0.55 ? step(1.7 - pull * 2.6, v) : 0.0;
    prof = mix(prof, 0.30, blind * 0.8);
    vec3 flatSeen = lamp * mix(0.66, 0.46, step(1.5, style) * step(style, 2.5)) * (0.65 + 0.7 * pv) * (pv < 0.14 ? 0.35 : 1.0) * prof;
#ifndef PLAIN
    if (deepLook > 0.01) {
      vec2 osz = o.zw - o.xy;
      vec2 q = p - o.xy;
      float back = style < 0.5 ? 0.06 : style < 1.5 ? 0.16 : style < 2.5 ? 1.25 : 0.22;
      vec2 b = q + rd.xy * back / max(rd.z, 0.02);
      bool fits = b.x > 0.0 && b.x < osz.x && b.y > 0.0 && b.y < osz.y;
      if (style > 1.5 && style < 2.5) {
        // Balcony: rail in front, wall with a door 1.25 m behind it.
        float solid = step(0.45, fract(seed * 3.77));
        float bars = solid > 0.5 ? 1.0 : mix(1.0 - box1(fract(q.x / 0.13) * 0.13, 0.025, 0.13, px), 0.22, clamp(px * 14.0, 0.0, 1.0));
        float rail = step(q.y, 0.98) * max(bars, step(0.92, q.y));
        if (fits) {
          // Back wall with a wide door
          vec4 dr = vec4(osz.x * 0.16, 0.05, osz.x * 0.80, 2.25);
          float door = box2(b, dr, vec2(px));
          float bulb = step(0.80, fract(r * 77.0)) * on;
          vec2 bl = b - vec2(osz.x * 0.5, 2.5);
          seen = paint * (lamp * 0.10 + bulb * vec3(1.1, 0.8, 0.5) * 0.55 / (1.0 + dot(bl, bl))) * (1.0 - door);
          through = door * (1.0 - box1(abs(b.x - (dr.x + dr.z) * 0.5), 0.0, 0.035, px));
          rp = b; rs = vec2(osz.x, 2.9); deep = 4.2; rseed = r + id.x * 0.37;
          cp = b - dr.xy; cs = dr.zw - dr.xy; cseed = fract(r + id.x * 0.61); cover = 1.0;
        } else {
          // Side walls, floor and the slab above, lit from the doorway
          bool side = b.x <= 0.0 || b.x >= osz.x;
          float dz = side ? (b.x <= 0.0 ? -q.x : osz.x - q.x) / rd.x : (b.y <= 0.0 ? -q.y : osz.y - q.y) / rd.y;
          seen = paint * lamp * 0.16 * clamp(dz * rd.z / back, 0.0, 1.0);
        }
        // Washing on the line, on some balconies
        vec2 peg = vec2(floor(q.x / 0.42), r * 77.0);
        float drop = 0.30 + 0.62 * h12(peg + 9.0);
        float line = step(0.86, fract(r * 41.0)) * step(2.02 - drop, q.y) * step(q.y, 2.0 + 0.03 * sin(q.x * 2.0)) * step(0.35, h12(peg)) * step(0.10, fract(q.x / 0.42));
        vec3 dye = h32(peg + 3.0);
        dye = mix(vec3(dot(dye, vec3(0.33))), dye, 0.55) * 0.42;
        seen = mix(seen, lamp * 0.12 * dye, line);
        through *= 1.0 - line;
        near = mix(near, paint * 0.9, rail);
        open *= 1.0 - rail;
        cloth = dye * line * open * deepLook * detail;
      } else if (fits) {
        float bays = style < 1.5 ? 4.0 : 1.0;
        rp = vec2(b.x + o.x + mod(id.x, bays) * cell.x, b.y + o.y - 0.02); rs = vec2(cell.x * bays, cell.y - 0.12);
        deep = style < 1.5 ? 7.0 : 3.8; rseed = r + (style < 1.5 ? floor(id.x / bays) * 0.31 : 0.0);
        cp = b; cs = osz; cseed = fract(r * 3.1 + id.x * 0.61); cover = step(0.02, on + uDayUp.g);
        // Frames
        float fx = style < 1.5 ? 1.0 : 1.0 - box1(abs(b.x - osz.x * 0.5), -1.0, 0.03, px);
        glass = box2(b, vec4(vec2(0.045), osz - 0.045), vec2(px)) * fx;
        through = mix(0.12, 1.0, glass);
        seen = vec3(0.006, 0.009, 0.02) * through;
      } else seen = w.albedo * lamp * 0.22;
      // Sill drip stains
      float drip = step(p.y, o.y) * smoothstep(0.0, 0.8, p.y / max(o.y, 0.01)) * box1(p.x, o.x + 0.1, o.z - 0.1, 0.2) * step(1.5, style);
      near *= 1.0 - 0.35 * drip * gr.r;
    }
#endif
    w.emit = mix(farGlow, mix(flatSeen, seen, deepLook) * open, detail);
    through *= deepLook * open * detail;
    w.albedo = mix(w.albedo, near, detail) * (1.0 - 0.9 * open * detail) + cloth;
    float gl = style < 0.5 || style > 3.5 ? 1.0 : mix(0.35, glass, detail) * mix(1.0, open, detail);
    w.gloss = max(w.gloss, gl);
    w.rough = mix(w.rough, 0.07, gl);
    // Panes are never quite flat: each one bends the reflection its own way.
    vec2 pane = (h22(id + seed * 311.0) - 0.5) * 0.035 * gl;
    w.n = normalize(w.n + T * pane.x + vec3(0.0, pane.y, 0.0));
    // Lit media fins on the showpiece towers
    if (style > 3.5) w.emit += accent * step(mod(id.y, 6.0), 0.5) * (box1(p.y, 0.0, 0.16, px) * 3.2 + exp(-p.y * 1.4) * 0.09) * uIgnite;
  } else if (shop) {
    // Street level: shutters, shopfronts and their signs
    vec2 q = vec2((sx - sid) * 4.4, uv.y);
    float shopOn = step(1.0 - 0.62 * smoothstep(0.1, 0.7, uAwake + 0.1), sr) * uIgnite, k = smoothstep(1.5, 4.0, 4.4 / px);
    vec3 sign = sr < 0.55 ? vec3(0.15, 0.85, 1.0) : sr < 0.7 ? vec3(1.0, 0.18, 0.5) : sr < 0.85 ? vec3(1.0, 0.72, 0.32) : vec3(0.6, 0.35, 1.0);
    float board = box1(q.x, 0.15, 4.25, px) * box1(q.y, 3.0, 4.05, px);
    // Three kinds of shop board: lit panel with coloured letters, coloured panel with white ones, dark with neon
    float kind = fract(sr * 43.0), tubes = 0.82 + 0.18 * cos(q.x * 4.3) * cos((q.y - 3.5) * 2.6);
    vec3 ground = kind < 0.4 ? vec3(1.0, 0.92, 0.80) * 2.6 : kind < 0.75 ? sign * sign * 1.9 + 0.05 : vec3(0.03);
    vec3 letters = kind < 0.4 ? sign * sign * 0.35 : kind < 0.75 ? vec3(1.0, 0.95, 0.88) * 4.2 : sign * 7.5;
#ifdef PLAIN
    float ink = 0.24;
#else
    float ink = wordAt(q - vec2(2.2, 3.52), vec2(4.0, 0.95), 20.0 + floor(fract(sr * 91.0) * 44.0), fw);
#endif
    w.emit = mix(vec3(0.9, 0.8, 0.85) * 1.5 * uIgnite * uAwake, board * mix(ground * tubes, letters, ink) * shopOn, k);
    through = box1(q.x, 0.2, 4.2, px) * box1(q.y, 0.15, 2.7, px) * shopOn * k;
    rp = q; rs = vec2(4.4, 2.9); deep = 5.0; rseed = sr;
  }
#ifndef PLAIN
  if (through > 0.002) {
    vec3 room = roomAt(rp, rd, rs, deep, lamp, rseed, fine, office);
    if (cover > 0.5) { vec4 cu = curtainAt(cp, cs, lamp, cseed, px, office); room = mix(room, cu.rgb, cu.a); }
    w.emit += room * through;
  }
#endif
}
// A thin line of LED strip: keeps its brightness when it is narrower than a pixel.
float ledLine(float d, float width, float px) {
  return (1.0 - smoothstep(width * 0.5, width * 0.5 + px, d)) * min(1.0, width / px);
}
// Light on a finished surface. N: its overall facing (the pane tilt only bends reflections).
vec3 lightIt(Surf w, vec3 N, vec3 at, float ao, vec3 ray, float sheen) {
  // Coated panes mirror the day; at night nobody would notice
  float f = schlick(mix(0.15, 0.05, uNight), dot(-ray, w.n));
  return w.albedo * cityIrradiance(at, N) * ao + w.emit + envAt(reflect(ray, w.n), w.rough) * (f * w.gloss + sheen);
}
// Light strips along the top edge (d1 metres away) and the corners (d2), on the few buildings that have them,
// and floodlights washing the crown of a few more.
vec3 strips(float d1, float d2, float led, float px, vec3 accent, vec3 albedo, float on) {
  float a = step(0.64, led), b = step(0.86, led), wash = step(0.50, led) * (1.0 - a);
  float line = ledLine(abs(d1 - 0.35), 0.13, px) * a + ledLine(abs(d2 - 0.12), 0.11, px) * b * 0.7;
  float spill = a * exp(-d1 * 0.55) * 0.06 + b * exp(-d2 * 1.1) * 0.035;
  return accent * (line + spill * (0.3 + albedo)) * on + albedo * vec3(1.15, 0.86, 0.60) * wash * (exp(-d1 * 0.16) * 0.55) * uGlow;
}
`;
