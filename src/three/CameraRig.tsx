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
  full: { pos: [0, 1.05, 3.05], target: [0, 0.95, 0] },
  jacket: { pos: [0, 1.32, 1.85], target: [0, 1.28, 0] },
  lapel: { pos: [0.42, 1.42, 1.08], target: [0.04, 1.38, 0.1] },
  back: { pos: [0, 1.15, -2.2], target: [0, 1.1, 0] },
  lining: { pos: [0.18, 1.3, 1.18], target: [0, 1.28, 0.1] },
  trousers: { pos: [0, 0.58, 2.0], target: [0, 0.55, 0] },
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
      minDistance={0.85}
      maxDistance={4.4}
      minPolarAngle={Math.PI * 0.18}
      maxPolarAngle={Math.PI * 0.72}
      dampingFactor={0.08}
      enableDamping
      onStart={() => {
        isAnimating.current = false;
      }}
    />
  );
};
