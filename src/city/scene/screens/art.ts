import * as THREE from "three";
import { event, tracks } from "../../../shared/content/event";
import { REASONS, reasonFigure } from "../../../shared/content/derived";
import craftora from "../../assets/partners/craftora-white.png";
import osen from "../../assets/partners/osen-night.webp";
import skillful from "../../assets/partners/skillful-night.webp";
import vvdx from "../../assets/partners/vvdx.jpg";
import { opening } from "../opening";
import type { Screen } from "../plots";
import { BOULEVARD, DISTRICT_COLORS } from "../world";
import { SIGN_FACE, signFont } from "./font";

/**
 * Everything the LED screens show, drawn once onto one sheet. Two sheet pixels make one light.
 * Only facts from the event's own content appear here; each is on the page as text as well.
 */
export const SHEET = { w: 2048, h: 1456 };
export interface Cell {
  x: number;
  y: number;
  w: number;
  h: number;
}
const grid = (n: number, cols: number, x: number, y: number, w: number, h: number): Cell[] => Array.from({ length: n }, (_, i) => ({ x: x + (i % cols) * w, y: y + Math.floor(i / cols) * h, w, h }));
export const CELLS = {
  avenue: grid(4, 2, 0, 0, 800, 374),
  partner: grid(3, 3, 0, 748, 640, 320),
  prize: { x: 0, y: 1068, w: 1040, h: 372 } as Cell,
  district: grid(6, 3, 1040, 1068, 336, 186),
};

/** The colour each screen gives to the air and the walls around it. */
const TONES = { avenue: ["#ff3a96", "#28d3f2", "#6a4dff", "#ff7a2e"], partner: ["#3f7dff", "#8b4dff", "#24cfe0"] };
export const screenTone = (s: Pick<Screen, "kind" | "index">) => new THREE.Color(TONES[s.kind][s.index % TONES[s.kind].length]);

type G = CanvasRenderingContext2D;

const wash = (g: G, c: Cell, stops: [number, string][], x1 = 1, y1 = 1) => {
  const l = g.createLinearGradient(0, 0, c.w * x1, c.h * y1);
  for (const [at, colour] of stops) l.addColorStop(at, colour);
  g.fillStyle = l;
  g.fillRect(0, 0, c.w, c.h);
};
/** Text as large as fits a box; returns its size. */
function fit(g: G, text: string, x: number, y: number, w: number, size: number, o: { align?: CanvasTextAlign; space?: number } = {}) {
  let s = size;
  const set = () => {
    g.font = `${s}px ${SIGN_FACE}`;
    g.letterSpacing = `${(o.space ?? 0) * s}px`;
  };
  set();
  const wide = g.measureText(text).width;
  if (wide > w) {
    s = Math.max(8, (size * w * 0.985) / wide);
    set();
  }
  g.textAlign = o.align ?? "left";
  g.textBaseline = "alphabetic";
  g.fillText(text, x, y);
  g.letterSpacing = "0px";
  return s;
}
/** Everything drawn so far counts as backdrop: the screens let light move across it, never across the lettering. */
function settle(g: G, c: Cell) {
  g.globalCompositeOperation = "destination-in";
  g.fillStyle = "rgba(0,0,0,0.5)";
  g.fillRect(0, 0, c.w, c.h);
  g.globalCompositeOperation = "source-over";
}

