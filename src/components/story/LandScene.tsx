"use client";

import { MapPin } from "lucide-react";
import { useStoryProgress } from "@/lib/story/store";
import { clamp, smoothstep } from "@/lib/animations/math";

/**
 * Scene 2 — Land
 * DOM accents layered over the continuous 3D world.
 * Core land geometry lives in world/LandPlot.tsx
 */
export function LandScene() {
  const { sceneId, sceneProgress, progress } = useStoryProgress();
  const active = sceneId === "land" || (progress > 0.15 && progress < 0.36);
  const opacity = active
    ? clamp(
        smoothstep(0.2, 0.4, sceneId === "land" ? sceneProgress : 0.5) *
          (1 - smoothstep(0.85, 1, sceneId === "land" ? sceneProgress : 0)),
      )
    : 0;

  if (opacity < 0.01) return null;

  return (
    <div
      className="pointer-events-none absolute bottom-[18%] left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 text-[var(--brand-brass)]"
      style={{ opacity: opacity * 0.85 }}
      aria-hidden
    >
      <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} />
      <span className="font-sans text-[10px] uppercase tracking-[0.28em] sm:text-[11px]">
        Selected plot
      </span>
    </div>
  );
}
