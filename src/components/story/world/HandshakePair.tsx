"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { StoryPhases } from "@/lib/animations/phases";
import { clamp, lerp } from "@/lib/animations/math";

/**
 * Replaceable character asset config.
 * Set model URLs later to swap placeholders for GLB/GLTF characters.
 * Keep both null to use procedural stand-ins.
 */
export const handshakeAssets = {
  customerModelUrl: null as string | null,
  vistaraModelUrl: null as string | null,
  /** World-space meeting point (handshake center) */
  meet: [0, 0, 0.35] as [number, number, number],
  /** Starting X offsets from meet (customer left, vistara right) */
  startSpread: 1.55,
  handHeight: 1.22,
} as const;

type Flags = { isMobile: boolean; reducedMotion: boolean };

type Props = {
  phasesRef: React.MutableRefObject<StoryPhases>;
  flagsRef: React.MutableRefObject<Flags>;
};

type Role = "customer" | "vistara";

const PALETTE = {
  customer: {
    skin: "#c2a189",
    hair: "#3d2f28",
    shirt: "#d7c4a8",
    pants: "#5c5348",
    shoes: "#2f2a26",
  },
  vistara: {
    skin: "#b89578",
    hair: "#1f1c1a",
    shirt: "#2a2c30",
    pants: "#1a1b1e",
    shoes: "#121314",
    accent: "#a8895a",
  },
} as const;

/**
 * Opening handshake pair.
 *
 * Driven entirely by story phases (approach / grip / opacity / reveal).
 * Camera push-in is handled by CameraController + storyConfig.camera.
 *
 * Visibility architecture (for later steps):
 * - opening: full opacity, approach → grip
 * - motif: low opacity via phases.handshakeOpacity (not activated yet)
 * - finale: phases.handshakeFinaleReveal restores full bodies
 */
export function HandshakePair({ phasesRef, flagsRef }: Props) {
  const root = useRef<THREE.Group>(null);
  const customerRef = useRef<THREE.Group>(null);
  const vistaraRef = useRef<THREE.Group>(null);
  const customerArm = useRef<THREE.Group>(null);
  const vistaraArm = useRef<THREE.Group>(null);

  const customerMats = useCharacterMaterials("customer");
  const vistaraMats = useCharacterMaterials("vistara");
  const claspRef = useRef<THREE.Mesh>(null);
  const claspMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#b89578"),
        roughness: 0.75,
        metalness: 0.05,
        transparent: true,
        opacity: 0,
      }),
    [],
  );

  useFrame(() => {
    const phases = phasesRef.current;
    const isMobile = flagsRef.current.isMobile;
    const approach = phases.handshakeApproach;
    const grip = phases.handshakeGrip;
    const opacity = phases.handshakeOpacity;
    const finale = phases.handshakeFinaleReveal;

    // Visible whenever opacity > 0 (opening now; motif/finale later)
    const show = opacity > 0.01 || finale > 0.01;
    if (root.current) {
      root.current.visible = show;
      root.current.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh && mesh.material && "opacity" in mesh.material) {
          const mat = mesh.material as THREE.MeshStandardMaterial;
          mat.transparent = true;
          mat.opacity = clamp(Math.max(opacity, finale));
          mat.depthWrite = mat.opacity > 0.85;
        }
      });
    }

    // Walk toward center
    const spread = handshakeAssets.startSpread * (1 - approach * 0.92);
    if (customerRef.current) {
      customerRef.current.position.x = -spread;
      customerRef.current.position.z = handshakeAssets.meet[2];
      customerRef.current.rotation.y = Math.PI / 2;
      // Subtle step bob while approaching
      const bob =
        approach > 0.05 && approach < 0.95
          ? Math.sin(approach * Math.PI * 4) * 0.015
          : 0;
      customerRef.current.position.y = bob;
    }
    if (vistaraRef.current) {
      vistaraRef.current.position.x = spread;
      vistaraRef.current.position.z = handshakeAssets.meet[2];
      vistaraRef.current.rotation.y = -Math.PI / 2;
      const bob =
        approach > 0.05 && approach < 0.95
          ? Math.sin(approach * Math.PI * 4 + 0.4) * 0.015
          : 0;
      vistaraRef.current.position.y = bob;
    }

    // Extend arms into handshake (swing forward toward partner)
    if (customerArm.current) {
      customerArm.current.rotation.y = lerp(0.05, -1.05, grip);
      customerArm.current.rotation.x = lerp(0.1, 0.45, grip);
      customerArm.current.rotation.z = lerp(0.2, -0.35, grip);
    }
    if (vistaraArm.current) {
      vistaraArm.current.rotation.y = lerp(-0.05, 1.05, grip);
      vistaraArm.current.rotation.x = lerp(0.1, 0.45, grip);
      vistaraArm.current.rotation.z = lerp(-0.2, 0.35, grip);
    }

    // Soft scale-down on mobile for cheaper silhouette read at distance
    if (root.current && isMobile) {
      root.current.scale.setScalar(0.98);
    }

    if (claspRef.current) {
      const mat = claspRef.current.material as THREE.MeshStandardMaterial;
      mat.opacity = clamp(grip * opacity * 0.95);
      claspRef.current.visible = mat.opacity > 0.02;
      claspRef.current.scale.setScalar(0.7 + grip * 0.35);
    }
  });

  return (
    <group ref={root} position={[handshakeAssets.meet[0], 0, 0]}>
      {/* Invisible handshake anchor — useful for future motif framing */}
      <mesh
        ref={claspRef}
        position={[0, handshakeAssets.handHeight, handshakeAssets.meet[2]]}
        material={claspMat}
        castShadow
      >
        <sphereGeometry args={[0.07, 12, 12]} />
      </mesh>
      <group ref={customerRef}>
        <PlaceholderFigure
          role="customer"
          materials={customerMats}
          armRef={customerArm}
          side="left"
        />
      </group>

      <group ref={vistaraRef}>
        <PlaceholderFigure
          role="vistara"
          materials={vistaraMats}
          armRef={vistaraArm}
          side="right"
        />
      </group>

      {/*
        Future GLB swap point:
        {handshakeAssets.customerModelUrl && (
          <ClonedCharacter url={handshakeAssets.customerModelUrl} ... />
        )}
      */}
    </group>
  );
}

