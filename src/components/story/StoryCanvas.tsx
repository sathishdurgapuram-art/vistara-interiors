"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import * as THREE from "three";
import { HouseWorld } from "./world/HouseWorld";
import { useStoryDeviceFlags } from "@/lib/story/store";

export function StoryCanvas() {
  // Subscribe to device flags only — not scroll progress — to avoid
  // remounting/reconfiguring the WebGL canvas on every scroll tick.
  const { isMobile, reducedMotion } = useStoryDeviceFlags();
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
        onCreated={({ gl }) => {
          // Avoid deprecated PCFSoftShadowMap warning from R3F defaults
          gl.shadowMap.type = THREE.PCFShadowMap;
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
