"use client";

import { Compass } from "lucide-react";
import { useStoryProgress } from "@/lib/story/store";
import { clamp, smoothstep } from "@/lib/animations/math";

/**
 * Scene 3 — Blueprint / Design
 * Technical corner marks while the plan constructs itself in 3D.
 */
export function BlueprintScene() {
  const { sceneId, sceneProgress, progress } = useStoryProgress();
  const active =
    sceneId === "blueprint" ||
    sceneId === "rise" ||
    (progress > 0.34 && progress < 0.6);
  const opacity = active
    ? clamp(
        smoothstep(0.05, 0.25, sceneId === "blueprint" ? sceneProgress : 0.5) *
          (1 -
            smoothstep(
              0.7,
              1,
              sceneId === "rise" ? sceneProgress : sceneId === "blueprint" ? 0 : 1,
            )),
      )
    : 0;

  if (opacity < 0.01) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-20" style={{ opacity }} aria-hidden>
      <CornerMark className="left-5 top-20 sm:left-8 sm:top-24" />
      <CornerMark className="right-5 top-20 rotate-90 sm:right-8 sm:top-24" />
      <CornerMark className="bottom-24 left-5 -rotate-90 sm:bottom-28 sm:left-8" />
      <CornerMark className="bottom-24 right-5 rotate-180 sm:bottom-28 sm:right-8" />

      <div className="absolute bottom-[16%] left-1/2 flex -translate-x-1/2 items-center gap-2 text-[var(--brand-blueprint-line)]">
        <Compass className="h-3.5 w-3.5" strokeWidth={1.4} />
        <span className="font-sans text-[10px] uppercase tracking-[0.28em]">
          Architectural plan
        </span>
      </div>
    </div>
  );
}

function CornerMark({ className }: { className: string }) {
  return (
    <div className={`absolute h-8 w-8 border-[var(--brand-blueprint-line)]/50 ${className}`}>
      <div className="absolute left-0 top-0 h-3 w-px bg-current" />
      <div className="absolute left-0 top-0 h-px w-3 bg-current" />
    </div>
  );
}
