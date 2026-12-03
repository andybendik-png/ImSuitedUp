import * as THREE from 'three';
import type { ShoulderStyle } from '../../types/configurator';

/**
 * Creates a sculpted anatomical jacket torso profile using LatheGeometry
 * slightly flattened front-to-back to match a tailored men's suit form.
 */
export function createJacketTorsoGeometry(): THREE.BufferGeometry {
  const points: THREE.Vector2[] = [
    new THREE.Vector2(0.205, 0.0),   // Hem bottom
    new THREE.Vector2(0.195, 0.09),  // Hip
    new THREE.Vector2(0.172, 0.22),  // Suppressed tailored waist
    new THREE.Vector2(0.184, 0.34),  // Ribcage
    new THREE.Vector2(0.212, 0.48),  // Full chest
    new THREE.Vector2(0.218, 0.56),  // Upper chest / shoulder base
    new THREE.Vector2(0.165, 0.62),  // Shoulder slope
    new THREE.Vector2(0.085, 0.65),  // Collar base
  ];

  const geom = new THREE.LatheGeometry(points, 40);
  // Sculpt oval torso cross-section (wider X, trimmer Z)
  geom.scale(1.16, 1.0, 0.72);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Creates a tapered articulated sleeve geometry.
 */
export function createSleeveGeometry(): THREE.BufferGeometry {
  const geom = new THREE.CylinderGeometry(0.068, 0.048, 0.58, 24, 8, false);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Returns shoulder cap scale multipliers based on ShoulderStyle.
 */
export function getShoulderScale(shoulder: ShoulderStyle): [number, number, number] {
  switch (shoulder) {
    case 'structured':
      return [1.14, 1.12, 1.06];
    case 'spalla-camicia':
      return [0.92, 0.88, 0.94];
    case 'natural':
    default:
      return [1.02, 1.0, 1.0];
  }
}

/**
 * Creates the minimalist tailor's mannequin neck and brass finial stand.
 */
export function createMannequinNeckGeometry(): THREE.BufferGeometry {
  const points: THREE.Vector2[] = [
    new THREE.Vector2(0.086, 0.0),
    new THREE.Vector2(0.072, 0.06),
    new THREE.Vector2(0.068, 0.13),
    new THREE.Vector2(0.074, 0.16),
    new THREE.Vector2(0.02, 0.17),
    new THREE.Vector2(0.0, 0.172),
  ];
  const geom = new THREE.LatheGeometry(points, 28);
  geom.computeVertexNormals();
  return geom;
}
