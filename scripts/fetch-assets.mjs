#!/usr/bin/env node
/**
 * Autonomous Real Asset Acquisition & Verification Script
 * Downloads real CC0 scanned PBR fabric maps (Poly Haven), studio HDRI,
 * and sculpted 3D garment GLB models into public/, verifying HTTP 200 and non-zero size.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

const DOWNLOADS = [
  // 1. Real Scanned PBR Fabric Maps (Poly Haven CC0 — 1K JPG for crisp web performance)
  // wool_twill -> bi_stretch
  {
    url: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/bi_stretch/bi_stretch_diff_1k.jpg',
    dest: 'public/textures/fabrics/wool_twill/diff.jpg',
  },
  {
    url: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/bi_stretch/bi_stretch_nor_gl_1k.jpg',
    dest: 'public/textures/fabrics/wool_twill/nor.jpg',
  },
  {
    url: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/bi_stretch/bi_stretch_rough_1k.jpg',
    dest: 'public/textures/fabrics/wool_twill/rough.jpg',
  },
  // flannel -> caban
  {
    url: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/caban/caban_diff_1k.jpg',
    dest: 'public/textures/fabrics/flannel/diff.jpg',
  },
  {
    url: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/caban/caban_nor_gl_1k.jpg',
    dest: 'public/textures/fabrics/flannel/nor.jpg',
  },
  {
    url: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/caban/caban_rough_1k.jpg',
    dest: 'public/textures/fabrics/flannel/rough.jpg',
  },
  // linen -> rough_linen
  {
    url: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/rough_linen/rough_linen_diff_1k.jpg',
    dest: 'public/textures/fabrics/linen/diff.jpg',
  },
  {
    url: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/rough_linen/rough_linen_nor_gl_1k.jpg',
    dest: 'public/textures/fabrics/linen/nor.jpg',
  },
  {
    url: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/rough_linen/rough_linen_rough_1k.jpg',
    dest: 'public/textures/fabrics/linen/rough.jpg',
  },
  // herringbone -> poly_wool_herringbone
  {
    url: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/poly_wool_herringbone/poly_wool_herringbone_diff_1k.jpg',
    dest: 'public/textures/fabrics/herringbone/diff.jpg',
  },
  {
    url: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/poly_wool_herringbone/poly_wool_herringbone_nor_gl_1k.jpg',
    dest: 'public/textures/fabrics/herringbone/nor.jpg',
  },
  {
    url: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/poly_wool_herringbone/poly_wool_herringbone_rough_1k.jpg',
    dest: 'public/textures/fabrics/herringbone/rough.jpg',
  },
  // satin -> crepe_satin
  {
    url: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/crepe_satin/crepe_satin_diff_1k.jpg',
    dest: 'public/textures/fabrics/satin/diff.jpg',
  },
  {
    url: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/crepe_satin/crepe_satin_nor_gl_1k.jpg',
    dest: 'public/textures/fabrics/satin/nor.jpg',
  },
  {
    url: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/crepe_satin/crepe_satin_rough_1k.jpg',
    dest: 'public/textures/fabrics/satin/rough.jpg',
  },

  // 2. Real Studio Softbox HDRI (Poly Haven CC0 — 1K HDR)
  {
    url: 'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/studio_small_09_1k.hdr',
    dest: 'public/hdri/studio.hdr',
  },

  // 3. Real High-Poly Sculpted 3D Garment GLB Models
  {
    url: 'https://raw.githubusercontent.com/magaliek/case-blazer-3d/main/assets/blazer_web.glb',
    dest: 'public/models/suit-master.glb',
  },
  {
    url: 'https://raw.githubusercontent.com/RealityshopTeam/realityshop_project/main/imgs/realistic_dress_shirt.glb',
    dest: 'public/models/shirt-master.glb',
  },
];

async function downloadFile({ url, dest }) {
  const fullPath = path.join(ROOT, dest);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });

  if (fs.existsSync(fullPath) && fs.statSync(fullPath).size > 1024) {
    console.log(`[SKIP] ${dest} (${(fs.statSync(fullPath).size / 1024).toFixed(1)} KB)`);
    return;
  }

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} downloading ${url}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 1024) {
    throw new Error(`File too small (${buf.length} bytes) for ${dest}`);
  }
  fs.writeFileSync(fullPath, buf);
  console.log(`[OK]   ${dest} (${(buf.length / 1024).toFixed(1)} KB)`);
}

function inspectGlbJson(glbPath) {
  const buf = fs.readFileSync(glbPath);
  const magic = buf.subarray(0, 4).toString('utf8');
  if (magic !== 'glTF') {
    throw new Error(`${glbPath} is not a valid binary glTF file (magic=${magic})`);
  }
  const jsonLen = buf.readUInt32LE(12);
  const jsonStr = buf.subarray(20, 20 + jsonLen).toString('utf8');
  const gltf = JSON.parse(jsonStr);
  const nodes = (gltf.nodes || []).map((n, i) => n.name || `node_${i}`);
  const meshes = (gltf.meshes || []).map((m, i) => m.name || `mesh_${i}`);
  const materials = (gltf.materials || []).map((m, i) => m.name || `mat_${i}`);
  const exts = gltf.extensionsUsed || [];
  console.log(`\n=== GLB INSPECT: ${path.basename(glbPath)} ===`);
  console.log('Extensions:', exts);
  console.log('Materials:', materials);
  console.log('Meshes:', meshes);
  console.log('Nodes:', nodes.slice(0, 40));
}

async function main() {
  for (const item of DOWNLOADS) {
    await downloadFile(item);
  }
  inspectGlbJson(path.join(ROOT, 'public/models/suit-master.glb'));
  inspectGlbJson(path.join(ROOT, 'public/models/shirt-master.glb'));
  console.log('\nAll 3D & PBR assets verified successfully.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
