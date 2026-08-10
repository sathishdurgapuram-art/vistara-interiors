import type { CameraKeyframe } from "@/lib/story/types";
import { clamp, invLerp, lerp, lerpVec3 } from "./math";

export type CameraPose = {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
};

export function sampleCameraPath(
  keyframes: CameraKeyframe[],
  progress: number,
): CameraPose {
  const p = clamp(progress);
  if (keyframes.length === 0) {
    return { position: [0, 2, 10], target: [0, 1, 0], fov: 40 };
  }
  if (p <= keyframes[0].progress) {
    const k = keyframes[0];
    return {
      position: [...k.position],
      target: [...k.target],
      fov: k.fov ?? 40,
    };
  }
  const last = keyframes[keyframes.length - 1];
  if (p >= last.progress) {
    return {
      position: [...last.position],
      target: [...last.target],
      fov: last.fov ?? 40,
    };
  }

  let i = 0;
  while (i < keyframes.length - 1 && keyframes[i + 1].progress < p) i += 1;
  const a = keyframes[i];
  const b = keyframes[i + 1];
  const t = invLerp(a.progress, b.progress, p);
  // Ease in-out for cinematic feel without snappiness
  const eased = t * t * (3 - 2 * t);

  return {
    position: lerpVec3(a.position, b.position, eased),
    target: lerpVec3(a.target, b.target, eased),
    fov: lerp(a.fov ?? 40, b.fov ?? 40, eased),
  };
}
