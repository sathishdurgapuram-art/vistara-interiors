"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { constructionStage, type StoryPhases } from "@/lib/animations/phases";
import { clamp, lerp } from "@/lib/animations/math";

/** Shared house footprint constants (easy to swap for a GLB later) */
export const HOUSE = {
  width: 8,
  depth: 6,
  wallHeight: 3,
  wallThickness: 0.18,
  roofHeight: 1.6,
  doorWidth: 1.1,
  doorHeight: 2.2,
  windowW: 1.2,
  windowH: 1.1,
} as const;

type Props = {
  phases: StoryPhases;
  progress: number;
  isMobile: boolean;
};

function useEdges(geometry: THREE.BufferGeometry) {
  return useMemo(() => new THREE.EdgesGeometry(geometry, 20), [geometry]);
}

export function ProceduralHouse({ phases, progress, isMobile }: Props) {
  const group = useRef<THREE.Group>(null);
  const doorRef = useRef<THREE.Mesh>(null);
  const stage = constructionStage(progress);

  const floorGeo = useMemo(
    () => new THREE.BoxGeometry(HOUSE.width, 0.08, HOUSE.depth),
    [],
  );
  const wallGeo = useMemo(
    () => new THREE.BoxGeometry(HOUSE.width, HOUSE.wallHeight, HOUSE.wallThickness),
    [],
  );
  const sideWallGeo = useMemo(
    () =>
      new THREE.BoxGeometry(HOUSE.wallThickness, HOUSE.wallHeight, HOUSE.depth),
    [],
  );
  const roofGeo = useMemo(() => {
    const shape = new THREE.Shape();
    const hw = HOUSE.width / 2 + 0.15;
    shape.moveTo(-hw, 0);
    shape.lineTo(hw, 0);
    shape.lineTo(0, HOUSE.roofHeight);
    shape.lineTo(-hw, 0);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: HOUSE.depth + 0.3,
      bevelEnabled: false,
    });
    geo.translate(0, 0, -(HOUSE.depth + 0.3) / 2);
    return geo;
  }, []);

  const foundationGeo = useMemo(
    () => new THREE.BoxGeometry(HOUSE.width + 0.6, 0.35, HOUSE.depth + 0.6),
    [],
  );

  const columnGeo = useMemo(
    () => new THREE.BoxGeometry(0.22, HOUSE.wallHeight, 0.22),
    [],
  );

  const floorEdges = useEdges(floorGeo);
  const wallEdges = useEdges(wallGeo);
  const sideEdges = useEdges(sideWallGeo);
  const roofEdges = useEdges(roofGeo);

  const wireMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color("#e8e2d6"),
        transparent: true,
        opacity: 1,
      }),
    [],
  );

  const solidMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#d9d0c2"),
        roughness: 0.85,
        metalness: 0.05,
        transparent: true,
        opacity: 1,
      }),
    [],
  );

  const concreteMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#8f8880"),
        roughness: 0.95,
        metalness: 0.02,
      }),
    [],
  );

  const glassMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#9ec4d4"),
        roughness: 0.15,
        metalness: 0.2,
        transparent: true,
        opacity: 0.35,
      }),
    [],
  );

  useFrame(() => {
    wireMat.opacity = phases.wireframeOpacity;
    solidMat.opacity = Math.max(0.05, phases.solidOpacity);

    if (doorRef.current) {
      // Pivot open around hinge
      const open = phases.doorOpen;
      doorRef.current.rotation.y = -open * (Math.PI * 0.72);
    }
  });

  // Construction reveal heights
  const foundationH = clamp(stage / 0.2);
  const columnsH = clamp((stage - 0.15) / 0.25);
  const wallsH = clamp((stage - 0.35) / 0.3);
  const slabH = clamp((stage - 0.5) / 0.2);
  const windowsH = clamp((stage - 0.7) / 0.2);
  const finishH = clamp((stage - 0.85) / 0.15);

  // Rise phase (blueprint → 3D) before construction staging
  const riseWalls = phases.wallRise;
  const riseRoof = phases.roofForm;

  const showConstruction = progress >= 0.58;
  const wallScaleY = showConstruction
    ? Math.max(riseWalls * 0.15, wallsH)
    : riseWalls;
  const roofScaleY = showConstruction
    ? Math.max(riseRoof * 0.1, finishH)
    : riseRoof;

  const wallY = (HOUSE.wallHeight * wallScaleY) / 2;
  const columnPositions: [number, number, number][] = [
    [-HOUSE.width / 2 + 0.3, 0, -HOUSE.depth / 2 + 0.3],
    [HOUSE.width / 2 - 0.3, 0, -HOUSE.depth / 2 + 0.3],
    [-HOUSE.width / 2 + 0.3, 0, HOUSE.depth / 2 - 0.3],
    [HOUSE.width / 2 - 0.3, 0, HOUSE.depth / 2 - 0.3],
    [0, 0, -HOUSE.depth / 2 + 0.3],
    [0, 0, HOUSE.depth / 2 - 0.3],
  ];

  return (
    <group ref={group}>
      {/* Dream wireframe */}
      <group visible={phases.wireframeOpacity > 0.01}>
        <lineSegments
          geometry={floorEdges}
          material={wireMat}
          position={[0, 0.04, 0]}
        />
        <lineSegments
          geometry={wallEdges}
          material={wireMat}
          position={[0, HOUSE.wallHeight / 2, HOUSE.depth / 2]}
          scale={[1, phases.dreamDraw, 1]}
        />
        <lineSegments
          geometry={wallEdges}
          material={wireMat}
          position={[0, HOUSE.wallHeight / 2, -HOUSE.depth / 2]}
          scale={[1, phases.dreamDraw, 1]}
        />
        <lineSegments
          geometry={sideEdges}
          material={wireMat}
          position={[-HOUSE.width / 2, HOUSE.wallHeight / 2, 0]}
          scale={[1, phases.dreamDraw, 1]}
        />
        <lineSegments
          geometry={sideEdges}
          material={wireMat}
          position={[HOUSE.width / 2, HOUSE.wallHeight / 2, 0]}
          scale={[1, phases.dreamDraw, 1]}
        />
        <lineSegments
          geometry={roofEdges}
          material={wireMat}
          position={[0, HOUSE.wallHeight, 0]}
          scale={[1, Math.max(0.01, phases.dreamDraw), 1]}
        />
        {/* Window & door wire outlines */}
        <DoorWire opacity={phases.wireframeOpacity * phases.dreamDraw} />
      </group>

      {/* Foundation */}
      <mesh
        geometry={foundationGeo}
        material={concreteMat}
        position={[0, -0.15 + foundationH * 0.1, 0]}
        scale={[1, Math.max(0.001, foundationH), 1]}
        visible={progress > 0.58 && foundationH > 0.01}
        castShadow={!isMobile}
        receiveShadow={!isMobile}
      />

      {/* Columns */}
      {columnPositions.map((pos, i) => (
        <mesh
          key={`col-${i}`}
          geometry={columnGeo}
          material={concreteMat}
          position={[pos[0], (HOUSE.wallHeight * Math.max(0.001, columnsH)) / 2, pos[2]]}
          scale={[1, Math.max(0.001, columnsH), 1]}
          visible={progress > 0.6 && columnsH > 0.01}
          castShadow={!isMobile}
        />
      ))}

      {/* Solid walls (rise + construction) */}
      <group visible={wallScaleY > 0.01}>
        <mesh
          geometry={wallGeo}
          material={solidMat}
          position={[0, wallY, HOUSE.depth / 2]}
          scale={[1, Math.max(0.001, wallScaleY), 1]}
          castShadow={!isMobile}
          receiveShadow={!isMobile}
        />
        <mesh
          geometry={wallGeo}
          material={solidMat}
          position={[0, wallY, -HOUSE.depth / 2]}
          scale={[1, Math.max(0.001, wallScaleY), 1]}
          castShadow={!isMobile}
        />
        <mesh
          geometry={sideWallGeo}
          material={solidMat}
          position={[-HOUSE.width / 2, wallY, 0]}
          scale={[1, Math.max(0.001, wallScaleY), 1]}
          castShadow={!isMobile}
        />
        <mesh
          geometry={sideWallGeo}
          material={solidMat}
          position={[HOUSE.width / 2, wallY, 0]}
          scale={[1, Math.max(0.001, wallScaleY), 1]}
          castShadow={!isMobile}
        />

        {/* Floor slab */}
        <mesh
          geometry={floorGeo}
          material={solidMat}
          position={[0, 0.04, 0]}
          scale={[1, Math.max(0.2, slabH || riseWalls), 1]}
          receiveShadow={!isMobile}
        />
      </group>

      {/* Windows */}
      <group visible={windowsH > 0.05 || (riseWalls > 0.7 && progress < 0.62)}>
        {[
          [-2.2, 1.55, HOUSE.depth / 2 + 0.05],
          [2.2, 1.55, HOUSE.depth / 2 + 0.05],
          [-2.2, 1.55, -HOUSE.depth / 2 - 0.05],
          [2.2, 1.55, -HOUSE.depth / 2 - 0.05],
        ].map((pos, i) => (
          <mesh
            key={`win-${i}`}
            position={pos as [number, number, number]}
            scale={[
              1,
              Math.max(0.001, progress > 0.7 ? windowsH : riseWalls),
              1,
            ]}
          >
            <planeGeometry args={[HOUSE.windowW, HOUSE.windowH]} />
            <meshStandardMaterial
              color="#9ec4d4"
              transparent
              opacity={0.4 * Math.max(windowsH, riseWalls)}
              roughness={0.2}
              metalness={0.15}
            />
          </mesh>
        ))}
      </group>

      {/* Door leaf */}
      <group position={[-HOUSE.doorWidth / 2, 0, HOUSE.depth / 2 + 0.02]}>
        <mesh
          ref={doorRef}
          position={[HOUSE.doorWidth / 2, HOUSE.doorHeight / 2, 0]}
          castShadow={!isMobile}
          visible={wallScaleY > 0.5}
        >
          <boxGeometry args={[HOUSE.doorWidth, HOUSE.doorHeight, 0.08]} />
          <meshStandardMaterial
            color="#5c4a38"
            roughness={0.7}
            metalness={0.05}
          />
        </mesh>
      </group>

      {/* Roof */}
      <mesh
        geometry={roofGeo}
        material={solidMat}
        position={[0, HOUSE.wallHeight, 0]}
        scale={[1, Math.max(0.001, roofScaleY), 1]}
        visible={roofScaleY > 0.01}
        castShadow={!isMobile}
      />

      {/* Scaffolding (secondary) */}
      {!isMobile && phases.scaffoldingOpacity > 0.01 && (
        <Scaffolding opacity={phases.scaffoldingOpacity} />
      )}
    </group>
  );
}

