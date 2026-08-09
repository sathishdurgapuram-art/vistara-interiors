"use client";

import { useStoryProgress } from "@/lib/story/store";
import { clamp, smoothstep } from "@/lib/animations/math";

/**
 * Scene 5 — Entering the Interior
 * Soft light veil as the camera settles in the unfinished room.
 * Full interior transformation is intentionally deferred to a later phase.
 */
export function InteriorIntroScene() {
  const { sceneId, sceneProgress, progress } = useStoryProgress();
  const active = sceneId === "interior" || progress > 0.82;
  const opacity = active
    ? clamp(smoothstep(0.15, 0.45, sceneId === "interior" ? sceneProgress : 0))
    : 0;

  if (opacity < 0.01) return null;

  return (
    <div
      className="pointer-events-none absolute inset-0 z-[6]"
      style={{ opacity: opacity * 0.55 }}
      aria-hidden
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 40%, rgba(243,236,226,0.18) 0%, transparent 55%)",
        }}
      />
    </div>
  );
}
