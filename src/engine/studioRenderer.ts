import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { OBJExporter } from 'three/examples/jsm/exporters/OBJExporter.js';

import {
  BackgroundConfig,
  CameraState,
  FloorType,
  LightingConfig,
  StudioLayer,
} from '../types/studio';
import {
  extractShapesFromLogoUrl,
  extractShapesFromTypography,
} from './contourExtractor';
import { buildLayerMaterials } from './materialEngine';
import { buildExtrudedGroup, getBuiltInShapePaths } from './geometryEngine';

export interface ExportOptions {
  format: 'png-transparent' | 'png-bg' | 'jpg' | 'webp' | 'pdf' | 'obj' | 'svg' | 'turntable' | 'psd-layers';
  width: number;
  height: number;
  filename?: string;
}

export class StudioWebGLEngine {
  private container: HTMLElement;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer;
  private bloomPass: UnrealBloomPass;
  private controls: OrbitControls;

  private rootGroup: THREE.Group;
  private layerGroups = new Map<string, THREE.Group>();
  private layerSvgPaths = new Map<string, string[]>();
  private shapeCache = new Map<string, THREE.Shape[]>();

  private floorGroup: THREE.Group;
  private keyLight: THREE.DirectionalLight;
  private fillLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;
  private backLight: THREE.PointLight;
  private sweepLight: THREE.PointLight;
  private hemiLight: THREE.HemisphereLight;
  private ambientLight: THREE.AmbientLight;

  private animId = 0;
  private autoRotate = false;
  private shineSweep = false;
  private shineSweepSpeed = 1.4;
  private useBloom = true;
  private isTransparentBg = false;
  private clock = new THREE.Clock();

  private onCameraChange?: (cam: CameraState) => void;

  constructor(container: HTMLElement, onCameraChange?: (cam: CameraState) => void) {
    this.container = container;
    this.onCameraChange = onCameraChange;

    const w = Math.max(300, container.clientWidth);
    const h = Math.max(300, container.clientHeight);

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 120);
    this.camera.position.set(0.8, 0.6, 9.0);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.setClearColor(0x000000, 0);

    container.innerHTML = '';
    container.appendChild(this.renderer.domElement);

    // Realistic HDR Room Environment for PBR reflections
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = envTex;
    pmrem.dispose();

