import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { detectQuality, downgrade, hasWebGL, type Quality } from "./quality";

class CanvasBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err: unknown) {
    console.warn("[3D] scene disabled:", err);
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

interface SceneCanvasProps {
  children: (quality: Quality) => ReactNode;
  /** Rendered if WebGL is missing or the scene throws. */
  fallback: ReactNode;
  className?: string;
  camera: { fov: number; position: [number, number, number]; near?: number; far?: number };
  onReady?: () => void;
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
  active = true,
  qualityOverride,
  toneMappingExposure = 1,
  shadows = false,
}: SceneCanvasProps) {
  const [supported] = useState(hasWebGL);
  const [quality, setQuality] = useState<Quality>(() => ({ ...detectQuality(), ...qualityOverride }));

  useEffect(() => {
    if (!supported) onReady?.();
  }, [supported, onReady]);

  if (!supported) return <div className={className}>{fallback}</div>;

  return (
    <div className={className}>
      <CanvasBoundary fallback={fallback}>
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
          }}
        >
          <PerformanceMonitor
            flipflops={2}
            onDecline={() => setQuality((q) => downgrade(q))}
            onFallback={() => setQuality((q) => ({ ...q, postfx: false, reflections: false, samples: 0, dpr: [1, 1] }))}
          />
          <Suspense fallback={null}>
            {children(quality)}
            <FirstFrame onReady={onReady} />
          </Suspense>
        </Canvas>
      </CanvasBoundary>
    </div>
  );
}
