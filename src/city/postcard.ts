import { event } from "../shared/content/event";
import { clock, inIndore } from "./live/clock";
import { heavens } from "./live/heavens";
import { dateOf, under, weatherLine } from "./live/words";
import { photograph } from "./live/shot";

export interface Card {
  file: File;
  url: string;
  /** What it shows and says, for people who can't see it. */
  alt: string;
}

const MONTH = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

function postmark(g: CanvasRenderingContext2D, x: number, y: number, r: number, ms: number) {
  const d = inIndore(ms);
  g.save();
  g.translate(x, y);
  g.rotate(-0.2);
  g.strokeStyle = g.fillStyle = "rgba(255, 138, 82, 0.95)";
  g.lineWidth = r * 0.045;
  for (const k of [1, 0.66]) {
    g.beginPath();
    g.arc(0, 0, r * k, 0, Math.PI * 2);
    g.stroke();
  }
  g.textAlign = "center";
  g.textBaseline = "middle";
  // Letters around the ring
  g.font = `500 ${r * 0.21}px "JetBrains Mono", monospace`;
  const ring = "INDORE · YUGMA 1.0 · ";
  const say = ring.repeat(2);
  for (let i = 0; i < say.length; i++) {
    g.save();
    g.rotate((i / say.length) * Math.PI * 2);
    g.fillText(say[i], 0, -r * 0.83);
    g.restore();
  }
  g.font = `400 ${r * 0.42}px "Dela Gothic One", "Arial Black", sans-serif`;
  g.fillText(String(d.getUTCDate()), 0, -r * 0.14);
  g.font = `500 ${r * 0.2}px "JetBrains Mono", monospace`;
  g.fillText(`${MONTH[d.getUTCMonth()]} ${d.getUTCFullYear()}`, 0, r * 0.26);
  g.restore();
}

/** A postcard of the city as it is this minute over Indore. Made in the browser; it goes nowhere until its owner sends it. */
export async function makePostcard(registered: boolean): Promise<Card | null> {
  if (registered) clock.shift = 0;
  const [shot] = await Promise.all([photograph(), document.fonts.load('40px "Dela Gothic One"').catch(() => null), document.fonts.load('500 24px "JetBrains Mono"').catch(() => null)]);
  if (!shot) return null;
  const { ms } = heavens;
  const tall = shot.height > shot.width;
  const [W, P, S] = tall ? [1080, 1080, 300] : [1600, 900, 236];
  const c = document.createElement("canvas");
  c.width = W;
  c.height = P + S;
  const g = c.getContext("2d")!;
  g.imageSmoothingQuality = "high";
  // Cover the picture's place; on a phone the square around the name and the builder
  const k = Math.max(W / shot.width, P / shot.height);
  const top = tall ? shot.height * 0.13 : (shot.height - P / k) / 2;
  g.drawImage(shot, (shot.width - W / k) / 2, top, W / k, P / k, 0, 0, W, P);
  g.fillStyle = "#090b26";
  g.fillRect(0, P, W, S);
  g.fillStyle = "#ff7a3c";
  g.fillRect(0, P, W, 5);

  const pad = tall ? 56 : 64;
  const what = under(heavens);
  const title = registered ? `Registered ${what}.` : `Indore, ${what}.`;
  const sky = weatherLine(heavens);
  const r = tall ? 92 : 88;
  const room = W - pad * 2 - r * 2 - 40;
  g.textBaseline = "alphabetic";
  g.fillStyle = "#eaf1ff";
  let size = tall ? 54 : 58;
  const font = () => (g.font = `400 ${size}px "Dela Gothic One", "Arial Black", sans-serif`);
  font();
  while (size > 26 && g.measureText(title).width > room) {
    size -= 2;
    font();
  }
  const y = P + (tall ? 106 : 96);
  g.fillText(title, pad, y);
  g.font = `500 ${tall ? 25 : 26}px "JetBrains Mono", ui-monospace, monospace`;
  g.fillStyle = "rgba(234, 241, 255, 0.82)";
  const when = `${dateOf(ms)}, Indore`;
  g.fillText([sky, tall ? "" : when].filter(Boolean).join(" · ") || when, pad, y + 48);
  if (tall && sky) g.fillText(when, pad, y + 84);
  g.fillStyle = "#3be8f7";
  g.fillText(`${event.name} · www.yugmahack.xyz`, pad, y + (tall ? (sky ? 134 : 98) : 92));
  postmark(g, W - pad - r, P + S / 2 + 2, r, ms);

  const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/jpeg", 0.92));
  if (!blob) return null;
  const file = new File([blob], "yugma-indore.jpg", { type: "image/jpeg" });
  return { file, url: URL.createObjectURL(blob), alt: `Postcard of the YUGMA skyline. ${title} ${sky ? `${sky}. ` : ""}${when}.` };
}
