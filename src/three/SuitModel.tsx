import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { getFabricById, SUIT_FABRICS } from '../data/fabrics';
import type { CameraPreset, SuitConfig } from '../types/configurator';
import { createMonogramTexture, getFabricTextures } from './textureGenerator';
import {
  createJacketTorsoGeometry,
  createMannequinNeckGeometry,
  createSleeveGeometry,
  getShoulderScale,
} from './parts/JacketGeometry';
import { createLapelGeometry } from './parts/LapelGeometry';
import { createTrouserLegGeometry, getTrouserFitRadii } from './parts/TrouserGeometry';
import { createWaistcoatBodyGeometry } from './parts/WaistcoatGeometry';
import {
  getButtonMaterialProps,
  getFrontButtonPlacements,
} from './parts/DetailGeometry';

/**
 * Drop-in .glb adapter hook: checks whether /models/suit.glb exists.
 * If present, the ExternalGlbSuitAdapter mounts via useGLTF and maps SuitConfig
 * toggles to named nodes (lapel_notch, lapel_peak, lapel_shawl, pocket_flap, vent_double, etc.).
 */
export function useExternalModel(url = '/models/suit.glb'): boolean {
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      (window.location.protocol !== 'http:' && window.location.protocol !== 'https:')
    ) {
      return;
    }
    let active = true;
    fetch(url, { method: 'HEAD' })
      .then((res) => {
        const contentType = res.headers.get('content-type') ?? '';
        if (active && res.ok && !contentType.includes('text/html')) {
          setAvailable(true);
        }
      })
      .catch(() => {
        if (active) setAvailable(false);
      });
    return () => {
      active = false;
    };
  }, [url]);

  return available;
}

const ExternalGlbSuitAdapter: React.FC<{
  url: string;
  config: SuitConfig;
  fabricMaterial: THREE.MeshPhysicalMaterial;
}> = ({ url, config, fabricMaterial }) => {
  const gltf = useGLTF(url);

  useEffect(() => {
    gltf.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        const name = obj.name.toLowerCase();
        if (name.startsWith('lapel_')) {
          obj.visible = name === `lapel_${config.jacket.lapelStyle}`;
        } else if (name.startsWith('pocket_')) {
          obj.visible = name === `pocket_${config.jacket.hipPockets}`;
        } else if (name.startsWith('vent_')) {
          obj.visible = name === `vent_${config.jacket.vents}`;
        } else if (name.includes('waistcoat')) {
          obj.visible = config.pieceCount === '3-piece';
        }
        if (name.includes('suit') || name.includes('jacket') || name.includes('trouser')) {
          obj.material = fabricMaterial;
        }
      }
    });
  }, [gltf.scene, config, fabricMaterial]);

  return <primitive object={gltf.scene} />;
};

interface SuitModelProps {
  config: SuitConfig;
  cameraPreset: CameraPreset;
}

