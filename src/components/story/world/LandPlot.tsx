"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { StoryPhases } from "@/lib/animations/phases";
import { HOUSE } from "./ProceduralHouse";
import { LinePrimitive } from "./LinePrimitive";
import { envPalette } from "@/lib/story/envPalette";

type Flags = { isMobile: boolean; reducedMotion: boolean };

type Props = {
  phasesRef: React.MutableRefObject<StoryPhases>;
  flagsRef: React.MutableRefObject<Flags>;
};

const L = envPalette.land;

function createTerrainGeometry(size: number, segments: number) {
  const geo = new THREE.PlaneGeometry(size, size, segments, segments);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cSoil = new THREE.Color(L.soilMid);
  const cGrass = new THREE.Color(L.grassMid);
  const cDry = new THREE.Color(L.dryGrass);
  const cDeep = new THREE.Color(L.grassDeep);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    // Soft undulation — architectural site, not mountains
    const h =
      Math.sin(x * 0.18) * Math.cos(z * 0.14) * 0.22 +
      Math.sin(x * 0.45 + z * 0.3) * 0.08 +
      Math.cos((x + z) * 0.09) * 0.12;
    pos.setY(i, h);

    const n = (Math.sin(x * 0.35) * Math.cos(z * 0.28) + 1) * 0.5;
    const patch = (Math.sin(x * 1.1 + 2.1) * Math.cos(z * 0.9) + 1) * 0.5;
    if (patch > 0.72) tmp.copy(cDry);
    else if (n > 0.55) tmp.copy(cGrass);
    else if (n > 0.35) tmp.copy(cDeep);
    else tmp.copy(cSoil);
    // Slight brightness variation
    tmp.offsetHSL(0, 0, (patch - 0.5) * 0.04);
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

function createPlotGeometry(w: number, d: number, segments = 12) {
  const geo = new THREE.PlaneGeometry(w, d, segments, segments);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const a = new THREE.Color(L.soilLight);
  const b = new THREE.Color(L.grassSun);
  const c = new THREE.Color(L.soilMid);
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const h =
      Math.sin(x * 0.55) * Math.cos(z * 0.5) * 0.04 +
      Math.sin((x + z) * 0.8) * 0.02;
    pos.setY(i, 0.02 + h);
    const t = (Math.sin(x * 0.7) * Math.cos(z * 0.65) + 1) * 0.5;
    tmp.copy(a).lerp(b, t * 0.55).lerp(c, (1 - t) * 0.25);
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

function stdMat(opts: THREE.MeshStandardMaterialParameters) {
  return new THREE.MeshStandardMaterial({
    transparent: true,
    opacity: 1,
    metalness: 0,
    ...opts,
  });
}

/**
 * Premium architectural land / plot presentation.
 * Environmental colors come from envPalette (not UI brand tokens).
 */
export function LandPlot({ phasesRef }: Props) {
  const group = useRef<THREE.Group>(null);
  const terrainRef = useRef<THREE.Mesh>(null);
  const plotRef = useRef<THREE.Mesh>(null);
  const roadRef = useRef<THREE.Mesh>(null);
  const roadEdgeRef = useRef<THREE.Mesh>(null);
  const marker = useRef<THREE.Group>(null);
  const markerStemRef = useRef<THREE.Mesh>(null);
  const markerHeadRef = useRef<THREE.Mesh>(null);
  const postsRef = useRef<THREE.Group>(null);
  const grassRef = useRef<THREE.Group>(null);
  const boundaryLineRef = useRef<THREE.Object3D>(null);

  const terrainGeo = useMemo(() => createTerrainGeometry(52, 36), []);
  const plotGeo = useMemo(
    () => createPlotGeometry(HOUSE.width + 3.2, HOUSE.depth + 3.2, 14),
    [],
  );

  const terrainMat = useMemo(
    () => stdMat({ vertexColors: true, roughness: 0.97 }),
    [],
  );
  const plotMat = useMemo(
    () => stdMat({ vertexColors: true, roughness: 0.94 }),
    [],
  );
  const roadMat = useMemo(
    () => stdMat({ color: new THREE.Color(L.road), roughness: 0.98 }),
    [],
  );
  const roadEdgeMat = useMemo(
    () => stdMat({ color: new THREE.Color(L.roadEdge), roughness: 1 }),
    [],
  );
  const lineMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color(L.boundary),
        transparent: true,
        opacity: 1,
      }),
    [],
  );
  const postMat = useMemo(
    () =>
      stdMat({
        color: new THREE.Color(L.boundaryPost),
        roughness: 0.9,
        metalness: 0.05,
      }),
    [],
  );
  const markerHeadMat = useMemo(
    () =>
      stdMat({
        color: new THREE.Color(L.marker),
        roughness: 0.45,
        metalness: 0.35,
      }),
    [],
  );
  const markerStemMat = useMemo(
    () =>
      stdMat({
        color: new THREE.Color(L.markerStem),
        roughness: 0.85,
        metalness: 0.1,
      }),
    [],
  );
  const grassMat = useMemo(
    () => stdMat({ color: new THREE.Color(L.grassDeep), roughness: 0.95 }),
    [],
  );

  const hw = HOUSE.width / 2 + 1.5;
  const hd = HOUSE.depth / 2 + 1.5;

  const boundary = useMemo(() => {
    const pts = [
      new THREE.Vector3(-hw, 0.06, -hd),
      new THREE.Vector3(hw, 0.06, -hd),
      new THREE.Vector3(hw, 0.06, hd),
      new THREE.Vector3(-hw, 0.06, hd),
      new THREE.Vector3(-hw, 0.06, -hd),
    ];
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, [hw, hd]);

  const cornerPosts: [number, number, number][] = useMemo(
    () => [
      [-hw, 0.28, -hd],
      [hw, 0.28, -hd],
      [hw, 0.28, hd],
      [-hw, 0.28, hd],
    ],
    [hw, hd],
  );

  // Sparse vegetation clusters outside the plot — keep count low for mobile
  const grassPatches = useMemo(() => {
    const patches: { pos: [number, number, number]; s: number }[] = [];
    const spots: [number, number][] = [
      [-10, -8],
      [-12, 4],
      [11, -6],
      [13, 5],
      [-8, 11],
      [7, 12],
      [-14, -2],
      [15, -1],
      [-6, -12],
      [4, -13],
    ];
    spots.forEach(([x, z], i) => {
      patches.push({
        pos: [x, 0.12, z],
        s: 0.35 + (i % 3) * 0.12,
      });
    });
    return patches;
  }, []);

  useFrame(({ clock }) => {
    const phases = phasesRef.current;
    const o = phases.landOpacity;
    const landFocus = phases.landHighlight;

    const setOpacity = (mesh: THREE.Mesh | null, opacity: number) => {
      if (!mesh) return;
      const mat = mesh.material as THREE.MeshStandardMaterial;
      mat.opacity = Math.min(1, Math.max(0, opacity));
    };

    setOpacity(terrainRef.current, o * 0.98);
    setOpacity(plotRef.current, o * 1.02);
    setOpacity(roadRef.current, o * Math.max(0.35, landFocus));
    setOpacity(roadEdgeRef.current, o * Math.max(0.25, landFocus * 0.9));

    const boundaryOpacity = Math.min(
      1,
      o * Math.min(1, phases.landReveal * 1.2 + 0.35),
    );
    if (boundaryLineRef.current) {
      boundaryLineRef.current.traverse((obj) => {
        const line = obj as THREE.Line;
        if (line.isLine) {
          (line.material as THREE.LineBasicMaterial).opacity = boundaryOpacity;
        }
      });
    }
    if (postsRef.current) {
      postsRef.current.visible = boundaryOpacity > 0.08;
      postsRef.current.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh) {
          (mesh.material as THREE.MeshStandardMaterial).opacity = boundaryOpacity;
        }
      });
    }
    if (grassRef.current) {
      grassRef.current.visible = o > 0.15 && phases.handshakeOpacity < 0.85;
      grassRef.current.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh) {
          (mesh.material as THREE.MeshStandardMaterial).opacity = Math.min(1, o * 0.9);
        }
      });
    }

    // Keep natural terrain relief during land chapter; only lightly flatten if grid morph is on
    const flatten = 1 - phases.landToGrid * 0.35;
    if (group.current) {
      group.current.visible = o > 0.01;
      group.current.scale.y = Math.max(0.65, flatten);
    }

    if (marker.current) {
      const pinOpacity = o * landFocus * (1 - phases.handshakeOpacity);
      marker.current.visible = pinOpacity > 0.05;
      marker.current.position.y =
        0.02 + Math.sin(clock.elapsedTime * 1.2) * 0.04;
      setOpacity(markerHeadRef.current, pinOpacity);
      setOpacity(markerStemRef.current, pinOpacity);
    }

    // Keep plot earthy — avoid washing to blueprint gray
    if (plotRef.current) {
      const wash = phases.landToGrid * 0.15;
      const mat = plotRef.current.material as THREE.MeshStandardMaterial;
      mat.color.setRGB(1 - wash * 0.08, 1 - wash * 0.05, 1 - wash * 0.02);
    }
  });

  return (
    <group ref={group}>
      {/* Surrounding natural terrain */}
      <mesh
        ref={terrainRef}
        geometry={terrainGeo}
        material={terrainMat}
        position={[0, -0.04, 0]}
        receiveShadow
      />

      {/* Selected plot pad */}
      <mesh
        ref={plotRef}
        geometry={plotGeo}
        material={plotMat}
        position={[0, 0.01, 0]}
        receiveShadow
      />

      {/* Access road + soft edges */}
      <mesh
        ref={roadEdgeRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.035, HOUSE.depth / 2 + 4.2]}
        material={roadEdgeMat}
        receiveShadow
      >
        <planeGeometry args={[3.1, 7.2]} />
      </mesh>
      <mesh
        ref={roadRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.04, HOUSE.depth / 2 + 4.2]}
        material={roadMat}
        receiveShadow
      >
        <planeGeometry args={[2.15, 6.8]} />
      </mesh>

      {/* Plot boundary */}
      <group ref={boundaryLineRef}>
        <LinePrimitive geometry={boundary} material={lineMat} />
      </group>
      <group ref={postsRef}>
        {cornerPosts.map((pos, i) => (
          <mesh key={`post-${i}`} position={pos} material={postMat} castShadow>
            <boxGeometry args={[0.08, 0.55, 0.08]} />
          </mesh>
        ))}
      </group>

      {/* Architectural site marker */}
      <group ref={marker} position={[0.15, 0, 0.2]}>
        <mesh
          ref={markerStemRef}
          position={[0, 0.35, 0]}
          material={markerStemMat}
          castShadow
        >
          <cylinderGeometry args={[0.025, 0.03, 0.7, 8]} />
        </mesh>
        <mesh
          ref={markerHeadRef}
          position={[0, 0.78, 0]}
          material={markerHeadMat}
          castShadow
        >
          <coneGeometry args={[0.16, 0.28, 6]} />
        </mesh>
      </group>

      {/* Sparse vegetation accents */}
      <group ref={grassRef}>
        {grassPatches.map((g, i) => (
          <mesh
            key={`grass-${i}`}
            position={g.pos}
            scale={[g.s, g.s * 1.4, g.s]}
            material={grassMat}
            castShadow
          >
            <coneGeometry args={[0.35, 0.7, 5]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