type CharacterMaterials = {
  skin: THREE.MeshStandardMaterial;
  hair: THREE.MeshStandardMaterial;
  shirt: THREE.MeshStandardMaterial;
  pants: THREE.MeshStandardMaterial;
  shoes: THREE.MeshStandardMaterial;
  accent?: THREE.MeshStandardMaterial;
};

function useCharacterMaterials(role: Role): CharacterMaterials {
  return useMemo(() => {
    const p = PALETTE[role];
    const mk = (color: string, roughness = 0.85) =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(color),
        roughness,
        metalness: 0.02,
        transparent: true,
        opacity: 1,
      });
    const mats: CharacterMaterials = {
      skin: mk(p.skin, 0.7),
      hair: mk(p.hair, 0.9),
      shirt: mk(p.shirt, 0.88),
      pants: mk(p.pants, 0.92),
      shoes: mk(p.shoes, 0.8),
    };
    if (role === "vistara") {
      mats.accent = mk(PALETTE.vistara.accent, 0.55);
    }
    return mats;
  }, [role]);
}

function PlaceholderFigure({
  role,
  materials,
  armRef,
  side,
}: {
  role: Role;
  materials: CharacterMaterials;
  armRef: React.MutableRefObject<THREE.Group | null>;
  side: "left" | "right";
}) {
  // Facing +Z in local space; parent group rotates to face partner
  const handshakeArmIsRight = side === "left"; // customer (left) uses right arm

  return (
    <group>
      {/* Legs */}
      <mesh position={[-0.12, 0.45, 0]} material={materials.pants} castShadow>
        <capsuleGeometry args={[0.09, 0.55, 4, 8]} />
      </mesh>
      <mesh position={[0.12, 0.45, 0]} material={materials.pants} castShadow>
        <capsuleGeometry args={[0.09, 0.55, 4, 8]} />
      </mesh>
      <mesh position={[-0.12, 0.06, 0.02]} material={materials.shoes} castShadow>
        <boxGeometry args={[0.16, 0.08, 0.28]} />
      </mesh>
      <mesh position={[0.12, 0.06, 0.02]} material={materials.shoes} castShadow>
        <boxGeometry args={[0.16, 0.08, 0.28]} />
      </mesh>

      {/* Torso */}
      <mesh position={[0, 1.05, 0]} material={materials.shirt} castShadow>
        <capsuleGeometry args={[0.22, 0.45, 4, 10]} />
      </mesh>

      {/* Vistara brass lapel accent — distinguish without labels */}
      {role === "vistara" && materials.accent && (
        <mesh position={[0.14, 1.2, 0.18]} material={materials.accent}>
          <boxGeometry args={[0.04, 0.22, 0.02]} />
        </mesh>
      )}

      {/* Head */}
      <mesh position={[0, 1.62, 0]} material={materials.skin} castShadow>
        <sphereGeometry args={[0.16, 16, 16]} />
      </mesh>
      <mesh position={[0, 1.72, -0.02]} material={materials.hair} castShadow>
        <sphereGeometry args={[0.155, 12, 12]} />
      </mesh>

      {/* Far arm (idle) */}
      <group
        position={[handshakeArmIsRight ? -0.28 : 0.28, 1.28, 0]}
        rotation={[0.2, 0, handshakeArmIsRight ? 0.25 : -0.25]}
      >
        <mesh position={[0, -0.28, 0]} material={materials.shirt} castShadow>
          <capsuleGeometry args={[0.055, 0.38, 3, 8]} />
        </mesh>
        <mesh position={[0, -0.52, 0]} material={materials.skin} castShadow>
          <sphereGeometry args={[0.055, 10, 10]} />
        </mesh>
      </group>

      {/* Handshake arm — swings forward (local +Z) toward partner */}
      <group
        ref={armRef}
        position={[handshakeArmIsRight ? 0.26 : -0.26, 1.28, 0.02]}
      >
        <mesh position={[0, -0.18, 0.12]} material={materials.shirt} castShadow>
          <capsuleGeometry args={[0.055, 0.28, 3, 8]} />
        </mesh>
        <mesh position={[0, -0.38, 0.28]} material={materials.skin} castShadow>
          <capsuleGeometry args={[0.045, 0.2, 3, 8]} />
        </mesh>
        <mesh position={[0, -0.5, 0.42]} material={materials.skin} castShadow>
          <boxGeometry args={[0.09, 0.08, 0.14]} />
        </mesh>
      </group>
    </group>
  );
}
