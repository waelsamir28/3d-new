import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookmarkPlus,
  Copy,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Layers,
  Lock,
  Palette,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
  Unlock,
  Upload,
  Box,
} from 'lucide-react';
import {
  BackgroundConfig,
  MaterialConfig,
  PresetCategory,
  ScenePreset,
  StudioLayer,
  TextPreset,
} from '../types/studio';
import { STUDIO_3D_SHAPES } from '../engine/geometryEngine';

type LeftTab = 'presets' | 'scenes' | 'materials' | 'backgrounds' | 'layers';

interface LeftSidebarProps {
  presets: TextPreset[];
  scenes: ScenePreset[];
  materials: MaterialConfig[];
  favoriteMaterialIds: string[];
  backgrounds: BackgroundConfig[];
  layers: StudioLayer[];
  activeLayerId: string;
  activeSceneId: string;
  activeBackgroundId: string;
  onApplyPreset: (preset: TextPreset, applySampleText: boolean) => void;
  onSaveAsPreset: () => void;
  onApplyScene: (scene: ScenePreset) => void;
  onApplyMaterial: (mat: MaterialConfig) => void;
  onToggleFavoriteMaterial: (matId: string) => void;
  onOpenCustomMaterial: () => void;
  onApplyBackground: (bg: BackgroundConfig) => void;
  onUploadBackgroundImage: (file: File) => void;
  onSelectLayer: (id: string) => void;
  onToggleLayerVisibility: (id: string) => void;
  onToggleLayerLock: (id: string) => void;
  onMoveLayer: (id: string, dir: -1 | 1) => void;
  onDuplicateLayer: (id: string) => void;
  onDeleteLayer: (id: string) => void;
  onAddTextLayer: () => void;
  onAddShapeLayer: (shapeId: string, nameAr: string) => void;
  onOpenLogoImporter: () => void;
}

