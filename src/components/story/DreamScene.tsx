"use client";

import { useStoryProgress } from "@/lib/story/store";
import { clamp, smoothstep } from "@/lib/animations/math";

/**
 * Opening chapter accent (handshake visuals arrive in a later step).
 * Kept minimal — timeline/structure only for Step 1.
 */
export function DreamScene() {
  const { sceneId, sceneProgress, progress } = useStoryProgress();
  const inOpening = sceneId === "opening" || progress < 0.14;
  const opacity = inOpening
    ? clamp(
        1 -
          smoothstep(0.75, 1, sceneId === "opening" ? sceneProgress : 1) *
            (progress > 0.1 ? 1 : 0),
      )
    : 0;

  return (
    <div
      className="pointer-events-none absolute inset-0 z-[5]"
      style={{ opacity: opacity * 0.45 }}
      aria-hidden
    >
      <div className="dream-vignette absolute inset-0" />
      <div
        className="absolute left-1/2 top-1/2 h-[min(70vw,420px)] w-[min(70vw,420px)] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(240,230,210,0.1) 0%, transparent 62%)",
          opacity: smoothstep(0, 0.35, sceneId === "opening" ? sceneProgress : 0),
        }}
      />
    </div>
  );
}
