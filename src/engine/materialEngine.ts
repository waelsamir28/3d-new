import * as THREE from 'three';
import { MaterialConfig, SurfacePatternType } from '../types/studio';

const patternCache = new Map<string, { map: THREE.CanvasTexture; bump: THREE.CanvasTexture }>();
const customTexCache = new Map<string, THREE.Texture>();

function createProceduralTextures(
  pattern: SurfacePatternType,
  scale: number
): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } | null {
  if (pattern === 'none') return null;
  const key = `${pattern}_${scale.toFixed(1)}`;
  if (patternCache.has(key)) return patternCache.get(key)!;

  const size = 256;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const ctx = colCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  if (pattern === 'brushed') {
    for (let y = 0; y < size; y++) {
      const v = 210 + Math.floor(Math.random() * 45);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, size, 1);
      const b = 100 + Math.floor(Math.random() * 60);
      bCtx.fillStyle = `rgb(${b},${b},${b})`;
      bCtx.fillRect(0, y, size, 1);
    }
  } else if (pattern === 'carbon') {
    ctx.fillStyle = '#d4d4d8';
    ctx.fillRect(0, 0, size, size);
    const step = 16;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const odd = ((x / step + y / step) % 2) === 0;
        ctx.fillStyle = odd ? '#ffffff' : '#9ca3af';
        ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
        bCtx.fillStyle = odd ? '#d8d8d8' : '#555555';
        bCtx.fillRect(x + 1, y + 1, step - 2, step - 2);
      }
    }
  } else if (pattern === 'glitter') {
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 650; i++) {
      const gx = Math.random() * size;
      const gy = Math.random() * size;
      const gs = 2 + Math.random() * 4;
      const bright = Math.random() > 0.45 ? 255 : 165;
      ctx.fillStyle = `rgb(${bright},${bright},${bright})`;
      ctx.fillRect(gx, gy, gs, gs);
      bCtx.fillStyle = bright === 255 ? '#ffffff' : '#404040';
      bCtx.fillRect(gx, gy, gs, gs);
    }
  } else if (pattern === 'waterdrops') {
    for (let i = 0; i < 55; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = 4 + Math.random() * 10;
      const grad = bCtx.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.7, '#b0b0b0');
      grad.addColorStop(1, '#505050');
      bCtx.fillStyle = grad;
      bCtx.beginPath();
      bCtx.arc(x, y, r, 0, Math.PI * 2);
      bCtx.fill();
    }
  } else if (pattern === 'diamond') {
    const s = 32;
    for (let y = 0; y < size; y += s) {
      for (let x = 0; x < size; x += s) {
        bCtx.save();
        bCtx.translate(x + s / 2, y + s / 2);
        bCtx.rotate(((x + y) / s) % 2 === 0 ? Math.PI / 4 : -Math.PI / 4);
        bCtx.fillStyle = '#efefef';
        bCtx.fillRect(-s * 0.32, -s * 0.1, s * 0.64, s * 0.2);
        bCtx.restore();
      }
    }
  } else if (pattern === 'islamic') {
    const s = 64;
    bCtx.strokeStyle = '#ffffff';
    bCtx.lineWidth = 3;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    for (let y = 0; y < size; y += s) {
      for (let x = 0; x < size; x += s) {
        const cx = x + s / 2;
        const cy = y + s / 2;
        for (let k = 0; k < 2; k++) {
          bCtx.save();
          bCtx.translate(cx, cy);
          bCtx.rotate((k * Math.PI) / 4);
          bCtx.strokeRect(-s * 0.28, -s * 0.28, s * 0.56, s * 0.56);
          bCtx.restore();
        }
        bCtx.beginPath();
        bCtx.arc(cx, cy, s * 0.14, 0, Math.PI * 2);
        bCtx.stroke();
      }
    }
  } else if (pattern === 'marble') {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(100,116,139,0.45)';
    for (let i = 0; i < 12; i++) {
      ctx.beginPath();
      ctx.lineWidth = 1 + Math.random() * 2.5;
      let mx = 0;
      let my = Math.random() * size;
      ctx.moveTo(mx, my);
      while (mx < size) {
        mx += 24;
        my += (Math.random() - 0.5) * 28;
        ctx.lineTo(mx, my);
      }
      ctx.stroke();
    }
  } else if (pattern === 'wood') {
    for (let y = 0; y < size; y += 2) {
      const wave = Math.sin(y * 0.12) * 18;
      const v = 195 + Math.floor(wave + (Math.random() - 0.5) * 16);
      ctx.fillStyle = `rgb(${v},${Math.floor(v * 0.9)},${Math.floor(v * 0.8)})`;
      ctx.fillRect(0, y, size, 2);
      bCtx.fillStyle = `rgb(${v - 40},${v - 40},${v - 40})`;
      bCtx.fillRect(0, y, size, 2);
    }
  } else if (pattern === 'frosted') {
    for (let i = 0; i < 4000; i++) {
      const gx = Math.random() * size;
      const gy = Math.random() * size;
      const v = 90 + Math.floor(Math.random() * 140);
      bCtx.fillStyle = `rgb(${v},${v},${v})`;
      bCtx.fillRect(gx, gy, 2, 2);
    }
  } else if (pattern === 'dots') {
    const s = 24;
    for (let y = s / 2; y < size; y += s) {
      for (let x = s / 2; x < size; x += s) {
        bCtx.fillStyle = '#ffffff';
        bCtx.beginPath();
        bCtx.arc(x, y, 5, 0, Math.PI * 2);
        bCtx.fill();
      }
    }
  } else if (pattern === 'stripes') {
    for (let x = 0; x < size; x += 24) {
      bCtx.fillStyle = '#ffffff';
      bCtx.fillRect(x, 0, 10, size);
    }
  }

  const map = new THREE.CanvasTexture(colCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(scale * 0.35, scale * 0.35);

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(scale * 0.35, scale * 0.35);

  const entry = { map, bump };
  patternCache.set(key, entry);
  return entry;
}

