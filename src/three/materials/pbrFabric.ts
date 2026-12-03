import * as THREE from 'three';
import type { Fabric, WeaveType } from '../../types/fabric';
import { assetUrl } from '../../utils/assets';

export type FabricTextureFolder =
  | 'wool_twill'
  | 'flannel'
  | 'linen'
  | 'herringbone'
  | 'satin';

export function getTextureFolderForWeave(weave: WeaveType): FabricTextureFolder {
  switch (weave) {
    case 'flannel':
      return 'flannel';
    case 'linen':
      return 'linen';
    case 'herringbone':
    case 'glen-check':
    case 'birdseye':
      return 'herringbone';
    case 'poplin':
      return 'wool_twill';
    case 'twill':
    case 'hopsack':
    case 'pinstripe':
    case 'oxford':
    default:
      return 'wool_twill';
  }
}

export function getFabricSwatchTextureUrl(weave: WeaveType): string {
  const folder = getTextureFolderForWeave(weave);
  return assetUrl(`textures/fabrics/${folder}/diff.jpg`);
}

export interface ScannedPbrMaps {
  map: THREE.Texture;
  normalMap: THREE.Texture;
  roughnessMap: THREE.Texture;
}

const loader = new THREE.TextureLoader();
const mapCache = new Map<string, ScannedPbrMaps>();

function configureTiledTexture(
  tex: THREE.Texture,
  repeat: number,
  isColor: boolean
): THREE.Texture {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = 8;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

export function loadScannedPbrMaps(
  folder: FabricTextureFolder,
  repeat = 6
): ScannedPbrMaps {
  const key = `${folder}:${repeat}`;
  const cached = mapCache.get(key);
  if (cached) return cached;

  const map = configureTiledTexture(
    loader.load(assetUrl(`textures/fabrics/${folder}/diff.jpg`)),
    repeat,
    true
  );
  const normalMap = configureTiledTexture(
    loader.load(assetUrl(`textures/fabrics/${folder}/nor.jpg`)),
    repeat,
    false
  );
  const roughnessMap = configureTiledTexture(
    loader.load(assetUrl(`textures/fabrics/${folder}/rough.jpg`)),
    repeat,
    false
  );

  const entry: ScannedPbrMaps = { map, normalMap, roughnessMap };
  mapCache.set(key, entry);
  return entry;
}

/**
 * Computes a lifted tint color so multiplying against the scanned neutral weave
 * diffuse map preserves authentic dark navy / charcoal / sand tailoring tones.
 */
function computeTintedColor(hex: string): THREE.Color {
  const c = new THREE.Color(hex);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  // Lift luminance slightly to compensate for scanned fabric diffuse albedo (~0.65 avg)
  const liftedL = Math.min(0.95, hsl.l * 1.32 + 0.04);
  c.setHSL(hsl.h, Math.min(1, hsl.s * 1.08), liftedL);
  return c;
}

export function createPbrFabricMaterial(
  fabric: Fabric,
  repeat = 6
): THREE.MeshPhysicalMaterial {
  const folder = getTextureFolderForWeave(fabric.weave);
  const maps = loadScannedPbrMaps(folder, repeat);
  const tint = computeTintedColor(fabric.baseColorHex);
  const sheenColor = new THREE.Color(fabric.baseColorHex).offsetHSL(0, -0.05, 0.22);

  return new THREE.MeshPhysicalMaterial({
    color: tint,
    map: maps.map,
    normalMap: maps.normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: maps.roughnessMap,
    roughness: Math.min(1, Math.max(0.42, fabric.roughness)),
    metalness: 0.02,
    sheen: Math.max(0.2, fabric.sheen),
    sheenRoughness: Math.max(0.35, fabric.roughness * 0.85),
    sheenColor,
    side: THREE.DoubleSide,
  });
}

export function createSatinMaterial(hexColor: string): THREE.MeshPhysicalMaterial {
  const maps = loadScannedPbrMaps('satin', 5);
  const tint = computeTintedColor(hexColor);
  return new THREE.MeshPhysicalMaterial({
    color: tint,
    map: maps.map,
    normalMap: maps.normalMap,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: maps.roughnessMap,
    roughness: 0.28,
    metalness: 0.08,
    sheen: 0.85,
    sheenRoughness: 0.28,
    sheenColor: new THREE.Color('#ffffff'),
    side: THREE.DoubleSide,
  });
}

export function createLiningMaterial(hexColor: string): THREE.MeshPhysicalMaterial {
  const maps = loadScannedPbrMaps('satin', 4);
  const tint = computeTintedColor(hexColor);
  return new THREE.MeshPhysicalMaterial({
    color: tint,
    map: maps.map,
    normalMap: maps.normalMap,
    normalScale: new THREE.Vector2(0.35, 0.35),
    roughnessMap: maps.roughnessMap,
    roughness: 0.32,
    metalness: 0.06,
    sheen: 0.72,
    sheenRoughness: 0.3,
    sheenColor: new THREE.Color(hexColor).offsetHSL(0, 0, 0.25),
    side: THREE.DoubleSide,
  });
}