export const SuitModel: React.FC<SuitModelProps> = ({ config, cameraPreset }) => {
  const hasExternalGlb = useExternalModel('/models/suit.glb');
  const fabric = useMemo(
    () => getFabricById(config.fabricId) ?? SUIT_FABRICS[0],
    [config.fabricId]
  );
  const textures = useMemo(() => getFabricTextures(fabric), [fabric]);

  const suitMaterial = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      map: textures.map,
      bumpMap: textures.bumpMap,
      bumpScale: textures.bumpScale,
      roughnessMap: textures.roughnessMap,
      roughness: fabric.roughness,
      metalness: 0.02,
      sheen: fabric.sheen,
      sheenRoughness: Math.max(0.25, fabric.roughness * 0.8),
      sheenColor: new THREE.Color(fabric.baseColorHex).offsetHSL(0, 0, 0.14),
    });
  }, [textures, fabric]);

  useEffect(() => {
    return () => {
      suitMaterial.dispose();
    };
  }, [suitMaterial]);

  const isTuxedoSatin = fabric.collection === 'tuxedo';
  const lapelMaterial = useMemo(() => {
    if (!isTuxedoSatin) return suitMaterial;
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(fabric.baseColorHex).multiplyScalar(0.85),
      roughness: 0.22,
      metalness: 0.08,
      sheen: 0.9,
      sheenRoughness: 0.25,
      sheenColor: new THREE.Color('#ffffff'),
    });
  }, [isTuxedoSatin, suitMaterial, fabric.baseColorHex]);

  useEffect(() => {
    return () => {
      if (lapelMaterial !== suitMaterial) {
        lapelMaterial.dispose();
      }
    };
  }, [lapelMaterial, suitMaterial]);

  // Geometries with clean disposal
  const torsoGeom = useMemo(() => createJacketTorsoGeometry(), []);
  const sleeveGeom = useMemo(() => createSleeveGeometry(), []);
  const neckGeom = useMemo(() => createMannequinNeckGeometry(), []);
  const waistcoatGeom = useMemo(() => createWaistcoatBodyGeometry(), []);

  const lapelGeom = useMemo(
    () => createLapelGeometry(config.jacket.lapelStyle, config.jacket.lapelWidth),
    [config.jacket.lapelStyle, config.jacket.lapelWidth]
  );

  const trouserLegGeom = useMemo(
    () => createTrouserLegGeometry(config.trousers.fit),
    [config.trousers.fit]
  );

  useEffect(() => {
    return () => {
      torsoGeom.dispose();
      sleeveGeom.dispose();
      neckGeom.dispose();
      waistcoatGeom.dispose();
    };
  }, [torsoGeom, sleeveGeom, neckGeom, waistcoatGeom]);

  useEffect(() => {
    return () => {
      lapelGeom.dispose();
    };
  }, [lapelGeom]);

  useEffect(() => {
    return () => {
      trouserLegGeom.dispose();
    };
  }, [trouserLegGeom]);

  const monogramTex = useMemo(
    () =>
      createMonogramTexture(
        config.jacket.monogramText,
        config.jacket.monogramColorHex,
        config.jacket.liningColorHex
      ),
    [
      config.jacket.monogramText,
      config.jacket.monogramColorHex,
      config.jacket.liningColorHex,
    ]
  );

  useEffect(() => {
    return () => {
      monogramTex.dispose();
    };
  }, [monogramTex]);

  // Animate front panels parting slightly when inspecting lining
  const leftPanelRef = useRef<THREE.Group | null>(null);
  const rightPanelRef = useRef<THREE.Group | null>(null);
  const liningRevealRef = useRef(0);

  useFrame((_, delta) => {
    const target = cameraPreset === 'lining' ? 1 : 0;
    liningRevealRef.current = THREE.MathUtils.lerp(
      liningRevealRef.current,
      target,
      Math.min(1, delta * 5)
    );
    const openAngle = liningRevealRef.current * 0.42;
    if (leftPanelRef.current) {
      leftPanelRef.current.rotation.y = -openAngle;
    }
    if (rightPanelRef.current) {
      rightPanelRef.current.rotation.y = openAngle;
    }
  });

  if (hasExternalGlb) {
    return (
      <ExternalGlbSuitAdapter
        url="/models/suit.glb"
        config={config}
        fabricMaterial={suitMaterial}
      />
    );
  }

  const shoulderScale = getShoulderScale(config.jacket.shoulder);
  const buttonProps = getButtonMaterialProps(config.jacket.buttonColor);
  const frontButtons = getFrontButtonPlacements(config.jacket.closure);
  const isDoubleBreasted =
    config.jacket.closure === 'db-6x2' || config.jacket.closure === 'db-4x2';
  const fitRadii = getTrouserFitRadii(config.trousers.fit);
  const cuffHeight =
    config.trousers.cuff === 'turn-up-5cm'
      ? 0.055
      : config.trousers.cuff === 'turn-up-4cm'
      ? 0.042
      : 0;
  const cuffButtonSpacing =
    config.jacket.sleeveButtons === 'kissing-4' ? 0.015 : 0.021;

  return (
    <group position={[0, 0, 0]}>
      {/* --- TAILOR'S MANNEQUIN STAND & NECK --- */}
      <group>
        {/* Brushed Brass Base & Pole */}
        <mesh position={[0, 0.015, 0]} receiveShadow>
          <cylinderGeometry args={[0.24, 0.26, 0.03, 36]} />
          <meshStandardMaterial color="#232529" roughness={0.55} metalness={0.35} />
        </mesh>
        <mesh position={[0, 0.46, 0]}>
          <cylinderGeometry args={[0.014, 0.014, 0.9, 16]} />
          <meshStandardMaterial color="#A68B5B" roughness={0.32} metalness={0.82} />
        </mesh>
        {/* Linen Mannequin Neck */}
        <mesh geometry={neckGeom} position={[0, 1.57, 0]} castShadow>
          <meshStandardMaterial color="#302E2B" roughness={0.88} metalness={0.04} />
        </mesh>
        {/* Brushed Brass Finial Top */}
        <mesh position={[0, 1.76, 0]} castShadow>
          <sphereGeometry args={[0.028, 24, 24]} />
          <meshStandardMaterial color="#A68B5B" roughness={0.28} metalness={0.86} />
        </mesh>
      </group>

      {/* --- UNDER-SHIRT & SILK TIE --- */}
      <group>
        {/* Crisp White Poplin Shirt Collar & Chest V-Zone */}
        <mesh position={[0, 1.46, 0.065]} castShadow>
          <cylinderGeometry args={[0.09, 0.135, 0.27, 24]} />
          <meshStandardMaterial color="#F7F6F2" roughness={0.62} />
        </mesh>
        {/* Collar wings */}
        <mesh position={[0, 1.6, 0.01]} rotation={[0.12, 0, 0]}>
          <cylinderGeometry args={[0.082, 0.088, 0.055, 24]} />
          <meshStandardMaterial color="#F7F6F2" roughness={0.58} />
        </mesh>
        {/* Silk Tie Knot & Blade */}
        <mesh position={[0, 1.56, 0.118]} rotation={[0.1, 0, 0]} castShadow>
          <coneGeometry args={[0.024, 0.048, 4]} />
          <meshPhysicalMaterial
            color={isTuxedoSatin ? '#111214' : '#1E2A3A'}
            roughness={0.3}
            sheen={0.7}
          />
        </mesh>
        <mesh position={[0, 1.4, 0.132]} castShadow>
          <boxGeometry args={[0.048, 0.28, 0.012]} />
          <meshPhysicalMaterial
            color={isTuxedoSatin ? '#111214' : '#1E2A3A'}
            roughness={0.32}
            sheen={0.7}
          />
        </mesh>
      </group>

      {/* --- WAISTCOAT (3-PIECE) --- */}
      {config.pieceCount === '3-piece' && (
        <group position={[0, 0.99, 0.126]}>
          <mesh geometry={waistcoatGeom} material={suitMaterial} castShadow />
          {/* Waistcoat buttons */}
          {(config.waistcoat?.closure === 'db-6'
            ? [
                [-0.036, 0.21],
                [0.036, 0.21],
                [-0.036, 0.14],
                [0.036, 0.14],
                [-0.036, 0.07],
                [0.036, 0.07],
              ]
            : [
                [0, 0.22],
                [0, 0.175],
                [0, 0.13],
                [0, 0.085],
                [0, 0.045],
              ]
          ).map(([bx, by], i) => (
            <mesh
              key={i}
              position={[bx, by, 0.028]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <cylinderGeometry args={[0.0085, 0.0085, 0.005, 16]} />
              <meshStandardMaterial {...buttonProps} />
            </mesh>
          ))}
        </group>
      )}

      {/* --- JACKET BODY & INTERIOR LINING --- */}
      <group>
        {/* Main Sculpted Torso */}
        <mesh
          geometry={torsoGeom}
          material={suitMaterial}
          position={[0, 0.95, 0]}
          castShadow
          receiveShadow
        />

        {/* Interior Bemberg Cupro Lining Shell & Monogram Badge */}
        <group position={[0, 1.24, 0.128]}>
          <mesh>
            <planeGeometry args={[0.24, 0.34]} />
            <meshPhysicalMaterial
              color={config.jacket.liningColorHex}
              roughness={0.25}
              metalness={0.05}
              sheen={0.65}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Embroidered Monogram Badge */}
          <mesh position={[0.055, 0.05, 0.004]}>
            <planeGeometry args={[0.11, 0.034]} />
            <meshStandardMaterial map={monogramTex} roughness={0.45} />
          </mesh>
        </group>

        {/* Left & Right Front Closure Panels (part slightly during Lining view) */}
        <group ref={leftPanelRef} position={[-0.12, 1.22, 0.142]}>
          <mesh position={[0.06, 0, 0]} material={suitMaterial} castShadow>
            <boxGeometry args={[isDoubleBreasted ? 0.155 : 0.128, 0.48, 0.018]} />
          </mesh>
        </group>
        <group ref={rightPanelRef} position={[0.12, 1.22, 0.142]}>
          <mesh position={[-0.06, 0, 0]} material={suitMaterial} castShadow>
            <boxGeometry args={[isDoubleBreasted ? 0.155 : 0.128, 0.48, 0.018]} />
          </mesh>
        </group>

        {/* Sculpted Lapels (Left & Right) */}
        <mesh
          geometry={lapelGeom}
          material={lapelMaterial}
          position={[0.004, 1.17, 0.148]}
          rotation={[0.06, 0.1, 0]}
          castShadow
        />
        <mesh
          geometry={lapelGeom}
          material={lapelMaterial}
          position={[-0.004, 1.17, 0.148]}
          rotation={[0.06, -0.1, 0]}
          scale={[-1, 1, 1]}
          castShadow
        />

        {/* Collar Back Roll */}
        <mesh
          position={[0, 1.585, -0.01]}
          rotation={[Math.PI / 2, 0, 0]}
          material={suitMaterial}
          castShadow
        >
          <torusGeometry args={[0.095, 0.018, 12, 28, Math.PI * 1.25]} />
        </mesh>

        {/* Front Closure Buttons */}
        {frontButtons.map((btn, idx) => (
          <mesh
            key={idx}
            position={[btn.x, btn.y, btn.z]}
            rotation={[Math.PI / 2, 0, 0]}
            castShadow
          >
            <cylinderGeometry args={[0.0125, 0.0125, 0.006, 20]} />
            <meshStandardMaterial {...buttonProps} />
          </mesh>
        ))}

        {/* --- POCKETS --- */}
        {/* Breast Pocket (Left Chest) */}
        {config.jacket.breastPocket !== 'none' && (
          <group position={[0.115, 1.405, 0.145]} rotation={[0, 0.35, -0.08]}>
            {config.jacket.breastPocket === 'welt' ? (
              <mesh material={suitMaterial} castShadow>
                <boxGeometry args={[0.088, 0.018, 0.012]} />
              </mesh>
            ) : (
              <mesh position={[0, -0.036, 0]} material={suitMaterial} castShadow>
                <boxGeometry args={[0.084, 0.088, 0.012]} />
              </mesh>
            )}
            {/* Crisp White Linen Pocket Square Accent */}
            <mesh position={[0, 0.016, -0.002]}>
              <boxGeometry args={[0.062, 0.018, 0.004]} />
              <meshStandardMaterial color="#F8F7F4" roughness={0.75} />
            </mesh>
          </group>
        )}

        {/* Hip Pockets (Left & Right) */}
        {[-1, 1].map((side) => {
          const isSlanted = config.jacket.hipPockets === 'slanted-flap';
          const tiltZ = isSlanted ? side * 0.21 : 0;
          return (
            <group
              key={side}
              position={[side * 0.135, 1.09, 0.132]}
              rotation={[0, side * 0.42, tiltZ]}
            >
              {config.jacket.hipPockets === 'patch' ? (
                <mesh position={[0, -0.048, 0]} material={suitMaterial} castShadow>
                  <boxGeometry args={[0.115, 0.125, 0.014]} />
                </mesh>
              ) : config.jacket.hipPockets === 'jetted' ? (
                <>
                  <mesh material={suitMaterial}>
                    <boxGeometry args={[0.12, 0.012, 0.008]} />
                  </mesh>
                  <mesh position={[0, 0, 0.005]}>
                    <boxGeometry args={[0.114, 0.004, 0.002]} />
                    <meshStandardMaterial color="#0d0e10" roughness={0.9} />
                  </mesh>
                </>
              ) : (
                // Flap or Slanted Flap
                <mesh position={[0, -0.016, 0.004]} material={suitMaterial} castShadow>
                  <boxGeometry args={[0.125, 0.044, 0.012]} />
                </mesh>
              )}
            </group>
          );
        })}

        {/* Optional Ticket Pocket (Right Hip above main pocket) */}
        {config.jacket.ticketPocket && (
          <group position={[-0.135, 1.158, 0.135]} rotation={[0, -0.42, 0]}>
            <mesh material={suitMaterial} castShadow>
              <boxGeometry args={[0.072, 0.032, 0.01]} />
            </mesh>
          </group>
        )}

        {/* --- BACK VENTS --- */}
        {config.jacket.vents === 'single' && (
          <mesh position={[0, 1.05, -0.148]}>
            <boxGeometry args={[0.008, 0.21, 0.01]} />
            <meshStandardMaterial color="#0e0f12" roughness={0.95} />
          </mesh>
        )}
        {config.jacket.vents === 'double' && (
          <>
            <mesh position={[-0.11, 1.05, -0.138]} rotation={[0, 0.35, 0]}>
              <boxGeometry args={[0.008, 0.21, 0.01]} />
              <meshStandardMaterial color="#0e0f12" roughness={0.95} />
            </mesh>
            <mesh position={[0.11, 1.05, -0.138]} rotation={[0, -0.35, 0]}>
              <boxGeometry args={[0.008, 0.21, 0.01]} />
              <meshStandardMaterial color="#0e0f12" roughness={0.95} />
            </mesh>
          </>
        )}

        {/* --- SHOULDERS & ARTICULATED SLEEVES --- */}
        {[-1, 1].map((side) => (
          <group key={side}>
            {/* Shoulder Cap */}
            <mesh
              position={[side * 0.235, 1.5, 0]}
              scale={shoulderScale}
              material={suitMaterial}
              castShadow
            >
              <sphereGeometry args={[0.074, 24, 20]} />
            </mesh>

            {/* Tapered Sleeve */}
            <group
              position={[side * 0.275, 1.22, 0.01]}
              rotation={[0.04, 0, side * 0.11]}
            >
              <mesh geometry={sleeveGeom} material={suitMaterial} castShadow />

              {/* Shirt Cuff Peek (1.2 cm) */}
              <mesh position={[0, -0.298, 0]}>
                <cylinderGeometry args={[0.045, 0.044, 0.024, 20]} />
                <meshStandardMaterial color="#F7F6F2" roughness={0.62} />
              </mesh>

              {/* 4 Sleeve Cuff Buttons */}
              {[0, 1, 2, 3].map((bIdx) => (
                <group
                  key={bIdx}
                  position={[
                    side * 0.048,
                    -0.25 + bIdx * cuffButtonSpacing,
                    -0.012,
                  ]}
                >
                  <mesh rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.0075, 0.0075, 0.005, 16]} />
                    <meshStandardMaterial {...buttonProps} />
                  </mesh>
                  {config.jacket.sleeveButtons === 'functional-4' && (
                    <mesh position={[side * 0.002, 0, 0.01]}>
                      <boxGeometry args={[0.002, 0.004, 0.014]} />
                      <meshStandardMaterial color="#A68B5B" roughness={0.6} />
                    </mesh>
                  )}
                </group>
              ))}
            </group>
          </group>
        ))}
      </group>

      {/* --- TROUSERS --- */}
      <group position={[0, 0.05, 0]}>
        {/* Waistband & Pelvis Block */}
        <mesh position={[0, 0.91, 0]} material={suitMaterial} castShadow>
          <cylinderGeometry args={[0.188, 0.196, 0.14, 32]} />
        </mesh>

        {/* Waistband Details: Belt Loops vs Brass Side-Adjusters vs Extended Tab */}
        {config.trousers.waistband === 'side-adjusters' &&
          [-1, 1].map((side) => (
            <group key={side} position={[side * 0.192, 0.945, 0.01]}>
              <mesh material={suitMaterial}>
                <boxGeometry args={[0.012, 0.02, 0.065]} />
              </mesh>
              <mesh position={[side * 0.004, 0, 0.018]}>
                <boxGeometry args={[0.008, 0.022, 0.014]} />
                <meshStandardMaterial
                  color="#A68B5B"
                  roughness={0.3}
                  metalness={0.85}
                />
              </mesh>
            </group>
          ))}

        {config.trousers.waistband === 'belt-loops' &&
          [-0.14, -0.05, 0.05, 0.14].map((xPos, idx) => (
            <mesh
              key={idx}
              position={[xPos, 0.945, Math.sqrt(Math.max(0.01, 0.19 * 0.19 - xPos * xPos))]}
              material={suitMaterial}
            >
              <boxGeometry args={[0.012, 0.044, 0.012]} />
            </mesh>
          ))}

        {config.trousers.waistband === 'extended-tab' && (
          <mesh position={[0.025, 0.948, 0.188]} material={suitMaterial}>
            <boxGeometry args={[0.095, 0.032, 0.012]} />
          </mesh>
        )}

        {/* Front Pleats Ridges */}
        {config.trousers.pleats !== 'flat-front' &&
          [-1, 1].map((side) => (
            <group key={side}>
              <mesh position={[side * 0.075, 0.85, 0.172]} material={suitMaterial}>
                <boxGeometry args={[0.012, 0.13, 0.012]} />
              </mesh>
              {config.trousers.pleats === 'double-pleat' && (
                <mesh position={[side * 0.11, 0.855, 0.155]} material={suitMaterial}>
                  <boxGeometry args={[0.01, 0.11, 0.01]} />
                </mesh>
              )}
            </group>
          ))}

        {/* Left & Right Tapered Legs */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.096, 0, 0]}>
            <mesh
              geometry={trouserLegGeom}
              material={suitMaterial}
              castShadow
              receiveShadow
            />
            {/* Turn-up Hem Cuffs (4cm / 5cm) */}
            {cuffHeight > 0 && (
              <mesh
                position={[0, cuffHeight / 2, 0]}
                material={suitMaterial}
                castShadow
              >
                <cylinderGeometry
                  args={[
                    fitRadii.ankle * 1.07,
                    fitRadii.ankle * 1.06,
                    cuffHeight,
                    28,
                  ]}
                />
              </mesh>
            )}
          </group>
        ))}
      </group>
    </group>
  );
};
