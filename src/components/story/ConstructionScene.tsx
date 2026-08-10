"use client";

import { Hammer } from "lucide-react";
import { useStoryProgress } from "@/lib/story/store";
import { constructionStage } from "@/lib/animations/phases";
import { clamp } from "@/lib/animations/math";
import { storyWindows } from "@/lib/story/config";

const STAGES = [
  "Foundation",
  "Ground Floor",
  "First Floor",
  "Second Floor",
  "Finishing",
] as const;

/**
 * Construction chapter stage indicator.
 */
export function ConstructionScene() {
  const { sceneId, progress } = useStoryProgress();
  const active =
    sceneId === "construction" ||
    (progress >= storyWindows.construction.start &&
      progress < storyWindows.construction.end + 0.02);
  const stage = constructionStage(progress);
  const opacity = active
    ? clamp(
        (stage > 0 ? 1 : 0) *
          (1 -
            Math.max(
              0,
              (progress - storyWindows.construction.end) / 0.04,
            )),
      )
    : 0;

  if (opacity < 0.01) return null;

  const index = Math.min(STAGES.length - 1, Math.floor(stage * STAGES.length));

  return (
    <div
      className="pointer-events-none absolute bottom-[12%] left-1/2 z-20 w-[min(90vw,360px)] -translate-x-1/2"
      style={{ opacity: opacity * 0.9 }}
      aria-hidden
    >
      <div className="mb-3 flex items-center justify-center gap-2 text-[var(--brand-stone)]">
        <Hammer className="h-3.5 w-3.5" strokeWidth={1.5} />
        <span className="font-sans text-[10px] uppercase tracking-[0.28em]">
          {STAGES[index]}
        </span>
      </div>
      <div className="h-px w-full overflow-hidden bg-[var(--brand-stone)]/25">
        <div
          className="h-full bg-[var(--brand-brass)]/80"
          style={{ width: `${stage * 100}%` }}
        />
      </div>
    </div>
  );
}
