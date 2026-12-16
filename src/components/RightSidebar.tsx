import React, { useMemo, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Box,
  Palette,
  Search,
  Star,
  Sun,
  Type,
  Upload,
} from 'lucide-react';
import {
  BackgroundConfig,
  FloorType,
  FontItem,
  Geometry3DConfig,
  LightingConfig,
  MaterialConfig,
  MaterialFinish,
  ShadowOutlineConfig,
  StudioLayer,
  SurfacePatternType,
  TypographyConfig,
  WarpMode,
} from '../types/studio';

type RightTab = 'typography' | 'geometry' | 'material' | 'lighting';

interface RightSidebarProps {
  activeLayer: StudioLayer | undefined;
  fonts: FontItem[];
  lighting: LightingConfig;
  background: BackgroundConfig;
  onUpdateTypography: (patch: Partial<TypographyConfig>) => void;
  onSelectFont: (font: FontItem) => void;
  onUploadCustomFont: (file: File) => void;
  onUpdateGeometry: (patch: Partial<Geometry3DConfig>) => void;
  onUpdateLayerMeta: (patch: Partial<StudioLayer>) => void;
  onUpdateMaterial: (patch: Partial<MaterialConfig>) => void;
  onUploadCustomTexture: (file: File) => void;
  onSaveMaterialToFavorites: () => void;
  onUpdateShadows: (patch: Partial<ShadowOutlineConfig>) => void;
  onUpdateLighting: (patch: Partial<LightingConfig>) => void;
  onUpdateFloor: (floorType: FloorType) => void;
}

const FINISH_LIST: MaterialFinish[] = [
  'Gold',
  'Silver',
  'Chrome',
  'Copper',
  'Bronze',
  'Rose Gold',
  'Glass',
  'Crystal',
  'Plastic',
  'Rubber',
  'Liquid Metal',
  'Holographic',
  'Matte',
  'Glossy',
  'Satin',
  'Metallic Foil',
];

const PATTERN_LIST: { id: SurfacePatternType; label: string }[] = [
  { id: 'none', label: 'بدون نقش (أملس)' },
  { id: 'brushed', label: 'معدن مصقول بالفرشاة' },
  { id: 'carbon', label: 'ألياف كربونية (Carbon Hex)' },
  { id: 'glitter', label: 'بريق بيكسل وجليتر' },
  { id: 'waterdrops', label: 'قطرات ماء 3D' },
  { id: 'diamond', label: 'صفائح ألماسية' },
  { id: 'islamic', label: 'زخارف إسلامية هندسية' },
  { id: 'marble', label: 'عروق رخام طبيعي' },
  { id: 'wood', label: 'خشب مصقول' },
  { id: 'frosted', label: 'زجاج مثلج (Frosted)' },
  { id: 'dots', label: 'نقاط معدنية' },
  { id: 'stripes', label: 'خطوط طولية' },
];

function hexToRgbString(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return 'RGB(255,255,255)';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `RGB(${r}, ${g}, ${b})`;
}

const SliderRow: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  onChange: (val: number) => void;
}> = ({ label, value, min, max, step = 0.01, suffix = '', onChange }) => (
  <div className="space-y-1">
    <div className="flex items-center justify-between text-[11px]">
      <span className="text-slate-300 font-medium">{label}</span>
      <span className="font-mono text-amber-300 font-bold">
        {Number.isInteger(step) ? value : value.toFixed(2)}
        {suffix}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="w-full h-1.5 rounded-lg bg-slate-800 cursor-pointer"
    />
  </div>
);

const ColorField: React.FC<{
  label: string;
  value: string;
  onChange: (val: string) => void;
}> = ({ label, value, onChange }) => (
  <div className="flex items-center justify-between gap-2 p-1.5 rounded-lg bg-slate-900/70 border border-white/10">
    <div className="min-w-0">
      <div className="text-[11px] font-bold text-slate-200">{label}</div>
      <div className="text-[9px] font-mono text-slate-400">
        {value.toUpperCase()} • {hexToRgbString(value)}
      </div>
    </div>
    <input
      type="color"
      value={value.startsWith('#') ? value : '#f59e0b'}
      onChange={(e) => onChange(e.target.value)}
      className="w-8 h-8 rounded-md cursor-pointer border-0 bg-transparent shrink-0"
    />
  </div>
);

