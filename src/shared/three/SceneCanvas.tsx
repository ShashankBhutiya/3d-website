import { Component, Suspense, useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { detectQuality, downgrade, hasWebGL, type Quality } from "./quality";

class CanvasBoundary extends Component<{ fallback: ReactNode; children: ReactNode; onFail?: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err: unknown) {
    console.warn("[3D] scene disabled:", err);
    this.props.onFail?.();
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function FirstFrame({ onReady }: { onReady?: () => void }) {
  const fired = useRef(false);
  const frames = useRef(0);
  useFrame(() => {
    // Wait a couple of frames so shaders are compiled before revealing.
    if (fired.current) return;
    frames.current += 1;
    if (frames.current > 2) {
      fired.current = true;
      onReady?.();
    }
  });
  return null;
}

/** Slower than this for most frames is "can't keep up". */
const LATE_MS = 1000 / 45;

/**
 * Steps the quality down when the picture really can't keep up: most frames came late, for several
 * seconds. It starts once the scene is up (opening one looks just like a slow computer), and a
 * single hitch or a pause changes nothing.
 */
function Governor({ up, onSlow }: { up: RefObject<boolean>; onSlow: (typicalMs: number) => void }) {
  const state = useRef({ last: 0, long: false, frames: [] as number[], sum: 0, slow: 0 });
  useFrame(() => {
    const g = state.current;
    const now = performance.now();
    const ms = now - g.last;
    g.last = now;
    if (!up.current) return;
    const paused = ms > 500 && !g.long;
    g.long = ms > 500;
    if (paused) return;
    g.frames.push(ms);
    if ((g.sum += ms) < 2200) return;
    const typical = g.frames.sort((a, b) => a - b)[g.frames.length >> 1];
    g.frames = [];
    g.sum = 0;
    g.slow = typical > LATE_MS ? g.slow + 1 : 0;
    if (g.slow < 2) return;
    g.slow = 0;
    onSlow(typical);
  });
  return null;
}

interface SceneCanvasProps {
  /** `ready` is for scenes that say themselves when their first picture is up (see `selfReady`). */
  children: (quality: Quality, ready: () => void) => ReactNode;
  /** Rendered if WebGL is missing or the scene throws. */
  fallback: ReactNode;
  className?: string;
  camera: { fov: number; position: [number, number, number]; near?: number; far?: number };
  onReady?: () => void;
  /** The scene calls `ready` itself, once its first picture is really up (it builds its shaders first). */
  selfReady?: boolean;
  /** One step down in quality, used when the frame rate can't keep up. */
  ladder?: (q: Quality) => Quality;
  /** Pause rendering entirely (e.g. off-screen previews). */
  active?: boolean;
  /** Override detected quality (previews run lighter). */
  qualityOverride?: Partial<Quality>;
  toneMappingExposure?: number;
  /** Enable the shadow-map pipeline (scenes still opt in per light/mesh). */
  shadows?: boolean;
}

/**
 * Shared renderer shell for every 3D scene: device-aware quality, adaptive
 * degradation, WebGL fallback, error isolation and a ready signal.
 * It owns no art direction — each design system brings its own scene.
 */
export function SceneCanvas({
  children,
  fallback,
  className,
  camera,
  onReady,
  selfReady = false,
  ladder = downgrade,
  active = true,
  qualityOverride,
  toneMappingExposure = 1,
  shadows = false,
}: SceneCanvasProps) {
  const [supported] = useState(hasWebGL);
  const [quality, setQuality] = useState<Quality>(() => ({ ...detectQuality(), ...qualityOverride }));
  const up = useRef(false);
  const ready = useCallback(() => {
    up.current = true;
    onReady?.();
  }, [onReady]);

  useEffect(() => {
    if (!supported) onReady?.();
  }, [supported, onReady]);

  if (!supported) return <div className={className}>{fallback}</div>;

  return (
    <div className={className}>
      <CanvasBoundary fallback={fallback} onFail={onReady}>
        <Canvas
          dpr={quality.dpr}
          frameloop={active ? "always" : "never"}
          shadows={shadows}
          camera={{ near: 0.1, far: 600, ...camera }}
          gl={{
            antialias: !quality.postfx,
            alpha: false,
            powerPreference: "high-performance",
            stencil: false,
          }}
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = toneMappingExposure;
            gl.outputColorSpace = THREE.SRGBColorSpace;
            // Reading every shader's log back stalls the page while a scene opens; only useful to us.
            gl.debug.checkShaderErrors = import.meta.env.DEV;
          }}
        >
          <Governor up={up} onSlow={(ms) => setQuality((q) => (ms > 70 ? ladder(ladder(q)) : ladder(q)))} />
          <Suspense fallback={null}>
            {children(quality, ready)}
            {!selfReady && <FirstFrame onReady={ready} />}
          </Suspense>
        </Canvas>
      </CanvasBoundary>
    </div>
  );
}
