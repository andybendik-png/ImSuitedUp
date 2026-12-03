import * as THREE from 'three';

export function createWaistcoatBodyGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  // Tailored waistcoat front panel with lower points and crisp V-neck
  shape.moveTo(0.0, 0.05);
  shape.lineTo(0.075, 0.0);
  shape.lineTo(0.165, 0.06);
  shape.lineTo(0.175, 0.34);
  shape.lineTo(0.11, 0.42);
  shape.lineTo(0.0, 0.25); // Center V-neck apex
  shape.lineTo(-0.11, 0.42);
  shape.lineTo(-0.175, 0.34);
  shape.lineTo(-0.165, 0.06);
  shape.lineTo(-0.075, 0.0);
  shape.lineTo(0.0, 0.05);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.025,
    bevelEnabled: true,
    bevelSize: 0.004,
    bevelThickness: 0.004,
    bevelSegments: 2,
  });
  geom.computeVertexNormals();
  return geom;
}
