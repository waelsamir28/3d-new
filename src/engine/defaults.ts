import {
  BackgroundConfig,
  Geometry3DConfig,
  LightingConfig,
  MaterialConfig,
  ShadowOutlineConfig,
  ShortcutMap,
  StudioLayer,
  TypographyConfig,
} from '../types/studio';
import { STUDIO_BACKGROUNDS } from '../data/backgroundsAndScenes';
import { STUDIO_MATERIALS } from '../data/materials';

export const DEFAULT_TYPOGRAPHY: TypographyConfig = {
  text: 'تصميم 3D احترافي',
  fontFamily: 'Lalezar',
  fontSize: 105,
  fontWeight: 700,
  letterSpacing: 0,
  lineHeight: 1.15,
  textAlign: 'center',
  rotation2D: 0,
  skew2D: 0,
  scaleX: 1,
  scaleY: 1,
  uppercase: false,
  isRTL: true,
};

export const DEFAULT_GEOMETRY: Geometry3DConfig = {
  extrusionDepth: 0.72,
  bevelDepth: 0.16,
  bevelSize: 0.1,
  bevelSegments: 8,
  frontFaceStyle: 'dome',
  sideFaceStyle: 'smooth',
  edgeSmoothness: 3,
  roundedEdges: true,
  inflate: 0.15,
  outerRimEnabled: true,
  outerRimSize: 0.08,
  outerRimDepth: 0.65,
  outerRimColor: '#92400e',
  warpMode: 'none',
  warpAmount: 0,
  perspectiveFov: 42,
  rotationX: 6,
  rotationY: -10,
  rotationZ: 0,
  tilt3D: 0,
  positionX: 0,
  positionY: 0,
  positionZ: 0,
};

export const DEFAULT_MATERIAL: MaterialConfig = { ...STUDIO_MATERIALS[0] };

export const DEFAULT_SHADOWS: ShadowOutlineConfig = {
  dropShadow: true,
  innerShadow: false,
  longShadow: false,
  softShadow: true,
  hardShadow: false,
  sideShadow3D: true,
  outline: false,
  doubleOutline: false,
  strokeWidth: 2,
  strokeColor: '#fbbf24',
  outerGlow: false,
  outerGlowColor: '#f59e0b',
  innerGlow: false,
  shadowBlur: 18,
  shadowDistance: 12,
  shadowAngle: 135,
  shadowOpacity: 0.55,
};

export const DEFAULT_LIGHTING: LightingConfig = {
  mainLightIntensity: 2.8,
  lightAzimuth: 32,
  lightElevation: 38,
  lightColor: '#fff5e4',
  fillIntensity: 1.3,
  fillColor: '#cbe7ff',
  rimLightIntensity: 3.1,
  rimLightColor: '#fbbf24',
  backLightIntensity: 1.8,
  backLightColor: '#f59e0b',
  ambientIntensity: 0.4,
  envIntensity: 1.35,
  specularHighlights: 1.2,
  glossiness: 0.88,
  bloomEnabled: true,
  bloomStrength: 0.45,
  bloomRadius: 0.45,
  bloomThreshold: 0.72,
  lensGlow: true,
  starSparkles: true,
  lightStreaks: false,
  shineSweep: true,
  shineSweepSpeed: 1.4,
  highlightX: 0.2,
  highlightY: 0.3,
};

export const DEFAULT_BACKGROUND: BackgroundConfig = { ...STUDIO_BACKGROUNDS[2] };