const PRESET_CATEGORIES: { id: PresetCategory; label: string }[] = [
  { id: 'All', label: 'الكل (50)' },
  { id: 'Glossy Showcase 10', label: 'اللامع والمعدني (10)' },
  { id: 'Luxury Gold & Royal', label: 'ذهب وفخامة' },
  { id: 'Metallic & Chrome', label: 'كروم ومعادن' },
  { id: 'Neon & Cyber', label: 'نيون وسايبر' },
  { id: '3D Extrusion', label: 'تجسيم 3D' },
  { id: 'Glass & Liquid', label: 'زجاج وسوائل' },
  { id: 'Creative & Retail', label: 'إعلانات وإبداع' },
];

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  presets,
  scenes,
  materials,
  favoriteMaterialIds,
  backgrounds,
  layers,
  activeLayerId,
  activeSceneId,
  activeBackgroundId,
  onApplyPreset,
  onSaveAsPreset,
  onApplyScene,
  onApplyMaterial,
  onToggleFavoriteMaterial,
  onOpenCustomMaterial,
  onApplyBackground,
  onUploadBackgroundImage,
  onSelectLayer,
  onToggleLayerVisibility,
  onToggleLayerLock,
  onMoveLayer,
  onDuplicateLayer,
  onDeleteLayer,
  onAddTextLayer,
  onAddShapeLayer,
  onOpenLogoImporter,
}) => {
  const [tab, setTab] = useState<LeftTab>('presets');
  const [search, setSearch] = useState('');
  const [presetCat, setPresetCat] = useState<PresetCategory>('All');
  const [usageFilter, setUsageFilter] = useState<string>('all');
  const [applySampleText, setApplySampleText] = useState(true);
  const [matFilter, setMatFilter] = useState<'all' | 'favorites'>('all');

  const filteredPresets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return presets.filter((p) => {
      if (presetCat !== 'All' && p.category !== presetCat) return false;
      if (usageFilter !== 'all' && p.usage !== usageFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.nameAr.toLowerCase().includes(q) ||
        p.sampleText.toLowerCase().includes(q)
      );
    });
  }, [presets, presetCat, usageFilter, search]);

  const filteredScenes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scenes.filter(
      (s) =>
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.nameAr.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
    );
  }, [scenes, search]);

  const filteredMaterials = useMemo(() => {
    const q = search.trim().toLowerCase();
    return materials.filter((m) => {
      if (matFilter === 'favorites' && !favoriteMaterialIds.includes(m.id)) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.finish.toLowerCase().includes(q) ||
        m.pattern.toLowerCase().includes(q)
      );
    });
  }, [materials, matFilter, favoriteMaterialIds, search]);

  const filteredBackgrounds = useMemo(() => {
    const q = search.trim().toLowerCase();
    return backgrounds.filter(
      (b) => !q || b.name.toLowerCase().includes(q) || b.category.toLowerCase().includes(q)
    );
  }, [backgrounds, search]);

  return (
    <aside
      className="w-80 xl:w-[330px] border-l flex flex-col shrink-0 overflow-hidden"
      style={{
        backgroundColor: 'var(--studio-panel)',
        borderColor: 'var(--studio-border)',
      }}
    >
      {/* Navigation Tabs */}
      <div className="grid grid-cols-5 border-b text-[11px] font-bold" style={{ borderColor: 'var(--studio-border)' }}>
        {[
          { id: 'presets', label: 'القوالب', icon: Sparkles },
          { id: 'scenes', label: 'المشاهد', icon: ImageIcon },
          { id: 'materials', label: 'الخامات', icon: Palette },
          { id: 'backgrounds', label: 'الخلفيات', icon: Box },
          { id: 'layers', label: 'الطبقات', icon: Layers },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id as LeftTab)}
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

      {/* Search Bar (for libraries) */}
      {tab !== 'layers' && (
        <div className="p-2.5 border-b" style={{ borderColor: 'var(--studio-border)' }}>
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="بحث فوري بالاسم أو النوع..."
              className="w-full pr-8 pl-3 py-1.5 rounded-lg text-xs border bg-black/25 outline-none focus:border-amber-400"
              style={{ borderColor: 'var(--studio-border)', color: 'var(--studio-text)' }}
            />
          </div>
        </div>
      )}

      {/* Body Content */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5">
        {/* === TAB 1: 50 PRESETS === */}
        {tab === 'presets' && (
          <>
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <label className="flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={applySampleText}
                  onChange={(e) => setApplySampleText(e.target.checked)}
                  className="rounded accent-amber-500"
                />
                <span>تطبيق الكلام المكتوب في القالب</span>
              </label>
              <button
                onClick={onSaveAsPreset}
                className="flex items-center gap-1 px-2 py-1 rounded-md bg-amber-500/15 text-amber-300 border border-amber-400/30 hover:bg-amber-500/25 font-bold"
              >
                <BookmarkPlus className="w-3 h-3" />
                حفظ كقالب
              </button>
            </div>

            <div className="flex flex-wrap gap-1">
              {PRESET_CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setPresetCat(c.id)}
                  className={`px-2 py-1 rounded-md text-[10px] font-bold border transition ${
                    presetCat === c.id
                      ? 'bg-amber-500 text-slate-950 border-amber-400'
                      : 'border-white/10 bg-white/5 hover:bg-white/10'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 text-[10px]">
              <span className="text-slate-400">الاستخدام:</span>
              <select
                value={usageFilter}
                onChange={(e) => setUsageFilter(e.target.value)}
                className="flex-1 bg-slate-900/90 text-slate-200 border border-white/10 rounded-md px-2 py-1 outline-none"
              >
                <option value="all">جميع الاستخدامات</option>
                <option value="ads">إعلانات وعروض تجارية</option>
                <option value="luxury">تصاميم ذهبية وملكية</option>
                <option value="gaming">ألعاب ورياضات إلكترونية</option>
                <option value="logos">شعارات وبراندات</option>
                <option value="kids">أطفال ومرح</option>
                <option value="corporate">شركات وهويات</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {filteredPresets.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => onApplyPreset(preset, applySampleText)}
                  className="group relative rounded-xl overflow-hidden border border-white/10 hover:border-amber-400/70 transition text-right flex flex-col bg-slate-950/60 shadow-md"
                >
                  <div
                    className="h-16 w-full flex items-center justify-center px-2 overflow-hidden relative"
                    style={{ background: preset.previewBg }}
                  >
                    <span
                      className="font-black text-sm truncate drop-shadow-[0_3px_4px_rgba(0,0,0,0.85)] group-hover:scale-105 transition-transform"
                      style={{
                        fontFamily: preset.fontFamily,
                        color: preset.previewTextColor.startsWith('linear')
                          ? '#fde047'
                          : preset.previewTextColor,
                        textShadow: preset.previewGlow || '0 2px 6px rgba(0,0,0,0.75)',
                      }}
                    >
                      {preset.sampleText}
                    </span>
                  </div>
                  <div className="p-1.5 bg-slate-950/80">
                    <div className="text-[11px] font-bold truncate text-slate-100">{preset.nameAr}</div>
                    <div className="text-[9px] text-slate-400 truncate">{preset.name}</div>
                  </div>
                </button>
              ))}
            </div>
          </>
        )}

        {/* === TAB 2: 50 SCENES === */}
        {tab === 'scenes' && (
          <div className="grid grid-cols-2 gap-2">
            {filteredScenes.map((scene) => {
              const active = scene.id === activeSceneId;
              return (
                <button
                  key={scene.id}
                  onClick={() => onApplyScene(scene)}
                  className={`rounded-xl overflow-hidden border text-right transition flex flex-col ${
                    active
                      ? 'border-amber-400 ring-2 ring-amber-400/30'
                      : 'border-white/10 hover:border-white/30'
                  }`}
                >
                  <div
                    className="h-14 w-full flex items-center justify-center relative"
                    style={{ background: scene.thumbnailGradient }}
                  >
                    <span className="text-[10px] font-black px-2 py-0.5 rounded bg-black/45 text-white backdrop-blur-sm">
                      {scene.category}
                    </span>
                  </div>
                  <div className="p-1.5 bg-slate-950/85">
                    <div className="text-[11px] font-bold truncate">{scene.nameAr}</div>
                    <div className="text-[9px] text-slate-400 truncate">{scene.floorType}</div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* === TAB 3: 50 MATERIALS + CUSTOM + FAVORITES === */}
        {tab === 'materials' && (
          <>
            <div className="flex items-center gap-1.5">
              <button
                onClick={onOpenCustomMaterial}
                className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-gradient-to-r from-amber-500/25 to-pink-500/25 border border-amber-400/35 text-xs font-bold hover:brightness-110 transition"
              >
                <Plus className="w-3.5 h-3.5 text-amber-300" />
                إضافة خامة مخصصة
              </button>
              <button
                onClick={() => setMatFilter(matFilter === 'all' ? 'favorites' : 'all')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border flex items-center gap-1 ${
                  matFilter === 'favorites'
                    ? 'bg-amber-500 text-slate-950 border-amber-400'
                    : 'bg-white/5 border-white/10'
                }`}
                title="عرض الخامات المفضلة فقط"
              >
                <Star className="w-3.5 h-3.5" />
                <span>{favoriteMaterialIds.length}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {filteredMaterials.map((mat) => {
                const isFav = favoriteMaterialIds.includes(mat.id);
                return (
                  <div
                    key={mat.id}
                    className="relative group rounded-xl border border-white/10 hover:border-amber-400/60 bg-slate-950/70 p-2 transition cursor-pointer"
                    onClick={() => onApplyMaterial(mat)}
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavoriteMaterial(mat.id);
                      }}
                      className="absolute top-1.5 left-1.5 p-1 rounded-md bg-black/40 hover:bg-black/70"
                      title="حفظ في المفضلة"
                    >
                      <Star
                        className={`w-3 h-3 ${
                          isFav ? 'fill-amber-400 text-amber-400' : 'text-slate-400'
                        }`}
                      />
                    </button>

                    <div
                      className="w-10 h-10 rounded-full mx-auto mb-1.5 border border-white/25 shadow-inner"
                      style={{
                        background: `radial-gradient(circle at 30% 30%, ${mat.bevelColor}, ${mat.primaryColor} 55%, ${mat.sideColor})`,
                        boxShadow:
                          mat.emissiveIntensity > 0
                            ? `0 0 14px ${mat.emissiveColor}`
                            : 'inset 0 2px 6px rgba(255,255,255,0.35)',
                      }}
                    />
                    <div className="text-[11px] font-bold text-center truncate">{mat.name}</div>
                    <div className="text-[9px] text-slate-400 text-center truncate">
                      {mat.finish} {mat.pattern !== 'none' ? `• ${mat.pattern}` : ''}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* === TAB 4: 50 BACKGROUNDS === */}
        {tab === 'backgrounds' && (
          <>
            <label className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg border border-dashed border-cyan-400/40 bg-cyan-500/10 hover:bg-cyan-500/20 text-xs font-bold cursor-pointer transition">
              <Upload className="w-3.5 h-3.5 text-cyan-300" />
              <span>رفع صورة خلفية خاصة</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onUploadBackgroundImage(f);
                }}
              />
            </label>

            <div className="grid grid-cols-2 gap-2">
              {filteredBackgrounds.map((bg) => {
                const active = bg.id === activeBackgroundId;
                const style: React.CSSProperties =
                  bg.type === 'solid'
                    ? { backgroundColor: bg.color1 }
                    : bg.type === 'gradient'
                    ? {
                        backgroundImage: bg.color3
                          ? `linear-gradient(${bg.angle || 135}deg, ${bg.color1}, ${bg.color2}, ${bg.color3})`
                          : `linear-gradient(${bg.angle || 135}deg, ${bg.color1}, ${bg.color2})`,
                      }
                    : {};
                return (
                  <button
                    key={bg.id}
                    onClick={() => onApplyBackground(bg)}
                    className={`rounded-xl overflow-hidden border text-right transition ${
                      active ? 'border-amber-400 ring-2 ring-amber-400/30' : 'border-white/10 hover:border-white/30'
                    }`}
                  >
                    <div
                      className={`h-12 w-full ${bg.type === 'transparent' ? 'checkerboard-bg' : ''}`}
                      style={style}
                    />
                    <div className="p-1.5 bg-slate-950/85">
                      <div className="text-[11px] font-bold truncate">{bg.name}</div>
                      <div className="text-[9px] text-slate-400 truncate">{bg.category}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* === TAB 5: LAYERS, 3D LOGO & 3D SHAPES === */}
        {tab === 'layers' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={onAddTextLayer}
                className="flex items-center justify-center gap-1 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-black hover:brightness-110 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                إضافة نص 3D
              </button>
              <button
                onClick={onOpenLogoImporter}
                className="flex items-center justify-center gap-1 py-2 rounded-lg bg-cyan-500/20 text-cyan-200 border border-cyan-400/35 text-xs font-bold hover:bg-cyan-500/30 transition"
              >
                <Upload className="w-3.5 h-3.5" />
                شعار بدون خلفية
              </button>
            </div>

            {/* Active Layers List */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-slate-400">طبقات المشروع ({layers.length})</div>
              {layers.map((layer, idx) => {
                const isSelected = layer.id === activeLayerId;
                return (
                  <div
                    key={layer.id}
                    onClick={() => onSelectLayer(layer.id)}
                    className={`p-2 rounded-xl border transition cursor-pointer flex items-center justify-between gap-1.5 ${
                      isSelected
                        ? 'bg-amber-500/15 border-amber-400/70'
                        : 'bg-slate-900/60 border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold truncate">
                        {layer.type === 'text' ? layer.typography.text || layer.name : layer.name}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {layer.type === 'text'
                          ? 'طبقة نص'
                          : layer.type === 'logo'
                          ? 'شعار 3D'
                          : 'شكل 3D'}
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleLayerVisibility(layer.id);
                        }}
                        className="p-1 rounded hover:bg-white/10"
                        title="إظهار / إخفاء"
                      >
                        {layer.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-slate-500" />}
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleLayerLock(layer.id);
                        }}
                        className="p-1 rounded hover:bg-white/10"
                        title="قفل / فتح"
                      >
                        {layer.locked ? <Lock className="w-3.5 h-3.5 text-amber-400" /> : <Unlock className="w-3.5 h-3.5 text-slate-400" />}
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onMoveLayer(layer.id, -1);
                        }}
                        disabled={idx === 0}
                        className="p-1 rounded hover:bg-white/10 disabled:opacity-25"
                        title="تحريك لأعلى"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onMoveLayer(layer.id, 1);
                        }}
                        disabled={idx === layers.length - 1}
                        className="p-1 rounded hover:bg-white/10 disabled:opacity-25"
                        title="تحريك لأسفل"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDuplicateLayer(layer.id);
                        }}
                        className="p-1 rounded hover:bg-white/10"
                        title="تكرار"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteLayer(layer.id);
                        }}
                        disabled={layers.length <= 1}
                        className="p-1 rounded hover:bg-red-500/20 text-red-400 disabled:opacity-25"
                        title="حذف"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 3D Shapes & Symbols Library */}
            <div className="pt-2 border-t border-white/10">
              <div className="text-[11px] font-bold text-slate-300 mb-2">مكتبة الأشكال والرموز 3D</div>
              <div className="grid grid-cols-3 gap-1.5">
                {STUDIO_3D_SHAPES.map((sh) => (
                  <button
                    key={sh.id}
                    onClick={() => onAddShapeLayer(sh.id, sh.nameAr)}
                    className="p-2 rounded-xl border border-white/10 bg-slate-900/70 hover:border-amber-400/60 hover:bg-amber-500/10 flex flex-col items-center gap-1 transition"
                  >
                    <span className="text-lg">{sh.icon}</span>
                    <span className="text-[9px] font-bold truncate w-full text-center">{sh.nameAr}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
