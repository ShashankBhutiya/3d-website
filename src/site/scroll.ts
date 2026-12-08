// The Meridian uses the shared scroll layer; this file keeps its existing imports working.
import { useScrollWorld } from "../shared/scroll";
import { DIRECTOR_ANCHORS } from "./scene/director";
import { world } from "./scene/world";

export { goTo, lockScroll, useLenis } from "../shared/scroll";

export function useWorldScroll() {
  useScrollWorld(DIRECTOR_ANCHORS, world);
}
