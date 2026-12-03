import * as THREE from 'three';
import type { LapelStyle, LapelWidth } from '../../types/configurator';

export function getLapelWidthScale(width: LapelWidth): number {
  switch (width) {
    case 'slim':
      return 0.82;
    case 'wide':
      return 1.22;
    case 'standard':
    default:
      return 1.0;
  }
}

/**
 * Creates one half (right side; mirror X for left side) of a tailored jacket lapel
 * using ExtrudeGeometry for crisp architectural bevels.
 */
export function createLapelGeometry(
  style: LapelStyle,
  width: LapelWidth
): THREE.BufferGeometry {
  const wScale = getLapelWidthScale(width);
  const shape = new THREE.Shape();

  if (style === 'shawl') {
    shape.moveTo(0.0, 0.0);
    shape.bezierCurveTo(
      0.06 * wScale,
      0.08,
      0.115 * wScale,
      0.22,
      0.095 * wScale,
      0.34
    );
    shape.bezierCurveTo(
      0.085 * wScale,
      0.4,
      0.05 * wScale,
      0.43,
      0.015,
      0.44
    );
    shape.lineTo(0.0, 0.36);
    shape.lineTo(0.0, 0.0);
  } else if (style === 'peak') {
    shape.moveTo(0.0, 0.0);
    shape.lineTo(0.055 * wScale, 0.14);
    shape.lineTo(0.125 * wScale, 0.35); // Dramatic upward peak wing
    shape.lineTo(0.065 * wScale, 0.31); // Gorge notch
    shape.lineTo(0.082 * wScale, 0.41); // Upper collar leaf
    shape.lineTo(0.018, 0.44);
    shape.lineTo(0.0, 0.35);
    shape.lineTo(0.0, 0.0);
  } else {
    // Classic Notch lapel
    shape.moveTo(0.0, 0.0);
    shape.lineTo(0.05 * wScale, 0.13);
    shape.lineTo(0.105 * wScale, 0.31); // Outer notch point
    shape.lineTo(0.068 * wScale, 0.335); // Step cutout
    shape.lineTo(0.092 * wScale, 0.385); // Upper collar step
    shape.lineTo(0.02, 0.44);
    shape.lineTo(0.0, 0.35);
    shape.lineTo(0.0, 0.0);
  }

  const extrudeSettings: THREE.ExtrudeGeometryOptions = {
    depth: 0.012,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.003,
    bevelThickness: 0.003,
  };

  const geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geom.computeVertexNormals();
  return geom;
}
