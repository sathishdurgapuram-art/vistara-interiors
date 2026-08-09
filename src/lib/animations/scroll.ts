"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

let registered = false;

export function ensureGsapPlugins() {
  if (registered || typeof window === "undefined") return;
  gsap.registerPlugin(ScrollTrigger);
  registered = true;
}

export type SmoothScrollHandle = {
  lenis: Lenis;
  destroy: () => void;
};

export function createSmoothScroll(): SmoothScrollHandle {
  ensureGsapPlugins();

  const lenis = new Lenis({
    duration: 1.15,
    smoothWheel: true,
    touchMultiplier: 1.1,
    wheelMultiplier: 0.9,
  });

  lenis.on("scroll", ScrollTrigger.update);

  const ticker = (time: number) => {
    lenis.raf(time * 1000);
  };
  gsap.ticker.add(ticker);
  gsap.ticker.lagSmoothing(0);

  return {
    lenis,
    destroy: () => {
      gsap.ticker.remove(ticker);
      lenis.destroy();
    },
  };
}

export function createStoryScrollTrigger(options: {
  trigger: HTMLElement;
  pin: HTMLElement;
  end: string | (() => string | number);
  onUpdate: (progress: number) => void;
  scrub?: number | boolean;
}) {
  ensureGsapPlugins();

  return ScrollTrigger.create({
    trigger: options.trigger,
    pin: options.pin,
    start: "top top",
    end: options.end,
    scrub: options.scrub ?? 1.1,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    onUpdate: (self) => options.onUpdate(self.progress),
  });
}
