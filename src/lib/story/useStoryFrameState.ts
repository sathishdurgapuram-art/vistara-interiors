"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { storyStore } from "@/lib/story/store";
import type { StoryProgressState } from "@/lib/story/types";
import { computePhases, type StoryPhases } from "@/lib/animations/phases";

export type StoryFrameState = {
  progress: number;
  phases: StoryPhases;
  isMobile: boolean;
  reducedMotion: boolean;
};

const defaultState: StoryFrameState = {
  progress: 0,
  phases: computePhases(0),
  isMobile: false,
  reducedMotion: false,
};

/**
 * Keeps a mutable frame state in sync with the story store
 * without forcing React re-renders of the R3F tree every scroll tick.
 */
export function useStoryFrameState() {
  const state = useRef<StoryFrameState>({ ...defaultState, phases: computePhases(0) });

  useEffect(() => {
    const sync = (snap: StoryProgressState) => {
      state.current.progress = snap.progress;
      state.current.phases = computePhases(snap.progress);
      state.current.isMobile = snap.isMobile;
      state.current.reducedMotion = snap.reducedMotion;
    };
    sync(storyStore.getSnapshot());
    const unsubscribe = storyStore.subscribe(() =>
      sync(storyStore.getSnapshot()),
    );
    return () => {
      unsubscribe();
    };
  }, []);

  useFrame(() => {
    // Ensure latest even if subscription timing differs
    const snap = storyStore.getSnapshot();
    if (snap.progress !== state.current.progress) {
      state.current.progress = snap.progress;
      state.current.phases = computePhases(snap.progress);
    }
  });

  return state;
}
