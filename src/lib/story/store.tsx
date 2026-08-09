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

const SERVER_SNAPSHOT: StoryProgressState = {
  progress: 0,
  sceneId: "dream",
  sceneProgress: 0,
  isMobile: false,
  reducedMotion: false,
};

class StoryStore {
  private progress = 0;
  private isMobile = false;
  private reducedMotion = false;
  private listeners = new Set<Listener>();
  private snapshot: StoryProgressState = { ...SERVER_SNAPSHOT };

  subscribe = (listener: Listener) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = (): StoryProgressState => this.snapshot;

  getServerSnapshot = (): StoryProgressState => SERVER_SNAPSHOT;

  setProgress(progress: number) {
    const next = Math.min(1, Math.max(0, progress));
    if (Math.abs(next - this.progress) < 0.00005) return;
    this.progress = next;
    this.rebuildSnapshot();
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
    this.rebuildSnapshot();
    this.emit();
  }

  private rebuildSnapshot() {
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
    this.listeners.forEach((l) => l());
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

export function useStoryProgress() {
  const storyStore = useStoryStore();
  return useSyncExternalStore(
    storyStore.subscribe,
    storyStore.getSnapshot,
    storyStore.getServerSnapshot,
  );
}

export { store as storyStore };
