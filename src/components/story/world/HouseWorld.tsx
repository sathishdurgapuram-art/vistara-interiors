"use client";

import { useMemo, useRef } from "react";
import { ContactShadows } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useStoryFrameState } from "@/lib/story/useStoryFrameState";
import { CameraController } from "./CameraController";
import { DreamPointLight, ProceduralHouse } from "./ProceduralHouse";
import { LandPlot } from "./LandPlot";
import { BlueprintLines } from "./BlueprintLines";
import { InteriorShell } from "./InteriorShell";
import { HandshakePair } from "./HandshakePair";
import type { StoryPhases } from "@/lib/animations/phases";
import { computePhases } from "@/lib/animations/phases";

function ArchitecturalGrid({
  phasesRef,
}: {
  phasesRef: React.MutableRefObject<StoryPhases>;
}) {
  const ref = useRef<THREE.GridHelper>(null);
  useFrame(() => {
    if (!ref.current) return;
    // Keep grid quiet during opening handshake; allow soft presence later
    const openingQuiet = 1 - phasesRef.current.handshakeOpacity;
    ref.current.visible =
      openingQuiet * (1 - phasesRef.current.landReveal * 0.55) > 0.08;
  });
  return <gridHelper ref={ref} args={[60, 60, "#2a2a2c", "#1a1a1c"]} position={[0, -0.01, 0]} />;
}

function SceneAtmosphere({
  phasesRef,
}: {
  phasesRef: React.MutableRefObject<StoryPhases>;
}) {
  const bg = useMemo(() => new THREE.Color("#0b0b0c"), []);
  const ambient = useRef<THREE.AmbientLight>(null);
  const key = useRef<THREE.DirectionalLight>(null);
  const fill = useRef<THREE.DirectionalLight>(null);
  const fogRef = useRef<THREE.Fog>(null);

  useFrame(() => {
    const brightness = phasesRef.current.envBrightness;
    const interior = phasesRef.current.enterInterior;

    // Soft daylight for opening people on land
    const r = 0.08 + brightness * 0.38 + interior * 0.18;
    const g = 0.09 + brightness * 0.36 + interior * 0.16;
    const b = 0.07 + brightness * 0.32 + interior * 0.12;
    bg.setRGB(r, g, b);

    if (fogRef.current) {
      fogRef.current.color.copy(bg);
      fogRef.current.near = interior > 0.2 ? 4 : 10 + brightness * 8;
      fogRef.current.far = interior > 0.2 ? 18 : 40 + brightness * 30;
    }
    if (ambient.current) {
      ambient.current.intensity = 0.15 + brightness * 0.45 + interior * 0.2;
    }
    if (key.current) {
      key.current.intensity =
        (0.35 + brightness * 1.1) * (1 - interior * 0.55);
    }
    if (fill.current) {
      fill.current.intensity = 0.1 + brightness * 0.3 + interior * 0.15;
    }
  });

  return (
    <>
      <color attach="background" args={[0.04, 0.04, 0.045]} />
      <fog ref={fogRef} attach="fog" args={["#0b0b0c", 12, 48]} />
      <ambientLight ref={ambient} intensity={0.2} color="#f2ebe0" />
      <directionalLight
        ref={key}
        position={[8, 14, 6]}
        intensity={0.5}
        color="#fff6ea"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight
        ref={fill}
        position={[-6, 6, -4]}
        intensity={0.15}
        color="#c9d4e0"
      />
    </>
  );
}

export function HouseWorld() {
  const frame = useStoryFrameState();
  const phasesRef = useRef(computePhases(0));
  const progressRef = useRef(0);
  const flagsRef = useRef({ isMobile: false, reducedMotion: false });
  const shadows = useRef<THREE.Group>(null);

  useFrame(() => {
    phasesRef.current = frame.current.phases;
    progressRef.current = frame.current.progress;
    flagsRef.current.isMobile = frame.current.isMobile;
    flagsRef.current.reducedMotion = frame.current.reducedMotion;
    if (shadows.current) {
      shadows.current.visible =
        !frame.current.isMobile &&
        frame.current.phases.envBrightness > 0.25 &&
        frame.current.phases.enterInterior < 0.4;
    }
  });

  return (
    <>
      <CameraController
        progressRef={progressRef}
        reducedMotionRef={flagsRef}
      />
      <SceneAtmosphere phasesRef={phasesRef} />
      <ArchitecturalGrid phasesRef={phasesRef} />

      <DreamPointLight phasesRef={phasesRef} />

      <LandPlot phasesRef={phasesRef} flagsRef={flagsRef} />
      <HandshakePair phasesRef={phasesRef} flagsRef={flagsRef} />

      <ProceduralHouse
        phasesRef={phasesRef}
        progressRef={progressRef}
        flagsRef={flagsRef}
      />
      <BlueprintLines phasesRef={phasesRef} />
      <InteriorShell phasesRef={phasesRef} flagsRef={flagsRef} />

      <group ref={shadows}>
        <ContactShadows
          position={[0, 0.001, 0]}
          opacity={0.35}
          scale={28}
          blur={2.4}
          far={12}
        />
      </group>
    </>
  );
}
