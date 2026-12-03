import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { CameraPreset } from '../types/configurator';

interface CameraPresetTarget {
  pos: [number, number, number];
  target: [number, number, number];
}

export const CAMERA_PRESETS: Record<CameraPreset, CameraPresetTarget> = {
  full: { pos: [0, 0.85, 2.35], target: [0, 0.72, 0] },
  jacket: { pos: [0.22, 0.92, 1.72], target: [0, 0.82, 0] },
  lapel: { pos: [0.34, 1.05, 0.96], target: [0.02, 0.96, 0.08] },
  back: { pos: [0, 0.86, -2.1], target: [0, 0.76, 0] },
  lining: { pos: [0.48, 0.88, 1.25], target: [0, 0.82, 0.05] },
  trousers: { pos: [0, 0.45, 1.65], target: [0, 0.42, 0] },
};

interface CameraRigProps {
  preset: CameraPreset;
  presetVersion: number;
}

export const CameraRig: React.FC<CameraRigProps> = ({ preset, presetVersion }) => {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const isAnimating = useRef(true);
  const desiredPos = useRef(new THREE.Vector3(...CAMERA_PRESETS[preset].pos));
  const desiredTarget = useRef(new THREE.Vector3(...CAMERA_PRESETS[preset].target));

  useEffect(() => {
    const cfg = CAMERA_PRESETS[preset];
    desiredPos.current.set(...cfg.pos);
    desiredTarget.current.set(...cfg.target);
    isAnimating.current = true;
  }, [preset, presetVersion]);

  useFrame((_, delta) => {
    if (!isAnimating.current || !controlsRef.current) return;
    const alpha = Math.min(1, delta * 5.2);
    camera.position.lerp(desiredPos.current, alpha);
    controlsRef.current.target.lerp(desiredTarget.current, alpha);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(desiredPos.current) < 0.008 &&
      controlsRef.current.target.distanceTo(desiredTarget.current) < 0.008
    ) {
      isAnimating.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      minDistance={0.75}
      maxDistance={3.8}
      minPolarAngle={Math.PI * 0.16}
      maxPolarAngle={Math.PI * 0.78}
      dampingFactor={0.08}
      enableDamping
      onStart={() => {
        isAnimating.current = false;
      }}
    />
  );
};
