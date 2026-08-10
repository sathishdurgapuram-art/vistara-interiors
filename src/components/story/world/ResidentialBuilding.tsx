"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { constructionStage, type StoryPhases } from "@/lib/animations/phases";
import { clamp } from "@/lib/animations/math";
import { envPalette } from "@/lib/story/envPalette";
import { storyWindows } from "@/lib/story/config";

/**
 * Shared residential footprint — used by land plot, interiors placeholder, etc.
 * G+2 modern Indian residential proportions (ground + two upper floors).
 */
export const HOUSE = {
  width: 10,
  depth: 7.6,
  /** Ground-floor wall height (InteriorShell / door entry still use this) */
  wallHeight: 3.1,
  wallThickness: 0.2,
  roofHeight: 0.45,
  doorWidth: 1.25,
  doorHeight: 2.35,
  windowW: 1.35,
  windowH: 1.25,
  floors: 3,
  floorHeight: 3.1,
  slabThickness: 0.22,
  column: 0.32,
  totalHeight: 3.1 * 3 + 0.45,
} as const;

const C = envPalette.construction;

type Flags = { isMobile: boolean; reducedMotion: boolean };

type Props = {
  phasesRef: React.MutableRefObject<StoryPhases>;
  progressRef: React.MutableRefObject<number>;
  flagsRef: React.MutableRefObject<Flags>;
};

function amount(stage: number, start: number, end: number) {
  return clamp((stage - start) / Math.max(0.001, end - start));
}

function growFromGround(
  obj: THREE.Object3D | null,
  fullHeight: number,
  t: number,
  baseY = 0,
) {
  if (!obj) return;
  const s = Math.max(0.001, t);
  obj.visible = t > 0.01;
  obj.scale.y = s;
  obj.position.y = baseY + (fullHeight * s) / 2;
}

type GeoBag = {
  footing: THREE.BoxGeometry;
  groundSlab: THREE.BoxGeometry;
  floorSlab: THREE.BoxGeometry;
  columnGeo: THREE.BoxGeometry;
  beamX: THREE.BoxGeometry;
  beamZ: THREE.BoxGeometry;
  wallFront: THREE.BoxGeometry;
  wallSide: THREE.BoxGeometry;
  frontSide: THREE.BoxGeometry;
  lintel: THREE.BoxGeometry;
  roofSlab: THREE.BoxGeometry;
  parapet: THREE.BoxGeometry;
  parapetSide: THREE.BoxGeometry;
  balconySlab: THREE.BoxGeometry;
  canopy: THREE.BoxGeometry;
};

function FloorColumns({
  groupRef,
  colXZ,
  columnGeo,
  material,
  floorHeight,
}: {
  groupRef: React.RefObject<THREE.Group | null>;
  colXZ: [number, number][];
  columnGeo: THREE.BoxGeometry;
  material: THREE.MeshStandardMaterial;
  floorHeight: number;
}) {
  return (
    <group ref={groupRef}>
      {colXZ.map(([x, z], i) => (
        <mesh
          key={`c-${i}`}
          geometry={columnGeo}
          material={material}
          position={[x, floorHeight / 2, z]}
        />
      ))}
    </group>
  );
}

function FloorBeams({
  groupRef,
  geos,
  material,
  width,
  frontZ,
  backZ,
}: {
  groupRef: React.RefObject<THREE.Group | null>;
  geos: GeoBag;
  material: THREE.MeshStandardMaterial;
  width: number;
  frontZ: number;
  backZ: number;
}) {
  return (
    <group ref={groupRef}>
      <mesh geometry={geos.beamX} material={material} position={[0, 0, frontZ - 0.35]} />
      <mesh geometry={geos.beamX} material={material} position={[0, 0, backZ + 0.35]} />
      <mesh
        geometry={geos.beamZ}
        material={material}
        position={[-width / 2 + 0.45, 0, 0]}
      />
      <mesh
        geometry={geos.beamZ}
        material={material}
        position={[width / 2 - 0.45, 0, 0]}
      />
      <mesh geometry={geos.beamX} material={material} position={[0, 0, 0]} />
      <mesh geometry={geos.beamZ} material={material} position={[0, 0, 0]} />
    </group>
  );
}

