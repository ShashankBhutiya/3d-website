/**
 * Which spiral the loader shows. A shuffle bag kept in the browser: a visitor sees every spiral
 * once, in random order, before any repeats, and never the same one twice in a row.
 * No imports, so `node --test` can load it.
 */

export const SPIRALS = ["zeta", "primes", "sunflower", "pi", "venus", "times", "circles"] as const;
export type SpiralId = (typeof SPIRALS)[number];
export type Bag = { left: SpiralId[]; last: SpiralId | null };

const KEY = "yugma:loader-spirals";
const isSpiral = (v: unknown): v is SpiralId => SPIRALS.includes(v as SpiralId);

/** Take the next spiral out of the bag, refilling and reshuffling it when it is empty. */
export function drawSpiral(bag: Bag, random: () => number = Math.random): { id: SpiralId; bag: Bag } {
  const left = [...bag.left];
  if (!left.length) {
    left.push(...SPIRALS);
    for (let i = left.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [left[i], left[j]] = [left[j], left[i]];
    }
    // A fresh bag must not open with the one just shown.
    if (left[0] === bag.last) {
      const j = 1 + Math.floor(random() * (left.length - 1));
      [left[0], left[j]] = [left[j], left[0]];
    }
  }
  const id = left.shift()!;
  return { id, bag: { left, last: id } };
}

/** Reads a saved bag, ignoring anything unreadable or naming a spiral that no longer exists. */
export function parseBag(raw: string | null): Bag {
  try {
    const saved = JSON.parse(raw ?? "null") as { left?: unknown; last?: unknown } | null;
    const left = Array.isArray(saved?.left) ? [...new Set(saved.left.filter(isSpiral))] : [];
    return { left, last: isSpiral(saved?.last) ? saved.last : null };
  } catch {
    return { left: [], last: null };
  }
}

// Storage can be blocked (private windows, strict settings): then the bag just lives in memory.
let memory: string | null = null;
function load(): string | null {
  try {
    return localStorage.getItem(KEY) ?? memory;
  } catch {
    return memory;
  }
}
function save(raw: string) {
  memory = raw;
  try {
    localStorage.setItem(KEY, raw);
  } catch {
    /* kept in memory */
  }
}

let current: { run: number; id: SpiralId } | null = null;

/** The spiral for this loader run (gate.ts `loaderRun`). Safe to call on every render. */
export function spiralFor(run: number): SpiralId {
  if (current?.run !== run) {
    const next = drawSpiral(parseBag(load()));
    save(JSON.stringify(next.bag));
    current = { run, id: next.id };
  }
  return current.id;
}
