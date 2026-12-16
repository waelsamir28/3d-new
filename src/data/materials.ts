import { MaterialConfig } from '../types/studio';

const baseMat = (
  id: string,
  name: string,
  overrides: Partial<MaterialConfig>
): MaterialConfig => ({
  id,
  name,
  finish: 'Gold',
  primaryColor: '#f59e0b',
  secondaryColor: '#fde047',
  bevelColor: '#fef08a',
  sideColor: '#b45309',
  emissiveColor: '#000000',
  emissiveIntensity: 0,
  metalness: 0.92,
  roughness: 0.14,
  clearcoat: 0.85,
  clearcoatRoughness: 0.08,
  reflectionIntensity: 1.4,
  shineStrength: 1.0,
  opacity: 1,
  transmission: 0,
  iridescence: 0,
  pattern: 'none',
  patternScale: 2,
  ...overrides,
});

export const STUDIO_MATERIALS: MaterialConfig[] = [
  // 1-10: Gold & Royal Metals
  baseMat('mat-1', 'ذهب ملكي 24K', { finish: 'Gold', primaryColor: '#fbbf24', bevelColor: '#fef08a', sideColor: '#92400e', metalness: 0.98, roughness: 0.09, clearcoat: 1 }),
  baseMat('mat-2', 'ذهب مصقول ناعم', { finish: 'Gold', primaryColor: '#eab308', bevelColor: '#fde68a', sideColor: '#78350f', metalness: 0.95, roughness: 0.18, clearcoat: 0.8 }),
  baseMat('mat-3', 'ذهب مطفي خشن', { finish: 'Matte', primaryColor: '#d97706', bevelColor: '#fbbf24', sideColor: '#713f12', metalness: 0.82, roughness: 0.48, clearcoat: 0.15 }),
  baseMat('mat-4', 'ذهب وردي (Rose Gold)', { finish: 'Rose Gold', primaryColor: '#f4a29e', bevelColor: '#fecdd3', sideColor: '#9f4f4c', metalness: 0.94, roughness: 0.12, clearcoat: 0.95 }),
  baseMat('mat-5', 'ذهب شامبانيا', { finish: 'Gold', primaryColor: '#f3d5a5', bevelColor: '#fef3c7', sideColor: '#a18054', metalness: 0.91, roughness: 0.16, clearcoat: 0.7 }),
  baseMat('mat-6', 'رقائق ذهب (Gold Foil)', { finish: 'Metallic Foil', primaryColor: '#f59e0b', bevelColor: '#fde047', sideColor: '#b45309', pattern: 'glitter', metalness: 0.95, roughness: 0.24, clearcoat: 0.9 }),
  baseMat('mat-7', 'ذهب بزخرفة إسلامية', { finish: 'Gold', primaryColor: '#eab308', bevelColor: '#fef08a', sideColor: '#78350f', pattern: 'islamic', metalness: 0.94, roughness: 0.16, clearcoat: 0.9 }),
  baseMat('mat-8', 'نحاس لامع (Copper)', { finish: 'Copper', primaryColor: '#e07a5f', bevelColor: '#fdba74', sideColor: '#7c2d12', metalness: 0.93, roughness: 0.14, clearcoat: 0.85 }),
  baseMat('mat-9', 'برونز عتيق (Bronze)', { finish: 'Bronze', primaryColor: '#b07d4b', bevelColor: '#d6a97a', sideColor: '#5c3d1e', metalness: 0.88, roughness: 0.3, clearcoat: 0.4 }),
  baseMat('mat-10', 'أسود وذهب ملكي', { finish: 'Glossy', primaryColor: '#111827', bevelColor: '#fbbf24', sideColor: '#d97706', metalness: 0.75, roughness: 0.12, clearcoat: 1 }),

  // 11-20: Chrome, Silver & Steel
  baseMat('mat-11', 'كروم مرآة (Chrome Mirror)', { finish: 'Chrome', primaryColor: '#f8fafc', bevelColor: '#ffffff', sideColor: '#64748b', metalness: 1, roughness: 0.03, clearcoat: 1, reflectionIntensity: 2.2 }),
  baseMat('mat-12', 'كروم سائل (Liquid Chrome)', { finish: 'Liquid Metal', primaryColor: '#e2e8f0', bevelColor: '#ffffff', sideColor: '#475569', metalness: 1, roughness: 0.06, clearcoat: 1, iridescence: 0.25, reflectionIntensity: 2.0 }),
  baseMat('mat-13', 'فضة لامعة (Silver)', { finish: 'Silver', primaryColor: '#cbd5e1', bevelColor: '#f8fafc', sideColor: '#64748b', metalness: 0.96, roughness: 0.12, clearcoat: 0.9 }),
  baseMat('mat-14', 'بلاتينيوم فاخر', { finish: 'Silver', primaryColor: '#dbeafe', bevelColor: '#ffffff', sideColor: '#64748b', metalness: 0.95, roughness: 0.1, clearcoat: 0.95 }),
  baseMat('mat-15', 'فولاذ مصقول (Brushed Steel)', { finish: 'Silver', primaryColor: '#94a3b8', bevelColor: '#e2e8f0', sideColor: '#334155', pattern: 'brushed', metalness: 0.92, roughness: 0.26, clearcoat: 0.5 }),
  baseMat('mat-16', 'كروم أسود (Black Chrome)', { finish: 'Chrome', primaryColor: '#1e293b', bevelColor: '#94a3b8', sideColor: '#020617', metalness: 0.98, roughness: 0.07, clearcoat: 1, reflectionIntensity: 1.8 }),
  baseMat('mat-17', 'تيتانيوم داكن', { finish: 'Satin', primaryColor: '#475569', bevelColor: '#cbd5e1', sideColor: '#1e293b', pattern: 'brushed', metalness: 0.88, roughness: 0.28, clearcoat: 0.4 }),
  baseMat('mat-18', 'صفائح ألماسية (Diamond Plate)', { finish: 'Chrome', primaryColor: '#cbd5e1', bevelColor: '#f1f5f9', sideColor: '#475569', pattern: 'diamond', metalness: 0.95, roughness: 0.2, clearcoat: 0.7 }),
  baseMat('mat-19', 'ألياف كربون (Carbon Hex)', { finish: 'Satin', primaryColor: '#18181b', bevelColor: '#52525b', sideColor: '#09090b', pattern: 'carbon', metalness: 0.45, roughness: 0.32, clearcoat: 0.9 }),
  baseMat('mat-20', 'كربون ذهبي رياضي', { finish: 'Glossy', primaryColor: '#18181b', bevelColor: '#f59e0b', sideColor: '#b45309', pattern: 'carbon', metalness: 0.65, roughness: 0.22, clearcoat: 1 }),

  // 21-30: Holographic, Iridescent & Neon
  baseMat('mat-21', 'معدن هولوجرافي', { finish: 'Holographic', primaryColor: '#a855f7', bevelColor: '#22d3ee', sideColor: '#ec4899', metalness: 0.92, roughness: 0.1, clearcoat: 1, iridescence: 1 }),
  baseMat('mat-22', 'قوس قزح معدني', { finish: 'Holographic', primaryColor: '#38bdf8', bevelColor: '#f472b6', sideColor: '#818cf8', metalness: 0.95, roughness: 0.08, clearcoat: 1, iridescence: 1 }),
  baseMat('mat-23', 'طيف لؤلؤي (Iridescent Pearl)', { finish: 'Holographic', primaryColor: '#f1f5f9', bevelColor: '#c084fc', sideColor: '#94a3b8', metalness: 0.4, roughness: 0.12, clearcoat: 1, iridescence: 0.95 }),
  baseMat('mat-24', 'نيون أزرق كهربائي', { finish: 'Glossy', primaryColor: '#0ea5e9', bevelColor: '#7dd3fc', sideColor: '#0369a1', emissiveColor: '#38bdf8', emissiveIntensity: 1.8, metalness: 0.2, roughness: 0.15 }),
  baseMat('mat-25', 'نيون وردي سايبر', { finish: 'Glossy', primaryColor: '#ec4899', bevelColor: '#f9a8d4', sideColor: '#9d174d', emissiveColor: '#f43f5e', emissiveIntensity: 1.9, metalness: 0.2, roughness: 0.15 }),
  baseMat('mat-26', 'نيون ليزر أحمر', { finish: 'Glossy', primaryColor: '#ef4444', bevelColor: '#fca5a5', sideColor: '#7f1d1d', emissiveColor: '#ef4444', emissiveIntensity: 2.1, metalness: 0.3, roughness: 0.15 }),
  baseMat('mat-27', 'نيون أخضر زمردي', { finish: 'Glossy', primaryColor: '#10b981', bevelColor: '#6ee7b7', sideColor: '#064e3b', emissiveColor: '#34d399', emissiveIntensity: 1.8, metalness: 0.25, roughness: 0.15 }),
  baseMat('mat-28', 'نيون ذهبي مشع', { finish: 'Glossy', primaryColor: '#f59e0b', bevelColor: '#fef08a', sideColor: '#78350f', emissiveColor: '#fbbf24', emissiveIntensity: 1.6, metalness: 0.5, roughness: 0.15 }),
  baseMat('mat-29', 'نيون بنفسجي RGB', { finish: 'Glossy', primaryColor: '#8b5cf6', bevelColor: '#22d3ee', sideColor: '#4c1d95', emissiveColor: '#a855f7', emissiveIntensity: 1.8, metalness: 0.35, roughness: 0.12, iridescence: 0.6 }),
  baseMat('mat-30', 'أزرق ليزر معدني', { finish: 'Liquid Metal', primaryColor: '#2563eb', bevelColor: '#38bdf8', sideColor: '#1e3a8a', metalness: 0.92, roughness: 0.08, clearcoat: 1 }),

  // 31-40: Glass, Crystal, Water & Glossy Candy
  baseMat('mat-31', 'زجاج شفاف نقي', { finish: 'Glass', primaryColor: '#e0f2fe', bevelColor: '#ffffff', sideColor: '#bae6fd', metalness: 0.05, roughness: 0.04, clearcoat: 1, transmission: 0.85, opacity: 0.55 }),
  baseMat('mat-32', 'زجاج مثلج (Frosted)', { finish: 'Glass', primaryColor: '#cbd5e1', bevelColor: '#f8fafc', sideColor: '#94a3b8', pattern: 'frosted', metalness: 0.08, roughness: 0.38, clearcoat: 0.4, transmission: 0.65, opacity: 0.75 }),
  baseMat('mat-33', 'كريستال ألماسي', { finish: 'Crystal', primaryColor: '#f0f9ff', bevelColor: '#ffffff', sideColor: '#7dd3fc', metalness: 0.15, roughness: 0.02, clearcoat: 1, transmission: 0.8, iridescence: 0.5, opacity: 0.72 }),
  baseMat('mat-34', 'زجاج سائل ياقوتي', { finish: 'Glass', primaryColor: '#38bdf8', bevelColor: '#bae6fd', sideColor: '#0284c7', metalness: 0.1, roughness: 0.05, clearcoat: 1, transmission: 0.75, opacity: 0.7 }),
  baseMat('mat-35', 'أكريليك شفاف ملون', { finish: 'Plastic', primaryColor: '#f43f5e', bevelColor: '#fda4af', sideColor: '#be123c', metalness: 0.05, roughness: 0.08, clearcoat: 1, opacity: 0.8 }),
  baseMat('mat-36', 'بلاستيك كاندي أحمر', { finish: 'Glossy', primaryColor: '#ef4444', bevelColor: '#fecaca', sideColor: '#991b1b', metalness: 0.08, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.04 }),
  baseMat('mat-37', 'جيلي فراولة لامع', { finish: 'Glossy', primaryColor: '#ec4899', bevelColor: '#fbcfe8', sideColor: '#9d174d', metalness: 0.04, roughness: 0.05, clearcoat: 1, opacity: 0.88 }),
  baseMat('mat-38', 'بلاستيك كاندي فيروزي', { finish: 'Plastic', primaryColor: '#06b6d4', bevelColor: '#a5f3fc', sideColor: '#0e7490', metalness: 0.08, roughness: 0.1, clearcoat: 1 }),
  baseMat('mat-39', 'قطرات ماء ثلاثية الأبعاد', { finish: 'Glossy', primaryColor: '#0284c7', bevelColor: '#e0f2fe', sideColor: '#075985', pattern: 'waterdrops', metalness: 0.18, roughness: 0.08, clearcoat: 1 }),
  baseMat('mat-40', 'جليتر بيكسل ذهبي', { finish: 'Metallic Foil', primaryColor: '#f59e0b', bevelColor: '#fef08a', sideColor: '#92400e', pattern: 'glitter', metalness: 0.9, roughness: 0.2, clearcoat: 1 }),

  // 41-50: Matte, Satin, Marble, Rubber & Special Finishes
  baseMat('mat-41', 'مطاط ناعم (Soft Rubber)', { finish: 'Rubber', primaryColor: '#334155', bevelColor: '#64748b', sideColor: '#0f172a', metalness: 0.02, roughness: 0.78, clearcoat: 0.05 }),
  baseMat('mat-42', 'سيراميك أبيض لامع', { finish: 'Glossy', primaryColor: '#f8fafc', bevelColor: '#ffffff', sideColor: '#cbd5e1', metalness: 0.05, roughness: 0.09, clearcoat: 1 }),
  baseMat('mat-43', 'سيراميك مطفي فاخر', { finish: 'Matte', primaryColor: '#e2e8f0', bevelColor: '#f8fafc', sideColor: '#94a3b8', metalness: 0.02, roughness: 0.65, clearcoat: 0.1 }),
  baseMat('mat-44', 'رخام أبيض وذهبي', { finish: 'Glossy', primaryColor: '#f8fafc', bevelColor: '#f59e0b', sideColor: '#d97706', pattern: 'marble', metalness: 0.15, roughness: 0.14, clearcoat: 0.95 }),
  baseMat('mat-45', 'رخام أسود ملكي', { finish: 'Glossy', primaryColor: '#0f172a', bevelColor: '#fbbf24', sideColor: '#334155', pattern: 'marble', metalness: 0.25, roughness: 0.12, clearcoat: 1 }),
  baseMat('mat-46', 'خشب ماهوجني مصقول', { finish: 'Satin', primaryColor: '#78350f', bevelColor: '#b45309', sideColor: '#451a03', pattern: 'wood', metalness: 0.05, roughness: 0.35, clearcoat: 0.65 }),
  baseMat('mat-47', 'ساتان أرجواني ملكي', { finish: 'Satin', primaryColor: '#7c3aed', bevelColor: '#c4b5fd', sideColor: '#4c1d95', metalness: 0.45, roughness: 0.28, clearcoat: 0.6 }),
  baseMat('mat-48', 'معدن زمردي لامع', { finish: 'Metallic Foil', primaryColor: '#059669', bevelColor: '#6ee7b7', sideColor: '#064e3b', metalness: 0.9, roughness: 0.14, clearcoat: 0.95 }),
  baseMat('mat-49', 'ياقوت أحمر سينمائي', { finish: 'Glossy', primaryColor: '#dc2626', bevelColor: '#fca5a5', sideColor: '#450a0a', metalness: 0.55, roughness: 0.12, clearcoat: 1 }),
  baseMat('mat-50', 'جليتر وردي ماسى', { finish: 'Metallic Foil', primaryColor: '#ec4899', bevelColor: '#fbcfe8', sideColor: '#831843', pattern: 'glitter', metalness: 0.85, roughness: 0.18, clearcoat: 1 }),
];
