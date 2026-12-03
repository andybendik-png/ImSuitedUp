import * as THREE from 'three';
import type { Fabric } from '../types/fabric';

export interface PBRTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpScale: number;
}

const textureCache = new Map<string, PBRTextureSet>();

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function clampByte(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function pseudoRandom(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 12.9898 + y * 78.233 + seed * 37.719) * 43758.5453;
  return n - Math.floor(n);
}

function configureTexture(tex: THREE.CanvasTexture, isColor: boolean): THREE.CanvasTexture {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.anisotropy = 8;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

export function getFabricTextures(fabric: Fabric): PBRTextureSet {
  const cached = textureCache.get(fabric.id);
  if (cached) return cached;

  const size = 256;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const albedoCtx = albedoCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const roughCtx = roughCanvas.getContext('2d')!;

  const albedoData = albedoCtx.createImageData(size, size);
  const bumpData = bumpCtx.createImageData(size, size);
  const roughData = roughCtx.createImageData(size, size);

  const [br, bg, bb] = hexToRgb(fabric.baseColorHex);
  const [sr, sg, sb] = hexToRgb(fabric.secondaryColorHex ?? fabric.baseColorHex);
  const baseRoughByte = Math.round(fabric.roughness * 255);
  const seed = fabric.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const idx = (y * size + x) * 4;
      const noise = (pseudoRandom(x, y, seed) - 0.5) * 0.08;

      let lumDelta = noise;
      let heightVal = 128 + noise * 180;
      let mixSecondary = 0;

      switch (fabric.weave) {
        case 'twill': {
          const diag = (x + y) % 6;
          const ridge = diag < 3 ? 0.035 : -0.035;
          lumDelta += ridge;
          heightVal += ridge * 700;
          break;
        }
        case 'herringbone': {
          const band = Math.floor(x / 16) % 2;
          const phase = band === 0 ? (x + y) % 8 : (x - y + 256) % 8;
          const ridge = phase < 4 ? 0.045 : -0.045;
          lumDelta += ridge;
          heightVal += ridge * 800;
          if (phase < 2) mixSecondary = 0.28;
          break;
        }
        case 'flannel': {
          const fuzz = (pseudoRandom(x, y, seed + 7) - 0.5) * 0.12;
          const softWave = Math.sin(x * 0.25) * Math.cos(y * 0.25) * 0.025;
          lumDelta += fuzz + softWave;
          heightVal = 128 + (fuzz + softWave) * 450;
          break;
        }
        case 'linen': {
          const slubX = Math.sin(y * 0.7 + pseudoRandom(0, y, seed) * 3) * 0.04;
          const slubY = Math.sin(x * 0.7 + pseudoRandom(x, 0, seed + 3) * 3) * 0.04;
          const cross = ((x % 4 === 0) !== (y % 4 === 0)) ? 0.03 : -0.02;
          lumDelta += slubX + slubY + cross;
          heightVal += (slubX + slubY + cross) * 650;
          break;
        }
        case 'hopsack': {
          const bx = Math.floor(x / 3) % 2;
          const by = Math.floor(y / 3) % 2;
          const cell = bx === by ? 0.045 : -0.045;
          lumDelta += cell;
          heightVal += cell * 850;
          break;
        }
        case 'birdseye': {
          const dx = x % 6;
          const dy = y % 6;
          const isDot = (dx === 2 && dy === 2) || (dx === 5 && dy === 5);
          if (isDot) {
            mixSecondary = 0.45;
            heightVal += 42;
          } else {
            heightVal -= 12;
          }
          break;
        }
        case 'pinstripe': {
          const diag = (x + y) % 6;
          const ridge = diag < 3 ? 0.025 : -0.025;
          lumDelta += ridge;
          heightVal += ridge * 500;
          const stripePos = x % 28;
          if (stripePos === 0 || stripePos === 1) {
            mixSecondary = stripePos === 0 ? 0.75 : 0.4;
            heightVal += 24;
          }
          break;
        }
        case 'glen-check': {
          const gx = Math.floor(x / 32) % 2;
          const gy = Math.floor(y / 32) % 2;
          const micro = ((x % 4 < 2) !== (y % 4 < 2)) ? 0.07 : -0.07;
          const block = gx === gy ? 0.05 : -0.05;
          lumDelta += micro * 0.6 + block;
          heightVal += micro * 450;
          if (x % 64 === 0 || y % 64 === 0) {
            mixSecondary = 0.55;
          }
          break;
        }
        case 'poplin': {
          const rib = y % 2 === 0 ? 0.015 : -0.015;
          lumDelta += rib;
          heightVal += rib * 350;
          break;
        }
        case 'oxford': {
          const basket = (x % 4 < 2) === (y % 4 < 2) ? 0.035 : -0.035;
          lumDelta += basket;
          heightVal += basket * 620;
          break;
        }
      }

      const r = br * (1 - mixSecondary) + sr * mixSecondary;
      const g = bg * (1 - mixSecondary) + sg * mixSecondary;
      const b = bb * (1 - mixSecondary) + sb * mixSecondary;
      const factor = 1 + lumDelta;

      albedoData.data[idx] = clampByte(r * factor);
      albedoData.data[idx + 1] = clampByte(g * factor);
      albedoData.data[idx + 2] = clampByte(b * factor);
      albedoData.data[idx + 3] = 255;

      const hByte = clampByte(heightVal);
      bumpData.data[idx] = hByte;
      bumpData.data[idx + 1] = hByte;
      bumpData.data[idx + 2] = hByte;
      bumpData.data[idx + 3] = 255;

      const rByte = clampByte(baseRoughByte + (hByte - 128) * 0.25);
      roughData.data[idx] = rByte;
      roughData.data[idx + 1] = rByte;
      roughData.data[idx + 2] = rByte;
      roughData.data[idx + 3] = 255;
    }
  }

  albedoCtx.putImageData(albedoData, 0, 0);
  bumpCtx.putImageData(bumpData, 0, 0);
  roughCtx.putImageData(roughData, 0, 0);

  const bumpScale =
    fabric.weave === 'flannel' || fabric.weave === 'linen'
      ? 0.016
      : fabric.weave === 'hopsack' || fabric.weave === 'herringbone'
      ? 0.014
      : fabric.weave === 'poplin'
      ? 0.006
      : 0.01;

  const set: PBRTextureSet = {
    map: configureTexture(new THREE.CanvasTexture(albedoCanvas), true),
    bumpMap: configureTexture(new THREE.CanvasTexture(bumpCanvas), false),
    roughnessMap: configureTexture(new THREE.CanvasTexture(roughCanvas), false),
    bumpScale,
  };

  textureCache.set(fabric.id, set);
  return set;
}

export function createMonogramTexture(
  text: string,
  colorHex: string,
  bgHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle stitched border frame
  ctx.strokeStyle = colorHex;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 2;
  ctx.strokeRect(16, 16, canvas.width - 32, canvas.height - 32);
  ctx.globalAlpha = 1;

  const display = text.trim() || 'ATELIER NORD';
  ctx.fillStyle = colorHex;
  ctx.font = 'italic 500 44px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(display, canvas.width / 2, canvas.height / 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function disposeAllTextureSets(): void {
  for (const set of textureCache.values()) {
    set.map.dispose();
    set.bumpMap.dispose();
    set.roughnessMap.dispose();
  }
  textureCache.clear();
}
