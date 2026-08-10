"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { StoryPhases } from "@/lib/animations/phases";
import { lerp } from "@/lib/animations/math";
import {
  HOUSE,
  ResidentialBuilding,
} from "@/components/story/world/ResidentialBuilding";

export { HOUSE };

type Flags = { isMobile: boolean; reducedMotion: boolean };

type Props = {
  phasesRef: React.MutableRefObject<StoryPhases>;
  progressRef: React.MutableRefObject<number>;
  flagsRef: React.MutableRefObject<Flags>;
};

/**
 * Compatibility wrapper — construction geometry now lives in ResidentialBuilding (G+2).
 * Keeps DreamPointLight + HOUSE exports stable for land/interior/blueprint consumers.
 */
export function ProceduralHouse(props: Props) {
  return <ResidentialBuilding {...props} />;
}

export function DreamPointLight({
  phasesRef,
}: {
  phasesRef: React.MutableRefObject<StoryPhases>;
}) {
  const light = useRef<THREE.PointLight>(null);
  const orb = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const intensity =
      phasesRef.current.dreamLight * (1 - phasesRef.current.dreamDissolve);
    if (light.current) {
      light.current.intensity =
        lerp(0, 2.4, intensity) *
        (0.92 + Math.sin(performance.now() * 0.0015) * 0.08);
    }
    if (orb.current) {
      const s = 0.04 + intensity * 0.1;
      orb.current.scale.setScalar(Math.max(0.001, s));
      (orb.current.material as THREE.MeshBasicMaterial).opacity = intensity;
      orb.current.visible = intensity > 0.01;
    }
  });

  return (
    <group>
      <pointLight
        ref={light}
        position={[0, 1.2, 0]}
        color="#f0e6d2"
        distance={20}
      />
      <mesh ref={orb} position={[0, 1.2, 0]}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshBasicMaterial color="#f5efe4" transparent opacity={0} />
      </mesh>
    </group>
  );
}
