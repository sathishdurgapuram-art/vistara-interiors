"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { StoryPhases } from "@/lib/animations/phases";
import { HOUSE } from "./ProceduralHouse";
import { LinePrimitive } from "./LinePrimitive";

type Flags = { isMobile: boolean; reducedMotion: boolean };

type Props = {
  phasesRef: React.MutableRefObject<StoryPhases>;
  flagsRef: React.MutableRefObject<Flags>;
};

export function LandPlot({ phasesRef, flagsRef }: Props) {
  const group = useRef<THREE.Group>(null);
  const marker = useRef<THREE.Mesh>(null);
  const grid = useRef<THREE.GridHelper>(null);
  // Capture once — avoids reading flagsRef during render (eslint react-hooks/refs)
  const isMobile = flagsRef.current.isMobile;

  const terrainMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#6e7a52"),
        roughness: 0.96,
        metalness: 0,
        transparent: true,
        opacity: 1,
      }),
    [],
  );

  const plotMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#7d8a5a"),
        roughness: 0.92,
        metalness: 0,
        transparent: true,
        opacity: 1,
      }),
    [],
  );

  const roadMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#4a4844"),
        roughness: 1,
        transparent: true,
        opacity: 1,
      }),
    [],
  );

  const lineMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color("#e8e2d2"),
        transparent: true,
        opacity: 1,
      }),
    [],
  );

  const boundary = useMemo(() => {
    const hw = HOUSE.width / 2 + 1.2;
    const hd = HOUSE.depth / 2 + 1.2;
    const pts = [
      new THREE.Vector3(-hw, 0.03, -hd),
      new THREE.Vector3(hw, 0.03, -hd),
      new THREE.Vector3(hw, 0.03, hd),
      new THREE.Vector3(-hw, 0.03, hd),
      new THREE.Vector3(-hw, 0.03, -hd),
    ];
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, []);

  useFrame(({ clock }) => {
    const phases = phasesRef.current;
    const o = phases.landOpacity;
    terrainMat.opacity = Math.min(1, o * 0.95);
    plotMat.opacity = Math.min(1, o * 1.05);
    roadMat.opacity = Math.min(1, o * phases.landHighlight);
    lineMat.opacity = Math.min(1, o * Math.min(1, phases.landReveal * 1.5 + 0.15));

    const flatten = 1 - phases.landToGrid * 0.9;
    if (group.current) {
      group.current.visible = o > 0.01;
      group.current.scale.y = Math.max(0.08, flatten);
    }

    if (marker.current) {
      // Hide plot pin while handshake people are the opening focus
      const pinOpacity =
        o * phases.landHighlight * (1 - phases.handshakeOpacity);
      marker.current.visible = pinOpacity > 0.05;
      marker.current.position.y = 0.45 + Math.sin(clock.elapsedTime * 1.4) * 0.08;
      (marker.current.material as THREE.MeshStandardMaterial).opacity =
        Math.min(1, pinOpacity * 1.2);
    }

    const c = new THREE.Color().lerpColors(
      new THREE.Color("#7f8a5e"),
      new THREE.Color("#d8d2c4"),
      phases.landToGrid,
    );
    plotMat.color.copy(c);

    if (grid.current) {
      grid.current.visible = phases.landToGrid > 0.05;
    }
  });

  const isMobile = flagsRef.current.isMobile;

  return (
    <group ref={group}>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.02, 0]}
        receiveShadow={!isMobile}
        material={terrainMat}
      >
        <planeGeometry args={[48, 48, isMobile ? 1 : 24, isMobile ? 1 : 24]} />
      </mesh>

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.01, 0]}
        receiveShadow={!isMobile}
        material={plotMat}
      >
        <planeGeometry args={[HOUSE.width + 2.4, HOUSE.depth + 2.4]} />
      </mesh>

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.015, HOUSE.depth / 2 + 4]}
        material={roadMat}
      >
        <planeGeometry args={[2.2, 6]} />
      </mesh>

      <LinePrimitive geometry={boundary} material={lineMat} />

      <mesh ref={marker} position={[0, 0.5, 0]}>
        <coneGeometry args={[0.25, 0.55, 5]} />
        <meshStandardMaterial
          color="#b08d57"
          transparent
          opacity={1}
          roughness={0.4}
          metalness={0.3}
        />
      </mesh>

      <gridHelper
        ref={grid}
        args={[24, 24, "#9aa7b0", "#6a737a"]}
        position={[0, 0.04, 0]}
      />
    </group>
  );
}
