import * as THREE from 'three';
import { Geometry3DConfig } from '../types/studio';

export interface BuiltShapeInfo {
  id: string;
  name: string;
  nameAr: string;
  icon: string;
}

export const STUDIO_3D_SHAPES: BuiltShapeInfo[] = [
  { id: 'algammal-emblem', name: 'ALGAMMAL Emblem', nameAr: 'شعار الجمال الملكي', icon: '🔺' },
  { id: 'crown', name: 'Royal Crown', nameAr: 'تاج ملكي', icon: '👑' },
  { id: 'star', name: '3D Star', nameAr: 'نجمة ثلاثية', icon: '⭐' },
  { id: 'shield', name: 'Hero Shield', nameAr: 'درع بطولي', icon: '🛡️' },
  { id: 'diamond', name: 'Diamond Gem', nameAr: 'ماسة هندسية', icon: '💎' },
  { id: 'hexagon', name: 'Cyber Hexagon', nameAr: 'سداسي تقني', icon: '⬡' },
  { id: 'heart', name: 'Glossy Heart', nameAr: 'قلب مجسم', icon: '❤️' },
  { id: 'lightning', name: 'Thunder Bolt', nameAr: 'برق طاقة', icon: '⚡' },
  { id: 'ring', name: 'Orbital Ring', nameAr: 'حلقة مدارية', icon: '⭕' },
];

export function getBuiltInShapePaths(shapeId: string): THREE.Shape[] {
  const s = new THREE.Shape();

  if (shapeId === 'star') {
    const spikes = 5;
    const outerR = 1.6;
    const innerR = 0.7;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / spikes - Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = -Math.sin(a) * r;
      if (i === 0) s.moveTo(x, y);
      else s.lineTo(x, y);
    }
    s.closePath();
    return [s];
  }

  if (shapeId === 'crown') {
    s.moveTo(-1.6, -0.9);
    s.lineTo(-1.8, 0.7);
    s.lineTo(-0.8, 0.0);
    s.lineTo(0, 1.15);
    s.lineTo(0.8, 0.0);
    s.lineTo(1.8, 0.7);
    s.lineTo(1.6, -0.9);
    s.closePath();
    return [s];
  }

  if (shapeId === 'shield') {
    s.moveTo(0, 1.6);
    s.lineTo(1.4, 1.1);
    s.quadraticCurveTo(1.45, -0.5, 0, -1.6);
    s.quadraticCurveTo(-1.45, -0.5, -1.4, 1.1);
    s.closePath();
    return [s];
  }

  if (shapeId === 'diamond') {
    s.moveTo(0, 1.6);
    s.lineTo(1.45, 0.25);
    s.lineTo(0, -1.6);
    s.lineTo(-1.45, 0.25);
    s.closePath();
    return [s];
  }

  if (shapeId === 'hexagon') {
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const x = Math.cos(a) * 1.5;
      const y = Math.sin(a) * 1.5;
      if (i === 0) s.moveTo(x, y);
      else s.lineTo(x, y);
    }
    s.closePath();
    const hole = new THREE.Path();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const x = Math.cos(a) * 0.85;
      const y = Math.sin(a) * 0.85;
      if (i === 0) hole.moveTo(x, y);
      else hole.lineTo(x, y);
    }
    hole.closePath();
    s.holes.push(hole);
    return [s];
  }

  if (shapeId === 'heart') {
    s.moveTo(0, -1.2);
    s.bezierCurveTo(1.8, -0.2, 1.8, 1.4, 0.75, 1.4);
    s.bezierCurveTo(0.25, 1.4, 0, 0.9, 0, 0.75);
    s.bezierCurveTo(0, 0.9, -0.25, 1.4, -0.75, 1.4);
    s.bezierCurveTo(-1.8, 1.4, -1.8, -0.2, 0, -1.2);
    s.closePath();
    return [s];
  }

  if (shapeId === 'lightning') {
    s.moveTo(0.3, 1.7);
    s.lineTo(-1.0, -0.1);
    s.lineTo(-0.1, -0.1);
    s.lineTo(-0.5, -1.7);
    s.lineTo(1.0, 0.15);
    s.lineTo(0.1, 0.15);
    s.closePath();
    return [s];
  }

  if (shapeId === 'ring') {
    s.absarc(0, 0, 1.5, 0, Math.PI * 2, false);
    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.95, 0, Math.PI * 2, true);
    s.holes.push(hole);
    return [s];
  }

  // Default: ALGAMMAL geometric emblem (A-crown pyramid with cut triangle)
  s.moveTo(0, 1.65);
  s.lineTo(1.55, -1.25);
  s.lineTo(0.85, -1.25);
  s.lineTo(0, 0.45);
  s.lineTo(-0.85, -1.25);
  s.lineTo(-1.55, -1.25);
  s.closePath();

  const bar = new THREE.Shape();
  bar.moveTo(-0.7, -0.65);
  bar.lineTo(0.7, -0.65);
  bar.lineTo(0.5, -1.05);
  bar.lineTo(-0.5, -1.05);
  bar.closePath();
  return [s, bar];
}