function DoorWire({ opacity }: { opacity: number }) {
  const geometry = useMemo(() => {
    const hw = HOUSE.doorWidth / 2;
    const h = HOUSE.doorHeight;
    const pts = [
      new THREE.Vector3(-hw, 0, 0),
      new THREE.Vector3(hw, 0, 0),
      new THREE.Vector3(hw, h, 0),
      new THREE.Vector3(-hw, h, 0),
      new THREE.Vector3(-hw, 0, 0),
    ];
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, []);

  const material = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: "#e8e2d6",
        transparent: true,
        opacity: 1,
      }),
    [],
  );

  const line = useMemo(() => new THREE.Line(geometry, material), [geometry, material]);

  useFrame(() => {
    material.opacity = opacity;
  });

  return <primitive object={line} position={[0, 0, HOUSE.depth / 2 + 0.02]} />;
}

function Scaffolding({ opacity }: { opacity: number }) {
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#c4a35a",
        transparent: true,
        opacity,
        roughness: 0.8,
      }),
    [opacity],
  );

  useFrame(() => {
    mat.opacity = opacity;
  });

  const poles: [number, number, number][] = [];
  for (let x = -4.2; x <= 4.2; x += 2.1) {
    poles.push([x, 1.5, 3.4], [x, 1.5, -3.4]);
  }

  return (
    <group>
      {poles.map((p, i) => (
        <mesh key={i} position={p} material={mat}>
          <cylinderGeometry args={[0.04, 0.04, 3, 6]} />
        </mesh>
      ))}
      {[-3.4, 3.4].map((z, i) => (
        <mesh key={`beam-${i}`} position={[0, 2.6, z]} material={mat}>
          <boxGeometry args={[8.4, 0.06, 0.06]} />
        </mesh>
      ))}
    </group>
  );
}

export function DreamPointLight({ intensity }: { intensity: number }) {
  const ref = useRef<THREE.PointLight>(null);
  useFrame(() => {
    if (ref.current) {
      ref.current.intensity = lerp(0, 2.4, intensity);
      const s = 0.04 + intensity * 0.12;
      ref.current.distance = 20;
      // soft pulse
      ref.current.intensity *= 0.92 + Math.sin(performance.now() * 0.0015) * 0.08;
    }
  });
  return (
    <group>
      <pointLight ref={ref} position={[0, 1.2, 0]} color="#f0e6d2" />
      <mesh position={[0, 1.2, 0]} scale={0.04 + intensity * 0.1}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshBasicMaterial color="#f5efe4" transparent opacity={intensity} />
      </mesh>
    </group>
  );
}