/** Four advertisements. `f`: where the front of the screen begins on the picture, `fw`: how wide it is; the rest goes round the corner. */
const ADS: ((g: G, c: Cell, f: number, fw: number, fig: string, title: string) => void)[] = [
  // Thirty-six strokes around a dial
  (g, c, f, fw, fig, title) => {
    wash(g, c, [[0, "#2a0648"], [0.45, "#a3127a"], [1, "#ff3f8e"]]);
    g.save();
    g.translate(f + fw * 0.86, c.h * 0.42);
    for (let i = 0; i < event.durationHours; i++) {
      g.save();
      g.rotate((i / event.durationHours) * Math.PI * 2);
      g.fillStyle = i % 9 === 0 ? "#ffd9ec" : i % 3 === 0 ? "#ff8cc2" : "#ff5aa5";
      g.fillRect(170, i % 9 === 0 ? -7 : -4, i % 9 === 0 ? 190 : i % 3 === 0 ? 120 : 84, i % 9 === 0 ? 14 : 8);
      g.restore();
    }
    g.restore();
    settle(g, c);
    g.fillStyle = "#fff6fb";
    fit(g, fig, f + 30, 246, fw * 0.8, 250);
    fit(g, title.toUpperCase(), f + 34, 326, fw - 70, 46, { space: 0.04 });
  },
  // A team of five, one of them the person from the rooftop
  (g, c, f, fw, fig, title) => {
    wash(g, c, [[0, "#7ff7ff"], [0.4, "#1fcdf0"], [1, "#1467e6"]]);
    g.fillStyle = "rgba(255,255,255,0.22)";
    g.beginPath();
    g.arc(f + fw * 0.7, c.h * 1.1, 330, 0, 7);
    g.fill();
    settle(g, c);
    const five = event.team.max;
    for (let i = 0; i < five; i++) {
      const x = f + fw * 0.545 + i * 54;
      const y = c.h - 96 + Math.abs(i - 2) * 11;
      g.fillStyle = i === 1 ? "#ff5a1f" : "#07143c";
      g.beginPath();
      g.arc(x, y - 54, 19, 0, 7);
      g.fill();
      g.beginPath();
      g.roundRect(x - 24, y - 30, 48, 160, 23);
      g.fill();
    }
    g.fillStyle = "#06123a";
    fit(g, fig, f + 28, 190, fw * 0.9, 206);
    // The title runs around the corner, on the side facing the street.
    const side = f > 0 ? 0 : fw;
    g.save();
    g.translate(side + (c.w - fw) / 2, c.h / 2);
    title.toUpperCase().split(" ").forEach((w, i, all) => fit(g, w, 0, (i - (all.length - 1) / 2) * 66 + 18, c.w - fw - 34, 52, { align: "center" }));
    g.restore();
    const [head, ...rest] = title.toUpperCase().split(" ");
    fit(g, head, f + 30, 262, fw * 0.42, 48);
    fit(g, rest.join(" "), f + 30, 316, fw * 0.42, 48);
  },
  // Credits stacked like chips
  (g, c, f, fw, fig, title) => {
    wash(g, c, [[0, "#0c0838"], [0.55, "#2d1794"], [1, "#6a3cff"]], 1, 0.4);
    for (let col = 0; col < 9; col++)
      for (let k = 0; k < 2 + col; k++) {
        const x = f + fw * 0.3 + col * 64;
        const y = c.h - 8 - k * 27;
        const l = g.createLinearGradient(x, 0, x + 58, 0);
        l.addColorStop(0, k % 3 ? "#4a2ce0" : "#7a5cff");
        l.addColorStop(1, k % 3 ? "#8f7bff" : "#c9bfff");
        g.fillStyle = l;
        g.beginPath();
        g.roundRect(x, y - 21, 58, 21, 9);
        g.fill();
      }
    settle(g, c);
    g.fillStyle = "#ffffff";
    fit(g, fig, f + 28, 168, fw - 56, 190);
    g.fillStyle = "#8ef6ff";
    fit(g, title.toUpperCase(), f + 32, 232, fw - 70, 50, { space: 0.03 });
  },
  // An early bird, folded from paper
  (g, c, f, fw, fig, title) => {
    wash(g, c, [[0, "#ffc04a"], [0.5, "#ff8a2b"], [1, "#f2431b"]], 0.8, 1);
    g.fillStyle = "rgba(255,244,214,0.55)";
    g.beginPath();
    g.arc(f + fw * 0.8, c.h * 1.02, 210, 0, 7);
    g.fill();
    settle(g, c);
    const bird = (p: [number, number][], colour: string) => {
      g.fillStyle = colour;
      g.beginPath();
      p.forEach(([x, y], i) => (i ? g.lineTo(f + fw * 0.62 + x * 2.1, 92 + y * 2.1) : g.moveTo(f + fw * 0.62 + x * 2.1, 92 + y * 2.1)));
      g.fill();
    };
    bird([[0, 60], [52, 42], [30, 78]], "#fff3dc");
    bird([[30, 78], [52, 42], [92, 58], [66, 84]], "#ffe1b0");
    bird([[52, 42], [44, -8], [78, 48]], "#ffffff");
    bird([[92, 58], [104, 50], [100, 62]], "#7a1d08");
    g.fillStyle = "#3a0d05";
    fit(g, fig, f + 28, 238, fw * 0.66, 200);
    fit(g, title.toUpperCase(), f + 32, 316, fw - 70, 46, { space: 0.03 });
  },
];

const picture = (src: string) =>
  new Promise<HTMLImageElement>((done, fail) => {
    const i = new Image();
    i.onload = () => done(i);
    i.onerror = fail;
    i.src = src;
  });