// Apply 3D Artistic Warp + Inflate deformations directly to geometry vertices
export function applyWarpToGeometry(
  geometry: THREE.BufferGeometry,
  cfg: Geometry3DConfig
): void {
  const pos = geometry.attributes.position;
  if (!pos) return;

  geometry.computeBoundingBox();
  const bbox = geometry.boundingBox!;
  const halfW = Math.max(0.5, (bbox.max.x - bbox.min.x) * 0.5);
  const halfH = Math.max(0.5, (bbox.max.y - bbox.min.y) * 0.5);
  const midZ = (bbox.max.z + bbox.min.z) * 0.5;

  const warpAmt = cfg.warpAmount || 0;
  const inflateAmt = cfg.inflate || 0;

  if (cfg.warpMode === 'none' && inflateAmt <= 0.01) return;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const nx = x / halfW; // -1..1
    const ny = y / halfH;

    // Inflate puffiness along Z
    if (inflateAmt > 0.01) {
      const radial = Math.max(0, 1 - 0.35 * (nx * nx * 0.25 + ny * ny * 0.35));
      const zSign = z >= midZ ? 1 : -1;
      z += zSign * inflateAmt * 0.28 * radial;
    }

    if (cfg.warpMode === 'arc' && Math.abs(warpAmt) > 0.001) {
      const angle = nx * warpAmt * 1.1;
      const radius = 3.2 / Math.max(0.15, Math.abs(warpAmt));
      const dir = Math.sign(warpAmt);
      const r = radius - dir * y;
      x = Math.sin(angle) * r;
      y = dir * (radius - Math.cos(angle) * r);
    } else if (cfg.warpMode === 'wave' && Math.abs(warpAmt) > 0.001) {
      y += Math.sin(nx * Math.PI * 1.8) * warpAmt * 0.65;
      z += Math.cos(nx * Math.PI * 1.8) * warpAmt * 0.25;
    } else if (cfg.warpMode === 'flag' && Math.abs(warpAmt) > 0.001) {
      z += Math.sin(nx * Math.PI * 2.2) * warpAmt * 0.65;
      y += Math.sin(nx * Math.PI * 1.5) * warpAmt * 0.25;
    } else if (cfg.warpMode === 'twist' && Math.abs(warpAmt) > 0.001) {
      const a = nx * warpAmt * 0.85;
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      const nyRot = y * cos - (z - midZ) * sin;
      const nzRot = y * sin + (z - midZ) * cos + midZ;
      y = nyRot;
      z = nzRot;
    } else if (cfg.warpMode === 'bulge' && Math.abs(warpAmt) > 0.001) {
      const factor = 1 + warpAmt * 0.45 * Math.cos(nx * Math.PI * 0.5);
      y *= factor;
      z += warpAmt * 0.35 * Math.cos(nx * Math.PI * 0.5);
    } else if (cfg.warpMode === 'skew' && Math.abs(warpAmt) > 0.001) {
      x += y * warpAmt * 0.55;
    }

    pos.setXYZ(i, x, y, z);
  }

  pos.needsUpdate = true;
  geometry.computeVertexNormals();
}

export function buildExtrudedGroup(
  shapes: THREE.Shape[],
  cfg: Geometry3DConfig,
  frontMat: THREE.Material,
  sideMat: THREE.Material,
  rimMat?: THREE.Material
): THREE.Group {
  const group = new THREE.Group();
  if (shapes.length === 0) return group;

  const bevelSegments = Math.max(1, Math.min(10, Math.round(cfg.bevelSegments)));
  const bevelEnabled = cfg.bevelDepth > 0.002 && cfg.bevelSize > 0.002;
  const effectiveBevelSize = cfg.roundedEdges
    ? cfg.bevelSize * (1 + cfg.inflate * 0.35)
    : cfg.bevelSize * 0.7;

  const mainGeo = new THREE.ExtrudeGeometry(shapes, {
    depth: Math.max(0.04, cfg.extrusionDepth),
    bevelEnabled,
    bevelThickness: cfg.bevelDepth,
    bevelSize: effectiveBevelSize,
    bevelOffset: 0,
    bevelSegments,
    curveSegments: Math.max(6, cfg.edgeSmoothness * 4),
  });

  // Center depth around Z=0
  mainGeo.translate(0, 0, -cfg.extrusionDepth * 0.5);
  applyWarpToGeometry(mainGeo, cfg);

  const mainMesh = new THREE.Mesh(mainGeo, [frontMat, sideMat]);
  mainMesh.castShadow = true;
  mainMesh.receiveShadow = true;
  group.add(mainMesh);

  // Double-Layered Casing / Outer Rim
  if (cfg.outerRimEnabled && rimMat) {
    const rimGeo = new THREE.ExtrudeGeometry(shapes, {
      depth: Math.max(0.06, cfg.outerRimDepth || cfg.extrusionDepth * 0.85),
      bevelEnabled: true,
      bevelThickness: cfg.bevelDepth * 0.85,
      bevelSize: effectiveBevelSize + cfg.outerRimSize,
      bevelOffset: cfg.outerRimSize * 0.35,
      bevelSegments: Math.max(2, Math.min(6, bevelSegments)),
      curveSegments: Math.max(5, cfg.edgeSmoothness * 3),
    });
    rimGeo.translate(0, 0, -(cfg.outerRimDepth || cfg.extrusionDepth * 0.85) * 0.5 - 0.08);
    applyWarpToGeometry(rimGeo, cfg);
    const rimMesh = new THREE.Mesh(rimGeo, rimMat);
    rimMesh.castShadow = true;
    rimMesh.receiveShadow = true;
    group.add(rimMesh);
  }

  return group;
}
