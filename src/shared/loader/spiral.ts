import { advanceT, CurveSampler, PaceClock } from "../zeta/zeta";
import { framingBounds, grow, pointBox, type Box } from "./framing";

/**
 * Draws ζ(½ + it) as it is traced: cyan loops on night, a bright head, and the warm origin
 * that every loop passes through at a zero. Thread-agnostic: the same class runs inside the
 * loader's worker (OffscreenCanvas) or, as a fallback, on the main thread.
 */

export type Ctx2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
export type SpiralEvent = { type: "zero"; n: number; t: number };

const NIGHT = "#06071a";
const CYAN = "59, 232, 247";
const WARM = "255, 122, 60";

/** World box the first stretch of the curve (t ≤ 60) lives in: Re −1.5…3.7, Im −2.3…2.2. */
const BASE = { x0: -1.7, x1: 3.9, y0: -2.5, y1: 2.5 };
const PAD = 16; // px kept clear around the curve for its glow
const CHUNK_T = 2; // t-units per cached path
const HEAD_T = 1.5; // t-units drawn at full brightness behind the head
const AGE_TAU = 8; // s: older loops dim towards AGE_FLOOR, never vanish
const AGE_FLOOR = 0.4;
const FRAME_TAU = 1.5; // s: how quickly the view eases out when the curve grows
const PULSE_S = 0.6;
const FLARE_S = 0.5;
// Endless viewing: keep the most recent loops, fade older ones out, and drop drawn samples.
// The normal 4–5 s loader passes ~12 zeros, so it never reaches these.
const KEEP_LOOPS = 48;
const RETIRE_S = 3;
const COMPACT_AT = 8192;

type Chunk = { path: Path2D; born: number; tEnd: number; box: Box; retireAt: number };

export class SpiralRenderer {
  static readonly REDUCED_T = 50;

  private readonly ctx: Ctx2D;
  private readonly reduced: boolean;
  private readonly onEvent: (e: SpiralEvent) => void;
  private readonly sampler = new CurveSampler();
  private readonly clock = new PaceClock();
  private readonly chunks: Chunk[] = [];
  private chunkFrom = 0; // sample index where the open chunk starts
  private scanned = 1; // samples already folded into chunks
  private openBox: Box; // bounds of the open chunk
  private w = 1;
  private h = 1;
  private dpr = 1;
  private scale = 0; // px per world unit (0 = not fitted yet)
  private cx = (BASE.x0 + BASE.x1) / 2;
  private cy = (BASE.y0 + BASE.y1) / 2;
  private elapsed = 0;
  private pulseAt = -Infinity;
  private flareAt = Infinity;

  constructor(ctx: Ctx2D, opts: { reduced: boolean; onEvent: (e: SpiralEvent) => void }) {
    this.ctx = ctx;
    this.reduced = opts.reduced;
    this.onEvent = opts.onEvent;
    this.openBox = pointBox(this.sampler.data[1], this.sampler.data[2]);
    if (this.reduced) {
      this.sampler.advanceTo(SpiralRenderer.REDUCED_T);
      this.ingest();
    }
  }

  resize(cssW: number, cssH: number, dpr: number): void {
    this.w = Math.max(1, cssW);
    this.h = Math.max(1, cssH);
    this.dpr = dpr;
    this.ctx.canvas.width = Math.round(this.w * dpr);
    this.ctx.canvas.height = Math.round(this.h * dpr);
    this.scale = 0; // refit immediately rather than easing from the old size
    this.draw(0);
  }

  frame(elapsedSec: number): void {
    if (this.reduced) return;
    const dt = Math.min(0.25, Math.max(0, elapsedSec - this.elapsed));
    this.elapsed = elapsedSec;
    // Pace time, not wall time: after a locked screen or hidden tab the spiral resumes where it
    // paused instead of computing minutes of curve in one frame.
    this.sampler.advanceTo(advanceT(0, this.clock.tick(elapsedSec)), (n, t) => {
      this.pulseAt = this.elapsed;
      this.onEvent({ type: "zero", n, t });
    });
    this.ingest();
    this.retire();
    this.compact();
    this.draw(dt);
  }

  finish(): void {
    this.flareAt = Math.min(this.flareAt, this.elapsed);
  }

  /** Fold new samples into the open chunk's bounds and close finished chunks. */
  private ingest() {
    const { data, count } = this.sampler;
    for (let i = this.scanned; i < count; i++) {
      const re = data[3 * i + 1];
      const im = data[3 * i + 2];
      grow(this.openBox, pointBox(re, im));
      if (data[3 * i] - data[3 * this.chunkFrom] >= CHUNK_T) {
        this.chunks.push({ path: this.pathOf(this.chunkFrom, i), born: this.elapsed, tEnd: data[3 * i], box: this.openBox, retireAt: Infinity });
        this.chunkFrom = i; // share the endpoint so the line stays continuous
        this.openBox = pointBox(re, im);
      }
    }
    this.scanned = count;
  }

  /** Endless viewing: loops older than the last KEEP_LOOPS fade out over RETIRE_S, then go. */
  private retire() {
    const zeros = this.sampler.zeros;
    if (zeros.length <= KEEP_LOOPS) return;
    const cutoff = zeros[zeros.length - KEEP_LOOPS - 1];
    for (const c of this.chunks) {
      if (c.tEnd > cutoff) break;
      if (c.retireAt === Infinity) c.retireAt = this.elapsed;
    }
    while (this.chunks.length && this.elapsed - this.chunks[0].retireAt >= RETIRE_S) this.chunks.shift();
  }

