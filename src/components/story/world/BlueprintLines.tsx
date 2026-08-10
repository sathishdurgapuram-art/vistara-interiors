"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { StoryPhases } from "@/lib/animations/phases";
import { HOUSE } from "./ProceduralHouse";
import { clamp } from "@/lib/animations/math";
import { LinePrimitive } from "./LinePrimitive";

type Props = {
  phasesRef: React.MutableRefObject<StoryPhases>;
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

export function BlueprintLines({ phasesRef }: Props) {
  const group = useRef<THREE.Group>(null);
  const rooms = useRef<THREE.Group>(null);
  const ticks = useRef<THREE.Group>(null);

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
          v.clone().add(new THREE.Vector3(-1.2, 0, 0.4)),
        ),
      ),
    [],
  );

  const kitchen = useMemo(
    () =>
      new THREE.BufferGeometry().setFromPoints(
        makeRect(HOUSE.width * 0.35, HOUSE.depth * 0.4).map((v) =>
          v.clone().add(new THREE.Vector3(2.2, 0, -1)),
        ),
      ),
    [],
  );

  const bedroom = useMemo(
    () =>
      new THREE.BufferGeometry().setFromPoints(
        makeRect(HOUSE.width * 0.38, HOUSE.depth * 0.35).map((v) =>
          v.clone().add(new THREE.Vector3(2.1, 0, 1.5)),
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
    const phases = phasesRef.current;
    const draw = phases.blueprintDraw;
    const fade = 1 - phases.wallRise * 0.95;
    material.opacity = clamp(draw * fade);
    dimMat.opacity = clamp(draw * fade * 0.55);

    if (group.current) {
      group.current.visible = phases.blueprintOpacity > 0.01 || draw > 0.01;
      group.current.position.y = phases.wallRise * 0.15;
    }

    if (rooms.current) {
      rooms.current.children.forEach((child, i) => {
        const thresholds = [0.2, 0.35, 0.45, 0.55, 0.7, 0.85];
        child.visible = draw > thresholds[i];
      });
    }

    if (ticks.current) {
      ticks.current.visible = draw > 0.6;
      ticks.current.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.material && "opacity" in mesh.material) {
          (mesh.material as THREE.MeshBasicMaterial).opacity = material.opacity;
        }
      });
    }
  });

  return (
    <group ref={group}>
      <gridHelper args={[20, 40, "#2a4a5a", "#1e3542"]} position={[0, 0.02, 0]} />
      <LinePrimitive geometry={outer} material={material} />

      <group ref={rooms}>
        <LinePrimitive geometry={living} material={material} />
        <LinePrimitive geometry={kitchen} material={material} />
        <LinePrimitive geometry={bedroom} material={material} />
        <LinePrimitive geometry={corridor} material={material} />
        <LinePrimitive geometry={stairs} material={material} />
        <LinePrimitive geometry={dims} material={dimMat} />
      </group>

      <group ref={ticks}>
        <mesh position={[0, 0.06, HOUSE.depth / 2]}>
          <boxGeometry args={[HOUSE.doorWidth, 0.02, 0.08]} />
          <meshBasicMaterial color="#8ec5d8" transparent opacity={1} />
        </mesh>
        <mesh position={[-2.2, 0.06, HOUSE.depth / 2]}>
          <boxGeometry args={[HOUSE.windowW, 0.02, 0.06]} />
          <meshBasicMaterial color="#8ec5d8" transparent opacity={1} />
        </mesh>
        <mesh position={[2.2, 0.06, HOUSE.depth / 2]}>
          <boxGeometry args={[HOUSE.windowW, 0.02, 0.06]} />
          <meshBasicMaterial color="#8ec5d8" transparent opacity={1} />
        </mesh>
      </group>
    </group>
  );
}