function FloorWalls({
  groupRef,
  geos,
  material,
  withDoor,
  leftPanelX,
  rightPanelX,
  frontZ,
  backZ,
  width,
  floorHeight,
}: {
  groupRef: React.RefObject<THREE.Group | null>;
  geos: GeoBag;
  material: THREE.MeshStandardMaterial;
  withDoor?: boolean;
  leftPanelX: number;
  rightPanelX: number;
  frontZ: number;
  backZ: number;
  width: number;
  floorHeight: number;
}) {
  const midY = (floorHeight - 0.05) / 2;
  return (
    <group ref={groupRef}>
      {withDoor ? (
        <>
          <mesh
            geometry={geos.frontSide}
            material={material}
            position={[leftPanelX, midY, frontZ]}
          />
          <mesh
            geometry={geos.frontSide}
            material={material}
            position={[rightPanelX, midY, frontZ]}
          />
          <mesh
            geometry={geos.lintel}
            material={material}
            position={[
              0,
              HOUSE.doorHeight + (floorHeight - HOUSE.doorHeight - 0.05) / 2,
              frontZ,
            ]}
          />
        </>
      ) : (
        <mesh
          geometry={geos.wallFront}
          material={material}
          position={[0, midY, frontZ]}
        />
      )}
      <mesh
        geometry={geos.wallFront}
        material={material}
        position={[0, midY, backZ]}
      />
      <mesh
        geometry={geos.wallSide}
        material={material}
        position={[-width / 2, midY, 0]}
      />
      <mesh
        geometry={geos.wallSide}
        material={material}
        position={[width / 2, midY, 0]}
      />
    </group>
  );
}

function WindowPane({
  position,
  rotation = [0, 0, 0],
  w = HOUSE.windowW,
  h = HOUSE.windowH,
  frameMat,
  glassMat,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  w?: number;
  h?: number;
  frameMat: THREE.MeshStandardMaterial;
  glassMat: THREE.MeshStandardMaterial;
}) {
  return (
    <group position={position} rotation={rotation}>
      <mesh material={frameMat}>
        <boxGeometry args={[w + 0.08, h + 0.08, 0.06]} />
      </mesh>
      <mesh material={glassMat} position={[0, 0, 0.02]}>
        <planeGeometry args={[w, h]} />
      </mesh>
    </group>
  );
}

/**
 * Progressive G+2 residential building for the construction chapter.
 * Driven by constructionStage(progress) — foundation → structure → floors → finishes.
 */
