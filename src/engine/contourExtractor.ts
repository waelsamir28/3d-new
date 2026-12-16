import * as THREE from 'three';
import { TypographyConfig } from '../types/studio';

interface Pt {
  x: number;
  y: number;
}

// Signed area via shoelace formula
function signedArea(pts: Pt[]): number {
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    area += a.x * b.y - b.x * a.y;
  }
  return area * 0.5;
}

function pointInPolygon(pt: Pt, poly: Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x,
      yi = poly[i].y;
    const xj = poly[j].x,
      yj = poly[j].y;
    const intersect =
      yi > pt.y !== yj > pt.y &&
      pt.x < ((xj - xi) * (pt.y - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

// Ramer-Douglas-Peucker simplification
function rdp(pts: Pt[], eps: number): Pt[] {
  if (pts.length < 4) return pts;
  let maxDist = 0;
  let index = 0;
  const start = pts[0];
  const end = pts[pts.length - 1];
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lenSq = dx * dx + dy * dy;

  for (let i = 1; i < pts.length - 1; i++) {
    let d = 0;
    if (lenSq < 1e-9) {
      d = Math.hypot(pts[i].x - start.x, pts[i].y - start.y);
    } else {
      const t = Math.max(0, Math.min(1, ((pts[i].x - start.x) * dx + (pts[i].y - start.y) * dy) / lenSq));
      d = Math.hypot(pts[i].x - (start.x + t * dx), pts[i].y - (start.y + t * dy));
    }
    if (d > maxDist) {
      maxDist = d;
      index = i;
    }
  }

  if (maxDist > eps) {
    const left = rdp(pts.slice(0, index + 1), eps);
    const right = rdp(pts.slice(index), eps);
    return left.slice(0, -1).concat(right);
  }
  return [start, end];
}

// Chaikin smoothing for closed polygon
function chaikinClosed(pts: Pt[], iterations = 2): Pt[] {
  let current = pts;
  for (let it = 0; it < iterations; it++) {
    if (current.length < 3) break;
    const next: Pt[] = [];
    for (let i = 0; i < current.length; i++) {
      const p0 = current[i];
      const p1 = current[(i + 1) % current.length];
      next.push({ x: 0.75 * p0.x + 0.25 * p1.x, y: 0.75 * p0.y + 0.25 * p1.y });
      next.push({ x: 0.25 * p0.x + 0.75 * p1.x, y: 0.25 * p0.y + 0.75 * p1.y });
    }
    current = next;
  }
  return current;
}

// Marching Squares contour tracer on an alpha buffer
function extractLoopsFromAlpha(
  alpha: Uint8Array,
  w: number,
  h: number,
  threshold = 120,
  smoothPasses = 2
): Pt[][] {
  // Build padded binary + float field
  const pw = w + 2;
  const ph = h + 2;
  const val = (x: number, y: number): number => {
    if (x <= 0 || y <= 0 || x > w || y > h) return 0;
    return alpha[(y - 1) * w + (x - 1)];
  };

  // Segment hashing from cell edges
  // Edge IDs per cell (x,y): 0=top, 1=right, 2=bottom, 3=left
  interface EdgeSeg {
    ax: number;
    ay: number;
    bx: number;
    by: number;
    keyA: string;
    keyB: string;
    used: boolean;
  }

  const segs: EdgeSeg[] = [];
  const adj = new Map<string, number[]>();

  const interp = (v1: number, v2: number) => {
    const diff = v2 - v1;
    if (Math.abs(diff) < 1e-4) return 0.5;
    return Math.max(0.05, Math.min(0.95, (threshold - v1) / diff));
  };

  const edgePoint = (cx: number, cy: number, edge: number, tl: number, tr: number, br: number, bl: number) => {
    switch (edge) {
      case 0: {
        const t = interp(tl, tr);
        return { x: cx + t, y: cy, key: `H_${cx}_${cy}` };
      }
      case 1: {
        const t = interp(tr, br);
        return { x: cx + 1, y: cy + t, key: `V_${cx + 1}_${cy}` };
      }
      case 2: {
        const t = interp(bl, br);
        return { x: cx + t, y: cy + 1, key: `H_${cx}_${cy + 1}` };
      }
      default: {
        const t = interp(tl, bl);
        return { x: cx, y: cy + t, key: `V_${cx}_${cy}` };
      }
    }
  };

  // Lookup table for marching squares cases (edges pairs)
  const TABLE: Record<number, [number, number][]> = {
    1: [[3, 2]],
    2: [[2, 1]],
    3: [[3, 1]],
    4: [[0, 1]],
    5: [[3, 0], [2, 1]],
    6: [[0, 2]],
    7: [[3, 0]],
    8: [[0, 3]],
    9: [[0, 2]],
    10: [[0, 1], [3, 2]],
    11: [[0, 1]],
    12: [[1, 3]],
    13: [[1, 2]],
    14: [[2, 3]],
  };

  for (let y = 0; y < ph - 1; y++) {
    for (let x = 0; x < pw - 1; x++) {
      const tl = val(x, y);
      const tr = val(x + 1, y);
      const br = val(x + 1, y + 1);
      const bl = val(x, y + 1);

      const code =
        (tl >= threshold ? 8 : 0) |
        (tr >= threshold ? 4 : 0) |
        (br >= threshold ? 2 : 0) |
        (bl >= threshold ? 1 : 0);

      if (code === 0 || code === 15) continue;
      const pairs = TABLE[code];
      if (!pairs) continue;

      for (const [eA, eB] of pairs) {
        const pA = edgePoint(x, y, eA, tl, tr, br, bl);
        const pB = edgePoint(x, y, eB, tl, tr, br, bl);
        const idx = segs.length;
        segs.push({
          ax: pA.x,
          ay: pA.y,
          bx: pB.x,
          by: pB.y,
          keyA: pA.key,
          keyB: pB.key,
          used: false,
        });
        if (!adj.has(pA.key)) adj.set(pA.key, []);
        if (!adj.has(pB.key)) adj.set(pB.key, []);
        adj.get(pA.key)!.push(idx);
        adj.get(pB.key)!.push(idx);
      }
    }
  }

  const loops: Pt[][] = [];

  for (let i = 0; i < segs.length; i++) {
    if (segs[i].used) continue;
    segs[i].used = true;
    const poly: Pt[] = [
      { x: segs[i].ax, y: segs[i].ay },
      { x: segs[i].bx, y: segs[i].by },
    ];
    let currKey = segs[i].keyB;
    const startKey = segs[i].keyA;

    let guard = 0;
    while (currKey !== startKey && guard < 120000) {
      guard++;
      const neighbors = adj.get(currKey);
      if (!neighbors) break;
      let found = false;
      for (const ni of neighbors) {
        const s = segs[ni];
        if (s.used) continue;
        s.used = true;
        if (s.keyA === currKey) {
          poly.push({ x: s.bx, y: s.by });
          currKey = s.keyB;
        } else {
          poly.push({ x: s.ax, y: s.ay });
          currKey = s.keyA;
        }
        found = true;
        break;
      }
      if (!found) break;
    }

    if (poly.length >= 6) {
      // Close & simplify & smooth
      const simplified = rdp(poly, 0.65);
      const smoothed = smoothPasses > 0 ? chaikinClosed(simplified, smoothPasses) : simplified;
      if (smoothed.length >= 4 && Math.abs(signedArea(smoothed)) > 10) {
        loops.push(smoothed);
      }
    }
  }

  return loops;
}

export interface ExtractedShapesResult {
  shapes: THREE.Shape[];
  bounds: { width: number; height: number };
  svgPaths: string[];
}

function buildThreeShapesFromLoops(
  loops: Pt[][],
  pixelWidth: number,
  _pixelHeight: number,
  targetWorldWidth = 6.2
): ExtractedShapesResult {
  if (loops.length === 0) {
    return { shapes: [], bounds: { width: 1, height: 1 }, svgPaths: [] };
  }

  // Compute bounding box of all loops
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
  for (const loop of loops) {
    for (const p of loop) {
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.x > maxX) maxX = p.x;
      if (p.y > maxY) maxY = p.y;
    }
  }

  const spanX = Math.max(1, maxX - minX);
  const spanY = Math.max(1, maxY - minY);
  const cx = (minX + maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;

  // Scale consistently based on pixel canvas width or actual span
  const scale = targetWorldWidth / Math.max(spanX, pixelWidth * 0.48);

  // Determine nesting depth for each loop
  const areas = loops.map((l) => Math.abs(signedArea(l)));
  const parentIdx = new Array(loops.length).fill(-1);
  const depths = new Array(loops.length).fill(0);

  for (let i = 0; i < loops.length; i++) {
    let bestParent = -1;
    let bestArea = Infinity;
    let d = 0;
    const testPt = loops[i][0];
    for (let j = 0; j < loops.length; j++) {
      if (i === j) continue;
      if (areas[j] > areas[i] && pointInPolygon(testPt, loops[j])) {
        d++;
        if (areas[j] < bestArea) {
          bestArea = areas[j];
          bestParent = j;
        }
      }
    }
    depths[i] = d;
    parentIdx[i] = bestParent;
  }

  // Convert pixel point to centered Y-up Three.js coordinates
  const toWorld = (p: Pt): THREE.Vector2 =>
    new THREE.Vector2((p.x - cx) * scale, -(p.y - cy) * scale);

  const shapeMap = new Map<number, THREE.Shape>();
  const svgPaths: string[] = [];

  // First pass: outer contours (even depth)
  for (let i = 0; i < loops.length; i++) {
    if (depths[i] % 2 === 0) {
      let worldPts = loops[i].map(toWorld);
      // Ensure CCW for outer shapes
      if (THREE.ShapeUtils.isClockWise(worldPts)) {
        worldPts = worldPts.reverse();
      }
      const shape = new THREE.Shape(worldPts);
      shape.closePath();
      shapeMap.set(i, shape);

      // SVG path (pixel coordinates shifted to 0,0)
      const dStr =
        loops[i]
          .map((pt, idx) => `${idx === 0 ? 'M' : 'L'}${(pt.x - minX).toFixed(1)},${(pt.y - minY).toFixed(1)}`)
          .join(' ') + ' Z';
      svgPaths.push(dStr);
    }
  }

  // Second pass: inner holes (odd depth)
  for (let i = 0; i < loops.length; i++) {
    if (depths[i] % 2 === 1) {
      const pIdx = parentIdx[i];
      const parentShape = shapeMap.get(pIdx);
      if (parentShape) {
        let holePts = loops[i].map(toWorld);
        // Ensure CW for holes
        if (!THREE.ShapeUtils.isClockWise(holePts)) {
          holePts = holePts.reverse();
        }
        const holePath = new THREE.Path(holePts);
        holePath.closePath();
        parentShape.holes.push(holePath);

        const dStr =
          loops[i]
            .map((pt, idx) => `${idx === 0 ? 'M' : 'L'}${(pt.x - minX).toFixed(1)},${(pt.y - minY).toFixed(1)}`)
            .join(' ') + ' Z';
        svgPaths.push(dStr);
      }
    }
  }

  return {
    shapes: Array.from(shapeMap.values()),
    bounds: { width: spanX * scale, height: spanY * scale },
    svgPaths,
  };
}

// Rasterize Arabic / English Typography onto Canvas2D and extract crisp 3D Shapes
export function extractShapesFromTypography(
  typo: TypographyConfig,
  smoothPasses = 2
): ExtractedShapesResult {
  const rawText = typo.text.trim() ? typo.text : 'ALGAMMAL';
  const displayText = typo.uppercase ? rawText.toUpperCase() : rawText;
  const lines = displayText.split('\n').filter((l) => l.length > 0);
  if (lines.length === 0) lines.push('3D');

  const basePx = 155;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;

  const fontSpec = `${typo.fontWeight} ${basePx}px "${typo.fontFamily}", "Cairo", sans-serif`;
  ctx.font = fontSpec;
  if ('letterSpacing' in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${typo.letterSpacing}px`;
  }

  // Measure widest line
  let maxLineW = 120;
  for (const line of lines) {
    const m = ctx.measureText(line);
    maxLineW = Math.max(maxLineW, m.width + Math.abs(typo.letterSpacing) * line.length + 140);
  }

  const lineH = basePx * typo.lineHeight;
  const cw = Math.min(2000, Math.ceil(maxLineW * Math.max(1, typo.scaleX) + 120));
  const ch = Math.min(1400, Math.ceil(lines.length * lineH * Math.max(1, typo.scaleY) + 140));

  canvas.width = cw;
  canvas.height = ch;

  ctx.clearRect(0, 0, cw, ch);
  ctx.save();
  ctx.direction = typo.isRTL ? 'rtl' : 'ltr';
  ctx.font = fontSpec;
  if ('letterSpacing' in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${typo.letterSpacing}px`;
  }
  ctx.fillStyle = '#ffffff';
  ctx.textBaseline = 'middle';

  // Apply 2D rotation, skew, scale around center
  ctx.translate(cw * 0.5, ch * 0.5);
  if (typo.rotation2D !== 0) ctx.rotate((typo.rotation2D * Math.PI) / 180);
  if (typo.skew2D !== 0) ctx.transform(1, 0, Math.tan((typo.skew2D * Math.PI) / 180), 1, 0, 0);
  ctx.scale(typo.scaleX, typo.scaleY);

  const totalH = (lines.length - 1) * lineH;
  const xAnchor =
    typo.textAlign === 'center' ? 0 : typo.textAlign === 'left' ? -cw * 0.42 : cw * 0.42;
  ctx.textAlign = typo.textAlign;

  lines.forEach((line, idx) => {
    const y = -totalH * 0.5 + idx * lineH;
    ctx.fillText(line, xAnchor, y);
  });
  ctx.restore();

  const imgData = ctx.getImageData(0, 0, cw, ch).data;
  const alpha = new Uint8Array(cw * ch);
  for (let i = 0; i < cw * ch; i++) {
    alpha[i] = imgData[i * 4 + 3];
  }

  const loops = extractLoopsFromAlpha(alpha, cw, ch, 118, smoothPasses);
  return buildThreeShapesFromLoops(loops, cw, ch, 6.2 * (typo.fontSize / 100));
}

// Extract 3D shapes from a PNG / Image Logo dataUrl
export async function extractShapesFromLogoUrl(
  dataUrl: string,
  smoothPasses = 2
): Promise<ExtractedShapesResult> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const maxDim = 480;
      const ratio = Math.min(maxDim / img.width, maxDim / img.height, 1);
      const w = Math.max(32, Math.round(img.width * ratio));
      const h = Math.max(32, Math.round(img.height * ratio));
      const pad = 20;
      const cw = w + pad * 2;
      const ch = h + pad * 2;

      const canvas = document.createElement('canvas');
      canvas.width = cw;
      canvas.height = ch;
      const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(img, pad, pad, w, h);

      const data = ctx.getImageData(0, 0, cw, ch).data;
      const alpha = new Uint8Array(cw * ch);
      for (let i = 0; i < cw * ch; i++) {
        alpha[i] = data[i * 4 + 3];
      }

      const loops = extractLoopsFromAlpha(alpha, cw, ch, 100, smoothPasses);
      resolve(buildThreeShapesFromLoops(loops, cw, ch, 4.6));
    };
    img.onerror = () => resolve({ shapes: [], bounds: { width: 1, height: 1 }, svgPaths: [] });
    img.src = dataUrl;
  });
}

// Helper: Remove background from uploaded image (white/solid corner color removal)
export async function removeImageBackground(
  dataUrl: string,
  tolerance = 38
): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 640;
      const ratio = Math.min(maxDim / img.width, maxDim / img.height, 1);
      const w = Math.round(img.width * ratio);
      const h = Math.round(img.height * ratio);
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0, w, h);
      const imgData = ctx.getImageData(0, 0, w, h);
      const d = imgData.data;

      // Sample top-left pixel as background color if opaque
      const bgR = d[0],
        bgG = d[1],
        bgB = d[2],
        bgA = d[3];

      if (bgA > 20) {
        for (let i = 0; i < d.length; i += 4) {
          const dist = Math.hypot(d[i] - bgR, d[i + 1] - bgG, d[i + 2] - bgB);
          if (dist < tolerance) {
            d[i + 3] = 0;
          } else if (dist < tolerance + 18) {
            d[i + 3] = Math.round(((dist - tolerance) / 18) * d[i + 3]);
          }
        }
        ctx.putImageData(imgData, 0, 0);
      }
      resolve(canvas.toDataURL('image/png'));
    };
    img.src = dataUrl;
  });
}
