import tall from "./assets/hero/tall.webp";
import wide from "./assets/hero/wide.webp";

/**
 * A photograph of the opening shot, taken in the city itself. It stands in while a slow computer is
 * still building the live one, and for good where 3D is not available. The camera's height of view is
 * the same on every wide screen, so filling the height lines it up with the live picture.
 */
export function StandIn() {
  return (
    <picture className="cy-standin" aria-hidden>
      <source media="(max-aspect-ratio: 82/100)" srcSet={tall} />
      <img src={wide} alt="" decoding="async" />
    </picture>
  );
}
