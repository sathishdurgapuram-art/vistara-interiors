"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { StoryPhases } from "@/lib/animations/phases";
import { HOUSE } from "./ProceduralHouse";

type Flags = { isMobile: boolean; reducedMotion: boolean };

type Props = {
  phasesRef: React.MutableRefObject<StoryPhases>;
  flagsRef: React.MutableRefObject<Flags>;
};

/**
 * Unfinished living-room shell — Scene 5 end state.
 * Placeholder geometry designed to be replaced with a detailed interior GLB later.
 */
export function InteriorShell({ phasesRef, flagsRef }: Props) {
  const group = useRef<THREE.Group>(null);
  const keyLight = useRef<THREE.PointLight>(null);
  const windowLight = useRef<THREE.PointLight>(null);
  const hemiLight = useRef<THREE.HemisphereLight>(null);
  const kitchenZone = useRef<THREE.Mesh>(null);

  const wallMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#e8e0d4"),
        roughness: 0.92,
        metalness: 0,
        transparent: true,
        opacity: 1,
      }),
    [],
  );

  const floorMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#cfc3b0"),
        roughness: 0.98,
        metalness: 0,
        transparent: true,
        opacity: 1,
      }),
    [],
  );

  const windowLightMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#f7f2e8"),
        transparent: true,
        opacity: 0.55,
      }),
    [],
  );

  useFrame(() => {
    const o = phasesRef.current.interiorOpacity;
    wallMat.opacity = o;
    floorMat.opacity = o;
    windowLightMat.opacity = 0.35 + o * 0.4;
    if (group.current) group.current.visible = o > 0.02;
    if (keyLight.current) keyLight.current.intensity = o * 2.2;
    if (windowLight.current) windowLight.current.intensity = o * 2.8;
    if (hemiLight.current) hemiLight.current.intensity = o * 0.55;
    if (kitchenZone.current) {
      (kitchenZone.current.material as THREE.MeshStandardMaterial).opacity =
        o * 0.45;
    }
  });

  const iw = HOUSE.width - 0.4;
  const id = HOUSE.depth - 0.4;
  const ih = HOUSE.wallHeight - 0.1;
  const isMobile = flagsRef.current.isMobile;

  return (
    <group ref={group} position={[0, 0, 0]}>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.08, -0.2]}
        receiveShadow={!isMobile}
        material={floorMat}
      >
        <planeGeometry args={[iw, id]} />
      </mesh>

      <mesh position={[0, ih / 2, -HOUSE.depth / 2 + 0.22]} material={wallMat}>
        <boxGeometry args={[iw, ih, 0.1]} />
      </mesh>

      <mesh position={[-HOUSE.width / 2 + 0.22, ih / 2, -0.2]} material={wallMat}>
        <boxGeometry args={[0.1, ih, id]} />
      </mesh>
      <mesh position={[HOUSE.width / 2 - 0.22, ih / 2, -0.2]} material={wallMat}>
        <boxGeometry args={[0.1, ih, id]} />
      </mesh>

      <mesh position={[0, ih - 0.05, -0.2]} material={wallMat} rotation={[Math.PI, 0, 0]}>
        <planeGeometry args={[iw, id]} />
      </mesh>

      <mesh position={[-1.8, 1.6, -HOUSE.depth / 2 + 0.28]} material={windowLightMat}>
        <planeGeometry args={[2.2, 1.6]} />
      </mesh>
      <mesh position={[1.8, 1.6, -HOUSE.depth / 2 + 0.28]} material={windowLightMat}>
        <planeGeometry args={[2.2, 1.6]} />
      </mesh>

      <mesh ref={kitchenZone} rotation={[-Math.PI / 2, 0, 0]} position={[2.2, 0.09, -1.1]}>
        <planeGeometry args={[2.4, 1.8]} />
        <meshStandardMaterial color="#b7aa98" transparent opacity={0.45} roughness={1} />
      </mesh>

      <pointLight
        ref={keyLight}
        position={[0, 2.4, -1]}
        intensity={0}
        color="#fff4e5"
        distance={14}
      />
      <pointLight
        ref={windowLight}
        position={[0, 1.6, -HOUSE.depth / 2 + 0.6]}
        intensity={0}
        color="#fff8ee"
        distance={12}
      />
      {/* Soft fill so the room is readable when viewed through the doorway */}
      <hemisphereLight
        ref={hemiLight}
        args={["#fff8ee", "#cfc3b0", 0]}
        position={[0, 2, -1]}
      />
    </group>
  );
}
