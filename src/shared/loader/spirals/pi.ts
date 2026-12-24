import { glow, RoundSpiral, type Ctx2D } from "./canvas";
import { clamp01, nearestMiss, piDigits, piTurns } from "./numbers";

const TAU = Math.PI * 2;
const DIGITS = piDigits(150);
const SLOTS = DIGITS.length + 3; // a gap where the ring of digits ends
const STEPS = 192; // points per turn
/** The curve is drawn in blocks of 7 turns, one near-closed rosette each. */
const BLOCK = 7;
const KEEP = 3;

/**
 * e^{iθ} + e^{iπθ}: two arms of equal length, one turning π times as fast. If π were 22/7 the
 * curve would close after 7 turns. It comes back 3.19° off, and never closes at all.
 */
export class PiSpiral extends RoundSpiral {
  protected readonly stillAt = 3.7;
  /** Digits already written, drawn once each. */
  private ring: Ctx2D | null = null;
  private inked = 0;

  protected dropLayers() {
    this.ring = null;
    this.inked = 0;
  }

  protected draw() {
    const { ctx } = this;
    const turns = piTurns(this.t);
    const total = Math.min(this.w, this.h) / 2 - 2;
    const font = total * 0.062;
    const rim = total - font * 1.45;
    const arm = rim / 2;

    // The disc's colour comes up as the curve fills it: warm centre, rose, blue, teal, deep rim.
    const fill = ctx.createRadialGradient(0, 0, 0, 0, 0, rim);
    fill.addColorStop(0, "#ffd98a");
    fill.addColorStop(0.12, "#f6a96b");
    fill.addColorStop(0.3, "#d98a9c");
    fill.addColorStop(0.55, "#7f9cc6");
    fill.addColorStop(0.8, "#3f8f92");
    fill.addColorStop(1, "#1c3f63");
    ctx.globalAlpha = 0.12 + 0.68 * clamp01(turns / 7);
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(0, 0, rim, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;

    const width = Math.max(0.9, total / 260);
    this.trail(turns, BLOCK, KEEP, 0.82, (layer, from, to) => trace(layer, from, to, arm, width));

    ctx.strokeStyle = "rgba(150, 178, 235, 0.55)";
    ctx.lineWidth = Math.max(1, total / 200);
    ctx.beginPath();
    ctx.arc(0, 0, rim, 0, TAU);
    ctx.stroke();

    // The two arms and the pen.
    const a = TAU * turns;
    const ex = arm * Math.cos(a);
    const ey = -arm * Math.sin(a);
    const x = ex + arm * Math.cos(Math.PI * a);
    const y = ey - arm * Math.sin(Math.PI * a);
    ctx.strokeStyle = "rgba(6, 7, 26, 0.55)";
    ctx.lineWidth = Math.max(1.4, total / 150);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(ex, ey);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.globalCompositeOperation = "lighter";
    glow(ctx, x, y, 14, "255, 240, 200", 0.9);
    ctx.globalCompositeOperation = "source-over";

    this.digits(total - font * 0.62, font, clamp01(turns / 7));

    const miss = nearestMiss(turns);
    this.say(miss ? `${miss.p}/${miss.q} misses by ${miss.degrees.toFixed(2)}°` : "first turn");
  }

  /** π itself, written clockwise round the rim as the curve is drawn. */
  private digits(radius: number, font: number, progress: number) {
    const written = Math.ceil(progress * DIGITS.length);
    const fresh = progress < 1 ? 2 : 0; // the newest digits stay warm for a moment
    this.ring ??= this.newLayer();
    if (this.ring) {
      for (; this.inked < written - fresh; this.inked++) digit(this.ring, this.inked, radius, font, this.inked < 4 ? "#ffd98a" : "#aab6ea");
      this.stamp(this.ring);
    }
    for (let i = this.inked; i < written; i++) digit(this.ctx, i, radius, font, "#ffd2b8");
  }
}

function digit(ctx: Ctx2D, i: number, radius: number, font: number, colour: string) {
  ctx.save();
  ctx.font = `600 ${font}px ui-monospace, Menlo, Consolas, monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = colour;
  ctx.rotate((i / SLOTS) * TAU);
  ctx.fillText(DIGITS[i], 0, -radius);
  ctx.restore();
}

/** Stroke the curve between two turns. */
function trace(ctx: Ctx2D, from: number, to: number, arm: number, width: number) {
  const n = Math.max(1, Math.ceil((to - from) * STEPS));
  ctx.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = TAU * (from + ((to - from) * i) / n);
    ctx.lineTo(arm * (Math.cos(a) + Math.cos(Math.PI * a)), -arm * (Math.sin(a) + Math.sin(Math.PI * a)));
  }
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
}
