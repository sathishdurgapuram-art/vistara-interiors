"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { StoryPhases } from "@/lib/animations/phases";
import { HOUSE } from "./ProceduralHouse";
import { LinePrimitive } from "./LinePrimitive";

type Props = {
  phases: StoryPhases;
  isMobile: boolean;
};

export function LandPlot({ phases, isMobile }: Props) {
  const group = useRef<THREE.Group>(null);
  const marker = useRef<THREE.Mesh>(null);

  const terrainMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#6f7a5c"),
        roughness: 0.95,
        metalness: 0,
        transparent: true,
        opacity: 1,
      }),
    [],
  );

  const plotMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#8a9168"),
        roughness: 0.9,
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
    const o = phases.landOpacity;
    terrainMat.opacity = o * 0.85;
    plotMat.opacity = o;
    roadMat.opacity = o * phases.landHighlight;
    lineMat.opacity = o * Math.min(1, phases.landReveal * 1.4);

    // Flatten toward blueprint
    const flatten = 1 - phases.landToGrid * 0.85;
    if (group.current) {
      group.current.scale.y = Math.max(0.05, flatten);
    }

    if (marker.current) {
      marker.current.position.y = 0.4 + Math.sin(clock.elapsedTime * 1.4) * 0.08;
      (marker.current.material as THREE.MeshStandardMaterial).opacity =
        o * phases.landHighlight;
    }

    // Desaturate / lighten toward grid
    const c = new THREE.Color().lerpColors(
      new THREE.Color("#8a9168"),
      new THREE.Color("#d8d2c4"),
      phases.landToGrid,
    );
    plotMat.color.copy(c);
  });

  return (
    <group ref={group} visible={phases.landOpacity > 0.01}>
      {/* Surrounding terrain */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.02, 0]}
        receiveShadow={!isMobile}
        material={terrainMat}
      >
        <planeGeometry args={[48, 48, isMobile ? 1 : 24, isMobile ? 1 : 24]} />
      </mesh>

      {/* Selected plot */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.01, 0]}
        receiveShadow={!isMobile}
        material={plotMat}
        scale={[
          1 + phases.landHighlight * 0.02,
          1 + phases.landHighlight * 0.02,
          1,
        ]}
      >
        <planeGeometry args={[HOUSE.width + 2.4, HOUSE.depth + 2.4]} />
      </mesh>

      {/* Access road */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.015, HOUSE.depth / 2 + 4]}
        material={roadMat}
      >
        <planeGeometry args={[2.2, 6]} />
      </mesh>

      {/* Boundary lines */}
      <LinePrimitive geometry={boundary} material={lineMat} />

      {/* Location marker */}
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

      {/* Subtle grid overlay as land becomes blueprint */}
      <gridHelper
        args={[24, 24, "#9aa7b0", "#6a737a"]}
        position={[0, 0.04, 0]}
        visible={phases.landToGrid > 0.05}
      />
    </group>
  );
}