export function ResidentialBuilding({
  phasesRef,
  progressRef,
  flagsRef,
}: Props) {
  const root = useRef<THREE.Group>(null);
  const foundationRef = useRef<THREE.Group>(null);
  const gfColsRef = useRef<THREE.Group>(null);
  const gfBeamsRef = useRef<THREE.Group>(null);
  const gfWallsRef = useRef<THREE.Group>(null);
  const f1SlabRef = useRef<THREE.Group>(null);
  const f1ColsRef = useRef<THREE.Group>(null);
  const f1BeamsRef = useRef<THREE.Group>(null);
  const f1WallsRef = useRef<THREE.Group>(null);
  const f2SlabRef = useRef<THREE.Group>(null);
  const f2ColsRef = useRef<THREE.Group>(null);
  const f2BeamsRef = useRef<THREE.Group>(null);
  const f2WallsRef = useRef<THREE.Group>(null);
  const roofRef = useRef<THREE.Group>(null);
  const finishesRef = useRef<THREE.Group>(null);
  const doorRef = useRef<THREE.Mesh>(null);
  const doorGroup = useRef<THREE.Group>(null);
  const balconyRef = useRef<THREE.Group>(null);

  const W = HOUSE.width;
  const D = HOUSE.depth;
  const H = HOUSE.floorHeight;
  const T = HOUSE.slabThickness;
  const col = HOUSE.column;
  const wt = HOUSE.wallThickness;

  const mats = useMemo(() => {
    const mk = (
      color: string,
      roughness: number,
      metalness = 0.02,
      opts: Partial<THREE.MeshStandardMaterialParameters> = {},
    ) => {
      const m = new THREE.MeshStandardMaterial({
        color: new THREE.Color(color),
        roughness,
        metalness,
        transparent: true,
        opacity: 1,
        ...opts,
      });
      m.userData.baseOpacity = opts.opacity ?? 1;
      return m;
    };
    return {
      foundation: mk(C.concreteDark, 0.96),
      slab: mk(C.concrete, 0.94),
      column: mk(C.concreteLight, 0.9, 0.04),
      beam: mk(C.concrete, 0.92, 0.03),
      brick: mk(C.brick, 0.95),
      plaster: mk(C.plaster, 0.88),
      plasterWarm: mk(C.plasterWarm, 0.86),
      wood: mk(C.wood, 0.78, 0.05),
      glass: mk(C.glass, 0.18, 0.35, { transparent: true, opacity: 0.45 }),
      frame: mk(C.frame, 0.7, 0.2),
      rail: mk(C.balconyRail, 0.55, 0.35),
      parapet: mk(C.parapet, 0.9),
      rebar: mk(C.rebar, 0.55, 0.45),
    };
  }, []);

  const geos = useMemo(() => {
    const footing = new THREE.BoxGeometry(W + 1.1, 0.45, D + 1.1);
    const groundSlab = new THREE.BoxGeometry(W + 0.35, T, D + 0.35);
    const floorSlab = new THREE.BoxGeometry(W + 0.25, T, D + 0.25);
    const columnGeo = new THREE.BoxGeometry(col, H, col);
    const beamX = new THREE.BoxGeometry(W - col, 0.28, 0.28);
    const beamZ = new THREE.BoxGeometry(0.28, 0.28, D - col);
    const wallFront = new THREE.BoxGeometry(W, H - 0.05, wt);
    const wallSide = new THREE.BoxGeometry(wt, H - 0.05, D);
    const doorPanelW = (W - HOUSE.doorWidth) / 2;
    const frontSide = new THREE.BoxGeometry(doorPanelW, H - 0.05, wt);
    const lintel = new THREE.BoxGeometry(
      HOUSE.doorWidth,
      H - HOUSE.doorHeight - 0.05,
      wt,
    );
    const roofSlab = new THREE.BoxGeometry(W + 0.4, T * 0.9, D + 0.4);
    const parapet = new THREE.BoxGeometry(W + 0.5, 0.55, 0.16);
    const parapetSide = new THREE.BoxGeometry(0.16, 0.55, D + 0.5);
    const balconySlab = new THREE.BoxGeometry(4.2, 0.14, 1.35);
    const canopy = new THREE.BoxGeometry(2.4, 0.1, 1.1);
    return {
      footing,
      groundSlab,
      floorSlab,
      columnGeo,
      beamX,
      beamZ,
      wallFront,
      wallSide,
      frontSide,
      lintel,
      roofSlab,
      parapet,
      parapetSide,
      balconySlab,
      canopy,
    };
  }, [W, D, H, T, col, wt]);

  // 3×3 structural grid
  const colXZ = useMemo(() => {
    const xs = [-W / 2 + 0.45, 0, W / 2 - 0.45];
    const zs = [-D / 2 + 0.45, 0, D / 2 - 0.45];
    const pts: [number, number][] = [];
    xs.forEach((x) => zs.forEach((z) => pts.push([x, z])));
    return pts;
  }, [W, D]);

  useFrame(() => {
    const progress = progressRef.current;
    const phases = phasesRef.current;
    const isMobile = flagsRef.current.isMobile;
    const stage = constructionStage(progress);
    const inConstruction = progress >= storyWindows.construction.start - 0.01;
    const completed = progress >= storyWindows.completed.start;
    const interior = phases.enterInterior;

    // Stay visible through construction + completed; soft fade only deep inside interiors
    const buildOpacity = clamp(
      (inConstruction || completed ? 1 : 0) *
        (1 - interior * 0.75) *
        Math.max(0.15, phases.solidOpacity, stage > 0.02 ? 1 : 0),
    );

    if (root.current) {
      root.current.visible = buildOpacity > 0.02 && (stage > 0.005 || completed);
    }

    // --- Stage curves ---
    const foundation = amount(stage, 0.0, 0.12);
    const gfCols = amount(stage, 0.1, 0.26);
    const gfBeams = amount(stage, 0.18, 0.3);
    const gfWalls = amount(stage, 0.24, 0.4);
    const f1Slab = amount(stage, 0.36, 0.46);
    const f1Cols = amount(stage, 0.42, 0.54);
    const f1Beams = amount(stage, 0.48, 0.58);
    const f1Walls = amount(stage, 0.52, 0.64);
    const f2Slab = amount(stage, 0.6, 0.7);
    const f2Cols = amount(stage, 0.66, 0.76);
    const f2Beams = amount(stage, 0.7, 0.8);
    const f2Walls = amount(stage, 0.74, 0.86);
    const roof = amount(stage, 0.8, 0.9);
    const finishes = amount(stage, 0.84, 1.0);
    // Completed chapter keeps finished shell fully up
    const fin = completed ? 1 : finishes;
    const r = completed ? 1 : roof;
    const force = completed ? 1 : 0;

    const applyFloorCols = (
      group: THREE.Group | null,
      t: number,
      baseY: number,
    ) => {
      if (!group) return;
      const a = Math.max(t, force);
      group.visible = a > 0.01;
      group.children.forEach((child) => {
        growFromGround(child, H, a, baseY);
      });
    };

    // Foundation + ground slab
    if (foundationRef.current) {
      const a = Math.max(foundation, force);
      foundationRef.current.visible = a > 0.01;
      const footing = foundationRef.current.children[0];
      const slab = foundationRef.current.children[1];
      if (footing) {
        footing.scale.y = Math.max(0.001, a);
        footing.position.y = -0.22 + a * 0.08;
      }
      if (slab) {
        const s = Math.max(0.001, amount(stage, 0.04, 0.14) || force);
        slab.scale.set(s > 0.01 ? 1 : 0.001, Math.max(0.001, s), s > 0.01 ? 1 : 0.001);
        slab.visible = s > 0.01;
      }
    }

    applyFloorCols(gfColsRef.current, gfCols, 0.05);
    if (gfBeamsRef.current) {
      const a = Math.max(gfBeams, force);
      gfBeamsRef.current.visible = a > 0.02;
      gfBeamsRef.current.position.y = H;
      gfBeamsRef.current.scale.set(Math.max(0.001, a), 1, Math.max(0.001, a));
    }
    if (gfWallsRef.current) {
      const a = Math.max(gfWalls, force);
      gfWallsRef.current.visible = a > 0.01;
      const kids = gfWallsRef.current.children;
      kids.forEach((child, i) => {
        // withDoor layout: left, right, lintel, back, leftSide, rightSide
        if (i === 2) {
          const lintelH = H - HOUSE.doorHeight - 0.05;
          const lintelReveal = clamp(
            (a * (H - 0.05) - HOUSE.doorHeight) / Math.max(0.001, lintelH),
          );
          child.visible = lintelReveal > 0.02;
          child.scale.y = Math.max(0.001, lintelReveal);
          child.position.y =
            HOUSE.doorHeight + (lintelH * Math.max(0.001, lintelReveal)) / 2;
        } else {
          growFromGround(child, H - 0.05, a, 0.08);
        }
      });
    }

    // First floor
    if (f1SlabRef.current) {
      const a = Math.max(f1Slab, force);
      f1SlabRef.current.visible = a > 0.01;
      f1SlabRef.current.scale.set(1, Math.max(0.001, a), 1);
      f1SlabRef.current.position.y = H + T / 2;
    }
    applyFloorCols(f1ColsRef.current, f1Cols, H + T);
    if (f1BeamsRef.current) {
      const a = Math.max(f1Beams, force);
      f1BeamsRef.current.visible = a > 0.02;
      f1BeamsRef.current.position.y = H * 2 + T;
      f1BeamsRef.current.scale.set(Math.max(0.001, a), 1, Math.max(0.001, a));
    }
    if (f1WallsRef.current) {
      const a = Math.max(f1Walls, force);
      f1WallsRef.current.visible = a > 0.01;
      f1WallsRef.current.children.forEach((child) => {
        growFromGround(child, H - 0.05, a, H + T + 0.05);
      });
    }

    // Second floor (G+2)
    if (f2SlabRef.current) {
      const a = Math.max(f2Slab, force);
      f2SlabRef.current.visible = a > 0.01;
      f2SlabRef.current.scale.set(1, Math.max(0.001, a), 1);
      f2SlabRef.current.position.y = H * 2 + T + T / 2;
    }
    applyFloorCols(f2ColsRef.current, f2Cols, H * 2 + T * 2);
    if (f2BeamsRef.current) {
      const a = Math.max(f2Beams, force);
      f2BeamsRef.current.visible = a > 0.02;
      f2BeamsRef.current.position.y = H * 3 + T * 2;
      f2BeamsRef.current.scale.set(Math.max(0.001, a), 1, Math.max(0.001, a));
    }
    if (f2WallsRef.current) {
      const a = Math.max(f2Walls, force);
      f2WallsRef.current.visible = a > 0.01;
      f2WallsRef.current.children.forEach((child) => {
        growFromGround(child, H - 0.05, a, H * 2 + T * 2 + 0.05);
      });
    }

    // Roof slab + parapet
    if (roofRef.current) {
      const a = Math.max(r, force);
      roofRef.current.visible = a > 0.01;
      roofRef.current.scale.set(1, Math.max(0.001, a), 1);
      roofRef.current.position.y = H * 3 + T * 2;
    }

    // Exterior finishes: windows, door, balcony, canopy
    if (finishesRef.current) {
      const a = Math.max(fin, force);
      finishesRef.current.visible = a > 0.05;
    }
    if (balconyRef.current) {
      const a = Math.max(amount(stage, 0.58, 0.72), force) * Math.max(fin, 0.35);
      balconyRef.current.visible = a > 0.05;
      const s = Math.max(0.001, clamp(a));
      balconyRef.current.scale.set(s, Math.max(0.001, clamp(fin || force || a)), s);
    }
    if (doorGroup.current) {
      doorGroup.current.visible = Math.max(gfWalls, force) > 0.55;
    }
    if (doorRef.current) {
      doorRef.current.rotation.y = -phases.doorOpen * (Math.PI * 0.72);
    }

    // Shared materials — single opacity pass (avoid per-group fights)
    const shellOpacity = Math.max(0.08, buildOpacity);
    const finishMul = Math.max(0.2, Math.max(fin, force));
    (Object.keys(mats) as (keyof typeof mats)[]).forEach((key) => {
      const mat = mats[key];
      const base = (mat.userData.baseOpacity as number | undefined) ?? 1;
      const isFinish =
        key === "glass" ||
        key === "frame" ||
        key === "wood" ||
        key === "rail";
      mat.opacity = shellOpacity * base * (isFinish ? finishMul : 1);
      mat.depthWrite = mat.opacity > 0.85;
    });

    // Cast shadows only when substantial and not mobile
    if (root.current) {
      root.current.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.castShadow = !isMobile && stage > 0.2;
          mesh.receiveShadow = true;
        }
      });
    }
  });

  const doorPanelW = (W - HOUSE.doorWidth) / 2;
  const leftPanelX = -W / 2 + doorPanelW / 2;
  const rightPanelX = W / 2 - doorPanelW / 2;
  const frontZ = D / 2;
  const backZ = -D / 2;

  return (
    <group ref={root}>
      {/* Stage 1 — foundation + ground slab */}
      <group ref={foundationRef}>
        <mesh
          geometry={geos.footing}
          material={mats.foundation}
          position={[0, -0.18, 0]}
        />
        <mesh
          geometry={geos.groundSlab}
          material={mats.slab}
          position={[0, T / 2, 0]}
        />
        {[
          [-W / 2 + 0.8, 0.02, -D / 2 + 0.8],
          [W / 2 - 0.8, 0.02, -D / 2 + 0.8],
          [-W / 2 + 0.8, 0.02, D / 2 - 0.8],
          [W / 2 - 0.8, 0.02, D / 2 - 0.8],
        ].map((p, i) => (
          <mesh
            key={`rb-${i}`}
            position={p as [number, number, number]}
            material={mats.rebar}
          >
            <cylinderGeometry args={[0.03, 0.03, 0.55, 5]} />
          </mesh>
        ))}
      </group>

      {/* Stage 2 — ground floor structure + walls */}
      <FloorColumns
        groupRef={gfColsRef}
        colXZ={colXZ}
        columnGeo={geos.columnGeo}
        material={mats.column}
        floorHeight={H}
      />
      <FloorBeams
        groupRef={gfBeamsRef}
        geos={geos}
        material={mats.beam}
        width={W}
        frontZ={frontZ}
        backZ={backZ}
      />
      <FloorWalls
        groupRef={gfWallsRef}
        geos={geos}
        material={mats.brick}
        withDoor
        leftPanelX={leftPanelX}
        rightPanelX={rightPanelX}
        frontZ={frontZ}
        backZ={backZ}
        width={W}
        floorHeight={H}
      />

      {/* Stage 3 — first floor */}
      <group ref={f1SlabRef}>
        <mesh geometry={geos.floorSlab} material={mats.slab} />
      </group>
      <FloorColumns
        groupRef={f1ColsRef}
        colXZ={colXZ}
        columnGeo={geos.columnGeo}
        material={mats.column}
        floorHeight={H}
      />
      <FloorBeams
        groupRef={f1BeamsRef}
        geos={geos}
        material={mats.beam}
        width={W}
        frontZ={frontZ}
        backZ={backZ}
      />
      <FloorWalls
        groupRef={f1WallsRef}
        geos={geos}
        material={mats.plaster}
        leftPanelX={leftPanelX}
        rightPanelX={rightPanelX}
        frontZ={frontZ}
        backZ={backZ}
        width={W}
        floorHeight={H}
      />

      {/* Stage 4 — second floor + roof */}
      <group ref={f2SlabRef}>
        <mesh geometry={geos.floorSlab} material={mats.slab} />
      </group>
      <FloorColumns
        groupRef={f2ColsRef}
        colXZ={colXZ}
        columnGeo={geos.columnGeo}
        material={mats.column}
        floorHeight={H}
      />
      <FloorBeams
        groupRef={f2BeamsRef}
        geos={geos}
        material={mats.beam}
        width={W}
        frontZ={frontZ}
        backZ={backZ}
      />
      <FloorWalls
        groupRef={f2WallsRef}
        geos={geos}
        material={mats.plasterWarm}
        leftPanelX={leftPanelX}
        rightPanelX={rightPanelX}
        frontZ={frontZ}
        backZ={backZ}
        width={W}
        floorHeight={H}
      />

      <group ref={roofRef}>
        <mesh geometry={geos.roofSlab} material={mats.slab} position={[0, T / 2, 0]} />
        <mesh
          geometry={geos.parapet}
          material={mats.parapet}
          position={[0, 0.35, frontZ + 0.05]}
        />
        <mesh
          geometry={geos.parapet}
          material={mats.parapet}
          position={[0, 0.35, backZ - 0.05]}
        />
        <mesh
          geometry={geos.parapetSide}
          material={mats.parapet}
          position={[-W / 2 - 0.05, 0.35, 0]}
        />
        <mesh
          geometry={geos.parapetSide}
          material={mats.parapet}
          position={[W / 2 + 0.05, 0.35, 0]}
        />
      </group>

      {/* Stage 5 — exterior finishes */}
      <group ref={finishesRef}>
        <mesh
          geometry={geos.canopy}
          material={mats.plaster}
          position={[0, HOUSE.doorHeight + 0.15, frontZ + 0.45]}
        />

        <group
          ref={doorGroup}
          position={[-HOUSE.doorWidth / 2, 0.05, frontZ + 0.03]}
        >
          <mesh
            ref={doorRef}
            position={[HOUSE.doorWidth / 2, HOUSE.doorHeight / 2, 0]}
            material={mats.wood}
          >
            <boxGeometry args={[HOUSE.doorWidth, HOUSE.doorHeight, 0.08]} />
          </mesh>
        </group>

        <WindowPane
          position={[-2.85, 1.55, frontZ + 0.06]}
          frameMat={mats.frame}
          glassMat={mats.glass}
        />
        <WindowPane
          position={[2.85, 1.55, frontZ + 0.06]}
          frameMat={mats.frame}
          glassMat={mats.glass}
        />
        <WindowPane
          position={[-2.4, 1.55, backZ - 0.06]}
          rotation={[0, Math.PI, 0]}
          frameMat={mats.frame}
          glassMat={mats.glass}
        />
        <WindowPane
          position={[2.4, 1.55, backZ - 0.06]}
          rotation={[0, Math.PI, 0]}
          frameMat={mats.frame}
          glassMat={mats.glass}
        />
        <WindowPane
          position={[-W / 2 - 0.06, 1.55, -1.6]}
          rotation={[0, -Math.PI / 2, 0]}
          frameMat={mats.frame}
          glassMat={mats.glass}
        />
        <WindowPane
          position={[W / 2 + 0.06, 1.55, 1.6]}
          rotation={[0, Math.PI / 2, 0]}
          frameMat={mats.frame}
          glassMat={mats.glass}
        />

        <WindowPane
          position={[-2.85, H + T + 1.55, frontZ + 0.06]}
          w={1.5}
          h={1.35}
          frameMat={mats.frame}
          glassMat={mats.glass}
        />
        <WindowPane
          position={[2.85, H + T + 1.55, frontZ + 0.06]}
          w={1.5}
          h={1.35}
          frameMat={mats.frame}
          glassMat={mats.glass}
        />
        <WindowPane
          position={[-2.4, H + T + 1.55, backZ - 0.06]}
          rotation={[0, Math.PI, 0]}
          frameMat={mats.frame}
          glassMat={mats.glass}
        />
        <WindowPane
          position={[2.4, H + T + 1.55, backZ - 0.06]}
          rotation={[0, Math.PI, 0]}
          frameMat={mats.frame}
          glassMat={mats.glass}
        />

        <WindowPane
          position={[-2.6, H * 2 + T * 2 + 1.5, frontZ + 0.06]}
          frameMat={mats.frame}
          glassMat={mats.glass}
        />
        <WindowPane
          position={[2.6, H * 2 + T * 2 + 1.5, frontZ + 0.06]}
          frameMat={mats.frame}
          glassMat={mats.glass}
        />
        <WindowPane
          position={[0, H * 2 + T * 2 + 1.5, backZ - 0.06]}
          rotation={[0, Math.PI, 0]}
          w={2.2}
          frameMat={mats.frame}
          glassMat={mats.glass}
        />

        <group ref={balconyRef} position={[0, H + T + 0.05, frontZ + 0.7]}>
          <mesh geometry={geos.balconySlab} material={mats.slab} />
          {[-1.8, -0.6, 0.6, 1.8].map((x, i) => (
            <mesh key={`rail-${i}`} position={[x, 0.45, 0.55]} material={mats.rail}>
              <boxGeometry args={[0.05, 0.85, 0.05]} />
            </mesh>
          ))}
          <mesh position={[0, 0.85, 0.55]} material={mats.rail}>
            <boxGeometry args={[4.0, 0.05, 0.05]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
