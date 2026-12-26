import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { gaze } from "../live/gaze";
import { deliver, shot } from "../live/shot";
import { meter } from "./fx/Film";
import { world } from "./world";

/** Takes the photographs live/shot.ts is asked for: goes to the opening view, lets the picture settle, comes back. */
export function Shutter() {
  const gl = useThree((s) => s.gl);
  const away = useRef(false);
  useEffect(() => {
    shot.there = true;
    return () => {
      shot.there = false;
      world.hold = -1;
      deliver(null);
    };
  }, []);
  // After the film has drawn (Film.tsx, priority 1): the canvas can only be read in the same frame
  useFrame(() => {
    if (!shot.take) {
      if (away.current) {
        away.current = false;
        world.hold = -1;
        meter.reset = true;
      }
      return;
    }
    if (!away.current) {
      away.current = true;
      world.hold = 0;
      gaze.on = false;
      gaze.k = 0;
      meter.reset = true;
    }
    // Long enough for the light meter, the shadows and the smoothed edges
    if (++shot.wait < 40) return;
    const from = gl.domElement;
    const c = document.createElement("canvas");
    c.width = from.width;
    c.height = from.height;
    c.getContext("2d")!.drawImage(from, 0, 0);
    deliver(c);
  }, 2);
  return null;
}
