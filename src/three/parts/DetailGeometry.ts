import type { ButtonColor, JacketClosure } from '../../types/configurator';

export function getButtonMaterialProps(color: ButtonColor): {
  color: string;
  roughness: number;
  metalness: number;
} {
  switch (color) {
    case 'horn-brown':
      return { color: '#6E4B32', roughness: 0.32, metalness: 0.08 };
    case 'corozo-navy':
      return { color: '#1D293B', roughness: 0.55, metalness: 0.04 };
    case 'matte-black':
      return { color: '#141416', roughness: 0.72, metalness: 0.05 };
    case 'mother-of-pearl':
      return { color: '#E4E0D8', roughness: 0.18, metalness: 0.25 };
    case 'horn-dark':
    default:
      return { color: '#24201E', roughness: 0.35, metalness: 0.08 };
  }
}

export interface ButtonPlacement {
  x: number;
  y: number;
  z: number;
}

export function getFrontButtonPlacements(closure: JacketClosure): ButtonPlacement[] {
  const z = 0.162;
  switch (closure) {
    case 'sb-1':
      return [{ x: 0, y: 1.18, z }];
    case 'sb-2':
      return [
        { x: 0, y: 1.21, z },
        { x: 0, y: 1.11, z },
      ];
    case 'sb-3':
      return [
        { x: 0, y: 1.29, z },
        { x: 0, y: 1.19, z },
        { x: 0, y: 1.09, z },
      ];
    case 'db-4x2':
      return [
        { x: -0.052, y: 1.21, z },
        { x: 0.052, y: 1.21, z },
        { x: -0.052, y: 1.11, z },
        { x: 0.052, y: 1.11, z },
      ];
    case 'db-6x2':
      return [
        { x: -0.062, y: 1.31, z },
        { x: 0.062, y: 1.31, z },
        { x: -0.052, y: 1.21, z },
        { x: 0.052, y: 1.21, z },
        { x: -0.052, y: 1.11, z },
        { x: 0.052, y: 1.11, z },
      ];
  }
}
