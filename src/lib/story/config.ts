import type { StoryConfig } from "./types";

/**
 * Tunable story timeline.
 * Adjust scene windows, camera keyframes, and text timing here
 * without rewriting the experience components.
 */
export const storyConfig: StoryConfig = {
  scrollLengthVh: 720,

  scenes: [
    { id: "dream", start: 0, end: 0.16 },
    { id: "land", start: 0.16, end: 0.34 },
    { id: "blueprint", start: 0.34, end: 0.48 },
    { id: "rise", start: 0.48, end: 0.6 },
    { id: "construction", start: 0.6, end: 0.82 },
    { id: "interior", start: 0.82, end: 1 },
  ],

  texts: [
    {
      id: "dream-main",
      scene: "dream",
      appearAt: 0.35,
      fadeAt: 0.88,
      title: ["EVERY HOME", "STARTS WITH A DREAM."],
      secondary: "Let's turn yours into reality.",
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
      id: "blueprint-main",
      scene: "blueprint",
      appearAt: 0.15,
      fadeAt: 0.9,
      title: ["THEN,", "WE TURN IDEAS INTO A PLAN."],
      secondary: "Architecture • Planning • 3D Design",
    },
    {
      id: "rise-main",
      scene: "rise",
      appearAt: 0.35,
      fadeAt: 0.92,
      title: ["FROM IDEA", "TO SOMETHING REAL."],
    },
    {
      id: "construction-main",
      scene: "construction",
      appearAt: 0.12,
      fadeAt: 0.86,
      title: ["FROM BLUEPRINT", "TO REALITY."],
      secondary: "Construction • Execution • Supervision",
    },
    {
      id: "interior-main",
      scene: "interior",
      appearAt: 0.35,
      fadeAt: 1,
      title: ["BUT A HOUSE", "IS MORE THAN FOUR WALLS."],
      secondary: "IT'S WHERE LIFE HAPPENS.",
      supporting:
        "Interior Design • Modular Kitchens • Wardrobes • Complete Interiors",
    },
  ],

  camera: [
    // Scene 1 — distant dream approach
    { progress: 0, position: [0, 2.2, 28], target: [0, 1.2, 0], fov: 42 },
    { progress: 0.1, position: [0, 1.8, 16], target: [0, 1.1, 0], fov: 40 },
    { progress: 0.16, position: [0.4, 1.4, 9], target: [0, 1, 0], fov: 38 },
    // Scene 2 — aerial land
    { progress: 0.2, position: [0, 18, 0.1], target: [0, 0, 0], fov: 45 },
    { progress: 0.28, position: [6, 12, 8], target: [0, 0, 0], fov: 42 },
    { progress: 0.34, position: [4, 8, 6], target: [0, 0, 0], fov: 40 },
    // Scene 3 — top-down blueprint → shallow perspective
    { progress: 0.36, position: [0, 14, 0.05], target: [0, 0, 0], fov: 40 },
    { progress: 0.46, position: [3, 10, 6], target: [0, 0.2, 0], fov: 38 },
    // Scene 3B — walls rise to eye-level three-quarter
    { progress: 0.52, position: [7, 5, 9], target: [0, 1.2, 0], fov: 36 },
    { progress: 0.6, position: [8, 3.2, 8], target: [0, 1.4, 0], fov: 35 },
    // Scene 4 — ground construction rising with building
    { progress: 0.62, position: [9, 1.6, 10], target: [0, 0.8, 0], fov: 38 },
    { progress: 0.72, position: [8, 3.5, 9], target: [0, 1.5, 0], fov: 36 },
    { progress: 0.8, position: [7, 3.8, 8], target: [0, 1.6, 0], fov: 34 },
    // Scene 5 — approach door and enter (stop inside the living room)
    { progress: 0.84, position: [0, 1.6, 7], target: [0, 1.5, 0], fov: 42 },
    { progress: 0.9, position: [0, 1.55, 3.4], target: [0, 1.5, -1], fov: 48 },
    { progress: 0.95, position: [0, 1.55, 1.0], target: [0, 1.45, -3.2], fov: 52 },
    { progress: 1, position: [0, 1.55, -0.4], target: [0, 1.4, -4.2], fov: 50 },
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

export function getSceneAtProgress(progress: number) {
  const clamped = Math.min(1, Math.max(0, progress));
  const scenes = storyConfig.scenes;
  for (let i = scenes.length - 1; i >= 0; i -= 1) {
    if (clamped >= scenes[i].start) {
      const scene = scenes[i];
      const span = Math.max(0.0001, scene.end - scene.start);
      const sceneProgress = Math.min(1, Math.max(0, (clamped - scene.start) / span));
      return { scene, sceneProgress };
    }
  }
  return { scene: scenes[0], sceneProgress: 0 };
}
