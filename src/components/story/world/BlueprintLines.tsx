"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { StoryPhases } from "@/lib/animations/phases";
import { LinePrimitive } from "./LinePrimitive";
import { HOUSE } from "./ProceduralHouse";
import { clamp } from "@/lib/animations/math";

type Props = {
  phases: StoryPhases;
};

function makeRect(w: number, d: number, y = 0.05) {
  const hw = w / 2;
  const hd = d / 2;
  return [
    new THREE.Vector3(-hw, y, -hd),
    new THREE.Vector3(hw, y, -hd),
    new THREE.Vector3(hw, y, hd),
    new THREE.Vector3(-hw, y, hd),
    new THREE.Vector3(-hw, y, -hd),
  ];
}

export function BlueprintLines({ phases }: Props) {
  const group = useRef<THREE.Group>(null);

  const material = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color("#8ec5d8"),
        transparent: true,
        opacity: 1,
      }),
    [],
  );

  const dimMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color("#6fa3b5"),
        transparent: true,
        opacity: 0.55,
      }),
    [],
  );

  const outer = useMemo(
    () => new THREE.BufferGeometry().setFromPoints(makeRect(HOUSE.width, HOUSE.depth)),
    [],
  );

  const living = useMemo(
    () =>
      new THREE.BufferGeometry().setFromPoints(
        makeRect(HOUSE.width * 0.55, HOUSE.depth * 0.55).map((v) =>
          v.add(new THREE.Vector3(-1.2, 0, 0.4)),
        ),
      ),
    [],
  );

  const kitchen = useMemo(
    () =>
      new THREE.BufferGeometry().setFromPoints(
        makeRect(HOUSE.width * 0.35, HOUSE.depth * 0.4).map((v) =>
          v.add(new THREE.Vector3(2.2, 0, -1)),
        ),
      ),
    [],
  );

  const bedroom = useMemo(
    () =>
      new THREE.BufferGeometry().setFromPoints(
        makeRect(HOUSE.width * 0.38, HOUSE.depth * 0.35).map((v) =>
          v.add(new THREE.Vector3(2.1, 0, 1.5)),
        ),
      ),
    [],
  );

  const corridor = useMemo(() => {
    const pts = [
      new THREE.Vector3(-0.4, 0.05, -HOUSE.depth / 2 + 0.3),
      new THREE.Vector3(-0.4, 0.05, HOUSE.depth / 2 - 0.3),
      new THREE.Vector3(0.4, 0.05, HOUSE.depth / 2 - 0.3),
      new THREE.Vector3(0.4, 0.05, -HOUSE.depth / 2 + 0.3),
    ];
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, []);

  const stairs = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 5; i += 1) {
      const z = -1.2 + i * 0.28;
      pts.push(new THREE.Vector3(-1.8, 0.05, z), new THREE.Vector3(-0.6, 0.05, z));
    }
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, []);

  const dims = useMemo(() => {
    const pts = [
      new THREE.Vector3(-HOUSE.width / 2, 0.05, HOUSE.depth / 2 + 0.7),
      new THREE.Vector3(HOUSE.width / 2, 0.05, HOUSE.depth / 2 + 0.7),
      new THREE.Vector3(HOUSE.width / 2 + 0.7, 0.05, -HOUSE.depth / 2),
      new THREE.Vector3(HOUSE.width / 2 + 0.7, 0.05, HOUSE.depth / 2),
    ];
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, []);

  useFrame(() => {
    const draw = phases.blueprintDraw;
    const fade = 1 - phases.wallRise * 0.95;
    material.opacity = clamp(draw * fade);
    dimMat.opacity = clamp(draw * fade * 0.55);

    if (group.current) {
      // Lift lines slightly as walls begin to rise — continuity into 3D
      group.current.position.y = phases.wallRise * 0.15;
    }
  });

  const d = phases.blueprintDraw;

  return (
    <group ref={group} visible={phases.blueprintOpacity > 0.01 || d > 0.01}>
      <gridHelper
        args={[20, 40, "#2a4a5a", "#1e3542"]}
        position={[0, 0.02, 0]}
      />

      <LinePrimitive geometry={outer} material={material} />

      {d > 0.2 && <LinePrimitive geometry={living} material={material} />}
      {d > 0.35 && <LinePrimitive geometry={kitchen} material={material} />}
      {d > 0.45 && <LinePrimitive geometry={bedroom} material={material} />}
      {d > 0.55 && <LinePrimitive geometry={corridor} material={material} />}
      {d > 0.7 && <LinePrimitive geometry={stairs} material={material} />}
      {d > 0.85 && <LinePrimitive geometry={dims} material={dimMat} />}

      {/* Door / window ticks on floor plan */}
      {d > 0.6 && (
        <>
          <mesh position={[0, 0.06, HOUSE.depth / 2]}>
            <boxGeometry args={[HOUSE.doorWidth, 0.02, 0.08]} />
            <meshBasicMaterial color="#8ec5d8" transparent opacity={material.opacity} />
          </mesh>
          <mesh position={[-2.2, 0.06, HOUSE.depth / 2]}>
            <boxGeometry args={[HOUSE.windowW, 0.02, 0.06]} />
            <meshBasicMaterial color="#8ec5d8" transparent opacity={material.opacity} />
          </mesh>
          <mesh position={[2.2, 0.06, HOUSE.depth / 2]}>
            <boxGeometry args={[HOUSE.windowW, 0.02, 0.06]} />
            <meshBasicMaterial color="#8ec5d8" transparent opacity={material.opacity} />
          </mesh>
        </>
      )}
    </group>
  );
}
