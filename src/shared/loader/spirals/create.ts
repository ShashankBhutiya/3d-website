import type { SpiralId } from "../shuffle";
import type { Ctx2D, LoaderSpiral, SpiralOptions } from "./canvas";
import { CirclesSpiral } from "./circles";
import { PiSpiral } from "./pi";
import { PrimeSpiral } from "./primes";
import { SunflowerSpiral } from "./sunflower";
import { TimesSpiral } from "./times";
import { VenusSpiral } from "./venus";
import { ZetaSpiral } from "./zeta";

const KINDS: Record<SpiralId, new (ctx: Ctx2D, opts: SpiralOptions) => LoaderSpiral> = {
  zeta: ZetaSpiral,
  primes: PrimeSpiral,
  sunflower: SunflowerSpiral,
  pi: PiSpiral,
  venus: VenusSpiral,
  times: TimesSpiral,
  circles: CirclesSpiral,
};

export function createSpiral(id: SpiralId, ctx: Ctx2D, opts: SpiralOptions): LoaderSpiral {
  return new KINDS[id](ctx, opts);
}
