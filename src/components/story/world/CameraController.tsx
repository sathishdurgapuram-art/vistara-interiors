"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { sampleCameraPath } from "@/lib/animations/cameraPath";
import { storyConfig } from "@/lib/story/config";
import { lerp } from "@/lib/animations/math";

type Props = {
  progress: number;
  reducedMotion: boolean;
};

export function CameraController({ progress, reducedMotion }: Props) {
  const { camera } = useThree();
  const target = useRef(new THREE.Vector3());
  const tmpPos = useRef(new THREE.Vector3());
  const look = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    const pose = sampleCameraPath(storyConfig.camera, progress);
    tmpPos.current.set(...pose.position);
    look.current.set(...pose.target);

    const damp = reducedMotion ? 1 : 1 - Math.exp(-3.2 * delta);
    camera.position.lerp(tmpPos.current, damp);
    target.current.lerp(look.current, damp);
    camera.lookAt(target.current);

    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = lerp(camera.fov, pose.fov, damp);
      camera.updateProjectionMatrix();
    }
  });

  return null;
}
