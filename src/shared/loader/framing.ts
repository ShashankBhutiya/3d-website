/**
 * Pure helpers for the spiral renderer: what the view frames, and how densely paths are built.
 * No imports, so `node --test` can load it.
 */

export type Box = { x0: number; x1: number; y0: number; y1: number };

export const pointBox = (x: number, y: number): Box => ({ x0: x, x1: x, y0: y, y1: y });

export function grow(b: Box, o: Box): void {
  if (o.x0 < b.x0) b.x0 = o.x0;
  if (o.x1 > b.x1) b.x1 = o.x1;
  if (o.y0 < b.y0) b.y0 = o.y0;
  if (o.y1 > b.y1) b.y1 = o.y1;
}

/** A fading loop stays framed until it is this faint, so it is never cut off at the edge. */
const FRAME_UNTIL_OPACITY = 0.15;

/**
 * The box the view should frame: the base box, every live loop, loops that are fading out but
 * still clearly visible, and the open stretch being drawn.
 */
export function framingBounds(base: Box, chunks: readonly { box: Box; retireAt: number }[], open: Box, elapsed: number, retireS: number): Box {
  const b = { ...base };
  const framedFor = retireS * (1 - FRAME_UNTIL_OPACITY);
  for (const c of chunks) if (elapsed - c.retireAt < framedFor) grow(b, c.box);
  grow(b, open);
  return b;
}

/**
 * Indices of the packed (t, x, y) samples from..to worth drawing: both ends, and every point at
 * least `minDist` (world units) from the last kept one. Sub-pixel points cost tessellation and
 * add nothing visible.
 */
export function decimateIndices(data: Float64Array, from: number, to: number, minDist: number): number[] {
  const kept = [from];
  let lx = data[3 * from + 1];
  let ly = data[3 * from + 2];
  const min2 = minDist * minDist;
  for (let i = from + 1; i < to; i++) {
    const x = data[3 * i + 1];
    const y = data[3 * i + 2];
    const dx = x - lx;
    const dy = y - ly;
    if (dx * dx + dy * dy >= min2 - 1e-24) {
      kept.push(i);
      lx = x;
      ly = y;
    }
  }
  if (to > from) kept.push(to);
  return kept;
}
