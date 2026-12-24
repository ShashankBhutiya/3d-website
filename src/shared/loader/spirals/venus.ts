import { CYAN, glow, RoundSpiral, WARM } from "./canvas";
import { ROSE_YEARS, roseMiss, roseYears, VENUS_PER_YEAR, VENUS_RADIUS } from "./numbers";

const TAU = Math.PI * 2;
const LINES = 60; // lines from Earth to Venus per year
const MISS = `${ROSE_YEARS} years: ${roseMiss().toFixed(2)}° off`;

/**
 * Earth and Venus circling the Sun, joined by a line every six days. In 8 years Venus goes round
 * almost exactly 13 times, so the lines weave a five-petalled rose that very nearly closes.
 */
export class VenusSpiral extends RoundSpiral {
  protected readonly stillAt = 3.7;

  protected draw() {
    const { ctx } = this;
    const years = roseYears(this.t);
    const R = Math.min(this.w, this.h) / 2 - 12;
    const earth = (y: number) => [R * Math.sin(TAU * y), -R * Math.cos(TAU * y)] as const;
    const venus = (y: number) => {
      const a = TAU * VENUS_PER_YEAR * y;
      return [R * VENUS_RADIUS * Math.sin(a), -R * VENUS_RADIUS * Math.cos(a)] as const;
    };

    this.trail(years, ROSE_YEARS, 2, 1, (layer, from, to) => {
      layer.beginPath();
      // Each stretch takes the lines after `from` up to `to`, so none is drawn twice.
      for (let i = from === 0 ? 0 : Math.floor(from * LINES) + 1; i <= to * LINES; i++) {
        layer.moveTo(...earth(i / LINES));
        layer.lineTo(...venus(i / LINES));
      }
      layer.strokeStyle = "rgba(255, 190, 120, 0.5)";
      layer.lineWidth = Math.max(0.7, R / 420);
      layer.stroke();
    });

    ctx.strokeStyle = "rgba(150, 165, 225, 0.35)";
    ctx.lineWidth = 1;
    for (const r of [R, R * VENUS_RADIUS]) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
      ctx.stroke();
    }

    const e = earth(years);
    const v = venus(years);
    ctx.strokeStyle = "rgba(255, 240, 215, 0.9)";
    ctx.lineWidth = Math.max(1.2, R / 200);
    ctx.beginPath();
    ctx.moveTo(...e);
    ctx.lineTo(...v);
    ctx.stroke();
    const size = Math.max(3.5, R / 48);
    this.body(0, 0, size * 1.5, "255, 214, 90", "#ffe9a8");
    this.body(...e, size, CYAN, "#c9f8ff");
    this.body(...v, size * 0.95, WARM, "#ffd2b8");

    this.say(years < ROSE_YEARS ? `year ${years.toFixed(1)}` : MISS);
  }

  private body(x: number, y: number, r: number, rgb: string, core: string) {
    const { ctx } = this;
    ctx.globalCompositeOperation = "lighter";
    glow(ctx, x, y, r * 3.4, rgb, 0.8);
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
}
