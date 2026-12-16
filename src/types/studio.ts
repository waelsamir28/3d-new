export type LayerType = 'text' | 'logo' | 'shape' | 'light' | 'decoration';

export type WarpMode = 'none' | 'arc' | 'wave' | 'twist' | 'flag' | 'bulge' | 'skew';

export type SurfacePatternType =
  | 'none'
  | 'brushed'
  | 'carbon'
  | 'glitter'
  | 'waterdrops'
  | 'diamond'
  | 'islamic'
  | 'marble'
  | 'wood'
  | 'frosted'
  | 'dots'
  | 'stripes';

export type MaterialFinish =
  | 'Gold'
  | 'Silver'
  | 'Chrome'
  | 'Copper'
  | 'Bronze'
  | 'Rose Gold'
  | 'Glass'
  | 'Crystal'
  | 'Plastic'
  | 'Rubber'
  | 'Liquid Metal'
  | 'Holographic'
  | 'Matte'
  | 'Glossy'
  | 'Satin'
  | 'Metallic Foil';

export interface TypographyConfig {
  text: string;
  fontFamily: string;
  fontSize: number; // 24..240
  fontWeight: number; // 100..900
  letterSpacing: number; // -10..40
  lineHeight: number; // 0.8..2.2
  textAlign: 'right' | 'center' | 'left';
  rotation2D: number; // -45..45
  skew2D: number; // -30..30
  scaleX: number; // 0.5..2.0
  scaleY: number; // 0.5..2.0
  uppercase: boolean;
  isRTL: boolean;
}

export interface Geometry3DConfig {
  extrusionDepth: number; // 0.05..3.0
  bevelDepth: number; // 0..0.5
  bevelSize: number; // 0..0.35
  bevelSegments: number; // 1..10
  frontFaceStyle: 'flat' | 'dome' | 'chisel';
  sideFaceStyle: 'flat' | 'stepped' | 'smooth';
  edgeSmoothness: number; // 1..4
  roundedEdges: boolean;
  inflate: number; // 0..1
  outerRimEnabled: boolean; // Double-Layered Casing / Outer Rim
  outerRimSize: number; // 0.02..0.4
  outerRimDepth: number; // 0.05..1.5
  outerRimColor: string;
  warpMode: WarpMode;
  warpAmount: number; // -1..1
  perspectiveFov: number; // 20..75
  rotationX: number; // -180..180
  rotationY: number; // -180..180
  rotationZ: number; // -180..180
  tilt3D: number; // -45..45
  positionX: number; // -5..5
  positionY: number; // -5..5
  positionZ: number; // -5..5
}

export interface MaterialConfig {
  id: string;
  name: string;
  finish: MaterialFinish;
  primaryColor: string;
  secondaryColor: string;
  bevelColor: string;
  sideColor: string;
  emissiveColor: string;
  emissiveIntensity: number; // 0..4
  metalness: number; // 0..1
  roughness: number; // 0..1
  clearcoat: number; // 0..1
  clearcoatRoughness: number; // 0..1
  reflectionIntensity: number; // 0..3
  shineStrength: number; // 0..2
  opacity: number; // 0.1..1
  transmission: number; // 0..1 (for glass)
  iridescence: number; // 0..1
  pattern: SurfacePatternType;
  patternScale: number; // 0.5..5
  customTextureUrl?: string;
}

export interface ShadowOutlineConfig {
  dropShadow: boolean;
  innerShadow: boolean;
  longShadow: boolean;
  softShadow: boolean;
  hardShadow: boolean;
  sideShadow3D: boolean;
  outline: boolean;
  doubleOutline: boolean;
  strokeWidth: number; // 0..12
  strokeColor: string;
  outerGlow: boolean;
  outerGlowColor: string;
  innerGlow: boolean;
  shadowBlur: number; // 0..40
  shadowDistance: number; // 0..30
  shadowAngle: number; // 0..360
  shadowOpacity: number; // 0..1
}

