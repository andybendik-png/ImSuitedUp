import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { getFabricById, SHIRT_FABRICS } from '../data/fabrics';
import type { ShirtConfig } from '../types/configurator';
import { createMonogramTexture, getFabricTextures } from './textureGenerator';
import { createMannequinNeckGeometry } from './parts/JacketGeometry';

interface ShirtModelProps {
  config: ShirtConfig;
}

export const ShirtModel: React.FC<ShirtModelProps> = ({ config }) => {
  const fabric = useMemo(
    () => getFabricById(config.fabricId) ?? SHIRT_FABRICS[0],
    [config.fabricId]
  );
  const textures = useMemo(() => getFabricTextures(fabric), [fabric]);

  const shirtMaterial = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      map: textures.map,
      bumpMap: textures.bumpMap,
      bumpScale: textures.bumpScale,
      roughnessMap: textures.roughnessMap,
      roughness: fabric.roughness,
      metalness: 0.01,
      sheen: fabric.sheen,
      sheenRoughness: 0.55,
      sheenColor: new THREE.Color('#ffffff'),
    });
  }, [textures, fabric]);

  useEffect(() => {
    return () => {
      shirtMaterial.dispose();
    };
  }, [shirtMaterial]);

  const neckGeom = useMemo(() => createMannequinNeckGeometry(), []);
  useEffect(() => () => neckGeom.dispose(), [neckGeom]);

  const torsoGeom = useMemo(() => {
    const waistMul =
      config.fit === 'slim' ? 0.92 : config.fit === 'classic' ? 1.09 : 1.0;
    const points: THREE.Vector2[] = [
      new THREE.Vector2(0.185 * waistMul, 0.0),
      new THREE.Vector2(0.168 * waistMul, 0.2),
      new THREE.Vector2(0.198, 0.44),
      new THREE.Vector2(0.205, 0.55),
      new THREE.Vector2(0.152, 0.61),
      new THREE.Vector2(0.084, 0.64),
    ];
    const g = new THREE.LatheGeometry(points, 36);
    g.scale(1.12, 1.0, 0.72);
    g.computeVertexNormals();
    return g;
  }, [config.fit]);

  useEffect(() => () => torsoGeom.dispose(), [torsoGeom]);

  const monogramTex = useMemo(
    () =>
      createMonogramTexture(
        config.monogramText || 'AN',
        '#1E2A3A',
        fabric.baseColorHex
      ),
    [config.monogramText, fabric.baseColorHex]
  );

  useEffect(() => () => monogramTex.dispose(), [monogramTex]);

  const buttonColor =
    config.buttons === 'smoke-mop'
      ? '#4A4D52'
      : config.buttons === 'navy'
      ? '#1E2A3A'
      : '#F2EFE9';

  const collarSpreadAngle =
    config.collar === 'cutaway'
      ? 0.55
      : config.collar === 'spread'
      ? 0.34
      : config.collar === 'wingtip'
      ? 0.62
      : 0.18;

  return (
    <group position={[0, 0, 0]}>
      {/* Mannequin Base & Brass Stand */}
      <mesh position={[0, 0.015, 0]} receiveShadow>
        <cylinderGeometry args={[0.22, 0.24, 0.03, 36]} />
        <meshStandardMaterial color="#232529" roughness={0.55} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.014, 0.014, 0.96, 16]} />
        <meshStandardMaterial color="#A68B5B" roughness={0.32} metalness={0.82} />
      </mesh>
      <mesh geometry={neckGeom} position={[0, 1.56, 0]} castShadow>
        <meshStandardMaterial color="#302E2B" roughness={0.88} />
      </mesh>
      <mesh position={[0, 1.75, 0]} castShadow>
        <sphereGeometry args={[0.026, 20, 20]} />
        <meshStandardMaterial color="#A68B5B" roughness={0.28} metalness={0.86} />
      </mesh>

      {/* Tailored Charcoal Trouser Top Reference */}
      <mesh position={[0, 0.88, 0]} castShadow>
        <cylinderGeometry args={[0.175, 0.182, 0.22, 32]} />
        <meshStandardMaterial color="#2B2D30" roughness={0.78} />
      </mesh>

      {/* Main Shirt Torso */}
      <mesh
        geometry={torsoGeom}
        material={shirtMaterial}
        position={[0, 0.94, 0]}
        castShadow
        receiveShadow
      />

      {/* Collar Band */}
      <mesh position={[0, 1.59, 0.005]} material={shirtMaterial} castShadow>
        <cylinderGeometry args={[0.084, 0.09, 0.048, 28]} />
      </mesh>

      {/* Collar Leaves (omitted for Mandarin band) */}
      {config.collar !== 'mandarin' &&
        [-1, 1].map((side) => (
          <group
            key={side}
            position={[side * 0.056, 1.585, 0.075]}
            rotation={[0.22, side * 0.25, side * collarSpreadAngle]}
          >
            <mesh material={shirtMaterial} castShadow>
              <boxGeometry
                args={[
                  config.collar === 'wingtip' ? 0.044 : 0.068,
                  config.collar === 'wingtip' ? 0.036 : 0.075,
                  0.008,
                ]}
              />
            </mesh>
            {config.collar === 'button-down' && (
              <mesh
                position={[side * 0.015, -0.028, 0.006]}
                rotation={[Math.PI / 2, 0, 0]}
              >
                <cylinderGeometry args={[0.0045, 0.0045, 0.004, 12]} />
                <meshStandardMaterial color={buttonColor} roughness={0.25} />
              </mesh>
            )}
          </group>
        ))}

      {/* Front Placket */}
      {config.placket === 'standard' && (
        <mesh position={[0, 1.26, 0.146]} material={shirtMaterial} castShadow>
          <boxGeometry args={[0.036, 0.56, 0.008]} />
        </mesh>
      )}

      {/* Front Buttons (hidden for concealed placket) */}
      {config.placket !== 'concealed' &&
        [1.54, 1.45, 1.36, 1.27, 1.18, 1.09].map((yPos, idx) => (
          <mesh
            key={idx}
            position={[0, yPos, 0.152]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[0.0065, 0.0065, 0.004, 16]} />
            <meshStandardMaterial
              color={buttonColor}
              roughness={0.22}
              metalness={0.18}
            />
          </mesh>
        ))}

      {/* Optional Chest Pocket */}
      {config.pocket !== 'none' && (
        <mesh
          position={[0.105, 1.38, 0.136]}
          rotation={[0, 0.35, config.pocket === 'angled' ? -0.06 : 0]}
          material={shirtMaterial}
          castShadow
        >
          <boxGeometry args={[0.095, 0.11, 0.009]} />
        </mesh>
      )}

      {/* Embroidered Monogram on Chest or Waist */}
      {config.monogramPlacement !== 'none' && config.monogramText.trim() && (
        <mesh
          position={
            config.monogramPlacement === 'left-chest'
              ? [0.105, 1.41, 0.144]
              : config.monogramPlacement === 'waist'
              ? [0.09, 1.12, 0.142]
              : [0.305, 0.96, 0.055]
          }
          rotation={[0, config.monogramPlacement === 'left-cuff' ? 0.8 : 0.3, 0]}
        >
          <planeGeometry args={[0.055, 0.022]} />
          <meshStandardMaterial map={monogramTex} roughness={0.5} />
        </mesh>
      )}

      {/* Sleeves & Cuffs */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh
            position={[side * 0.22, 1.49, 0]}
            material={shirtMaterial}
            castShadow
          >
            <sphereGeometry args={[0.066, 20, 18]} />
          </mesh>
          <group
            position={[side * 0.265, 1.22, 0.01]}
            rotation={[0.04, 0, side * 0.11]}
          >
            <mesh material={shirtMaterial} castShadow>
              <cylinderGeometry args={[0.06, 0.044, 0.54, 24]} />
            </mesh>
            {/* Cuff */}
            <mesh position={[0, -0.275, 0]} material={shirtMaterial} castShadow>
              <cylinderGeometry
                args={[
                  config.cuff === 'french-double' ? 0.052 : 0.046,
                  config.cuff === 'french-double' ? 0.052 : 0.045,
                  config.cuff === 'french-double' ? 0.082 : 0.062,
                  24,
                ]}
              />
            </mesh>
            {/* Cuff Button or Brass Cufflink */}
            <mesh
              position={[side * 0.048, -0.275, 0]}
              rotation={[0, 0, Math.PI / 2]}
            >
              <cylinderGeometry args={[0.007, 0.007, 0.01, 16]} />
              <meshStandardMaterial
                color={config.cuff === 'french-double' ? '#A68B5B' : buttonColor}
                roughness={0.25}
                metalness={config.cuff === 'french-double' ? 0.85 : 0.15}
              />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
};
