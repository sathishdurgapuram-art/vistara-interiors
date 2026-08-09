"use client";

import { useMemo } from "react";
import { ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { useStoryProgress } from "@/lib/story/store";
import { computePhases } from "@/lib/animations/phases";
import { CameraController } from "./CameraController";
import { DreamPointLight, ProceduralHouse } from "./ProceduralHouse";
import { LandPlot } from "./LandPlot";
import { BlueprintLines } from "./BlueprintLines";
import { InteriorShell } from "./InteriorShell";

function ArchitecturalGrid({ opacity }: { opacity: number }) {
  return (
    <gridHelper
      args={[60, 60, "#2a2a2c", "#1a1a1c"]}
      position={[0, -0.01, 0]}
      visible={opacity > 0.02}
    />
  );
}

function SceneAtmosphere({ brightness }: { brightness: number }) {
  const bg = useMemo(() => new THREE.Color(), []);
  const fog = useMemo(() => new THREE.Fog("#0b0b0c", 12, 48), []);

  // Dark cinematic → brighter architectural
  bg.setRGB(
    0.04 + brightness * 0.55,
    0.04 + brightness * 0.52,
    0.045 + brightness * 0.48,
  );
  fog.color.copy(bg);
  fog.near = 10 + brightness * 8;
  fog.far = 40 + brightness * 30;

  return (
    <>
      <color attach="background" args={[bg.r, bg.g, bg.b]} />
      <fog attach="fog" args={[fog.color, fog.near, fog.far]} />
      <ambientLight intensity={0.15 + brightness * 0.55} color="#f2ebe0" />
      <directionalLight
        position={[8, 14, 6]}
        intensity={0.35 + brightness * 1.4}
        color="#fff6ea"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight
        position={[-6, 6, -4]}
        intensity={0.1 + brightness * 0.35}
        color="#c9d4e0"
      />
    </>
  );
}

export function HouseWorld() {
  const { progress, isMobile, reducedMotion } = useStoryProgress();
  const phases = useMemo(() => computePhases(progress), [progress]);

  return (
    <>
      <CameraController progress={progress} reducedMotion={reducedMotion} />
      <SceneAtmosphere brightness={phases.envBrightness} />
      <ArchitecturalGrid opacity={1 - phases.landReveal * 0.7} />

      <DreamPointLight intensity={phases.dreamLight * (1 - phases.dreamDissolve)} />

      <ProceduralHouse
        phases={phases}
        progress={progress}
        isMobile={isMobile}
      />
      <LandPlot phases={phases} isMobile={isMobile} />
      <BlueprintLines phases={phases} />
      <InteriorShell phases={phases} isMobile={isMobile} />

      {!isMobile && phases.envBrightness > 0.25 && (
        <ContactShadows
          position={[0, 0.001, 0]}
          opacity={0.35 * phases.envBrightness}
          scale={28}
          blur={2.4}
          far={12}
        />
      )}
    </>
  );
}
