"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { constructionStage, type StoryPhases } from "@/lib/animations/phases";
import { clamp, lerp } from "@/lib/animations/math";
import { storyWindows } from "@/lib/story/config";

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

type Flags = { isMobile: boolean; reducedMotion: boolean };

type Props = {
  phasesRef: React.MutableRefObject<StoryPhases>;
  progressRef: React.MutableRefObject<number>;
  flagsRef: React.MutableRefObject<Flags>;
};

function useEdges(geometry: THREE.BufferGeometry) {
  return useMemo(() => new THREE.EdgesGeometry(geometry, 20), [geometry]);
}

function growFromGround(
  obj: THREE.Object3D | null,
  fullHeight: number,
  amount: number,
  baseY = 0,
) {
  if (!obj) return;
  const t = Math.max(0.001, amount);
  obj.scale.y = t;
  obj.position.y = baseY + (fullHeight * t) / 2;
}

export function ProceduralHouse({ phasesRef, progressRef, flagsRef }: Props) {
  const doorRef = useRef<THREE.Mesh>(null);
  const wireGroup = useRef<THREE.Group>(null);
  const wireFloor = useRef<THREE.LineSegments>(null);
  const wireFront = useRef<THREE.LineSegments>(null);
  const wireBack = useRef<THREE.LineSegments>(null);
  const wireLeft = useRef<THREE.LineSegments>(null);
  const wireRight = useRef<THREE.LineSegments>(null);
  const wireRoof = useRef<THREE.LineSegments>(null);
  const foundationRef = useRef<THREE.Mesh>(null);
  const columnsRef = useRef<THREE.Group>(null);
  const wallsRef = useRef<THREE.Group>(null);
  const frontWallRef = useRef<THREE.Group>(null);
  const windowsRef = useRef<THREE.Group>(null);
  const roofRef = useRef<THREE.Mesh>(null);
  const scaffoldRef = useRef<THREE.Group>(null);
  const doorGroup = useRef<THREE.Group>(null);

  const sidePanelWidth = (HOUSE.width - HOUSE.doorWidth) / 2;
  const lintelHeight = HOUSE.wallHeight - HOUSE.doorHeight;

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
  const frontSideGeo = useMemo(
    () =>
      new THREE.BoxGeometry(sidePanelWidth, HOUSE.wallHeight, HOUSE.wallThickness),
    [sidePanelWidth],
  );
  const lintelGeo = useMemo(
    () =>
      new THREE.BoxGeometry(HOUSE.doorWidth, lintelHeight, HOUSE.wallThickness),
    [lintelHeight],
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
        side: THREE.DoubleSide,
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

  const columnPositions: [number, number, number][] = [
    [-HOUSE.width / 2 + 0.3, 0, -HOUSE.depth / 2 + 0.3],
    [HOUSE.width / 2 - 0.3, 0, -HOUSE.depth / 2 + 0.3],
    [-HOUSE.width / 2 + 0.3, 0, HOUSE.depth / 2 - 0.3],
    [HOUSE.width / 2 - 0.3, 0, HOUSE.depth / 2 - 0.3],
    [0, 0, -HOUSE.depth / 2 + 0.3],
    [0, 0, HOUSE.depth / 2 - 0.3],
  ];

  useFrame(() => {
    const phases = phasesRef.current;
    const progress = progressRef.current;
    const isMobile = flagsRef.current.isMobile;
    const stage = constructionStage(progress);

    wireMat.opacity = phases.wireframeOpacity;
    solidMat.opacity = Math.max(0.05, phases.solidOpacity);

    if (wireGroup.current) {
      wireGroup.current.visible = phases.wireframeOpacity > 0.01;
    }

    // Dream sketch: grow walls upward from the ground (floor stays put)
    const draw = phases.dreamDraw;
    if (wireFloor.current) {
      wireFloor.current.scale.set(1, 1, 1);
      wireFloor.current.position.y = 0.04;
    }
    growFromGround(wireFront.current, HOUSE.wallHeight, draw);
    growFromGround(wireBack.current, HOUSE.wallHeight, draw);
    growFromGround(wireLeft.current, HOUSE.wallHeight, draw);
    growFromGround(wireRight.current, HOUSE.wallHeight, draw);
    if (wireRoof.current) {
      const roofT = Math.max(0.001, clamp((draw - 0.55) / 0.45));
      wireRoof.current.scale.y = roofT;
      wireRoof.current.position.y = HOUSE.wallHeight * Math.max(draw, 0.01);
    }

    if (doorRef.current) {
      doorRef.current.rotation.y = -phases.doorOpen * (Math.PI * 0.72);
    }

    const foundationH = clamp(stage / 0.2);
    const columnsH = clamp((stage - 0.15) / 0.25);
    const wallsH = clamp((stage - 0.35) / 0.3);
    const slabH = clamp((stage - 0.5) / 0.2);
    const windowsH = clamp((stage - 0.7) / 0.2);
    const finishH = clamp((stage - 0.85) / 0.15);

    const riseWalls = phases.wallRise;
    const riseRoof = phases.roofForm;
    const showConstruction = progress >= storyWindows.construction.start;
    const wallScaleY = showConstruction
      ? Math.max(riseWalls * 0.15, wallsH)
      : riseWalls;
    const roofScaleY = showConstruction
      ? Math.max(riseRoof * 0.1, finishH)
      : riseRoof;

    if (foundationRef.current) {
      foundationRef.current.visible =
        progress >= storyWindows.construction.start && foundationH > 0.01;
      foundationRef.current.scale.y = Math.max(0.001, foundationH);
      foundationRef.current.position.y = -0.15 + foundationH * 0.1;
      foundationRef.current.castShadow = !isMobile;
    }

    if (columnsRef.current) {
      columnsRef.current.visible =
        progress >= storyWindows.construction.start + 0.02 && columnsH > 0.01;
      columnsRef.current.children.forEach((child) => {
        child.scale.y = Math.max(0.001, columnsH);
        child.position.y = (HOUSE.wallHeight * Math.max(0.001, columnsH)) / 2;
      });
    }

    if (wallsRef.current) {
      wallsRef.current.visible = wallScaleY > 0.01;
      // children: back, left, right, floor (front is separate with door gap)
      wallsRef.current.children.forEach((child, i) => {
        if (i < 3) {
          growFromGround(child, HOUSE.wallHeight, wallScaleY);
        } else {
          child.scale.y = Math.max(0.2, slabH || riseWalls);
          child.position.y = 0.04;
        }
      });
    }

    if (frontWallRef.current) {
      frontWallRef.current.visible = wallScaleY > 0.01;
      const left = frontWallRef.current.children[0];
      const right = frontWallRef.current.children[1];
      const lintel = frontWallRef.current.children[2];
      growFromGround(left, HOUSE.wallHeight, wallScaleY);
      growFromGround(right, HOUSE.wallHeight, wallScaleY);
      if (lintel) {
        const lintelReveal = clamp(
          (wallScaleY * HOUSE.wallHeight - HOUSE.doorHeight) /
            Math.max(0.001, lintelHeight),
        );
        lintel.visible = lintelReveal > 0.02;
        lintel.scale.y = Math.max(0.001, lintelReveal);
        lintel.position.y =
          HOUSE.doorHeight + (lintelHeight * Math.max(0.001, lintelReveal)) / 2;
      }
    }

    if (windowsRef.current) {
      const earlyRise =
        progress < storyWindows.construction.start + 0.08 ? riseWalls : 0;
      const winScale = Math.max(windowsH, earlyRise);
      windowsRef.current.visible = winScale > 0.05;
      windowsRef.current.children.forEach((child) => {
        child.scale.y = Math.max(0.001, winScale);
      });
    }

    if (doorGroup.current) {
      doorGroup.current.visible = wallScaleY > 0.5;
    }

    if (roofRef.current) {
      roofRef.current.visible = roofScaleY > 0.01;
      roofRef.current.scale.y = Math.max(0.001, roofScaleY);
    }

    if (scaffoldRef.current) {
      scaffoldRef.current.visible =
        !isMobile && phases.scaffoldingOpacity > 0.01;
      scaffoldRef.current.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.material && "opacity" in mesh.material) {
          (mesh.material as THREE.MeshStandardMaterial).opacity =
            phases.scaffoldingOpacity;
        }
      });
    }
  });

  const leftPanelX = -HOUSE.width / 2 + sidePanelWidth / 2;
  const rightPanelX = HOUSE.width / 2 - sidePanelWidth / 2;

  return (
    <group>
      <group ref={wireGroup}>
        <lineSegments
          ref={wireFloor}
          geometry={floorEdges}
          material={wireMat}
          position={[0, 0.04, 0]}
        />
        <lineSegments
          ref={wireFront}
          geometry={wallEdges}
          material={wireMat}
          position={[0, HOUSE.wallHeight / 2, HOUSE.depth / 2]}
        />
        <lineSegments
          ref={wireBack}
          geometry={wallEdges}
          material={wireMat}
          position={[0, HOUSE.wallHeight / 2, -HOUSE.depth / 2]}
        />
        <lineSegments
          ref={wireLeft}
          geometry={sideEdges}
          material={wireMat}
          position={[-HOUSE.width / 2, HOUSE.wallHeight / 2, 0]}
        />
        <lineSegments
          ref={wireRight}
          geometry={sideEdges}
          material={wireMat}
          position={[HOUSE.width / 2, HOUSE.wallHeight / 2, 0]}
        />
        <lineSegments
          ref={wireRoof}
          geometry={roofEdges}
          material={wireMat}
          position={[0, HOUSE.wallHeight, 0]}
        />
        <DoorWire material={wireMat} />
      </group>

      <mesh
        ref={foundationRef}
        geometry={foundationGeo}
        material={concreteMat}
        position={[0, -0.15, 0]}
      />

      <group ref={columnsRef}>
        {columnPositions.map((pos, i) => (
          <mesh
            key={`col-${i}`}
            geometry={columnGeo}
            material={concreteMat}
            position={[pos[0], HOUSE.wallHeight / 2, pos[2]]}
          />
        ))}
      </group>

      {/* Front wall with door opening — required for camera entry */}
      <group ref={frontWallRef}>
        <mesh
          geometry={frontSideGeo}
          material={solidMat}
          position={[leftPanelX, HOUSE.wallHeight / 2, HOUSE.depth / 2]}
        />
        <mesh
          geometry={frontSideGeo}
          material={solidMat}
          position={[rightPanelX, HOUSE.wallHeight / 2, HOUSE.depth / 2]}
        />
        <mesh
          geometry={lintelGeo}
          material={solidMat}
          position={[0, HOUSE.doorHeight + lintelHeight / 2, HOUSE.depth / 2]}
        />
      </group>

      <group ref={wallsRef}>
        <mesh
          geometry={wallGeo}
          material={solidMat}
          position={[0, HOUSE.wallHeight / 2, -HOUSE.depth / 2]}
        />
        <mesh
          geometry={sideWallGeo}
          material={solidMat}
          position={[-HOUSE.width / 2, HOUSE.wallHeight / 2, 0]}
        />
        <mesh
          geometry={sideWallGeo}
          material={solidMat}
          position={[HOUSE.width / 2, HOUSE.wallHeight / 2, 0]}
        />
        <mesh geometry={floorGeo} material={solidMat} position={[0, 0.04, 0]} />
      </group>

      <group ref={windowsRef}>
        {[
          [-2.2, 1.55, HOUSE.depth / 2 + 0.05],
          [2.2, 1.55, HOUSE.depth / 2 + 0.05],
          [-2.2, 1.55, -HOUSE.depth / 2 - 0.05],
          [2.2, 1.55, -HOUSE.depth / 2 - 0.05],
        ].map((pos, i) => (
          <mesh key={`win-${i}`} position={pos as [number, number, number]}>
            <planeGeometry args={[HOUSE.windowW, HOUSE.windowH]} />
            <meshStandardMaterial
              color="#9ec4d4"
              transparent
              opacity={0.4}
              roughness={0.2}
              metalness={0.15}
            />
          </mesh>
        ))}
      </group>

      <group
        ref={doorGroup}
        position={[-HOUSE.doorWidth / 2, 0, HOUSE.depth / 2 + 0.02]}
      >
        <mesh
          ref={doorRef}
          position={[HOUSE.doorWidth / 2, HOUSE.doorHeight / 2, 0]}
        >
          <boxGeometry args={[HOUSE.doorWidth, HOUSE.doorHeight, 0.08]} />
          <meshStandardMaterial
            color="#5c4a38"
            roughness={0.7}
            metalness={0.05}
          />
        </mesh>
      </group>

      <mesh
        ref={roofRef}
        geometry={roofGeo}
        material={solidMat}
        position={[0, HOUSE.wallHeight, 0]}
      />

      <group ref={scaffoldRef}>
        <Scaffolding />
      </group>
    </group>
  );
}

function DoorWire({ material }: { material: THREE.LineBasicMaterial }) {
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

  const line = useMemo(
    () => new THREE.Line(geometry, material),
    [geometry, material],
  );
  return <primitive object={line} position={[0, 0, HOUSE.depth / 2 + 0.02]} />;
}

function Scaffolding() {
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#c4a35a",
        transparent: true,
        opacity: 0.8,
        roughness: 0.8,
      }),
    [],
  );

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
