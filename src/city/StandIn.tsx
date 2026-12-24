import tallDawn from "./assets/hero/tall-dawn.webp";
import tallDay from "./assets/hero/tall-day.webp";
import tallDusk from "./assets/hero/tall-dusk.webp";
import tallNight from "./assets/hero/tall-night.webp";
import wideDawn from "./assets/hero/wide-dawn.webp";
import wideDay from "./assets/hero/wide-day.webp";
import wideDusk from "./assets/hero/wide-dusk.webp";
import wideNight from "./assets/hero/wide-night.webp";
import { heavens } from "./live/heavens";
import { partOfDay } from "./live/words";

const PHOTOS = {
  dawn: [wideDawn, tallDawn],
  day: [wideDay, tallDay],
  dusk: [wideDusk, tallDusk],
  night: [wideNight, tallNight],
} as const;

/**
 * A photograph of the opening shot, taken in the city itself at about this time of day. It stands in
 * while a slow computer is still building the live one, and for good where 3D is not available. The
 * camera's height of view is the same on every wide screen, so filling the height lines it up with
 * the live picture.
 */
export function StandIn() {
  const [wide, tall] = PHOTOS[partOfDay(heavens.sun.alt, heavens.ms)];
  return (
    <picture className="cy-standin" aria-hidden>
      <source media="(max-aspect-ratio: 82/100)" srcSet={tall} />
      <img src={wide} alt="" decoding="async" />
    </picture>
  );
}
