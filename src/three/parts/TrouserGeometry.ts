import * as THREE from 'three';
import type { TrouserFit } from '../../types/configurator';

export function getTrouserFitRadii(fit: TrouserFit): {
  thigh: number;
  knee: number;
  ankle: number;
} {
  switch (fit) {
    case 'slim':
      return { thigh: 0.092, knee: 0.072, ankle: 0.058 };
    case 'relaxed':
      return { thigh: 0.114, knee: 0.094, ankle: 0.08 };
    case 'tailored':
    default:
      return { thigh: 0.102, knee: 0.082, ankle: 0.068 };
  }
}

export function createTrouserLegGeometry(fit: TrouserFit): THREE.BufferGeometry {
  const { thigh, knee, ankle } = getTrouserFitRadii(fit);
  const points: THREE.Vector2[] = [
    new THREE.Vector2(ankle, 0.0),
    new THREE.Vector2(ankle * 1.03, 0.12),
    new THREE.Vector2(knee, 0.42),
    new THREE.Vector2(thigh, 0.78),
    new THREE.Vector2(thigh * 1.04, 0.9),
  ];

  const geom = new THREE.LatheGeometry(points, 28);
  // Subtle front crease shaping
  geom.scale(0.95, 1.0, 1.06);
  geom.computeVertexNormals();
  return geom;
}
