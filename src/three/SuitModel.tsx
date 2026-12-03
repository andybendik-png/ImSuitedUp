import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { MeshoptDecoder } from 'meshoptimizer';
import * as THREE from 'three';
import { getFabricById, SUIT_FABRICS } from '../data/fabrics';
import type { CameraPreset, SuitConfig } from '../types/configurator';
import { assetUrl } from '../utils/assets';
import {
  createLiningMaterial,
  createPbrFabricMaterial,
  createSatinMaterial,
} from './materials/pbrFabric';

const SUIT_GLB_URL = assetUrl('models/suit-master.glb');

interface SuitModelProps {
  config: SuitConfig;
  cameraPreset: CameraPreset;
}

export const SuitModel: React.FC<SuitModelProps> = ({ config, cameraPreset }) => {
  const gltf = useGLTF(SUIT_GLB_URL, false, false, (loader) => {
    loader.setMeshoptDecoder(MeshoptDecoder);
  });

  const groupRef = useRef<THREE.Group | null>(null);

  const fabric = useMemo(
    () => getFabricById(config.fabricId) ?? SUIT_FABRICS[0],
    [config.fabricId]
  );

  // Clone scene graph once so multiple mounts / material swaps never mutate cached gltf
  const { clonedScene, normScale, normOffset } = useMemo(() => {
    const clone = gltf.scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = 1.48 / maxDim;
    const offset = new THREE.Vector3(
      -center.x * scale,
      -box.min.y * scale + 0.04,
      -center.z * scale
    );
    return { clonedScene: clone, normScale: scale, normOffset: offset };
  }, [gltf.scene]);

  // Real scanned PBR materials
  const fabricMaterial = useMemo(
    () => createPbrFabricMaterial(fabric, 5.5),
    [fabric]
  );

  const isTuxedo = fabric.collection === 'tuxedo';
  const collarMaterial = useMemo(
    () => (isTuxedo ? createSatinMaterial(fabric.baseColorHex) : fabricMaterial),
    [isTuxedo, fabric.baseColorHex, fabricMaterial]
  );

  const liningMaterial = useMemo(
    () => createLiningMaterial(config.jacket.liningColorHex),
    [config.jacket.liningColorHex]
  );

  useEffect(() => {
    return () => {
      fabricMaterial.dispose();
    };
  }, [fabricMaterial]);

  useEffect(() => {
    return () => {
      if (collarMaterial !== fabricMaterial) {
        collarMaterial.dispose();
      }
    };
  }, [collarMaterial, fabricMaterial]);

  useEffect(() => {
    return () => {
      liningMaterial.dispose();
    };
  }, [liningMaterial]);

  // Bind scanned PBR materials to inspected CLO 3D blazer nodes:
  // body, collar, left_sleeve, right_sleeve, lining
  useEffect(() => {
    clonedScene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        const name = obj.name.toLowerCase();

        if (name.includes('lining')) {
          obj.material = liningMaterial;
          obj.visible = config.jacket.liningStyle !== 'butterfly' || cameraPreset === 'lining';
        } else if (name.includes('collar')) {
          obj.material = collarMaterial;
        } else {
          obj.material = fabricMaterial;
        }
      }
    });
  }, [
    clonedScene,
    fabricMaterial,
    collarMaterial,
    liningMaterial,
    config.jacket.liningStyle,
    cameraPreset,
  ]);

  // Subtle couture presentation turntable angle on lining view
  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const targetRotY = cameraPreset === 'lining' ? 0.32 : 0;
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRotY,
      Math.min(1, delta * 4)
    );
  });

  return (
    <group ref={groupRef}>
      <primitive
        object={clonedScene}
        scale={[normScale, normScale, normScale]}
        position={[normOffset.x, normOffset.y, normOffset.z]}
      />
    </group>
  );
};
