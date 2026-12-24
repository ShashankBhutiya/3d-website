import { RoundSpiral } from "./canvas";
import { clamp01, PRIME_MAX, primeEdge, primesUpTo } from "./numbers";

/** Dots smaller than this (radius, CSS px) are squares: nobody can tell, and there are thousands. */
const ROUND_FROM = 1.1;

/**
 * Every prime p, placed p units out at an angle of p radians. Zooming out, the dots fall into
 * 20 curved arms with gaps between them, and much further out into 280 nearly straight rays.
 */
export class PrimeSpiral extends RoundSpiral {
  protected readonly stillAt = 4;
  private readonly primes = primesUpTo(PRIME_MAX);
  private readonly cos = Float32Array.from(this.primes, Math.cos);
  private readonly sin = Float32Array.from(this.primes, Math.sin);
  private shown = 0;

  protected draw() {
    const { primes } = this;
    const edge = primeEdge(this.t);
    while (this.shown < primes.length && primes[this.shown] <= edge) this.shown++;
    while (this.shown > 0 && primes[this.shown - 1] > edge) this.shown--;

    const R = Math.min(this.w, this.h) / 2 - 6;
    // Dots grow outward; the more of them in view, the finer they are.
    const size = (R / 270) * Math.min(1.6, (9000 / edge) ** 0.45);
    // Lit from the upper left: a dark ball under a slightly smaller bright one.
    this.dots(edge, R, size, "#b8860b", 1, 0, ROUND_FROM);
    this.dots(edge, R, size, "#ffe92e", 0.84, 0.16, 0);

    this.say(`${this.shown.toLocaleString("en-US")} primes up to ${Math.round(edge).toLocaleString("en-US")}`);
  }

  /** All dots of one colour in a single path: many times cheaper than drawing them one by one. */
  private dots(edge: number, R: number, size: number, colour: string, scale: number, lift: number, from: number) {
    const { ctx, primes, cos, sin } = this;
    ctx.fillStyle = colour;
    ctx.beginPath();
    for (let i = 0; i < this.shown; i++) {
      const q = primes[i] / edge;
      const s = size * (0.55 + 2.5 * q ** 0.85) * clamp01((1 - q) / 0.04); // the newest grow in at the rim
      if (s < from) continue;
      const x = q * R * cos[i];
      const y = -q * R * sin[i];
      if (s < ROUND_FROM) {
        ctx.rect(x - s, y - s, 2 * s, 2 * s);
      } else {
        const r = s * scale;
        ctx.moveTo(x - s * lift + r, y - s * lift);
        ctx.arc(x - s * lift, y - s * lift, r, 0, Math.PI * 2);
      }
    }
    ctx.fill();
  }
}
