import { RoundSpiral } from "./canvas";
import { TIMES_DRAWN_S, timesTable } from "./numbers";

const TAU = Math.PI * 2;
const POINTS = 200;
const NAMED: Record<number, string> = { 2: "cardioid", 3: "nephroid" };
/** Beyond this, 200 points are too few to show all k − 1 cusps, so the readout stops counting them. */
const COUNTED_TO = 11;

/**
 * 200 numbers round a circle, each joined to k times itself. The lines wrap a curve with k − 1
 * points: a heart at 2, a kidney at 3, then flowers with more and more petals.
 */
export class TimesSpiral extends RoundSpiral {
  protected readonly stillAt = 3.7;

  protected draw() {
    const { ctx } = this;
    const k = timesTable(this.t);
    const R = Math.min(this.w, this.h) / 2 - 6;
    const at = (n: number) => {
      const a = (TAU * n) / POINTS + Math.PI; // 0 sits on the left
      return [R * Math.cos(a), R * Math.sin(a)] as const;
    };

    ctx.strokeStyle = "rgba(180, 190, 240, 0.5)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, TAU);
    ctx.stroke();

    // Two halves in two colours, so lines crossing the picture stay readable. Each line is its own
    // stroke: as one path, this many crossings halve the frame rate.
    const drawn = Math.min(POINTS, (POINTS * this.t) / TIMES_DRAWN_S);
    ctx.lineWidth = Math.max(0.8, R / 330);
    for (const [from, colour] of [[0, "rgba(255, 104, 186, 0.6)"], [POINTS / 2, "rgba(190, 120, 255, 0.6)"]] as const) {
      ctx.strokeStyle = colour;
      for (let n = from; n < Math.min(drawn, from + POINTS / 2); n++) {
        ctx.beginPath();
        ctx.moveTo(...at(n));
        ctx.lineTo(...at(n * k));
        ctx.stroke();
      }
    }

    ctx.fillStyle = "#ffd6ec";
    const s = Math.max(0.8, R / 260);
    for (let n = 0; n < POINTS; n++) {
      const [x, y] = at(n);
      ctx.fillRect(x - s, y - s, 2 * s, 2 * s);
    }

    const whole = Math.round(k);
    if (Math.abs(k - whole) >= 0.005) this.say(`k = ${k.toFixed(2)}`);
    else this.say(whole > COUNTED_TO ? `k = ${whole}` : `k = ${whole} · ${NAMED[whole] ?? `${whole - 1} cusps`}`);
  }
}