    // Post-processing Composer for Neon Bloom
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.45, 0.4, 0.72);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());

    // OrbitControls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.maxDistance = 28;
    this.controls.minDistance = 2.5;
    this.controls.addEventListener('end', () => {
      if (this.onCameraChange) {
        this.onCameraChange({
          position: [this.camera.position.x, this.camera.position.y, this.camera.position.z],
          target: [this.controls.target.x, this.controls.target.y, this.controls.target.z],
          fov: this.camera.fov,
        });
      }
    });

    // Groups
    this.rootGroup = new THREE.Group();
    this.scene.add(this.rootGroup);
    this.floorGroup = new THREE.Group();
    this.scene.add(this.floorGroup);

    // 3-Point Studio Lights + Back & Sweep
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.35);
    this.scene.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight(0xf8fafc, 0x1e293b, 0.65);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff5e4, 2.7);
    this.keyLight.position.set(5, 6, 7);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 30;
    this.keyLight.shadow.camera.left = -8;
    this.keyLight.shadow.camera.right = 8;
    this.keyLight.shadow.camera.top = 6;
    this.keyLight.shadow.camera.bottom = -6;
    this.keyLight.shadow.bias = -0.0005;
    this.scene.add(this.keyLight);

    this.fillLight = new THREE.DirectionalLight(0xcbe7ff, 1.3);
    this.fillLight.position.set(-6, 2, 5);
    this.scene.add(this.fillLight);

    this.rimLight = new THREE.DirectionalLight(0xfbbf24, 3.0);
    this.rimLight.position.set(0, 5, -7);
    this.scene.add(this.rimLight);

    this.backLight = new THREE.PointLight(0x38bdf8, 2.0, 22);
    this.backLight.position.set(0, 0.5, -4.5);
    this.scene.add(this.backLight);

    this.sweepLight = new THREE.PointLight(0xffffff, 0, 14);
    this.sweepLight.position.set(-5, 1.5, 4.5);
    this.scene.add(this.sweepLight);

    this.startLoop();
  }

  private startLoop() {
    const tick = () => {
      this.animId = requestAnimationFrame(tick);
      const t = this.clock.getElapsedTime();

      if (this.autoRotate) {
        this.rootGroup.rotation.y += 0.009;
      }

      if (this.shineSweep) {
        const sx = Math.sin(t * this.shineSweepSpeed * 1.4) * 5.8;
        this.sweepLight.position.set(sx, 1.4 + Math.cos(t * 1.2) * 0.6, 4.2);
        this.sweepLight.intensity = 6.5;
      } else {
        this.sweepLight.intensity = 0;
      }

      this.controls.update();

      if (this.useBloom && !this.isTransparentBg) {
        this.composer.render();
      } else {
        this.renderer.render(this.scene, this.camera);
      }
    };
    tick();
  }

  public resize() {
    const w = Math.max(300, this.container.clientWidth);
    const h = Math.max(300, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
    this.bloomPass.setSize(w, h);
  }

  public setAutoRotate(enabled: boolean) {
    this.autoRotate = enabled;
    if (!enabled) {
      this.rootGroup.rotation.y = 0;
    }
  }

  public setCamera(cam: CameraState) {
    this.camera.position.set(...cam.position);
    this.controls.target.set(...cam.target);
    this.camera.fov = cam.fov || 42;
    this.camera.updateProjectionMatrix();
    this.controls.update();
  }

  public updateLighting(cfg: LightingConfig) {
    this.keyLight.intensity = cfg.mainLightIntensity;
    this.keyLight.color.set(cfg.lightColor);
    const az = (cfg.lightAzimuth * Math.PI) / 180;
    const el = (cfg.lightElevation * Math.PI) / 180;
    const r = 10;
    this.keyLight.position.set(
      Math.cos(el) * Math.sin(az) * r + cfg.highlightX * 3,
      Math.sin(el) * r + cfg.highlightY * 3,
      Math.cos(el) * Math.cos(az) * r
    );

    this.fillLight.intensity = cfg.fillIntensity;
    this.fillLight.color.set(cfg.fillColor);
    this.rimLight.intensity = cfg.rimLightIntensity;
    this.rimLight.color.set(cfg.rimLightColor);
    this.backLight.intensity = cfg.backLightIntensity;
    this.backLight.color.set(cfg.backLightColor);

    this.ambientLight.intensity = cfg.ambientIntensity;
    this.scene.environmentIntensity = cfg.envIntensity;

    this.useBloom = cfg.bloomEnabled;
    this.bloomPass.strength = cfg.bloomStrength;
    this.bloomPass.radius = cfg.bloomRadius;
    this.bloomPass.threshold = cfg.bloomThreshold;

    this.shineSweep = cfg.shineSweep;
    this.shineSweepSpeed = cfg.shineSweepSpeed || 1.4;
  }

  public updateBackgroundAndFloor(bg: BackgroundConfig) {
    this.isTransparentBg = bg.type === 'transparent';

    // Clear floor
    while (this.floorGroup.children.length > 0) {
      const child = this.floorGroup.children.pop()!;
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
        else child.material.dispose();
      }
    }

    const ft: FloorType = bg.floorType;
    if (ft === 'shadow-catcher') {
      const geo = new THREE.PlaneGeometry(36, 36);
      const mat = new THREE.ShadowMaterial({ opacity: 0.42 });
      const plane = new THREE.Mesh(geo, mat);
      plane.rotation.x = -Math.PI / 2;
      plane.position.y = -2.15;
      plane.receiveShadow = true;
      this.floorGroup.add(plane);
    } else if (ft === 'marble' || ft === 'mirror') {
      const geo = new THREE.PlaneGeometry(40, 40);
      const mat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(bg.floorColor || '#0b0f19'),
        metalness: ft === 'mirror' ? 0.85 : 0.25,
        roughness: ft === 'mirror' ? 0.06 : 0.18,
        clearcoat: 1,
        transparent: this.isTransparentBg,
        opacity: this.isTransparentBg ? 0.4 : 1,
      });
      const plane = new THREE.Mesh(geo, mat);
      plane.rotation.x = -Math.PI / 2;
      plane.position.y = -2.15;
      plane.receiveShadow = true;
      this.floorGroup.add(plane);
    } else if (ft === 'podium') {
      const cylGeo = new THREE.CylinderGeometry(4.2, 4.6, 0.65, 64);
      const cylMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(bg.floorColor || '#141720'),
        metalness: 0.6,
        roughness: 0.18,
        clearcoat: 0.9,
      });
      const podium = new THREE.Mesh(cylGeo, cylMat);
      podium.position.y = -2.45;
      podium.receiveShadow = true;
      this.floorGroup.add(podium);

      const ringGeo = new THREE.TorusGeometry(4.22, 0.035, 16, 80);
      const ringMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.9,
        metalness: 0.9,
        roughness: 0.2,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = -2.14;
      this.floorGroup.add(ring);
    } else if (ft === 'grid') {
      const grid = new THREE.GridHelper(32, 32, 0x22d3ee, 0x3b0764);
      grid.position.y = -2.15;
      this.floorGroup.add(grid);
    }
  }

  private disposeGroup(group: THREE.Group) {
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material?.dispose();
        }
      }
    });
  }

  public async syncLayers(layers: StudioLayer[], envIntensity: number): Promise<void> {
    const activeIds = new Set(layers.map((l) => l.id));

    // Remove deleted layers
    for (const [id, grp] of this.layerGroups.entries()) {
      if (!activeIds.has(id)) {
        this.rootGroup.remove(grp);
        this.disposeGroup(grp);
        this.layerGroups.delete(id);
        this.layerSvgPaths.delete(id);
      }
    }

    for (const layer of layers) {
      // Remove existing group for rebuild
      const existing = this.layerGroups.get(layer.id);
      if (existing) {
        this.rootGroup.remove(existing);
        this.disposeGroup(existing);
      }

      if (!layer.visible) {
        const emptyGrp = new THREE.Group();
        emptyGrp.visible = false;
        this.layerGroups.set(layer.id, emptyGrp);
        this.rootGroup.add(emptyGrp);
        continue;
      }

      let shapes: THREE.Shape[] = [];
      if (layer.type === 'text') {
        const shapeKey = JSON.stringify({ t: layer.typography, e: layer.geometry.edgeSmoothness });
        if (this.shapeCache.has(shapeKey)) {
          shapes = this.shapeCache.get(shapeKey)!;
        } else {
          const res = extractShapesFromTypography(
            layer.typography,
            Math.max(1, Math.min(3, layer.geometry.edgeSmoothness))
          );
          shapes = res.shapes;
          this.shapeCache.set(shapeKey, shapes);
          this.layerSvgPaths.set(layer.id, res.svgPaths);
          if (this.shapeCache.size > 40) {
            const firstKey = this.shapeCache.keys().next().value;
            if (firstKey) this.shapeCache.delete(firstKey);
          }
        }
      } else if (layer.type === 'logo' && layer.logoDataUrl) {
        const logoKey = `logo:${layer.logoDataUrl.slice(0, 64)}_${layer.logoDataUrl.length}_${layer.geometry.edgeSmoothness}`;
        if (this.shapeCache.has(logoKey)) {
          shapes = this.shapeCache.get(logoKey)!;
        } else {
          const res = await extractShapesFromLogoUrl(layer.logoDataUrl, 2);
          shapes = res.shapes;
          this.shapeCache.set(logoKey, shapes);
          this.layerSvgPaths.set(layer.id, res.svgPaths);
        }
      } else if (layer.type === 'shape' || layer.type === 'decoration') {
        shapes = getBuiltInShapePaths(layer.shapeId || 'crown');
      }

      const { frontMat, sideMat } = buildLayerMaterials(
        {
          ...layer.material,
          opacity: layer.material.opacity * layer.opacity,
        },
        envIntensity
      );

      let rimMat: THREE.MeshPhysicalMaterial | undefined;
      if (layer.geometry.outerRimEnabled) {
        rimMat = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(layer.geometry.outerRimColor || '#fbbf24'),
          metalness: Math.max(0.4, layer.material.metalness),
          roughness: 0.16,
          clearcoat: 0.9,
          envMapIntensity: envIntensity * 1.4,
        });
      }

      const built = buildExtrudedGroup(shapes, layer.geometry, frontMat, sideMat, rimMat);

      // Add subtle 3D drop/long shadow backing if enabled
      if (layer.shadows.dropShadow && shapes.length > 0) {
        const shadowGeo = new THREE.ShapeGeometry(shapes);
        const shadowMat = new THREE.MeshBasicMaterial({
          color: 0x000000,
          transparent: true,
          opacity: layer.shadows.shadowOpacity * 0.45,
          depthWrite: false,
        });
        const shMesh = new THREE.Mesh(shadowGeo, shadowMat);
        const rad = (layer.shadows.shadowAngle * Math.PI) / 180;
        const dist = (layer.shadows.shadowDistance / 30) * 0.65;
        shMesh.position.set(
          Math.cos(rad) * dist,
          -Math.sin(rad) * dist,
          -layer.geometry.extrusionDepth * 0.5 - 0.18
        );
        built.add(shMesh);
      }

      built.scale.setScalar(layer.scale || 1);
      built.position.set(
        layer.geometry.positionX,
        layer.geometry.positionY,
        layer.geometry.positionZ
      );
      built.rotation.set(
        ((layer.geometry.rotationX + layer.geometry.tilt3D) * Math.PI) / 180,
        (layer.geometry.rotationY * Math.PI) / 180,
        (layer.geometry.rotationZ * Math.PI) / 180
      );

      this.layerGroups.set(layer.id, built);
      this.rootGroup.add(built);
    }

    // Update camera FOV from active layer or first text layer
    const first = layers.find((l) => l.visible);
    if (first && Math.abs(this.camera.fov - first.geometry.perspectiveFov) > 0.5) {
      this.camera.fov = first.geometry.perspectiveFov;
      this.camera.updateProjectionMatrix();
    }
  }

  // Render high-resolution offscreen snapshot for Export (PNG Transparent, JPG, WebP, etc.)
  public async renderSnapshotDataUrl(
    width: number,
    height: number,
    transparent: boolean,
    backgroundCss?: BackgroundConfig,
    mime: 'image/png' | 'image/jpeg' | 'image/webp' = 'image/png'
  ): Promise<string> {
    const prevW = this.container.clientWidth;
    const prevH = this.container.clientHeight;
    const prevAspect = this.camera.aspect;
    const prevPixelRatio = this.renderer.getPixelRatio();

    this.renderer.setPixelRatio(1);
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    // Render 3D scene cleanly with true alpha
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.clear(true, true, true);
    this.renderer.render(this.scene, this.camera);

    const outCanvas = document.createElement('canvas');
    outCanvas.width = width;
    outCanvas.height = height;
    const ctx = outCanvas.getContext('2d')!;

    if (!transparent && backgroundCss && backgroundCss.type !== 'transparent') {
      if (backgroundCss.type === 'solid') {
        ctx.fillStyle = backgroundCss.color1;
        ctx.fillRect(0, 0, width, height);
      } else if (backgroundCss.type === 'gradient') {
        const angle = ((backgroundCss.angle || 135) * Math.PI) / 180;
        const dx = Math.cos(angle) * width * 0.5;
        const dy = Math.sin(angle) * height * 0.5;
        const grad = ctx.createLinearGradient(
          width * 0.5 - dx,
          height * 0.5 - dy,
          width * 0.5 + dx,
          height * 0.5 + dy
        );
        grad.addColorStop(0, backgroundCss.color1);
        if (backgroundCss.color3) {
          grad.addColorStop(0.5, backgroundCss.color2 || backgroundCss.color1);
          grad.addColorStop(1, backgroundCss.color3);
        } else {
          grad.addColorStop(1, backgroundCss.color2 || backgroundCss.color1);
        }
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      } else if (backgroundCss.type === 'image' && backgroundCss.imageUrl) {
        await new Promise<void>((res) => {
          const img = new Image();
          img.onload = () => {
            ctx.drawImage(img, 0, 0, width, height);
            res();
          };
          img.onerror = () => res();
          img.src = backgroundCss.imageUrl!;
        });
      }
    } else if (mime === 'image/jpeg') {
      ctx.fillStyle = '#07090e';
      ctx.fillRect(0, 0, width, height);
    }

    ctx.drawImage(this.renderer.domElement, 0, 0, width, height);
    const dataUrl = outCanvas.toDataURL(mime, 0.96);

    // Restore viewport size
    this.renderer.setPixelRatio(prevPixelRatio);
    this.renderer.setSize(prevW, prevH, false);
    this.camera.aspect = prevAspect;
    this.camera.updateProjectionMatrix();

    return dataUrl;
  }

  public exportOBJ(): string {
    const exporter = new OBJExporter();
    return exporter.parse(this.rootGroup);
  }

  public exportSVG(activeLayerId: string): string {
    const paths = this.layerSvgPaths.get(activeLayerId) || [];
    const pathTags = paths
      .map((d) => `<path d="${d}" fill="#f59e0b" fill-rule="evenodd" stroke="#1e293b" stroke-width="1"/>`)
      .join('\n  ');
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600" width="1200" height="600">
  <title>ALGAMMAL 3D Studio Vector Export</title>
  <g transform="translate(80, 80)">
  ${pathTags || '<text x="100" y="200" font-size="64" fill="#f59e0b">ALGAMMAL 3D</text>'}
  </g>
</svg>`;
  }

  public async exportTurntableSpriteSheet(frameWidth = 420, frameHeight = 320): Promise<string> {
    const cols = 4;
    const rows = 3;
    const total = cols * rows;
    const sheet = document.createElement('canvas');
    sheet.width = frameWidth * cols;
    sheet.height = frameHeight * rows;
    const ctx = sheet.getContext('2d')!;

    const prevRot = this.rootGroup.rotation.y;
    const prevFloorVis = this.floorGroup.visible;
    this.floorGroup.visible = false;

    for (let i = 0; i < total; i++) {
      this.rootGroup.rotation.y = (i / total) * Math.PI * 2;
      const frameUrl = await this.renderSnapshotDataUrl(frameWidth, frameHeight, true);
      await new Promise<void>((res) => {
        const img = new Image();
        img.onload = () => {
          const cx = (i % cols) * frameWidth;
          const cy = Math.floor(i / cols) * frameHeight;
          ctx.drawImage(img, cx, cy, frameWidth, frameHeight);
          res();
        };
        img.src = frameUrl;
      });
    }

    this.rootGroup.rotation.y = prevRot;
    this.floorGroup.visible = prevFloorVis;
    return sheet.toDataURL('image/png');
  }

  public async exportLayeredPsdPasses(
    width: number,
    height: number
  ): Promise<{ name: string; dataUrl: string }[]> {
    const passes: { name: string; dataUrl: string }[] = [];

    // 1. Master Composite
    passes.push({
      name: '01_Master_Composite.png',
      dataUrl: await this.renderSnapshotDataUrl(width, height, true),
    });

    // 2. Ground Shadow Only Pass
    const prevRootVis = this.rootGroup.visible;
    this.rootGroup.visible = false;
    passes.push({
      name: '02_Ground_Shadow_Multiply.png',
      dataUrl: await this.renderSnapshotDataUrl(width, height, true),
    });
    this.rootGroup.visible = prevRootVis;

    // 3. Object Only (No Floor)
    const prevFloorVis = this.floorGroup.visible;
    this.floorGroup.visible = false;
    passes.push({
      name: '03_3D_Object_Isolated.png',
      dataUrl: await this.renderSnapshotDataUrl(width, height, true),
    });
    this.floorGroup.visible = prevFloorVis;

    return passes;
  }

  public dispose() {
    cancelAnimationFrame(this.animId);
    this.controls.dispose();
    this.composer.dispose();
    this.renderer.dispose();
  }
}
