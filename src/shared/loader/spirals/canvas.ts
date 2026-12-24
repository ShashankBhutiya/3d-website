import { PaceClock } from "../../zeta/zeta";
import { clamp01 } from "./numbers";

/** What every loader spiral shares. Thread-agnostic: the same classes run in the worker or on the main thread. */

export type Ctx2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
/** The line of text under the spiral, whenever it changes. */
export type SpiralEvent = { type: "readout"; text: string };
export type SpiralOptions = { reduced: boolean; onEvent: (e: SpiralEvent) => void };

export interface LoaderSpiral {
  resize(cssW: number, cssH: number, dpr: number): void;
  frame(elapsedSec: number): void;
  /** The loader is about to fade: flare once. */
  finish(): void;
}

export const NIGHT = "#06071a";
export const CYAN = "59, 232, 247";
export const WARM = "255, 122, 60";
export const FLARE_S = 0.5;

export function glow(ctx: Ctx2D, x: number, y: number, radius: number, rgb: string, alpha: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, `rgba(${rgb}, ${alpha})`);
  g.addColorStop(0.35, `rgba(${rgb}, ${alpha * 0.35})`);
  g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

/** A canvas that is never on screen, for parts worth drawing once. Null if the browser refuses. */
export function hiddenCanvas(w: number, h: number): Ctx2D | null {
  if (typeof OffscreenCanvas === "function") return new OffscreenCanvas(w, h).getContext("2d");
  return Object.assign(document.createElement("canvas"), { width: w, height: h }).getContext("2d");
}

const READOUT_EVERY_S = 0.1;
/** Not laid out yet (or squeezed to nothing): there is no room for a picture, only the night. */
const MIN_SIZE = 60;

/** Base for the round spirals: sizing, a clock that pauses while the tab is hidden, readout, flare. */
export abstract class RoundSpiral implements LoaderSpiral {
  protected w = 1;
  protected h = 1;
  /** Seconds of drawing so far. */
  protected t = 0;
  /** The moment shown as a still image under reduced motion. */
  protected abstract readonly stillAt: number;

  protected readonly ctx: Ctx2D;
  private readonly opts: SpiralOptions;
  private readonly clock = new PaceClock();
  private dpr = 1;
  private flareAt = Infinity;
  private said = "";
  private saidAt = -Infinity;
  private readonly blocks = new Map<number, { layer: Ctx2D | null; drawn: number }>();

  constructor(ctx: Ctx2D, opts: SpiralOptions) {
    this.ctx = ctx;
    this.opts = opts;
  }

  resize(cssW: number, cssH: number, dpr: number): void {
    this.w = Math.max(1, cssW);
    this.h = Math.max(1, cssH);
    this.dpr = dpr;
    this.ctx.canvas.width = Math.round(this.w * dpr);
    this.ctx.canvas.height = Math.round(this.h * dpr);
    if (this.opts.reduced) this.t = this.stillAt;
    this.blocks.clear();
    this.dropLayers();
    this.paint();
  }

  frame(elapsedSec: number): void {
    if (this.opts.reduced) return;
    this.t = this.clock.tick(elapsedSec);
    this.paint();
  }

  finish(): void {
    this.flareAt = Math.min(this.flareAt, this.t);
  }

  /** A still picture is wanted, not motion. */
  protected get reduced(): boolean {
    return this.opts.reduced;
  }

  /** Draw the moment `this.t` around (0, 0), in CSS px with y down. */
  protected abstract draw(): void;

  /** The size changed: forget anything drawn into a layer. */
  protected dropLayers(): void {}

  /** A layer the size of the view, ready to draw on around (0, 0). */
  protected newLayer(): Ctx2D | null {
    const layer = hiddenCanvas(this.ctx.canvas.width, this.ctx.canvas.height);
    const [cx, cy] = this.centre();
    layer?.setTransform(this.dpr, 0, 0, this.dpr, cx * this.dpr, cy * this.dpr);
    return layer;
  }

  protected stamp(layer: Ctx2D): void {
    this.ctx.save();
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.drawImage(layer.canvas, 0, 0);
    this.ctx.restore();
  }

  /**
   * Draw something that grows for ever, up to `at`, in blocks of `size`. Each block has its own layer,
   * so every stretch is drawn only once. The last `keep` blocks show and the oldest of them fades out (late, once
   * the new one can stand in for it), so an endless viewing keeps its picture instead of filling in.
   */
  protected trail(at: number, size: number, keep: number, alpha: number, stretch: (ctx: Ctx2D, from: number, to: number) => void): void {
    const now = Math.floor(at / size);
    const oldest = now - keep + 1;
    for (const b of this.blocks.keys()) if (b < oldest) this.blocks.delete(b);
    for (let b = Math.max(0, oldest); b <= now; b++) {
      let block = this.blocks.get(b);
      if (!block) this.blocks.set(b, (block = { layer: this.newLayer(), drawn: b * size }));
      const end = Math.min(at, (b + 1) * size);
      this.ctx.globalAlpha = alpha * (b === oldest ? 1 - (at / size - now) ** 2 : 1);
      if (block.layer) {
        if (end > block.drawn) stretch(block.layer, block.drawn, end);
        block.drawn = end;
        this.stamp(block.layer);
      } else stretch(this.ctx, b * size, end);
    }
    this.ctx.globalAlpha = 1;
  }

  /** Where the centre sits, in CSS px. */
  protected centre(): [number, number] {
    return [this.w / 2, this.h / 2];
  }

  /** Update the readout, a few times a second at most. */
  protected say(text: string): void {
    if (text === this.said || this.t - this.saidAt < READOUT_EVERY_S) return;
    this.said = text;
    this.saidAt = this.t;
    this.opts.onEvent({ type: "readout", text });
  }

  private paint() {
    const { ctx, dpr } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.fillStyle = NIGHT;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    if (Math.min(this.w, this.h) < MIN_SIZE) return;
    const [cx, cy] = this.centre();
    ctx.setTransform(dpr, 0, 0, dpr, cx * dpr, cy * dpr);
    this.draw();
    const f = clamp01((this.t - this.flareAt) / FLARE_S);
    if (f > 0) {
      ctx.globalCompositeOperation = "lighter";
      glow(ctx, 0, 0, 20 + 50 * (1 - (1 - f) * (1 - f)), WARM, 0.9 * f);
    }
  }
}
