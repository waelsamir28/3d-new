import React from 'react';
import {
  Download,
  FolderKanban,
  HelpCircle,
  KeyRound,
  Maximize2,
  Minimize2,
  Plus,
  Redo2,
  Save,
  Sparkles,
  Undo2,
  Upload,
  Wand2,
  Palette,
} from 'lucide-react';
import { Logo3DPreview } from './Logo3DPreview';
import { StudioTheme } from '../types/studio';

interface TopBarProps {
  currentTheme: StudioTheme;
  onCycleTheme: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onAddTextLayer: () => void;
  onOpenLogoImporter: () => void;
  onOpenCustomMaterial: () => void;
  onOpenAI: () => void;
  onOpenProjects: () => void;
  onSaveProjectNow: () => void;
  onOpenExport: () => void;
  onOpenActivation: () => void;
  onOpenTourAndSuggestions: () => void;
  onInsertAlgammalEmblem: () => void;
  isActivated: boolean;
  autoSavedLabel: string;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentTheme,
  onCycleTheme,
  isFullscreen,
  onToggleFullscreen,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onAddTextLayer,
  onOpenLogoImporter,
  onOpenCustomMaterial,
  onOpenAI,
  onOpenProjects,
  onSaveProjectNow,
  onOpenExport,
  onOpenActivation,
  onOpenTourAndSuggestions,
  onInsertAlgammalEmblem,
  isActivated,
  autoSavedLabel,
}) => {
  return (
    <header
      className="h-14 px-3 flex items-center justify-between gap-2 border-b shrink-0 overflow-x-auto"
      style={{
        backgroundColor: 'var(--studio-panel)',
        borderColor: 'var(--studio-border)',
      }}
    >
      {/* Brand + Interactive 3D Emblem */}
      <div className="flex items-center gap-2.5 shrink-0">
        <Logo3DPreview
          size={40}
          onClick={onInsertAlgammalEmblem}
          title="معاينة شعار ALGAMMAL 3D - اضغط لإدراج مجسم الشعار في المشهد"
        />
        <div className="leading-tight">
          <div className="flex items-center gap-1.5">
            <span className="font-black text-sm tracking-tight" style={{ color: 'var(--studio-text)' }}>
              Design 3D Studio
            </span>
            <span
              className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md border"
              style={{
                color: 'var(--studio-accent)',
                borderColor: 'var(--studio-border)',
                backgroundColor: 'var(--studio-surface)',
              }}
            >
              ALGAMMAL
            </span>
          </div>
          <div className="text-[10px] hidden sm:block" style={{ color: 'var(--studio-muted)' }}>
            3D TEXT STUDIO – استوديو تجسيم النصوص والشعارات
          </div>
        </div>
      </div>

      {/* Center Action Bar */}
      <div className="flex items-center gap-1.5 shrink-0">
        {/* Undo / Redo */}
        <div
          className="flex items-center rounded-lg border p-0.5"
          style={{ borderColor: 'var(--studio-border)', backgroundColor: 'var(--studio-surface)' }}
        >
          <button
            onClick={onUndo}
            disabled={!canUndo}
            title="تراجع (Ctrl+Z)"
            className="p-1.5 rounded-md hover:bg-white/10 disabled:opacity-30 transition"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo}
            title="إعادة (Ctrl+Y)"
            className="p-1.5 rounded-md hover:bg-white/10 disabled:opacity-30 transition"
          >
            <Redo2 className="w-4 h-4" />
          </button>
        </div>

        {/* Add Text Layer */}
        <button
          onClick={onAddTextLayer}
          title="إضافة طبقة نصية جديدة"
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border hover:brightness-110 transition"
          style={{ borderColor: 'var(--studio-border)', backgroundColor: 'var(--studio-surface)' }}
        >
          <Plus className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden md:inline">نص جديد</span>
        </button>

        {/* Add Transparent Logo -> 3D Mesh */}
        <button
          onClick={onOpenLogoImporter}
          title="استيراد شعار بدون خلفية وتحويله لمجسم 3D"
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border hover:brightness-110 transition"
          style={{ borderColor: 'var(--studio-border)', backgroundColor: 'var(--studio-surface)' }}
        >
          <Upload className="w-3.5 h-3.5 text-cyan-400" />
          <span className="hidden lg:inline">شعار 3D</span>
        </button>

        {/* Add Custom Material */}
        <button
          onClick={onOpenCustomMaterial}
          title="إضافة خامة / ماتريال مخصصة"
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border hover:brightness-110 transition"
          style={{ borderColor: 'var(--studio-border)', backgroundColor: 'var(--studio-surface)' }}
        >
          <Palette className="w-3.5 h-3.5 text-pink-400" />
          <span className="hidden xl:inline">خامة مخصصة</span>
        </button>

        {/* Gemini AI Style Assistant */}
        <button
          onClick={onOpenAI}
          title="مساعد الذكاء الاصطناعي التوليدي Gemini AI"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-gradient-to-r from-violet-600/80 to-fuchsia-600/80 text-white border border-violet-400/30 hover:brightness-110 transition shadow-sm"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span className="hidden md:inline">مساعد AI</span>
        </button>

        {/* Magic Theme Switcher (6 Themes) */}
        <button
          onClick={onCycleTheme}
          title={`زر سحري لتغيير ثيم البرنامج (الحالي: ${currentTheme.nameAr})`}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border border-amber-400/35 bg-gradient-to-r from-amber-500/20 to-cyan-500/20 hover:from-amber-500/30 hover:to-cyan-500/30 transition"
        >
          <Wand2 className="w-3.5 h-3.5 text-amber-300" />
          <span className="hidden lg:inline">ثيم: {currentTheme.badge}</span>
        </button>
      </div>

      {/* Right Tools: Projects, Activation, Help, Fullscreen, Export */}
      <div className="flex items-center gap-1.5 shrink-0">
        <span className="text-[10px] hidden 2xl:inline px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          {autoSavedLabel}
        </span>

        <button
          onClick={onSaveProjectNow}
          title="حفظ المشروع (Ctrl+S)"
          className="p-1.5 rounded-lg border hover:bg-white/10 transition"
          style={{ borderColor: 'var(--studio-border)', backgroundColor: 'var(--studio-surface)' }}
        >
          <Save className="w-4 h-4 text-emerald-400" />
        </button>

        <button
          onClick={onOpenProjects}
          title="إدارة المشاريع والمقارنة"
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border hover:bg-white/10 transition"
          style={{ borderColor: 'var(--studio-border)', backgroundColor: 'var(--studio-surface)' }}
        >
          <FolderKanban className="w-3.5 h-3.5" />
          <span className="hidden md:inline">المشاريع</span>
        </button>

        <button
          onClick={onOpenActivation}
          title="تفعيل البرنامج وكود الجهاز"
          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition ${
            isActivated
              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
              : 'bg-amber-500/15 border-amber-500/35 text-amber-300 hover:bg-amber-500/25'
          }`}
        >
          <KeyRound className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{isActivated ? 'مفعل' : 'تفعيل'}</span>
        </button>

        <button
          onClick={onOpenTourAndSuggestions}
          title="جولة تعريفية، الاختصارات، و20 اقتراحاً للبرنامج"
          className="p-1.5 rounded-lg border hover:bg-white/10 transition"
          style={{ borderColor: 'var(--studio-border)', backgroundColor: 'var(--studio-surface)' }}
        >
          <HelpCircle className="w-4 h-4 text-sky-400" />
        </button>

        {/* Small Fullscreen Button in Top Bar */}
        <button
          onClick={onToggleFullscreen}
          title={isFullscreen ? 'إنهاء وضع ملء الشاشة' : 'وضع ملء الشاشة (F11)'}
          className="p-1.5 rounded-lg border hover:bg-white/10 transition"
          style={{ borderColor: 'var(--studio-border)', backgroundColor: 'var(--studio-surface)' }}
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4 text-amber-400" /> : <Maximize2 className="w-4 h-4" />}
        </button>

        <button
          onClick={onOpenExport}
          title="تصدير التصميم (4K PNG / PSD / OBJ / SVG)"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 hover:brightness-110 transition shadow-[0_0_15px_rgba(245,158,11,0.35)]"
        >
          <Download className="w-3.5 h-3.5" />
          <span>تصدير</span>
        </button>
      </div>
    </header>
  );
};
