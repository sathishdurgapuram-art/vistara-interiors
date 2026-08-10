"use client";

import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { getSceneAtProgress } from "@/lib/story/config";
import type { StoryProgressState } from "@/lib/story/types";

type Listener = () => void;

/**
 * Stable server/hydration snapshot.
 * MUST be a single cached object — returning a fresh literal from
 * getServerSnapshot() causes React's useSyncExternalStore to loop
 * ("Maximum update depth exceeded").
 */
const SERVER_SNAPSHOT: StoryProgressState = {
  progress: 0,
  sceneId: "opening",
  sceneProgress: 0,
  isMobile: false,
  reducedMotion: false,
};

type DeviceFlags = {
  isMobile: boolean;
  reducedMotion: boolean;
};

const SERVER_FLAGS: DeviceFlags = {
  isMobile: false,
  reducedMotion: false,
};

class StoryStore {
  private progress = 0;
  private isMobile = false;
  private reducedMotion = false;
  private listeners = new Set<Listener>();

  /** Cached client snapshot — replaced only when values actually change */
  private snapshot: StoryProgressState = SERVER_SNAPSHOT;

  /** Cached flags snapshot — stable across progress-only updates */
  private flagsSnapshot: DeviceFlags = SERVER_FLAGS;

  subscribe = (listener: Listener) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = (): StoryProgressState => this.snapshot;

  getServerSnapshot = (): StoryProgressState => SERVER_SNAPSHOT;

  getFlagsSnapshot = (): DeviceFlags => this.flagsSnapshot;

  getServerFlagsSnapshot = (): DeviceFlags => SERVER_FLAGS;

  setProgress(progress: number) {
    const next = Math.min(1, Math.max(0, progress));
    if (Math.abs(next - this.progress) < 0.00005) return;
    this.progress = next;
    this.rebuildProgressSnapshot();
    this.emit();
  }

  setDeviceFlags(flags: { isMobile: boolean; reducedMotion: boolean }) {
    if (
      flags.isMobile === this.isMobile &&
      flags.reducedMotion === this.reducedMotion
    ) {
      return;
    }
    this.isMobile = flags.isMobile;
    this.reducedMotion = flags.reducedMotion;
    this.flagsSnapshot = {
      isMobile: this.isMobile,
      reducedMotion: this.reducedMotion,
    };
    this.rebuildProgressSnapshot();
    this.emit();
  }

  private rebuildProgressSnapshot() {
    const { scene, sceneProgress } = getSceneAtProgress(this.progress);
    this.snapshot = {
      progress: this.progress,
      sceneId: scene.id,
      sceneProgress,
      isMobile: this.isMobile,
      reducedMotion: this.reducedMotion,
    };
  }

  private emit() {
    this.listeners.forEach((listener) => listener());
  }
}

const store = new StoryStore();

const StoryStoreContext = createContext(store);

export function StoryProvider({ children }: { children: ReactNode }) {
  const value = useMemo(() => store, []);
  return (
    <StoryStoreContext.Provider value={value}>
      {children}
    </StoryStoreContext.Provider>
  );
}

export function useStoryStore() {
  return useContext(StoryStoreContext);
}

/**
 * Full story progress for overlay / scene DOM layers.
 * Snapshot reference is stable until progress or device flags change.
 */
export function useStoryProgress() {
  const storyStore = useStoryStore();
  return useSyncExternalStore(
    storyStore.subscribe,
    storyStore.getSnapshot,
    storyStore.getServerSnapshot,
  );
}

/**
 * Device flags only — stable across scroll progress updates so
 * heavy consumers (e.g. the R3F canvas) do not re-render every tick.
 */
export function useStoryDeviceFlags() {
  const storyStore = useStoryStore();
  return useSyncExternalStore(
    storyStore.subscribe,
    storyStore.getFlagsSnapshot,
    storyStore.getServerFlagsSnapshot,
  );
}

export { store as storyStore };
