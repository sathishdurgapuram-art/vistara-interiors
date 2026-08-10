import { clamp, invLerp, remap, smoothstep } from "./math";
import { storyWindows } from "@/lib/story/config";

/**
 * Derived visual phase values from global story progress.
 *
 * Field names are preserved so existing 3D placeholders keep working.
 * Curves are remapped onto:
 * opening → land → construction → interiors → completed → finale
 *
 * Dream wireframe / blueprint are demoted (no longer major chapters).
 */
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
  const c0 = storyWindows.construction.start;
  const c1 = storyWindows.construction.end;
  const i0 = storyWindows.interiors.start;
  const i1 = storyWindows.interiors.end;
  const done0 = storyWindows.completed.start;
  const fin0 = storyWindows.finale.start;

  // Opening: soft land presence only — no dream-wireframe chapter
  const dreamLight = smoothstep(0.0, 0.05, p) * (1 - smoothstep(0.08, 0.14, p));
  const dreamDraw = 0;
  const dreamDissolve = 1;

  // Land chapter
  const landReveal = smoothstep(0.02, 0.18, p);
  const landHighlight = smoothstep(0.16, 0.26, p);
  // Blueprint chapter demoted — keep grid morph minimal/absent
  const landToGrid = smoothstep(0.28, 0.32, p) * (1 - smoothstep(0.33, 0.38, p)) * 0.25;
  const blueprintDraw = 0;

  // Construction placeholder (existing procedural house)
  const wallRise = smoothstep(c0, c0 + 0.08, p);
  const roofForm = smoothstep(c0 + 0.1, c0 + 0.18, p);
  const construction = smoothstep(c0, c1, p);

  // Interiors placeholder
  const doorOpen = smoothstep(i0, i0 + 0.08, p);
  const enterInterior =
    smoothstep(i0 + 0.05, i1 - 0.04, p) * (1 - smoothstep(done0, done0 + 0.06, p));

  // Lighting: brighter through land/construction, softer interiors, open again for finale
  const envBrightness =
    remap(p, 0.05, 0.35, 0.08, 0.55) +
    smoothstep(done0, fin0, p) * 0.12 -
    enterInterior * 0.05;

  const wireframeOpacity = 0;
  const solidOpacity = Math.max(
    wallRise * (1 - enterInterior * 0.75),
    construction * 0.2 * (1 - enterInterior),
    smoothstep(done0, done0 + 0.05, p),
  );

  const landOpacity =
    landReveal *
    (1 - smoothstep(c0 + 0.02, c0 + 0.12, p) * 0.55) *
    (0.35 + smoothstep(fin0, 1, p) * 0.65);

  const blueprintOpacity = 0;
  const scaffoldingOpacity =
    smoothstep(c0 + 0.05, c0 + 0.12, p) * (1 - smoothstep(c1 - 0.08, c1, p));
  const interiorOpacity =
    smoothstep(i0 + 0.02, i0 + 0.12, p) * (1 - smoothstep(done0, done0 + 0.08, p));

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
  // 0 foundation → 1 finished shell across the construction chapter
  return clamp(
    invLerp(storyWindows.construction.start, storyWindows.construction.end, progress),
  );
}
