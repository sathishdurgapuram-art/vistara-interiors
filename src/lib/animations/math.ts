export function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export function invLerp(a: number, b: number, value: number) {
  if (Math.abs(b - a) < 1e-6) return 0;
  return clamp((value - a) / (b - a));
}

export function remap(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number,
) {
  return lerp(outMin, outMax, invLerp(inMin, inMax, value));
}

export function smoothstep(edge0: number, edge1: number, x: number) {
  const t = invLerp(edge0, edge1, x);
  return t * t * (3 - 2 * t);
}

export function lerpVec3(
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): [number, number, number] {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}
