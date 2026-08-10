"use client";

import { useMemo } from "react";
import { storyConfig, storyWindows } from "@/lib/story/config";
import { useStoryProgress } from "@/lib/story/store";
import { clamp, invLerp, smoothstep } from "@/lib/animations/math";
import type { StoryTextBlock } from "@/lib/story/types";

function textOpacity(block: StoryTextBlock, sceneProgress: number, active: boolean) {
  if (!active) return 0;
  const appear = smoothstep(block.appearAt, block.appearAt + 0.12, sceneProgress);
  const fade =
    block.fadeAt >= 1
      ? 1
      : 1 - smoothstep(block.fadeAt, Math.min(1, block.fadeAt + 0.1), sceneProgress);
  return clamp(appear * fade);
}

function TextBlock({
  block,
  opacity,
  brightScene,
}: {
  block: StoryTextBlock;
  opacity: number;
  brightScene: boolean;
}) {
  if (opacity < 0.01) return null;

  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-[12%] z-20 flex justify-center px-6 sm:top-[14%] md:top-[16%]"
      style={{
        opacity,
        transform: `translateY(${(1 - opacity) * 18}px)`,
        transition: "none",
      }}
      aria-hidden={opacity < 0.2}
    >
      <div
        className="max-w-xl text-center"
        style={{
          textShadow: brightScene
            ? "0 1px 18px rgba(243,236,226,0.55)"
            : "0 2px 28px rgba(0,0,0,0.45)",
        }}
      >
        <h2
          className="font-display text-[clamp(1.75rem,5vw,3.4rem)] leading-[1.08] tracking-[0.04em]"
          style={{
            color: brightScene ? "var(--brand-ink)" : "var(--brand-mist)",
          }}
        >
          {block.title.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h2>
        {block.secondary && (
          <p
            className="mt-5 font-sans text-[clamp(0.85rem,2vw,1.05rem)] tracking-[0.18em] uppercase"
            style={{
              color: brightScene ? "var(--brand-concrete)" : "var(--brand-stone)",
            }}
          >
            {block.secondary}
          </p>
        )}
        {block.supporting && (
          <p
            className="mx-auto mt-4 max-w-md font-sans text-sm leading-relaxed sm:text-[0.95rem]"
            style={{
              color: brightScene
                ? "color-mix(in srgb, var(--brand-concrete) 90%, transparent)"
                : "color-mix(in srgb, var(--brand-stone) 80%, transparent)",
            }}
          >
            {block.supporting}
          </p>
        )}
      </div>
    </div>
  );
}

export function StoryOverlay() {
  const { progress, sceneId, sceneProgress, isMobile } = useStoryProgress();
  const brightScene = progress > storyWindows.interiors.start;

  const blocks = useMemo(() => {
    return storyConfig.texts.map((block) => {
      const scene = storyConfig.scenes.find((s) => s.id === block.scene);
      const active = sceneId === block.scene;
      let opacity = textOpacity(block, sceneProgress, active);
      if (!active && scene) {
        const near =
          progress > scene.start - 0.02 && progress < scene.end + 0.02;
        if (near) {
          const local = invLerp(scene.start, scene.end, progress);
          opacity = Math.max(opacity, textOpacity(block, local, true) * 0.5);
        }
      }
      return { block, opacity };
    });
  }, [progress, sceneId, sceneProgress]);

  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      {/* Top brand whisper — not a navbar */}
      <div className="absolute left-0 right-0 top-0 flex items-start justify-between px-5 pt-5 sm:px-8 sm:pt-7">
        <div
          className="font-display text-sm tracking-[0.28em] sm:text-base"
          style={{
            color: brightScene
              ? "color-mix(in srgb, var(--brand-ink) 75%, transparent)"
              : "color-mix(in srgb, var(--brand-mist) 70%, transparent)",
          }}
        >
          VISTARA
        </div>
        <div
          className="font-sans text-[10px] uppercase tracking-[0.22em] sm:text-[11px]"
          style={{
            color: brightScene
              ? "color-mix(in srgb, var(--brand-concrete) 70%, transparent)"
              : "color-mix(in srgb, var(--brand-stone) 60%, transparent)",
          }}
        >
          From land to dream home
        </div>
      </div>

      {blocks.map(({ block, opacity }) => (
        <TextBlock
          key={block.id}
          block={block}
          opacity={opacity}
          brightScene={brightScene}
        />
      ))}

      {/* End-state caption for finale */}
      <div
        className="absolute inset-x-0 bottom-[14%] flex justify-center px-6"
        style={{
          opacity: clamp((progress - storyWindows.finale.start) / 0.06),
          transform: `translateY(${(1 - clamp((progress - storyWindows.finale.start) / 0.06)) * 12}px)`,
        }}
      >
        <p
          className="max-w-sm text-center font-sans text-[11px] uppercase tracking-[0.24em] sm:text-xs"
          style={{ color: "var(--brand-concrete)" }}
        >
          Land → Construction → Interiors → Dream Home
          <span className="mt-2 block tracking-[0.2em]">
            The journey, complete.
          </span>
        </p>
      </div>

      {/* Scroll cue — only early in journey */}
      <div
        className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2"
        style={{ opacity: clamp(1 - progress * 8) }}
      >
        <span className="font-sans text-[10px] uppercase tracking-[0.28em] text-[var(--brand-stone)]/70">
          Scroll to begin
        </span>
        <span className="story-scroll-line h-10 w-px bg-[var(--brand-stone)]/50" />
      </div>

      {/* Progress ticks */}
      <div
        className="absolute right-4 top-1/2 hidden -translate-y-1/2 flex-col gap-2 sm:right-6 md:flex"
        aria-hidden
      >
        {storyConfig.scenes.map((scene) => {
          const active = sceneId === scene.id;
          const filled = progress >= scene.end;
          return (
            <span
              key={scene.id}
              className="block h-1.5 w-1.5 rounded-full transition-none"
              style={{
                background: active || filled
                  ? "var(--brand-brass)"
                  : "var(--brand-stone)",
                opacity: active ? 1 : filled ? 0.7 : 0.35,
                transform: active ? "scale(1.35)" : "scale(1)",
              }}
            />
          );
        })}
      </div>

      {isMobile && (
        <div className="sr-only" aria-live="polite">
          Scene: {sceneId}
        </div>
      )}
    </div>
  );
}
