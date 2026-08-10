"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";

type Props = {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  position?: [number, number, number];
  scale?: [number, number, number];
};

/** R3F-safe line primitive (avoids SVG <line> JSX conflict). */
export function LinePrimitive({
  geometry,
  material,
  position,
  scale,
}: Props) {
  const line = useMemo(() => new THREE.Line(geometry, material), [geometry, material]);

  useEffect(() => {
    return () => {
      // geometry/material owned by caller
    };
  }, []);

  return <primitive object={line} position={position} scale={scale} />;
}