export interface StudioLayer {
  id: string;
  name: string;
  type: LayerType;
  visible: boolean;
  locked: boolean;
  opacity: number;
  scale: number;
  typography: TypographyConfig;
  geometry: Geometry3DConfig;
  material: MaterialConfig;
  shadows: ShadowOutlineConfig;
  // For logo/shape layers:
  logoDataUrl?: string;
  shapeId?: string;
  presetId?: string;
}

export interface LightingConfig {
  mainLightIntensity: number; // 0..5
  lightAzimuth: number; // 0..360
  lightElevation: number; // -90..90
  lightColor: string;
  fillIntensity: number; // 0..3
  fillColor: string;
  rimLightIntensity: number; // 0..5
  rimLightColor: string;
  backLightIntensity: number; // 0..4
  backLightColor: string;
  ambientIntensity: number; // 0..2
  envIntensity: number; // 0..3
  specularHighlights: number; // 0..2
  glossiness: number; // 0..1
  bloomEnabled: boolean;
  bloomStrength: number; // 0..2.5
  bloomRadius: number; // 0..1
  bloomThreshold: number; // 0..1
  lensGlow: boolean;
  starSparkles: boolean;
  lightStreaks: boolean;
  shineSweep: boolean;
  shineSweepSpeed: number; // 0.5..3
  highlightX: number; // -1..1
  highlightY: number; // -1..1
}

export type FloorType = 'none' | 'shadow-catcher' | 'marble' | 'podium' | 'mirror' | 'grid';

export interface BackgroundConfig {
  id: string;
  name: string;
  category:
    | 'Transparent'
    | 'Solid'
    | 'Gradient'
    | 'Dark Studio'
    | 'Luxury Black'
    | 'White Studio'
    | 'Metallic'
    | 'Abstract';
  type: 'transparent' | 'solid' | 'gradient' | 'image';
  color1: string;
  color2?: string;
  color3?: string;
  angle?: number;
  imageUrl?: string;
  floorType: FloorType;
  floorColor: string;
}

export interface ScenePreset {
  id: string;
  name: string;
  nameAr: string;
  category: string;
  thumbnailGradient: string;
  lighting: Partial<LightingConfig>;
  backgroundId: string;
  floorType: FloorType;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
}

export type PresetCategory =
  | 'All'
  | 'Luxury Gold & Royal'
  | 'Metallic & Chrome'
  | 'Neon & Cyber'
  | '3D Extrusion'
  | 'Glass & Liquid'
  | 'Creative & Retail'
  | 'Glossy Showcase 10';

export interface TextPreset {
  id: string;
  name: string;
  nameAr: string;
  category: PresetCategory;
  usage: 'ads' | 'logos' | 'gaming' | 'luxury' | 'kids' | 'corporate';
  sampleText: string;
  previewBg: string;
  previewTextColor: string;
  previewGlow?: string;
  fontFamily: string;
  geometry: Partial<Geometry3DConfig>;
  material: Partial<MaterialConfig>;
  shadows?: Partial<ShadowOutlineConfig>;
  lighting?: Partial<LightingConfig>;
}

export interface FontItem {
  id: string;
  name: string;
  family: string;
  lang: 'ar' | 'en';
  category: string;
  googleSpec?: string;
  isCustom?: boolean;
}

export interface StudioTheme {
  id: string;
  name: string;
  nameAr: string;
  bg: string;
  panel: string;
  surface: string;
  border: string;
  accent: string;
  accent2: string;
  text: string;
  muted: string;
  badge: string;
}

export interface CameraState {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

export interface StudioProject {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  layers: StudioLayer[];
  activeLayerId: string;
  lighting: LightingConfig;
  background: BackgroundConfig;
  camera: CameraState;
  sceneId: string;
}

export interface ShortcutMap {
  undo: string;
  redo: string;
  toggleFullscreen: string;
  toggleShine: string;
  resetCamera: string;
  exportPng: string;
  saveProject: string;
}