export function createTextLayer(
  name = 'طبقة نص رئيسي',
  text = 'تصميم 3D احترافي',
  overrides?: Partial<StudioLayer>
): StudioLayer {
  return {
    id: `layer-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    type: 'text',
    visible: true,
    locked: false,
    opacity: 1,
    scale: 1,
    typography: { ...DEFAULT_TYPOGRAPHY, text, ...(overrides?.typography || {}) },
    geometry: { ...DEFAULT_GEOMETRY, ...(overrides?.geometry || {}) },
    material: { ...DEFAULT_MATERIAL, ...(overrides?.material || {}) },
    shadows: { ...DEFAULT_SHADOWS, ...(overrides?.shadows || {}) },
    ...overrides,
  };
}

export const DEFAULT_SHORTCUTS: ShortcutMap = {
  undo: 'Ctrl+Z',
  redo: 'Ctrl+Y',
  toggleFullscreen: 'F11',
  toggleShine: 'Space',
  resetCamera: 'R',
  exportPng: 'Ctrl+E',
  saveProject: 'Ctrl+S',
};

export const TWENTY_SUGGESTIONS: { title: string; desc: string; status: string }[] = [
  { title: '1. استيراد شعار PNG شفاف وتحويله إلى مجسم', desc: 'تحويل الشعارات فوراً إلى مجسمات 3D بعمق وحواف حقيقية.', status: 'مُفعّل بالاستوديو' },
  { title: '2. زر سريع لإضافة خامة مخصصة', desc: 'إنشاء وتخصيص خامات PBR جديدة مع رفع خرائط الصور.', status: 'مُفعّل بالاستوديو' },
  { title: '3. أدوات سريعة للإضاءة والتجسيم', desc: 'شريط عائم للتحكم الفوري بالإضاءة والعمق واللمعان.', status: 'مُفعّل بالاستوديو' },
  { title: '4. إزالة خلفية الصور عند استيراد الشعارات', desc: 'أداة ذكية لإزالة الخلفية البيضاء أو الملونة قبل التجسيم.', status: 'مُفعّل بالاستوديو' },
  { title: '5. حفظ الخامات المفضلة كمكتبة شخصية', desc: 'تخزين خاماتك الخاصة في المتصفح والوصول إليها بنقرة.', status: 'مُفعّل بالاستوديو' },
  { title: '6. إضافة معاينة للشعار في الصفحة الرئيسية', desc: 'معاينة مجسمة تفاعلية لشعار ALGAMMAL في الواجهة والاسبلاش.', status: 'مُفعّل بالاستوديو' },
  { title: '7. تصنيف القوالب حسب الاستخدام', desc: 'تصنيف ذكي: إعلانات، شعارات، ألعاب، فخامة، أطفال، شركات.', status: 'مُفعّل بالاستوديو' },
  { title: '8. البحث والتصفية في القوالب والمشاهد والخطوط', desc: 'محرك بحث فوري في الـ 50 قالب و50 مشهد و50 خامة و50 خط.', status: 'مُفعّل بالاستوديو' },
  { title: '9. حفظ المشروعات تلقائياً', desc: 'حفظ تلقائي مستمر في LocalStorage لمنع فقدان العمل.', status: 'مُفعّل بالاستوديو' },
  { title: '10. إنشاء نسخ متعددة من التصميم ومقارنتها', desc: 'التقاط لقطة مقارنة قبل/بعد وحفظ نسخ للمشاريع.', status: 'مُفعّل بالاستوديو' },
  { title: '11. تصدير الصور بخلفية شفافة 4K', desc: 'تصدير PNG مفرغ 100% حتى دقة 4K Ultra HD.', status: 'مُفعّل بالاستوديو' },
  { title: '12. تصدير نماذج ثلاثية الأبعاد بصيغ احترافية', desc: 'تصدير OBJ لـ Blender/C4D وSVG للطباعة والقص بالليزر.', status: 'مُفعّل بالاستوديو' },
  { title: '13. حفظ إعدادات الكاميرا ضمن المشروع', desc: 'تخزين زاوية الكاميرا والمنظور مع كل مشروع ومشهد.', status: 'مُفعّل بالاستوديو' },
  { title: '14. إعدادات جاهزة لمقاسات منصات التواصل', desc: 'أطر وإعدادات جاهزة لـ YouTube Thumbnail وInstagram وTikTok.', status: 'مُفعّل بالاستوديو' },
  { title: '15. التحكم في ألوان وإضاءة حواف النص', desc: 'تحكم مستقل بلون الحواف والإطار المزدوج وإضاءة Rim Light.', status: 'مُفعّل بالاستوديو' },
  { title: '16. استيراد خرائط خامات PBR', desc: 'دعم رفع صور خامات مخصصة وتطبيقها على سطح المجسم.', status: 'مُفعّل بالاستوديو' },
  { title: '17. إضافة مكتبة أشكال ورموز ثلاثية الأبعاد', desc: 'مكتبة تضم التاج والدرع والنجمة والماسة والبرق والحلقة.', status: 'مُفعّل بالاستوديو' },
  { title: '18. دعم اختصارات لوحة المفاتيح القابلة للتخصيص', desc: 'اختصارات سريعة للتراجع والإعادة والحفظ والتصدير واللمعان.', status: 'مُفعّل بالاستوديو' },
  { title: '19. سجل تراجع وإعادة واسع مع حفظ التغييرات', desc: 'سجل Undo / Redo متعدد الخطوات لتجربة التأثيرات بحرية.', status: 'مُفعّل بالاستوديو' },
  { title: '20. جولة تعريفية تشرح الأدوات للمستخدم الجديد', desc: 'دليل تفاعلي خطوة بخطوة يشرح كل أقسام الاستوديو.', status: 'مُفعّل بالاستوديو' },
];
