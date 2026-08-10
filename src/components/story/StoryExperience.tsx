"use client";

import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { storyConfig } from "@/lib/story/config";
import { StoryProvider, useStoryStore } from "@/lib/story/store";
import {
  createSmoothScroll,
  createStoryScrollTrigger,
  ensureGsapPlugins,
} from "@/lib/animations/scroll";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { StoryOverlay } from "./StoryOverlay";
import { DreamScene } from "./DreamScene";
import { LandScene } from "./LandScene";
import { BlueprintScene } from "./BlueprintScene";
import { ConstructionScene } from "./ConstructionScene";
import { InteriorIntroScene } from "./InteriorIntroScene";

const StoryCanvas = dynamic(
  () => import("./StoryCanvas").then((m) => m.StoryCanvas),
  { ssr: false, loading: () => <div className="absolute inset-0 bg-[var(--brand-ink)]" /> },
);

function StoryExperienceInner() {
  const rootRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const store = useStoryStore();

  useEffect(() => {
    ensureGsapPlugins();

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    const mobileQuery = window.matchMedia("(max-width: 768px)");

    const syncDevice = () => {
      // Equality-guarded inside the store — safe to call repeatedly.
      store.setDeviceFlags({
        isMobile: mobileQuery.matches,
        reducedMotion: reducedMotionQuery.matches,
      });
    };
    syncDevice();
    mobileQuery.addEventListener("change", syncDevice);
    reducedMotionQuery.addEventListener("change", syncDevice);

    const root = rootRef.current;
    const pin = pinRef.current;
    if (!root || !pin) {
      return () => {
        mobileQuery.removeEventListener("change", syncDevice);
        reducedMotionQuery.removeEventListener("change", syncDevice);
      };
    }

    let smooth: ReturnType<typeof createSmoothScroll> | null = null;
    if (!reducedMotionQuery.matches) {
      smooth = createSmoothScroll();
    }

    const trigger = createStoryScrollTrigger({
      trigger: root,
      pin,
      end: () => `+=${(storyConfig.scrollLengthVh / 100) * window.innerHeight}`,
      scrub: reducedMotionQuery.matches ? false : mobileQuery.matches ? 0.6 : 1.1,
      onUpdate: (progress) => store.setProgress(progress),
    });

    // Ensure layout measurements after fonts/canvas mount
    const refresh = () => ScrollTrigger.refresh();
    const t = window.setTimeout(refresh, 200);
    window.addEventListener("resize", refresh);

    return () => {
      window.clearTimeout(t);
      window.removeEventListener("resize", refresh);
      mobileQuery.removeEventListener("change", syncDevice);
      reducedMotionQuery.removeEventListener("change", syncDevice);
      trigger.kill();
      smooth?.destroy();
    };
    // `store` is a stable singleton from context — intentionally the only dep.
  }, [store]);

  return (
    <main
      ref={rootRef}
      className="relative bg-[var(--brand-ink)]"
      aria-label="From land to dream home — cinematic journey"
    >
      <div
        ref={pinRef}
        className="relative h-[100svh] w-full overflow-hidden"
      >
        <StoryCanvas />
        <DreamScene />
        <LandScene />
        <BlueprintScene />
        <ConstructionScene />
        <InteriorIntroScene />
        <StoryOverlay />
      </div>
    </main>
  );
}

export function StoryExperience() {
  return (
    <StoryProvider>
      <StoryExperienceInner />
    </StoryProvider>
  );
}
