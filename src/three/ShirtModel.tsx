import React, { useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { getFabricById, SHIRT_FABRICS } from '../data/fabrics';
import type { ShirtConfig } from '../types/configurator';
import { assetUrl } from '../utils/assets';
import { createPbrFabricMaterial } from './materials/pbrFabric';

const SHIRT_GLB_URL = assetUrl('models/shirt-master.glb');

interface ShirtModelProps {
  config: ShirtConfig;
}

export const ShirtModel: React.FC<ShirtModelProps> = ({ config }) => {
  const gltf = useGLTF(SHIRT_GLB_URL);

  const fabric = useMemo(
    () => getFabricById(config.fabricId) ?? SHIRT_FABRICS[0],
    [config.fabricId]
  );

  const { clonedScene, normScale, normOffset } = useMemo(() => {
    const clone = gltf.scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = 1.42 / maxDim;
    const offset = new THREE.Vector3(
      -center.x * scale,
      -box.min.y * scale + 0.08,
      -center.z * scale
    );
    return { clonedScene: clone, normScale: scale, normOffset: offset };
  }, [gltf.scene]);

  const shirtMaterial = useMemo(
    () => createPbrFabricMaterial(fabric, 7),
    [fabric]
  );

  const buttonMaterial = useMemo(() => {
    const color =
      config.buttons === 'smoke-mop'
        ? '#45484E'
        : config.buttons === 'navy'
        ? '#1C2636'
        : '#F4F1EA';
    return new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.2,
      metalness: 0.14,
      clearcoat: 0.75,
      clearcoatRoughness: 0.15,
    });
  }, [config.buttons]);

  useEffect(() => () => shirtMaterial.dispose(), [shirtMaterial]);
  useEffect(() => () => buttonMaterial.dispose(), [buttonMaterial]);

  // Apply real scanned PBR materials to inspected shirt-master.glb material slots:
  // Front, Back, Sleeve_Left, Sleeve_Right, Cuffs_Boundry, Pockert_Boundry,
  // Shirt_Middle_Boundry, Bottons, Bottons_Threads
  useEffect(() => {
    clonedScene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;

        const matName =
          !Array.isArray(obj.material) && obj.material?.name
            ? obj.material.name.toLowerCase()
            : '';

        if (matName.includes('botton')) {
          obj.material = buttonMaterial;
          obj.visible = config.placket !== 'concealed';
        } else if (matName.includes('pockert') || matName.includes('pocket')) {
          obj.material = shirtMaterial;
          obj.visible = config.pocket !== 'none';
        } else {
          obj.material = shirtMaterial;
          obj.visible = true;
        }
      }
    });
  }, [clonedScene, shirtMaterial, buttonMaterial, config.pocket, config.placket]);

  return (
    <primitive
      object={clonedScene}
      scale={[normScale, normScale, normScale]}
      position={[normOffset.x, normOffset.y, normOffset.z]}
    />
  );
};