  /** Drop samples that are already drawn into cached paths (keeping the open chunk and the head). */
  private compact() {
    const { data, count } = this.sampler;
    let keep = count - 1;
    while (keep > 0 && data[3 * (count - 1)] - data[3 * keep] < HEAD_T + 0.5) keep--;
    keep = Math.min(keep, this.chunkFrom);
    if (keep < COMPACT_AT) return;
    this.sampler.discardBefore(keep);
    this.chunkFrom -= keep;
    this.scanned -= keep;
  }

  /** What the view frames: base box, live loops, still-visible fading loops, the open stretch. */
  private bounds(): Box {
    return framingBounds(BASE, this.chunks, this.openBox, this.elapsed, RETIRE_S);
  }

  private pathOf(from: number, to: number): Path2D {
    const d = this.sampler.data;
    const p = new Path2D();
    p.moveTo(d[3 * from + 1], d[3 * from + 2]);
    for (let i = from + 1; i <= to; i++) p.lineTo(d[3 * i + 1], d[3 * i + 2]);
    return p;
  }

  private fit(dt: number) {
    const b = this.bounds();
    const target = Math.min((this.w - 2 * PAD) / (b.x1 - b.x0), (this.h - 2 * PAD) / (b.y1 - b.y0));
    const tcx = (b.x0 + b.x1) / 2;
    const tcy = (b.y0 + b.y1) / 2;
    if (this.scale === 0) {
      this.scale = target;
      this.cx = tcx;
      this.cy = tcy;
      return;
    }
    // Ease in gently, out briskly; then cap the scale so nothing can ever cross the edge.
    const k = 1 - Math.exp(-dt / (target < this.scale ? FRAME_TAU / 3 : FRAME_TAU));
    this.scale += (target - this.scale) * k;
    this.cx += (tcx - this.cx) * k;
    this.cy += (tcy - this.cy) * k;
    const reachX = Math.max(this.cx - b.x0, b.x1 - this.cx, 1e-6);
    const reachY = Math.max(this.cy - b.y0, b.y1 - this.cy, 1e-6);
    const edge = PAD / 2;
    this.scale = Math.min(this.scale, (this.w / 2 - edge) / reachX, (this.h / 2 - edge) / reachY);
  }

  private draw(dt: number) {
    const ctx = this.ctx;
    const { dpr, sampler } = this;
    this.fit(dt);
    const s = this.scale;
    const k = s * dpr;
    const ox = (this.w / 2 - this.cx * s) * dpr;
    const oy = (this.h / 2 + this.cy * s) * dpr;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.fillStyle = NIGHT;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    // World space: Re right, Im up. Line widths are in CSS px, so divide by the scale.
    ctx.setTransform(k, 0, 0, -k, ox, oy);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const open = this.pathOf(this.chunkFrom, sampler.count - 1);
    const stroke = (path: Path2D, alpha: number) => {
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = `rgba(${CYAN}, ${alpha * 0.18})`;
      ctx.lineWidth = 4 / s;
      ctx.stroke(path);
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = `rgba(${CYAN}, ${alpha})`;
      ctx.lineWidth = 1.25 / s;
      ctx.stroke(path);
    };
    for (const c of this.chunks) {
      const age = this.reduced ? 0 : this.elapsed - c.born;
      const fade = c.retireAt === Infinity ? 1 : Math.max(0, 1 - (this.elapsed - c.retireAt) / RETIRE_S);
      stroke(c.path, (AGE_FLOOR + (1 - AGE_FLOOR) * Math.exp(-age / AGE_TAU)) * fade);
    }
    stroke(open, 1);

    const d = sampler.data;
    const last = sampler.count - 1;
    if (!this.reduced) {
      // The head: the newest stretch, brighter and wider.
      let from = last;
      while (from > 0 && d[3 * last] - d[3 * from] < HEAD_T) from--;
      const head = this.pathOf(from, last);
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = `rgba(${CYAN}, 0.35)`;
      ctx.lineWidth = 6 / s;
      ctx.stroke(head);
      ctx.strokeStyle = "rgba(220, 252, 255, 0.95)";
      ctx.lineWidth = 1.6 / s;
      ctx.stroke(head);
    }

    // Screen space for the glows.
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "lighter";
    if (!this.reduced) {
      const hx = ox + d[3 * last + 1] * k;
      const hy = oy - d[3 * last + 2] * k;
      glow(ctx, hx, hy, 10 * dpr, CYAN, 0.8);
    }

    const pu = Math.min(1, Math.max(0, (this.elapsed - this.pulseAt) / PULSE_S));
    const pulse = 1 + 0.8 * (1 - pu) * (1 - pu);
    const fu = Math.min(1, Math.max(0, (this.elapsed - this.flareAt) / FLARE_S));
    const flare = 1 + 1.5 * (1 - (1 - fu) * (1 - fu));
    const r = pulse * flare;
    glow(ctx, ox, oy, 22 * dpr * r, WARM, Math.min(1, 0.55 + 0.45 * (r - 1)));
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#ffd2b8";
    ctx.beginPath();
    ctx.arc(ox, oy, 4 * dpr * Math.sqrt(r), 0, Math.PI * 2);
    ctx.fill();
  }
}

function glow(ctx: Ctx2D, x: number, y: number, radius: number, rgb: string, alpha: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, `rgba(${rgb}, ${alpha})`);
  g.addColorStop(0.35, `rgba(${rgb}, ${alpha * 0.35})`);
  g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}
