// Draws the loader's spiral off the main thread, so it stays smooth while the 3D city compiles.
import { SpiralRenderer, type SpiralEvent } from "./spiral";

export type SpiralSize = { w: number; h: number; dpr: number };
export type SpiralWorkerIn =
  | ({ type: "init"; canvas: OffscreenCanvas; startEpoch: number; reduced: boolean } & SpiralSize)
  | ({ type: "resize" } & SpiralSize)
  | { type: "finish" };

let renderer: SpiralRenderer | null = null;
let startEpoch = 0;
const now = () => performance.timeOrigin + performance.now();
const nextFrame: (cb: () => void) => void =
  typeof requestAnimationFrame === "function" ? (cb) => void requestAnimationFrame(cb) : (cb) => void setTimeout(cb, 16);

function loop() {
  renderer?.frame((now() - startEpoch) / 1000);
  nextFrame(loop);
}

self.onmessage = (e: MessageEvent<SpiralWorkerIn>) => {
  const msg = e.data;
  if (msg.type === "init") {
    const ctx = msg.canvas.getContext("2d");
    if (!ctx) return;
    startEpoch = msg.startEpoch;
    renderer = new SpiralRenderer(ctx, {
      reduced: msg.reduced,
      onEvent: (ev: SpiralEvent) => self.postMessage(ev),
    });
    renderer.resize(msg.w, msg.h, msg.dpr);
    if (!msg.reduced) loop();
  } else if (msg.type === "resize") {
    renderer?.resize(msg.w, msg.h, msg.dpr);
  } else {
    renderer?.finish();
  }
};
