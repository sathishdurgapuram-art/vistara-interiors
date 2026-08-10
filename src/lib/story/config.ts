import type { StoryConfig } from "./types";

/**
 * Tunable story timeline — Step 1 narrative structure.
 *
 * New major chapters:
 * opening → land → construction → interiors → completed → finale
 *
 * Dream / blueprint are no longer major chapters.
 * Adjust scene windows, camera keyframes, and copy here.
 */
export const storyConfig: StoryConfig = {
  scrollLengthVh: 720,

  scenes: [
    { id: "opening", start: 0, end: 0.14 },
    { id: "land", start: 0.14, end: 0.3 },
    { id: "construction", start: 0.3, end: 0.55 },
    { id: "interiors", start: 0.55, end: 0.75 },
    { id: "completed", start: 0.75, end: 0.88 },
    { id: "finale", start: 0.88, end: 1 },
  ],

  texts: [
    {
      id: "opening-main",
      scene: "opening",
      appearAt: 0.25,
      fadeAt: 0.88,
      title: ["EVERY JOURNEY", "BEGINS WITH TRUST."],
      secondary: "From land to dream home.",
    },
    {
      id: "land-main",
      scene: "land",
      appearAt: 0.18,
      fadeAt: 0.88,
      title: ["FIRST,", "WE FIND THE RIGHT PLACE."],
      secondary: "Land Selection & Assistance",
      supporting: "Helping you take the first step with confidence.",
    },
    {
      id: "construction-main",
      scene: "construction",
      appearAt: 0.12,
      fadeAt: 0.88,
      title: ["THEN,", "WE BUILD WITH CARE."],
      secondary: "Construction • Execution • Supervision",
    },
    {
      id: "interiors-main",
      scene: "interiors",
      appearAt: 0.2,
      fadeAt: 0.9,
      title: ["INSIDE,", "LIFE TAKES SHAPE."],
      secondary: "Interior Design • Modular Kitchens • Wardrobes",
    },
    {
      id: "completed-main",
      scene: "completed",
      appearAt: 0.2,
      fadeAt: 0.9,
      title: ["A HOME,", "FULLY REALIZED."],
      secondary: "Completed dream home.",
    },
    {
      id: "finale-main",
      scene: "finale",
      appearAt: 0.2,
      fadeAt: 1,
      title: ["LAND → CONSTRUCTION", "→ INTERIORS → DREAM HOME."],
      secondary: "The complete journey.",
    },
  ],

  camera: [
    // Opening — wide land + both people → push into handshake
    { progress: 0, position: [7.5, 4.8, 15], target: [0, 1.15, 0.35], fov: 42 },
    { progress: 0.03, position: [5.2, 3.4, 11], target: [0, 1.2, 0.35], fov: 40 },
    { progress: 0.055, position: [3.2, 2.2, 6.8], target: [0, 1.25, 0.35], fov: 38 },
    { progress: 0.08, position: [1.6, 1.55, 3.4], target: [0, 1.26, 0.35], fov: 34 },
    { progress: 0.11, position: [0.55, 1.32, 1.45], target: [0, 1.28, 0.35], fov: 30 },
    { progress: 0.14, position: [0.18, 1.28, 0.72], target: [0, 1.28, 0.35], fov: 26 },

    // Soft cinematic bridge: handshake close-up → land reveal (existing CameraController path)
    { progress: 0.148, position: [1.1, 2.8, 3.6], target: [0, 0.85, 0.15], fov: 34 },
    { progress: 0.165, position: [2.4, 8.5, 4.2], target: [0, 0.15, 0], fov: 40 },
    { progress: 0.19, position: [1.2, 15, 1.8], target: [0, 0, 0], fov: 44 },
    { progress: 0.23, position: [6, 11, 8], target: [0, 0, 0], fov: 42 },
    { progress: 0.3, position: [5, 7, 7], target: [0, 0.2, 0], fov: 40 },

    // Construction — rise with the G+2 building (existing CameraController only)
    { progress: 0.34, position: [11, 3.2, 13], target: [0, 1.4, 0], fov: 40 },
    { progress: 0.4, position: [13, 6.5, 15], target: [0, 3.8, 0], fov: 38 },
    { progress: 0.48, position: [14, 9.5, 16.5], target: [0, 6.2, 0], fov: 36 },
    { progress: 0.55, position: [13.5, 11, 17.5], target: [0, 7.2, 0], fov: 34 },

    // Interiors — approach entrance and move inside
    { progress: 0.58, position: [0, 1.6, 7], target: [0, 1.5, 0], fov: 42 },
    { progress: 0.66, position: [0, 1.55, 3.2], target: [0, 1.5, -1], fov: 48 },
    { progress: 0.75, position: [0, 1.55, -0.2], target: [0, 1.4, -4], fov: 50 },

    // Completed — settle on finished exterior three-quarter
    { progress: 0.78, position: [7, 3.6, 9], target: [0, 1.7, 0], fov: 36 },
    { progress: 0.88, position: [8, 3.8, 10], target: [0, 1.8, 0], fov: 35 },

    // Finale — pull back wide in front of completed home
    { progress: 0.92, position: [4, 3.2, 14], target: [0, 1.6, 0], fov: 40 },
    { progress: 1, position: [2, 2.8, 16], target: [0, 1.5, 0], fov: 42 },
  ],
};

/** Brand / visual tokens mirrored in CSS variables */
export const brandTokens = {
  ink: "#0b0b0c",
  charcoal: "#141416",
  mist: "#e7e1d6",
  sand: "#d8cdb8",
  stone: "#9c9386",
  concrete: "#6e6860",
  brass: "#a8895a",
  blueprint: "#173447",
  blueprintLine: "#8ec5d8",
  interiorWarm: "#f3ece2",
} as const;

/** Convenience progress windows for placeholder visual thresholds */
export const storyWindows = {
  opening: { start: 0, end: 0.14 },
  land: { start: 0.14, end: 0.3 },
  construction: { start: 0.3, end: 0.55 },
  interiors: { start: 0.55, end: 0.75 },
  completed: { start: 0.75, end: 0.88 },
  finale: { start: 0.88, end: 1 },
} as const;

export function getSceneAtProgress(progress: number) {
  const clamped = Math.min(1, Math.max(0, progress));
  const scenes = storyConfig.scenes;
  for (let i = scenes.length - 1; i >= 0; i -= 1) {
    if (clamped >= scenes[i].start) {
      const scene = scenes[i];
      const span = Math.max(0.0001, scene.end - scene.start);
      const sceneProgress = Math.min(
        1,
        Math.max(0, (clamped - scene.start) / span),
      );
      return { scene, sceneProgress };
    }
  }
  return { scene: scenes[0], sceneProgress: 0 };
}
