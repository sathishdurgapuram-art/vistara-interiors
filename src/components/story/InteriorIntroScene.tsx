"use client";

import { useStoryProgress } from "@/lib/story/store";
import { clamp, smoothstep } from "@/lib/animations/math";
import { storyWindows } from "@/lib/story/config";

/**
 * Interiors chapter soft light veil (full interior journey is a later step).
 */
export function InteriorIntroScene() {
  const { sceneId, sceneProgress, progress } = useStoryProgress();
  const active =
    sceneId === "interiors" ||
    (progress >= storyWindows.interiors.start &&
      progress < storyWindows.completed.start);
  const opacity = active
    ? clamp(
        smoothstep(0.15, 0.45, sceneId === "interiors" ? sceneProgress : 0.4),
      )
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