export function buildLayerMaterials(
  matCfg: MaterialConfig,
  envIntensity: number
): {
  frontMat: THREE.MeshPhysicalMaterial;
  sideMat: THREE.MeshPhysicalMaterial;
} {
  const texSet = createProceduralTextures(matCfg.pattern, matCfg.patternScale || 2);

  let customMap: THREE.Texture | null = null;
  if (matCfg.customTextureUrl) {
    if (customTexCache.has(matCfg.customTextureUrl)) {
      customMap = customTexCache.get(matCfg.customTextureUrl)!;
    } else {
      const loader = new THREE.TextureLoader();
      customMap = loader.load(matCfg.customTextureUrl);
      customMap.wrapS = THREE.RepeatWrapping;
      customMap.wrapT = THREE.RepeatWrapping;
      customMap.repeat.set(0.35, 0.35);
      customTexCache.set(matCfg.customTextureUrl, customMap);
    }
  }

  const isTransparent = matCfg.opacity < 0.99 || matCfg.transmission > 0.05;

  const frontMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(matCfg.primaryColor),
    metalness: matCfg.metalness,
    roughness: matCfg.roughness,
    clearcoat: matCfg.clearcoat,
    clearcoatRoughness: matCfg.clearcoatRoughness,
    envMapIntensity: matCfg.reflectionIntensity * envIntensity,
    emissive: new THREE.Color(matCfg.emissiveColor || '#000000'),
    emissiveIntensity: matCfg.emissiveIntensity || 0,
    iridescence: matCfg.iridescence || 0,
    iridescenceIOR: 1.35,
    transmission: matCfg.transmission || 0,
    ior: 1.52,
    thickness: 0.65,
    transparent: isTransparent,
    opacity: matCfg.opacity,
    map: customMap || (texSet ? texSet.map : null),
    bumpMap: texSet ? texSet.bump : null,
    bumpScale: texSet ? 0.025 : 0,
  });

  const sideMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(matCfg.sideColor || matCfg.bevelColor || matCfg.primaryColor),
    metalness: Math.min(1, matCfg.metalness + 0.05),
    roughness: Math.max(0.03, matCfg.roughness * 0.95),
    clearcoat: matCfg.clearcoat,
    clearcoatRoughness: matCfg.clearcoatRoughness,
    envMapIntensity: matCfg.reflectionIntensity * envIntensity * 1.05,
    emissive: new THREE.Color(matCfg.emissiveColor || '#000000'),
    emissiveIntensity: (matCfg.emissiveIntensity || 0) * 0.75,
    iridescence: matCfg.iridescence || 0,
    transmission: (matCfg.transmission || 0) * 0.8,
    transparent: isTransparent,
    opacity: matCfg.opacity,
    bumpMap: texSet ? texSet.bump : null,
    bumpScale: texSet ? 0.015 : 0,
  });

  return { frontMat, sideMat };
}
