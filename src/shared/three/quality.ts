export interface Quality {
  tier: "high" | "medium" | "low";
  isMobile: boolean;
  /** [min, max] device pixel ratio handed to the renderer. */
  dpr: [number, number];
  /** Bloom / tone-mapping composer. */
  postfx: boolean;
  /** Composer MSAA samples (0 disables). */
  samples: number;
  /** 0–1 multiplier for instance / particle counts. */
  density: number;
  /** Planar reflections (expensive: renders the scene twice). */
  reflections: boolean;
}

export function detectQuality(): Quality {
  if (typeof window === "undefined") {
    return { tier: "medium", isMobile: false, dpr: [1, 1.5], postfx: true, samples: 0, density: 0.7, reflections: false };
  }
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const isMobile = window.innerWidth < 820 || coarse;
  const cores = navigator.hardwareConcurrency ?? 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const constrained = cores <= 4 || memory <= 4;

  if (isMobile) {
    return {
      tier: constrained ? "low" : "medium",
      isMobile: true,
      dpr: [1, constrained ? 1.25 : 1.6],
      postfx: !constrained,
      samples: 0,
      density: constrained ? 0.42 : 0.58,
      reflections: false,
    };
  }
  return {
    tier: constrained ? "medium" : "high",
    isMobile: false,
    dpr: [1, constrained ? 1.25 : 1.75],
    postfx: true,
    samples: constrained ? 0 : 4,
    density: constrained ? 0.7 : 1,
    reflections: !constrained,
  };
}

/** One step down the ladder when the frame rate can't keep up. */
export function downgrade(q: Quality): Quality {
  if (q.reflections) return { ...q, reflections: false };
  if (q.samples > 0) return { ...q, samples: 0 };
  if (q.dpr[1] > 1.25) return { ...q, dpr: [1, 1.25] };
  if (q.postfx) return { ...q, postfx: false, tier: "low" };
  return { ...q, dpr: [0.75, 1] };
}

/** One throwaway context answers every question about the graphics card (creating one can take a second on a busy laptop). */
let probed: { webgl: boolean; renderer: string } | null = null;
function probe() {
  if (probed) return probed;
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2") ?? c.getContext("webgl")) as WebGLRenderingContext | null;
    const ext = gl?.getExtension("WEBGL_debug_renderer_info");
    probed = { webgl: !!gl, renderer: ext && gl ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : "" };
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    probed = { webgl: false, renderer: "" };
  }
  return probed;
}

/**
 * Best-effort integrated-GPU detection (Intel iGPUs, AMD APUs, low-end mobile).
 * Used by heavier scenes to start one rung lower instead of waiting for frame drops.
 */
export function isIntegratedGPU(): boolean {
  // Note "AMD Radeon (TM) Graphics" (with a space) is how Windows/ANGLE reports Ryzen APUs.
  return /Intel|Radeon ?\(TM\) Graphics|Radeon Graphics|Radeon Vega|Vega \d+ Graphics|Mali|Adreno|PowerVR|Apple GPU|SwiftShader/i.test(probe().renderer);
}

export function hasWebGL(): boolean {
  return probe().webgl;
}
