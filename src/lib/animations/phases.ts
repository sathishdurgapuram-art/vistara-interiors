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
  /** Opening: walk toward each other (0 → 1) */
  handshakeApproach: number;
  /** Opening: arms meet / grip (0 → 1) */
  handshakeGrip: number;
  /** Overall handshake pair opacity (opening full; motif/finale later) */
  handshakeOpacity: number;
  /** Finale re-reveal of full bodies (Step 2 keeps at 0) */
  handshakeFinaleReveal: number;
};

export function computePhases(progress: number): StoryPhases {
  const p = clamp(progress);
  const o0 = storyWindows.opening.start;
  const o1 = storyWindows.opening.end;
  const c0 = storyWindows.construction.start;
  const c1 = storyWindows.construction.end;
  const i0 = storyWindows.interiors.start;
  const i1 = storyWindows.interiors.end;
  const done0 = storyWindows.completed.start;
  const fin0 = storyWindows.finale.start;

  // Opening handshake choreography (within opening window)
  const handshakeApproach = smoothstep(o0 + 0.01, o0 + 0.07, p);
  const handshakeGrip = smoothstep(o0 + 0.055, o0 + 0.1, p);
  // Full during opening close-up; fade as land chapter begins (motif later)
  const handshakeOpacity =
    smoothstep(o0, o0 + 0.02, p) * (1 - smoothstep(o1 - 0.02, o1 + 0.04, p));
  const handshakeFinaleReveal = 0;

  // Opening: soft accent light only — no dream-wireframe chapter
  const dreamLight =
    smoothstep(0.0, 0.04, p) * (1 - smoothstep(0.1, 0.14, p)) * 0.35;
  const dreamDraw = 0;
  const dreamDissolve = 1;

  // Land visible from the first frame (people stand on it)
  const landReveal = smoothstep(0.0, 0.05, p);
  // Plot focus after handshake pull-back into the land chapter
  const landHighlight = smoothstep(0.13, 0.22, p) * (1 - smoothstep(0.28, 0.34, p));
  // Blueprint chapter demoted
  const landToGrid =
    smoothstep(0.28, 0.32, p) * (1 - smoothstep(0.33, 0.38, p)) * 0.25;
  const blueprintDraw = 0;

  // Construction: progressive G+2 rise (ResidentialBuilding uses constructionStage)
  const wallRise = smoothstep(c0, c0 + 0.14, p);
  const roofForm = smoothstep(c0 + 0.18, c1 - 0.02, p);
  const construction = smoothstep(c0, c1, p);

  // Interiors placeholder
  const doorOpen = smoothstep(i0, i0 + 0.08, p);
  const enterInterior =
    smoothstep(i0 + 0.05, i1 - 0.04, p) *
    (1 - smoothstep(done0, done0 + 0.06, p));

  // Natural daylight peaks on land; slightly cooler through construction; softer interiors
  const envBrightness =
    remap(p, 0.0, 0.14, 0.42, 0.68) +
    smoothstep(0.14, 0.24, p) * 0.16 +
    smoothstep(c0, c1, p) * 0.06 -
    enterInterior * 0.28 +
    smoothstep(done0, fin0, p) * 0.08;

  const wireframeOpacity = 0;
  const solidOpacity = Math.max(
    smoothstep(c0, c0 + 0.05, p) * (1 - enterInterior * 0.85),
    construction * 0.85 * (1 - enterInterior),
    smoothstep(done0, done0 + 0.05, p),
  );

  // Fully readable terrain through opening + land; softens into construction
  const landOpacity =
    landReveal *
    (1 - smoothstep(c0 + 0.02, c0 + 0.14, p) * 0.45) *
    (1 - enterInterior * 0.35);

  const blueprintOpacity = 0;
  const scaffoldingOpacity =
    smoothstep(c0 + 0.05, c0 + 0.12, p) * (1 - smoothstep(c1 - 0.08, c1, p));
  const interiorOpacity =
    smoothstep(i0 + 0.02, i0 + 0.12, p) *
    (1 - smoothstep(done0, done0 + 0.08, p));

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
    handshakeApproach: clamp(handshakeApproach),
    handshakeGrip: clamp(handshakeGrip),
    handshakeOpacity: clamp(handshakeOpacity),
    handshakeFinaleReveal: clamp(handshakeFinaleReveal),
  };
}

export function constructionStage(progress: number) {
  // 0 foundation → 1 finished shell across the construction chapter
  return clamp(
    invLerp(storyWindows.construction.start, storyWindows.construction.end, progress),
  );
}
