"use client";

import { useMemo, useRef } from "react";
import { ContactShadows } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { envPalette } from "@/lib/story/envPalette";
import { useStoryFrameState } from "@/lib/story/useStoryFrameState";
import { CameraController } from "./CameraController";
import { DreamPointLight, ProceduralHouse } from "./ProceduralHouse";
import { LandPlot } from "./LandPlot";
import { BlueprintLines } from "./BlueprintLines";
import { InteriorShell } from "./InteriorShell";
import { HandshakePair } from "./HandshakePair";
import type { StoryPhases } from "@/lib/animations/phases";
import { computePhases } from "@/lib/animations/phases";

const L = envPalette.land;

function ArchitecturalGrid({
  phasesRef,
}: {
  phasesRef: React.MutableRefObject<StoryPhases>;
}) {
  const ref = useRef<THREE.GridHelper>(null);
  useFrame(() => {
    if (!ref.current) return;
    // Quiet during handshake + land chapter so terrain reads as real ground
    const p = phasesRef.current;
    const landScene =
      p.landOpacity * (0.55 + p.landHighlight * 0.45) * (1 - p.handshakeOpacity);
    ref.current.visible = (1 - landScene) * (1 - p.enterInterior) > 0.35;
  });
  return <gridHelper ref={ref} args={[60, 60, "#2a2a2c", "#1a1a1c"]} position={[0, -0.01, 0]} />;
}

function SceneAtmosphere({
  phasesRef,
}: {
  phasesRef: React.MutableRefObject<StoryPhases>;
}) {
  const ambient = useRef<THREE.AmbientLight>(null);
  const key = useRef<THREE.DirectionalLight>(null);
  const fill = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const fogRef = useRef<THREE.Fog>(null);
  const bgRef = useRef<THREE.Color>(null);
  const fogColor = useMemo(() => new THREE.Color(L.fogNear), []);
  const sunColor = useMemo(() => new THREE.Color(L.sun), []);

  useFrame(() => {
    const p = phasesRef.current;
    const outdoor = Math.max(p.landOpacity * 0.85, p.handshakeOpacity * 0.9);
    const landFocus = p.landHighlight;
    const construction = Math.max(
      0,
      p.construction * (1 - p.enterInterior) - p.landHighlight * 0.15,
    );
    const interior = p.enterInterior;
    const brightness = p.envBrightness;

    // Natural outdoor sky during opening/land; cools slightly into construction, warms indoors
    if (bgRef.current) {
      bgRef.current
        .set(L.skyZenith)
        .lerp(new THREE.Color(L.skyHorizon), outdoor * 0.4 + landFocus * 0.25);
      bgRef.current.lerp(new THREE.Color("#9aa6aa"), construction * 0.25);
      bgRef.current.lerp(new THREE.Color("#101826"), construction * 0.2);
      bgRef.current.lerp(new THREE.Color("#0c0a10"), interior * 0.7);
    }

    fogColor
      .set(L.fogNear)
      .lerp(new THREE.Color(L.fogFar), landFocus * 0.35)
      .lerp(new THREE.Color("#b8b2a8"), construction * 0.35)
      .lerp(new THREE.Color("#1a2438"), construction * 0.25)
      .lerp(new THREE.Color("#151018"), interior * 0.55);

    if (fogRef.current) {
      fogRef.current.color.copy(fogColor);
      fogRef.current.near = interior > 0.2 ? 4 : 14 + outdoor * 8 + landFocus * 4 - construction * 2;
      fogRef.current.far = interior > 0.2 ? 18 : 52 + outdoor * 18 + landFocus * 8 + construction * 6;
    }

    if (ambient.current) {
      ambient.current.intensity =
        0.22 + outdoor * 0.28 + brightness * 0.2 + construction * 0.08 + interior * 0.12;
      ambient.current.color.set(L.ambient);
    }
    if (key.current) {
      key.current.intensity =
        (0.55 + outdoor * 0.75 + landFocus * 0.35 + brightness * 0.35 + construction * 0.2) *
        (1 - interior * 0.55);
      sunColor.set(L.sun).lerp(new THREE.Color("#fff0dd"), interior * 0.35);
      key.current.color.copy(sunColor);
      key.current.position.set(
        9 - landFocus * 1.2 + construction * 2,
        15 + outdoor * 2 + landFocus + construction * 4,
        6.5 - construction * 0.5,
      );
    }
    if (fill.current) {
      fill.current.intensity = 0.14 + outdoor * 0.22 + landFocus * 0.1 + interior * 0.12;
      fill.current.color.set(L.fill);
    }
    if (hemi.current) {
      hemi.current.intensity = 0.32 + outdoor * 0.38 + landFocus * 0.12 - interior * 0.2;
    }
  });

  return (
    <>
      <color ref={bgRef} attach="background" args={[L.skyZenith]} />
      <fog ref={fogRef} attach="fog" args={[L.fogNear, 16, 62]} />
      <ambientLight ref={ambient} intensity={0.28} color={L.ambient} />
      <directionalLight
        ref={key}
        position={[9, 16, 6.5]}
        intensity={1.15}
        color={L.sun}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={48}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-bias={-0.00025}
      />
      <directionalLight
        ref={fill}
        position={[-7, 6, -4]}
        intensity={0.22}
        color={L.fill}
      />
      <hemisphereLight
        ref={hemi}
        args={[L.hemiSky, L.hemiGround, 0.42]}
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
          opacity={0.4}
          scale={36}
          blur={2.6}
          far={16}
        />
      </group>
    </>
  );
}