/** Partners in the order of their cards on the page. */
const PARTNERS: { logos: string[]; ground: [number, string][] }[] = [
  { logos: [vvdx], ground: [[0, "#050a22"], [0.6, "#0b2470"], [1, "#2b62ff"]] },
  { logos: [skillful, osen], ground: [[0, "#1b0742"], [0.5, "#120a3a"], [1, "#06325a"]] },
  { logos: [craftora], ground: [[0, "#04222e"], [0.55, "#065a72"], [1, "#16b9cf"]] },
];

async function partners(g: G, at: (c: Cell, draw: () => void) => void) {
  await Promise.all(
    PARTNERS.map(async ({ logos, ground }, i) => {
      const art = await Promise.all(logos.map(picture));
      const c = CELLS.partner[i];
      at(c, () => {
        wash(g, c, ground, 1, 0.7);
        g.strokeStyle = "rgba(255,255,255,0.10)";
        g.lineWidth = 22;
        for (let k = -3; k < 14; k++) {
          g.beginPath();
          g.moveTo(k * 70, c.h + 20);
          g.lineTo(k * 70 + 190, -20);
          g.stroke();
        }
        settle(g, c);
        const room = (c.w - 60) / art.length;
        art.forEach((im, k) => {
          const s = Math.min(((room - 40) * (art.length > 1 ? 1 : 0.92)) / im.naturalWidth, 180 / im.naturalHeight);
          const [w, h] = [im.naturalWidth * s, im.naturalHeight * s];
          g.drawImage(im, 30 + room * (k + 0.5) - w / 2, c.h / 2 - h / 2, w, h);
        });
        if (art.length > 1) {
          g.fillStyle = "#cfd8ff";
          fit(g, "×", c.w / 2, c.h / 2 + 15, 60, 44, { align: "center" });
        }
      });
    }),
  );
}

export function drawSheet(scale: number) {
  const canvas = document.createElement("canvas");
  canvas.width = SHEET.w * scale;
  canvas.height = SHEET.h * scale;
  const g = canvas.getContext("2d")!;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.anisotropy = 8;
  const at = (c: Cell, draw: () => void) => {
    g.save();
    g.setTransform(scale, 0, 0, scale, c.x * scale, c.y * scale);
    g.beginPath();
    g.rect(0, 0, c.w, c.h);
    g.clip();
    g.clearRect(0, 0, c.w, c.h);
    draw();
    g.restore();
    tex.needsUpdate = true;
  };
  const words = () => {
    const { front, side } = BOULEVARD.screen;
    CELLS.avenue.forEach((c, i) => {
      const r = REASONS[i];
      const fw = (c.w * front) / (front + side);
      if (r) at(c, () => ADS[i](g, c, BOULEVARD.hosts[i].side < 0 ? 0 : c.w - fw, fw, reasonFigure(r), r.title));
    });
    const p = CELLS.prize;
    at(p, () => {
      wash(g, p, [[0, "#0a0a34"], [0.5, "#2a1690"], [1, "#0d86b8"]], 1, 0.6);
      for (let k = 0; k < 40; k++) {
        g.fillStyle = `rgba(${k % 2 ? "142,246,255" : "201,191,255"},${0.05 + 0.05 * (k % 3)})`;
        g.fillRect(k * 27, p.h - 30 - ((k * 53) % 11) * 26, 19, 400);
      }
      settle(g, p);
      g.fillStyle = "#ffffff";
      fit(g, event.prizePool, p.w / 2, 206, p.w - 120, 210, { align: "center" });
      g.fillStyle = "#8ef6ff";
      fit(g, event.prizeLabel.toUpperCase(), p.w / 2, 276, p.w - 160, 50, { align: "center", space: 0.05 });
      g.fillStyle = "#cfc8ff";
      fit(g, event.prizeNote.toUpperCase(), p.w / 2, 328, p.w - 240, 30, { align: "center", space: 0.08 });
    });
    tracks.slice(0, CELLS.district.length).forEach((t, i) => {
      const c = CELLS.district[i];
      at(c, () => {
        g.fillStyle = `#${DISTRICT_COLORS[i].getHexString()}`;
        fit(g, t.code, c.w / 2, 116, c.w - 20, 120, { align: "center" });
        g.fillStyle = "#ffffff";
        fit(g, t.name.toUpperCase(), c.w / 2, 160, c.w - 16, 30, { align: "center", space: 0.06 });
      });
    });
  };
  void opening.needs(signFont().then(words));
  void opening.needs(partners(g, at).catch(() => {}));
  return tex;
}
