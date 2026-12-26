import { glow, RoundSpiral, WARM } from "./canvas";
import { circlePass, circlesFor, clamp01, LAP_S, type Circle, Y_SHAPE } from "./numbers";

const TAU = Math.PI * 2;
const STEPS = 600; // points per lap of the outline
const FADE_S = 0.7;

type Drawing = { circles: Circle[]; centre: [number, number]; line: Float32Array };

/**
 * Circles tip to tip, each turning at its own steady speed, and the last tip draws the Y of Yugma.
 * Sixty of them give a sharp letter; the later passes show how rough it is with 2, 4, 8…
 */
export class CirclesSpiral extends RoundSpiral {
  protected readonly stillAt = LAP_S;
  private readonly drawings = new Map<number, Drawing>();

  protected draw() {
    const { ctx } = this;
    const { pass, count, lap, into } = circlePass(this.t);
    const unit = Math.min(this.w, this.h) * 0.36;

    // The letter being aimed for, faintly.
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(140, 155, 220, 0.22)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const [x, y] of Y_SHAPE) ctx.lineTo(x * unit, y * unit);
    ctx.closePath();
    ctx.stroke();

    const width = Math.max(2, unit / 48);
    if (pass > 0 && into < FADE_S) this.line(this.drawing(circlePass(this.t - into - 0.01).count), 1, unit, width, 1 - into / FADE_S, 1);
    const now = this.drawing(count);
    this.line(now, lap, unit, width, 1, clamp01((into - LAP_S) / 0.4));
    if (lap < 1 || this.reduced) this.arms(now, lap, unit);

    this.say(`${count} circles`);
  }

  /** The outline these circles draw, worked out once. */
  private drawing(count: number): Drawing {
    let d = this.drawings.get(count);
    if (!d) {
      const { centre, circles } = circlesFor(Y_SHAPE, count);
      const line = new Float32Array(2 * (STEPS + 1));
      for (let i = 0; i <= STEPS; i++) {
        let [x, y] = centre;
        for (const c of circles) {
          const a = (TAU * c.turns * i) / STEPS;
          x += c.x * Math.cos(a) - c.y * Math.sin(a);
          y += c.x * Math.sin(a) + c.y * Math.cos(a);
        }
        line[2 * i] = x;
        line[2 * i + 1] = y;
      }
      this.drawings.set(count, (d = { circles, centre, line }));
    }
    return d;
  }

  private line({ line }: Drawing, lap: number, unit: number, width: number, alpha: number, filled: number) {
    const { ctx } = this;
    ctx.beginPath();
    for (let i = 0; i <= lap * STEPS; i++) ctx.lineTo(line[2 * i] * unit, line[2 * i + 1] * unit);
    if (filled > 0) {
      ctx.fillStyle = `rgba(${WARM}, ${0.16 * filled * alpha})`;
      ctx.fill();
    }
    ctx.strokeStyle = `rgba(${WARM}, ${0.25 * alpha})`;
    ctx.lineWidth = width * 3;
    ctx.stroke();
    ctx.strokeStyle = `rgba(255, 150, 96, ${alpha})`;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  private arms({ centre, circles }: Drawing, lap: number, unit: number) {
    const { ctx } = this;
    const rings = new Path2D();
    const arms = new Path2D();
    let x = centre[0] * unit;
    let y = centre[1] * unit;
    arms.moveTo(x, y);
    for (const c of circles) {
      const r = Math.hypot(c.x, c.y) * unit;
      if (r > 0.6) {
        rings.moveTo(x + r, y);
        rings.arc(x, y, r, 0, TAU);
      }
      const a = TAU * c.turns * lap;
      x += (c.x * Math.cos(a) - c.y * Math.sin(a)) * unit;
      y += (c.x * Math.sin(a) + c.y * Math.cos(a)) * unit;
      arms.lineTo(x, y);
    }
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(140, 160, 235, 0.5)";
    ctx.stroke(rings);
    ctx.strokeStyle = "rgba(225, 233, 255, 0.85)";
    ctx.stroke(arms);
    ctx.globalCompositeOperation = "lighter";
    glow(ctx, x, y, 14, "255, 225, 190", 0.95);
    ctx.globalCompositeOperation = "source-over";
  }
}