export const RightSidebar: React.FC<RightSidebarProps> = ({
  activeLayer,
  fonts,
  lighting,
  background,
  onUpdateTypography,
  onSelectFont,
  onUploadCustomFont,
  onUpdateGeometry,
  onUpdateLayerMeta,
  onUpdateMaterial,
  onUploadCustomTexture,
  onSaveMaterialToFavorites,
  onUpdateShadows,
  onUpdateLighting,
  onUpdateFloor,
}) => {
  const [tab, setTab] = useState<RightTab>('typography');
  const [fontSearch, setFontSearch] = useState('');
  const [fontLang, setFontLang] = useState<'all' | 'ar' | 'en'>('all');

  const filteredFonts = useMemo(() => {
    const q = fontSearch.trim().toLowerCase();
    return fonts.filter((f) => {
      if (fontLang !== 'all' && f.lang !== fontLang) return false;
      if (!q) return true;
      return f.name.toLowerCase().includes(q) || f.category.toLowerCase().includes(q);
    });
  }, [fonts, fontLang, fontSearch]);

  if (!activeLayer) {
    return (
      <aside className="w-80 border-r p-4 text-center text-xs text-slate-400">
        اختر طبقة للتعديل
      </aside>
    );
  }

  const typo = activeLayer.typography;
  const geo = activeLayer.geometry;
  const mat = activeLayer.material;
  const shd = activeLayer.shadows;

  return (
    <aside
      className="w-80 xl:w-[340px] border-r flex flex-col shrink-0 overflow-hidden"
      style={{
        backgroundColor: 'var(--studio-panel)',
        borderColor: 'var(--studio-border)',
      }}
    >
      {/* Inspector Tabs */}
      <div className="grid grid-cols-4 border-b text-[11px] font-bold" style={{ borderColor: 'var(--studio-border)' }}>
        {[
          { id: 'typography', label: 'النص والخط', icon: Type },
          { id: 'geometry', label: 'التجسيم 3D', icon: Box },
          { id: 'material', label: 'الخامات', icon: Palette },
          { id: 'lighting', label: 'الإضاءة', icon: Sun },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id as RightTab)}
              className={`py-2.5 flex flex-col items-center gap-1 border-b-2 transition ${
                active
                  ? 'border-amber-400 text-amber-400 bg-amber-500/10'
                  : 'border-transparent opacity-70 hover:opacity-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3.5">
        {/* === TAB 1: TYPOGRAPHY === */}
        {tab === 'typography' && (
          <>
            {activeLayer.type !== 'text' && (
              <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-400/30 text-[11px] text-amber-200">
                الطبقة الحالية هي ({activeLayer.type === 'logo' ? 'شعار 3D' : 'شكل 3D'}). يمكنك التحكم في تجسيمها وخاماتها وإضاءتها من التبويبات التالية.
              </div>
            )}

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>النص ثلاثي الأبعاد (يدعم الأسطر المتعددة)</span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => onUpdateTypography({ isRTL: !typo.isRTL })}
                    className={`px-1.5 py-0.5 rounded text-[10px] border ${
                      typo.isRTL ? 'bg-amber-500 text-slate-950 border-amber-400' : 'border-white/15'
                    }`}
                  >
                    {typo.isRTL ? 'RTL عربي' : 'LTR'}
                  </button>
                  <button
                    onClick={() => onUpdateTypography({ uppercase: !typo.uppercase })}
                    className={`px-1.5 py-0.5 rounded text-[10px] border ${
                      typo.uppercase ? 'bg-cyan-500 text-slate-950 border-cyan-400' : 'border-white/15'
                    }`}
                  >
                    AA
                  </button>
                </div>
              </div>
              <textarea
                rows={2}
                dir={typo.isRTL ? 'rtl' : 'ltr'}
                value={typo.text}
                onChange={(e) => onUpdateTypography({ text: e.target.value })}
                placeholder="اكتب أي نص عربي أو إنجليزي..."
                className="w-full p-2.5 rounded-xl bg-slate-950/90 border border-white/15 focus:border-amber-400 outline-none text-sm font-bold resize-y"
              />
            </div>

            {/* 50 Fonts + Upload Custom Font */}
            <div className="space-y-2 p-2.5 rounded-xl bg-slate-900/60 border border-white/10">
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-bold">مكتبة الـ 50 خطاً</span>
                <label className="flex items-center gap-1 px-2 py-1 rounded-md bg-amber-500/20 text-amber-300 border border-amber-400/30 text-[10px] font-bold cursor-pointer hover:bg-amber-500/30">
                  <Upload className="w-3 h-3" />
                  <span>رفع خط TTF/OTF</span>
                  <input
                    type="file"
                    accept=".ttf,.otf,.woff,.woff2"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) onUploadCustomFont(f);
                    }}
                  />
                </label>
              </div>

              <div className="flex items-center gap-1">
                <div className="relative flex-1">
                  <Search className="w-3 h-3 absolute right-2 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={fontSearch}
                    onChange={(e) => setFontSearch(e.target.value)}
                    placeholder="ابحث عن خط..."
                    className="w-full pr-6 pl-2 py-1 rounded-md bg-black/30 border border-white/10 text-[11px] outline-none"
                  />
                </div>
                <select
                  value={fontLang}
                  onChange={(e) => setFontLang(e.target.value as 'all' | 'ar' | 'en')}
                  className="bg-slate-950 border border-white/10 rounded-md px-1.5 py-1 text-[10px] outline-none"
                >
                  <option value="all">الكل ({fonts.length})</option>
                  <option value="ar">عربي</option>
                  <option value="en">إنجليزي</option>
                </select>
              </div>

              <div className="max-h-36 overflow-y-auto space-y-1 pl-1">
                {filteredFonts.map((f) => {
                  const active = typo.fontFamily === f.family;
                  return (
                    <button
                      key={f.id}
                      onClick={() => onSelectFont(f)}
                      className={`w-full px-2 py-1.5 rounded-lg text-right flex items-center justify-between text-xs border transition ${
                        active
                          ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                          : 'bg-black/20 border-white/5 hover:border-white/20'
                      }`}
                    >
                      <span className="truncate font-bold" style={{ fontFamily: f.family }}>
                        {f.name}
                      </span>
                      <span className="text-[9px] text-slate-400 shrink-0 mr-2">{f.category}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Alignment */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-300 font-bold">المحاذاة:</span>
              <div className="flex items-center gap-1 bg-slate-900 rounded-lg p-0.5 border border-white/10">
                {(
                  [
                    { id: 'right', icon: AlignRight },
                    { id: 'center', icon: AlignCenter },
                    { id: 'left', icon: AlignLeft },
                  ] as const
                ).map((al) => {
                  const Icon = al.icon;
                  return (
                    <button
                      key={al.id}
                      onClick={() => onUpdateTypography({ textAlign: al.id })}
                      className={`p-1.5 rounded-md ${
                        typo.textAlign === al.id ? 'bg-amber-500 text-slate-950' : 'hover:bg-white/10'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </button>
                  );
                })}
              </div>
            </div>

            <SliderRow label="حجم الخط (Font Size)" value={typo.fontSize} min={35} max={190} step={1} onChange={(v) => onUpdateTypography({ fontSize: v })} />
            <SliderRow label="سُمك الخط (Font Weight)" value={typo.fontWeight} min={300} max={900} step={100} onChange={(v) => onUpdateTypography({ fontWeight: v })} />
            <SliderRow label="تباعد الحروف (Letter Spacing)" value={typo.letterSpacing} min={-8} max={35} step={1} onChange={(v) => onUpdateTypography({ letterSpacing: v })} />
            <SliderRow label="ارتفاع السطر (Line Height)" value={typo.lineHeight} min={0.75} max={2.0} step={0.05} onChange={(v) => onUpdateTypography({ lineHeight: v })} />
            <SliderRow label="عرض الحروف (Scale X)" value={typo.scaleX} min={0.5} max={1.8} step={0.05} onChange={(v) => onUpdateTypography({ scaleX: v })} />
            <SliderRow label="ارتفاع الحروف (Scale Y)" value={typo.scaleY} min={0.5} max={1.8} step={0.05} onChange={(v) => onUpdateTypography({ scaleY: v })} />
            <SliderRow label="تدوير ثنائي الأبعاد (2D Rotate)" value={typo.rotation2D} min={-45} max={45} step={1} suffix="°" onChange={(v) => onUpdateTypography({ rotation2D: v })} />
            <SliderRow label="ميلان الحروف (2D Skew)" value={typo.skew2D} min={-30} max={30} step={1} suffix="°" onChange={(v) => onUpdateTypography({ skew2D: v })} />
          </>
        )}

        {/* === TAB 2: 3D GEOMETRY & WARP === */}
        {tab === 'geometry' && (
          <>
            <div className="p-2.5 rounded-xl bg-slate-900/60 border border-white/10 space-y-2.5">
              <div className="text-xs font-black text-amber-300">التجسيم والحواف (True 3D Bevels)</div>
              <SliderRow label="عمق التجسيم (Extrusion Depth)" value={geo.extrusionDepth} min={0.05} max={2.6} step={0.05} onChange={(v) => onUpdateGeometry({ extrusionDepth: v })} />
              <SliderRow label="عمق الحواف (Bevel Depth)" value={geo.bevelDepth} min={0} max={0.45} step={0.01} onChange={(v) => onUpdateGeometry({ bevelDepth: v })} />
              <SliderRow label="حجم تدوير الحواف (Bevel Size)" value={geo.bevelSize} min={0} max={0.32} step={0.01} onChange={(v) => onUpdateGeometry({ bevelSize: v })} />
              <SliderRow label="مقاطع التنعيم (1-10 Segments)" value={geo.bevelSegments} min={1} max={10} step={1} onChange={(v) => onUpdateGeometry({ bevelSegments: v })} />
              <SliderRow label="انتفاخ الحروف (Inflate)" value={geo.inflate} min={0} max={1} step={0.05} onChange={(v) => onUpdateGeometry({ inflate: v })} />
              <SliderRow label="نعومة الأطراف (Edge Smoothness)" value={geo.edgeSmoothness} min={1} max={3} step={1} onChange={(v) => onUpdateGeometry({ edgeSmoothness: v })} />

              <label className="flex items-center justify-between text-xs pt-1 cursor-pointer">
                <span>حواف دائرية ناعمة (Rounded Edges)</span>
                <input
                  type="checkbox"
                  checked={geo.roundedEdges}
                  onChange={(e) => onUpdateGeometry({ roundedEdges: e.target.checked })}
                  className="accent-amber-500"
                />
              </label>
            </div>

            {/* Double-Layered Casing / Outer Rim */}
            <div className="p-2.5 rounded-xl bg-slate-900/60 border border-amber-400/20 space-y-2.5">
              <label className="flex items-center justify-between text-xs font-black text-amber-300 cursor-pointer">
                <span>إطار خارجي مجسم (Outer Rim Casing)</span>
                <input
                  type="checkbox"
                  checked={geo.outerRimEnabled}
                  onChange={(e) => onUpdateGeometry({ outerRimEnabled: e.target.checked })}
                  className="accent-amber-500"
                />
              </label>
              {geo.outerRimEnabled && (
                <>
                  <SliderRow label="سُمك الإطار الخارجي" value={geo.outerRimSize} min={0.02} max={0.35} step={0.01} onChange={(v) => onUpdateGeometry({ outerRimSize: v })} />
                  <SliderRow label="عمق الإطار" value={geo.outerRimDepth} min={0.1} max={2.0} step={0.05} onChange={(v) => onUpdateGeometry({ outerRimDepth: v })} />
                  <ColorField label="لون الإطار المجسم" value={geo.outerRimColor} onChange={(c) => onUpdateGeometry({ outerRimColor: c })} />
                </>
              )}
            </div>

            {/* Artistic 3D Warp */}
            <div className="p-2.5 rounded-xl bg-slate-900/60 border border-white/10 space-y-2">
              <div className="text-xs font-black text-cyan-300">تشويه وانحناء 3D (Artistic Warp)</div>
              <select
                value={geo.warpMode}
                onChange={(e) => onUpdateGeometry({ warpMode: e.target.value as WarpMode })}
                className="w-full bg-slate-950 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs outline-none"
              >
                <option value="none">بدون تشويه (مستقيم)</option>
                <option value="arc">انحناء قوسي (Arc Bend)</option>
                <option value="wave">موجة حركية (Wave)</option>
                <option value="flag">تموج علم (Flag)</option>
                <option value="twist">التواء ثلاثي (Twist)</option>
                <option value="bulge">تضخيم المنتصف (Bulge)</option>
                <option value="skew">ميلان السرعة (Italic Skew)</option>
              </select>
              {geo.warpMode !== 'none' && (
                <SliderRow label="شدة الانحناء (Warp Amount)" value={geo.warpAmount} min={-1} max={1} step={0.05} onChange={(v) => onUpdateGeometry({ warpAmount: v })} />
              )}
            </div>

            {/* 3D Rotation, Tilt, Perspective & Position */}
            <div className="p-2.5 rounded-xl bg-slate-900/60 border border-white/10 space-y-2">
              <div className="text-xs font-black text-slate-200">التدوير والموضع والمنظور 3D</div>
              <SliderRow label="منظور الكاميرا (Perspective FOV)" value={geo.perspectiveFov} min={22} max={75} step={1} suffix="°" onChange={(v) => onUpdateGeometry({ perspectiveFov: v })} />
              <SliderRow label="دوران محور X" value={geo.rotationX} min={-90} max={90} step={1} suffix="°" onChange={(v) => onUpdateGeometry({ rotationX: v })} />
              <SliderRow label="دوران محور Y" value={geo.rotationY} min={-90} max={90} step={1} suffix="°" onChange={(v) => onUpdateGeometry({ rotationY: v })} />
              <SliderRow label="دوران محور Z" value={geo.rotationZ} min={-90} max={90} step={1} suffix="°" onChange={(v) => onUpdateGeometry({ rotationZ: v })} />
              <SliderRow label="ميلان ثلاثي (3D Tilt)" value={geo.tilt3D} min={-45} max={45} step={1} suffix="°" onChange={(v) => onUpdateGeometry({ tilt3D: v })} />
              <SliderRow label="موضع X" value={geo.positionX} min={-4} max={4} step={0.1} onChange={(v) => onUpdateGeometry({ positionX: v })} />
              <SliderRow label="موضع Y" value={geo.positionY} min={-3} max={3} step={0.1} onChange={(v) => onUpdateGeometry({ positionY: v })} />
              <SliderRow label="موضع Z" value={geo.positionZ} min={-3} max={3} step={0.1} onChange={(v) => onUpdateGeometry({ positionZ: v })} />
              <SliderRow label="حجم الطبقة (Layer Scale)" value={activeLayer.scale} min={0.3} max={2.2} step={0.05} onChange={(v) => onUpdateLayerMeta({ scale: v })} />
            </div>
          </>
        )}

        {/* === TAB 3: PBR MATERIALS & TEXTURES === */}
        {tab === 'material' && (
          <>
            <div className="flex items-center justify-between gap-2">
              <select
                value={mat.finish}
                onChange={(e) => onUpdateMaterial({ finish: e.target.value as MaterialFinish })}
                className="flex-1 bg-slate-950 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs font-bold outline-none"
              >
                {FINISH_LIST.map((f) => (
                  <option key={f} value={f}>
                    خامة: {f}
                  </option>
                ))}
              </select>
              <button
                onClick={onSaveMaterialToFavorites}
                className="px-2.5 py-1.5 rounded-lg bg-amber-500/20 border border-amber-400/35 text-amber-300 text-xs font-bold flex items-center gap-1 hover:bg-amber-500/30"
                title="حفظ الخامة الحالية في مكتبتك المفضلة"
              >
                <Star className="w-3.5 h-3.5" />
                حفظ
              </button>
            </div>

            <div className="space-y-2">
              <ColorField label="اللون الأساسي (الوجه)" value={mat.primaryColor} onChange={(c) => onUpdateMaterial({ primaryColor: c })} />
              <ColorField label="لون الحواف (Bevel)" value={mat.bevelColor} onChange={(c) => onUpdateMaterial({ bevelColor: c })} />
              <ColorField label="لون الجوانب (Extrude Side)" value={mat.sideColor} onChange={(c) => onUpdateMaterial({ sideColor: c })} />
              <ColorField label="لون التوهج الذاتي (Emissive)" value={mat.emissiveColor} onChange={(c) => onUpdateMaterial({ emissiveColor: c })} />
            </div>

            <div className="p-2.5 rounded-xl bg-slate-900/60 border border-white/10 space-y-2.5">
              <SliderRow label="نسبة المعدن (Metalness)" value={mat.metalness} min={0} max={1} step={0.02} onChange={(v) => onUpdateMaterial({ metalness: v })} />
              <SliderRow label="خشونة السطح (Roughness)" value={mat.roughness} min={0.01} max={1} step={0.02} onChange={(v) => onUpdateMaterial({ roughness: v })} />
              <SliderRow label="طبقة الطلاء اللامعة (Clearcoat)" value={mat.clearcoat} min={0} max={1} step={0.02} onChange={(v) => onUpdateMaterial({ clearcoat: v })} />
              <SliderRow label="كثافة الانعكاسات (Reflections)" value={mat.reflectionIntensity} min={0} max={3} step={0.05} onChange={(v) => onUpdateMaterial({ reflectionIntensity: v })} />
              <SliderRow label="شدة التوهج الذاتي (Neon Glow)" value={mat.emissiveIntensity} min={0} max={3.5} step={0.05} onChange={(v) => onUpdateMaterial({ emissiveIntensity: v })} />
              <SliderRow label="طيف الهولوجراف (Iridescence)" value={mat.iridescence} min={0} max={1} step={0.05} onChange={(v) => onUpdateMaterial({ iridescence: v })} />
              <SliderRow label="شفافية الزجاج (Transmission)" value={mat.transmission} min={0} max={0.95} step={0.05} onChange={(v) => onUpdateMaterial({ transmission: v })} />
              <SliderRow label="شفافية الخامة (Opacity)" value={mat.opacity} min={0.1} max={1} step={0.02} onChange={(v) => onUpdateMaterial({ opacity: v })} />
            </div>

            {/* Surface Patterns & Custom PBR Texture Upload */}
            <div className="p-2.5 rounded-xl bg-slate-900/60 border border-white/10 space-y-2">
              <div className="text-xs font-bold text-cyan-300">خامات سطحية ونقوش (Surface Textures)</div>
              <select
                value={mat.pattern}
                onChange={(e) => onUpdateMaterial({ pattern: e.target.value as SurfacePatternType })}
                className="w-full bg-slate-950 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs outline-none"
              >
                {PATTERN_LIST.map((pt) => (
                  <option key={pt.id} value={pt.id}>
                    {pt.label}
                  </option>
                ))}
              </select>
              {mat.pattern !== 'none' && (
                <SliderRow label="مقياس النقش (Pattern Scale)" value={mat.patternScale} min={0.5} max={5} step={0.2} onChange={(v) => onUpdateMaterial({ patternScale: v })} />
              )}
              <label className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg border border-dashed border-amber-400/40 bg-amber-500/10 hover:bg-amber-500/20 text-xs font-bold cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-amber-300" />
                <span>استيراد خريطة خامة PBR مخصصة</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onUploadCustomTexture(f);
                  }}
                />
              </label>
            </div>
          </>
        )}

        {/* === TAB 4: LIGHTING, SHINE & SHADOWS === */}
        {tab === 'lighting' && (
          <>
            <div className="p-2.5 rounded-xl bg-slate-900/60 border border-white/10 space-y-2.5">
              <div className="text-xs font-black text-amber-300">استوديو الإضاءة الثلاثية (3-Point Lighting)</div>
              <SliderRow label="شدة الضوء الرئيسي (Key Light)" value={lighting.mainLightIntensity} min={0} max={5} step={0.1} onChange={(v) => onUpdateLighting({ mainLightIntensity: v })} />
              <SliderRow label="اتجاه الضوء الأفقي (Azimuth)" value={lighting.lightAzimuth} min={-180} max={180} step={2} suffix="°" onChange={(v) => onUpdateLighting({ lightAzimuth: v })} />
              <SliderRow label="ارتفاع الضوء (Elevation)" value={lighting.lightElevation} min={-60} max={90} step={2} suffix="°" onChange={(v) => onUpdateLighting({ lightElevation: v })} />
              <ColorField label="لون الضوء الرئيسي" value={lighting.lightColor} onChange={(c) => onUpdateLighting({ lightColor: c })} />

              <SliderRow label="ضوء التعبئة (Fill Light)" value={lighting.fillIntensity} min={0} max={3} step={0.1} onChange={(v) => onUpdateLighting({ fillIntensity: v })} />
              <SliderRow label="ضوء الحواف المعاكس (Rim Light)" value={lighting.rimLightIntensity} min={0} max={5} step={0.1} onChange={(v) => onUpdateLighting({ rimLightIntensity: v })} />
              <ColorField label="لون إضاءة الحواف (Rim Color)" value={lighting.rimLightColor} onChange={(c) => onUpdateLighting({ rimLightColor: c })} />
              <SliderRow label="الضوء الخلفي (Back Light)" value={lighting.backLightIntensity} min={0} max={4} step={0.1} onChange={(v) => onUpdateLighting({ backLightIntensity: v })} />
              <SliderRow label="شدة انعكاس البيئة (HDRI Env)" value={lighting.envIntensity} min={0.2} max={3} step={0.05} onChange={(v) => onUpdateLighting({ envIntensity: v })} />
            </div>

            <div className="p-2.5 rounded-xl bg-slate-900/60 border border-cyan-400/20 space-y-2">
              <div className="text-xs font-black text-cyan-300">اللمعان والتوهج والنجوم (Bloom & Shine)</div>
              <label className="flex items-center justify-between text-xs cursor-pointer">
                <span>تفعيل توهج النيون (3D Bloom)</span>
                <input
                  type="checkbox"
                  checked={lighting.bloomEnabled}
                  onChange={(e) => onUpdateLighting({ bloomEnabled: e.target.checked })}
                  className="accent-cyan-400"
                />
              </label>
              {lighting.bloomEnabled && (
                <SliderRow label="قوة التوهج (Bloom Strength)" value={lighting.bloomStrength} min={0} max={2.2} step={0.05} onChange={(v) => onUpdateLighting({ bloomStrength: v })} />
              )}
              <label className="flex items-center justify-between text-xs cursor-pointer">
                <span>لمعان متحرك يمر فوق النص (Shine Sweep)</span>
                <input
                  type="checkbox"
                  checked={lighting.shineSweep}
                  onChange={(e) => onUpdateLighting({ shineSweep: e.target.checked })}
                  className="accent-cyan-400"
                />
              </label>
              {lighting.shineSweep && (
                <SliderRow label="سرعة اللمعان المتحرك" value={lighting.shineSweepSpeed} min={0.4} max={3} step={0.1} onChange={(v) => onUpdateLighting({ shineSweepSpeed: v })} />
              )}
              <label className="flex items-center justify-between text-xs cursor-pointer">
                <span>بريق النجوم (Star Sparkles)</span>
                <input
                  type="checkbox"
                  checked={lighting.starSparkles}
                  onChange={(e) => onUpdateLighting({ starSparkles: e.target.checked })}
                  className="accent-amber-400"
                />
              </label>
              <label className="flex items-center justify-between text-xs cursor-pointer">
                <span>أشعة الضوء السينمائية (Light Streaks)</span>
                <input
                  type="checkbox"
                  checked={lighting.lightStreaks}
                  onChange={(e) => onUpdateLighting({ lightStreaks: e.target.checked })}
                  className="accent-amber-400"
                />
              </label>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-900/60 border border-white/10 space-y-2">
              <div className="text-xs font-black text-slate-200">الظلال وأرضية الاستوديو</div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-300">نوع أرضية الاستوديو:</label>
                <select
                  value={background.floorType}
                  onChange={(e) => onUpdateFloor(e.target.value as FloorType)}
                  className="w-full bg-slate-950 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs outline-none"
                >
                  <option value="none">بدون أرضية</option>
                  <option value="shadow-catcher">أرضية لالتقاط الظلال فقط (Shadow Catcher)</option>
                  <option value="marble">أرضية رخام عاكسة</option>
                  <option value="podium">مسرح بوديوم مضيء (Podium)</option>
                  <option value="mirror">مرآة كاملة</option>
                  <option value="grid">شبكة سايبربانك (Cyber Grid)</option>
                </select>
              </div>
              <label className="flex items-center justify-between text-xs cursor-pointer pt-1">
                <span>إسقاط ظل مجسم (Drop Shadow)</span>
                <input
                  type="checkbox"
                  checked={shd.dropShadow}
                  onChange={(e) => onUpdateShadows({ dropShadow: e.target.checked })}
                  className="accent-amber-500"
                />
              </label>
              <SliderRow label="مسافة الظل (Distance)" value={shd.shadowDistance} min={0} max={30} step={1} onChange={(v) => onUpdateShadows({ shadowDistance: v })} />
              <SliderRow label="زاوية الظل (Angle)" value={shd.shadowAngle} min={0} max={360} step={5} suffix="°" onChange={(v) => onUpdateShadows({ shadowAngle: v })} />
              <SliderRow label="شفافية الظل (Opacity)" value={shd.shadowOpacity} min={0} max={1} step={0.05} onChange={(v) => onUpdateShadows({ shadowOpacity: v })} />
            </div>
          </>
        )}
      </div>
    </aside>
  );
};
