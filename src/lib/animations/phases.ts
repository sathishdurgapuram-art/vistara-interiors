import { clamp, invLerp, remap, smoothstep } from "./math";

/** Derived visual phase values from global story progress */
export type StoryPhases = {
  dreamLight: number;
  dreamDraw: number;
  dreamDissolve: number;
  landReveal: number;
  landHighlight: number;
  landToGrid: number;
  blueprintDraw: number;
  wallRise: number;
  roofForm: number;
  construction: number;
  doorOpen: number;
  enterInterior: number;
  envBrightness: number;
  wireframeOpacity: number;
  solidOpacity: number;
  landOpacity: number;
  blueprintOpacity: number;
  scaffoldingOpacity: number;
  interiorOpacity: number;
};

export function computePhases(progress: number): StoryPhases {
  const p = clamp(progress);

  const dreamLight = smoothstep(0.0, 0.06, p);
  const dreamDraw = smoothstep(0.04, 0.14, p);
  const dreamDissolve = smoothstep(0.14, 0.2, p);

  const landReveal = smoothstep(0.16, 0.26, p);
  const landHighlight = smoothstep(0.22, 0.32, p);
  const landToGrid = smoothstep(0.32, 0.4, p);

  const blueprintDraw = smoothstep(0.36, 0.48, p);
  const wallRise = smoothstep(0.48, 0.58, p);
  const roofForm = smoothstep(0.54, 0.6, p);

  const construction = smoothstep(0.6, 0.8, p);
  const doorOpen = smoothstep(0.82, 0.9, p);
  const enterInterior = smoothstep(0.88, 0.98, p);

  // Plateau before interior so Scene 5 does not wash out to flat white
  const envBrightness =
    remap(p, 0.12, 0.5, 0.05, 0.58) + enterInterior * 0.12;
  const wireframeOpacity = (1 - dreamDissolve) * dreamDraw;
  const solidOpacity = Math.max(
    wallRise * (1 - enterInterior * 0.85),
    construction * 0.15 * (1 - enterInterior),
  );
  const landOpacity = landReveal * (1 - blueprintDraw * 0.85) * (1 - wallRise);
  const blueprintOpacity =
    blueprintDraw * (1 - wallRise * 0.9) * (1 - construction);
  const scaffoldingOpacity =
    smoothstep(0.62, 0.7, p) * (1 - smoothstep(0.76, 0.82, p));
  // Reveal unfinished room slightly before/during door open so entry is not a black void
  const interiorOpacity = smoothstep(0.83, 0.93, p);

  return {
    dreamLight,
    dreamDraw,
    dreamDissolve,
    landReveal,
    landHighlight,
    landToGrid,
    blueprintDraw,
    wallRise,
    roofForm,
    construction,
    doorOpen,
    enterInterior,
    envBrightness: clamp(envBrightness),
    wireframeOpacity: clamp(wireframeOpacity),
    solidOpacity: clamp(solidOpacity),
    landOpacity: clamp(landOpacity),
    blueprintOpacity: clamp(blueprintOpacity),
    scaffoldingOpacity: clamp(scaffoldingOpacity),
    interiorOpacity: clamp(interiorOpacity),
  };
}

export function constructionStage(progress: number) {
  // 0 foundation → 1 finished shell
  return clamp(invLerp(0.6, 0.8, progress));
}
