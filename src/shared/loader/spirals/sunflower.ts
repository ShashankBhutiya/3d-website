import { glow, RoundSpiral, type Ctx2D } from "./canvas";
import { ANGLE_MAX, ANGLE_MIN, clamp01, GOLDEN_ANGLE, petalsOpen, seedAngle } from "./numbers";

const SEEDS = 610;
const PETALS = 34;
const BANDS = 12;
const RAD = Math.PI / 180;
/** Disc radius as a share of the open flower. */
const DISC = 0.7;
/** Height kept under the flower for the angle slider. */
const SLIDER = 34;

/**
 * Seed n sits √n out, one fixed angle round from the last. A fraction of a degree off the golden
 * angle the seeds line up in spokes with gaps; at it they pack evenly, and the flower opens.
 */
export class SunflowerSpiral extends RoundSpiral {
  protected readonly stillAt = 3;
  /** The fully open flower without its disc, drawn once. */
  private flower: Ctx2D | null = null;

  protected dropLayers() {
    this.flower = null;
  }

  protected centre(): [number, number] {
    return [this.w / 2, (this.h - SLIDER) / 2];
  }

  protected draw() {
    const { ctx, t } = this;
    const R = Math.min(this.w, this.h - SLIDER) / 2 - 4;
    const disc = R * DISC;
    const angle = seedAngle(t);
    const open = petalsOpen(angle);

    if (open === 1 && !this.flower) {
      this.flower = this.newLayer();
      if (this.flower) corolla(this.flower, R, disc, 1);
    }
    if (open === 1 && this.flower) this.stamp(this.flower);
    else if (open > 0) corolla(ctx, R, disc, open);

    ctx.fillStyle = "#24120b";
    ctx.beginPath();
    ctx.arc(0, 0, disc * 1.03, 0, Math.PI * 2);
    ctx.fill();

    // Seeds pop out from the centre during the first second and a half.
    const grown = SEEDS * (1 - (1 - clamp01(t / 1.5)) ** 2);
    const size = disc / 62;
    for (let b = 0; b < BANDS; b++) {
      const u = (b + 0.5) / BANDS;
      ctx.fillStyle = `rgb(${Math.round(222 + 20 * u)}, ${Math.round(188 - 64 * u)}, ${Math.round(116 - 76 * u)})`;
      ctx.beginPath();
      for (let n = Math.ceil((b * SEEDS) / BANDS); n < ((b + 1) * SEEDS) / BANDS; n++) {
        const s = size * (0.75 + 0.45 * Math.sqrt(n / SEEDS)) * clamp01((grown - n) / 24);
        if (s <= 0) break;
        const r = disc * 0.97 * Math.sqrt((n + 0.5) / SEEDS);
        const a = n * angle * RAD;
        const x = r * Math.cos(a);
        const y = r * Math.sin(a);
        ctx.moveTo(x + s, y);
        ctx.arc(x, y, s, 0, Math.PI * 2);
      }
      ctx.fill();
    }

    this.slider(angle, R);
    this.say(`θ = ${angle.toFixed(3)}°${Math.abs(angle - GOLDEN_ANGLE) < 5e-4 ? " · golden" : ""}`);
  }

  /** The angle as a marker on a line from 136.7° to 138.3°, with a tick at the golden angle. */
  private slider(angle: number, R: number) {
    const { ctx } = this;
    const half = Math.min(R * 0.8, 170);
    const y = this.h - this.centre()[1] - 9;
    const at = (a: number) => -half + (2 * half * (a - ANGLE_MIN)) / (ANGLE_MAX - ANGLE_MIN);
    ctx.fillStyle = "rgba(138, 149, 200, 0.4)";
    ctx.fillRect(-half, y - 1, 2 * half, 2);
    ctx.fillStyle = "#ffc933";
    ctx.fillRect(at(GOLDEN_ANGLE) - 0.75, y - 5, 1.5, 10);
    const x = at(angle);
    ctx.fillStyle = "#fff4d6";
    ctx.beginPath();
    ctx.moveTo(x, y - 5);
    ctx.lineTo(x - 5, y - 13);
    ctx.lineTo(x + 5, y - 13);
    ctx.fill();
  }
}

/** Glow and both rows of petals, `open` from 0 (tucked behind the disc) to 1. */
function corolla(ctx: Ctx2D, R: number, disc: number, open: number) {
  glow(ctx, 0, 0, R * 1.25, "255, 190, 60", 0.22 * open);
  petals(ctx, R, disc, open, 0.5, "#8f5f08", "#c48a12");
  petals(ctx, R, disc, open, 0, "#e39a14", "#ffc933");
}

function petals(ctx: Ctx2D, R: number, disc: number, open: number, offset: number, base: string, tip: string) {
  const from = disc * 0.86;
  const long = (R * (offset ? 0.985 : 1) - from) * open;
  const wide = ((Math.PI * disc) / PETALS) * 1.28 * (0.4 + 0.6 * open);
  const shade = ctx.createRadialGradient(0, 0, disc, 0, 0, R);
  shade.addColorStop(0, base);
  shade.addColorStop(0.55, tip);
  const vein = "rgba(120, 72, 4, 0.35)";
  for (let i = 0; i < PETALS; i++) {
    ctx.save();
    ctx.rotate(((i + offset) / PETALS) * Math.PI * 2);
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.moveTo(from, 0);
    ctx.bezierCurveTo(from + long * 0.35, -wide * 1.25, from + long * 0.95, -wide * 1.15, from + long, 0);
    ctx.bezierCurveTo(from + long * 0.95, wide * 1.15, from + long * 0.35, wide * 1.25, from, 0);
    ctx.fill();
    if (!offset) {
      ctx.strokeStyle = vein;
      ctx.lineWidth = Math.max(0.5, R / 400);
      ctx.beginPath();
      ctx.moveTo(from, 0);
      ctx.lineTo(from + long * 0.82, 0);
      ctx.stroke();
    }
    ctx.restore();
  }
}
