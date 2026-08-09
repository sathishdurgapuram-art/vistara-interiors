"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import { HouseWorld } from "./world/HouseWorld";
import { useStoryProgress } from "@/lib/story/store";

function CanvasFallback() {
  return (
    <div className="absolute inset-0 bg-[var(--brand-ink)]" aria-hidden />
  );
}

export function StoryCanvas() {
  const { isMobile, reducedMotion } = useStoryProgress();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) return <CanvasFallback />;

  const dpr: [number, number] = isMobile ? [1, 1.25] : [1, 1.75];

  return (
    <div className="absolute inset-0" aria-hidden>
      <Canvas
        dpr={dpr}
        gl={{
          antialias: !isMobile,
          powerPreference: isMobile ? "low-power" : "high-performance",
          alpha: false,
          stencil: false,
        }}
        camera={{ position: [0, 2.2, 28], fov: 42, near: 0.1, far: 120 }}
        shadows={!isMobile && !reducedMotion}
        frameloop={reducedMotion ? "demand" : "always"}
      >
        <Suspense fallback={null}>
          <HouseWorld />
        </Suspense>
      </Canvas>

      {/* Subtle film grain */}
      <div className="story-grain pointer-events-none absolute inset-0" />
    </div>
  );
}
