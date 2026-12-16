import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BackgroundConfig,
  CameraState,
  FloorType,
  FontItem,
  Geometry3DConfig,
  LightingConfig,
  MaterialConfig,
  ScenePreset,
  ShadowOutlineConfig,
  ShortcutMap,
  StudioLayer,
  StudioProject,
  TextPreset,
  TypographyConfig,
} from './types/studio';
import { STUDIO_THEMES } from './data/themes';
import { STUDIO_FONTS, ensureFontLoaded, loadCustomFontFile } from './data/fonts';
import { STUDIO_MATERIALS } from './data/materials';
import { STUDIO_BACKGROUNDS, STUDIO_SCENES } from './data/backgroundsAndScenes';
import { STUDIO_PRESETS } from './data/presets';
import {
  createTextLayer,
  DEFAULT_BACKGROUND,
  DEFAULT_LIGHTING,
  DEFAULT_SHORTCUTS,
} from './engine/defaults';
import {
  getActivationStatus,
  getOrCreateDeviceCode,
  saveActivation,
  verifyActivationKey,
} from './engine/activation';
import { ExportOptions, StudioWebGLEngine } from './engine/studioRenderer';
import { generateAIStyleFromPrompt } from './engine/aiAssistant';

import { SplashScreen } from './components/SplashScreen';
import { TopBar } from './components/TopBar';
import { LeftSidebar } from './components/LeftSidebar';
import { StudioViewport } from './components/StudioViewport';
import { RightSidebar } from './components/RightSidebar';
import { Footer } from './components/Footer';
import {
  ActivationModal,
  AIAssistantModal,
  CustomMaterialModal,
  ExportModal,
  LogoImporterModal,
  ProjectsModal,
  TourAndSuggestionsModal,
} from './components/Modals';

const STORAGE_PROJECTS_KEY = 'algammal_3d_projects_v1';
const STORAGE_CUSTOM_PRESETS_KEY = 'algammal_3d_custom_presets_v1';
const STORAGE_CUSTOM_MATS_KEY = 'algammal_3d_custom_mats_v1';
const STORAGE_FAV_MATS_KEY = 'algammal_3d_fav_mats_v1';
const STORAGE_THEME_KEY = 'algammal_3d_theme_idx_v1';

interface HistorySnapshot {
  layers: StudioLayer[];
  activeLayerId: string;
  lighting: LightingConfig;
  background: BackgroundConfig;
  sceneId: string;
}

function downloadDataUrl(url: string, filename: string) {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

function downloadTextFile(text: string, filename: string, mime = 'text/plain') {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  downloadDataUrl(url, filename);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function App() {
  // Splash & Theme
  const [showSplash, setShowSplash] = useState(true);
  const [themeIndex, setThemeIndex] = useState<number>(() => {
    const saved = Number(localStorage.getItem(STORAGE_THEME_KEY) || 0);
    return Number.isFinite(saved) ? saved % STUDIO_THEMES.length : 0;
  });
  const currentTheme = STUDIO_THEMES[themeIndex];

  // Fullscreen
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Activation
  const [deviceCode] = useState(() => getOrCreateDeviceCode());
  const [activation, setActivation] = useState(() => getActivationStatus());

  // Libraries (with user custom additions)
  const [fonts, setFonts] = useState<FontItem[]>(STUDIO_FONTS);
  const [customPresets, setCustomPresets] = useState<TextPreset[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_CUSTOM_PRESETS_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [customMaterials, setCustomMaterials] = useState<MaterialConfig[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_CUSTOM_MATS_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [favoriteMaterialIds, setFavoriteMaterialIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_FAV_MATS_KEY) || '["mat-1","mat-11"]');
    } catch {
      return ['mat-1', 'mat-11'];
    }
  });

  const allPresets = useMemo(() => [...customPresets, ...STUDIO_PRESETS], [customPresets]);
  const allMaterials = useMemo(() => [...customMaterials, ...STUDIO_MATERIALS], [customMaterials]);

  // Projects & Active Studio State
  const initialLayer = useMemo(() => createTextLayer('النص الرئيسي', 'فخامة الذهب'), []);
  const [projects, setProjects] = useState<StudioProject[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PROJECTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return [
      {
        id: 'proj-default',
        name: 'مشروع التصميم الرئيسي',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        layers: [initialLayer],
        activeLayerId: initialLayer.id,
        lighting: DEFAULT_LIGHTING,
        background: DEFAULT_BACKGROUND,
        camera: { position: [0.8, 0.6, 9.0], target: [0, 0, 0], fov: 42 },
        sceneId: 'sc-1',
      },
    ];
  });

  const [currentProjectId, setCurrentProjectId] = useState<string>(projects[0].id);
  const [layers, setLayers] = useState<StudioLayer[]>(projects[0].layers);
  const [activeLayerId, setActiveLayerId] = useState<string>(projects[0].activeLayerId);
  const [lighting, setLighting] = useState<LightingConfig>(projects[0].lighting);
  const [background, setBackground] = useState<BackgroundConfig>(projects[0].background);
  const [cameraState, setCameraState] = useState<CameraState>(projects[0].camera);
  const [activeSceneId, setActiveSceneId] = useState<string>(projects[0].sceneId);
  const [autoSavedLabel, setAutoSavedLabel] = useState('حفظ تلقائي ✓');

  // Undo / Redo History
  const [history, setHistory] = useState<HistorySnapshot[]>([]);
  const [redoStack, setRedoStack] = useState<HistorySnapshot[]>([]);

  // Modals
  const [openActivation, setOpenActivation] = useState(false);
  const [openExport, setOpenExport] = useState(false);
  const [openAI, setOpenAI] = useState(false);
  const [openLogoImporter, setOpenLogoImporter] = useState(false);
  const [openCustomMat, setOpenCustomMat] = useState(false);
  const [openProjects, setOpenProjects] = useState(false);
  const [openTour, setOpenTour] = useState(false);
  const [shortcuts, setShortcuts] = useState<ShortcutMap>(DEFAULT_SHORTCUTS);
  const [compareSnapshotUrl, setCompareSnapshotUrl] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const engineRef = useRef<StudioWebGLEngine | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  }, []);

  // Inject Theme CSS Variables
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--studio-bg', currentTheme.bg);
    root.style.setProperty('--studio-panel', currentTheme.panel);
    root.style.setProperty('--studio-surface', currentTheme.surface);
    root.style.setProperty('--studio-border', currentTheme.border);
    root.style.setProperty('--studio-accent', currentTheme.accent);
    root.style.setProperty('--studio-accent-2', currentTheme.accent2);
    root.style.setProperty('--studio-text', currentTheme.text);
    root.style.setProperty('--studio-muted', currentTheme.muted);
    localStorage.setItem(STORAGE_THEME_KEY, String(themeIndex));
  }, [currentTheme, themeIndex]);

  // Preload initial fonts
  useEffect(() => {
    const defaultFont = fonts.find((f) => f.family === layers[0]?.typography.fontFamily);
    if (defaultFont) ensureFontLoaded(defaultFont);
  }, [fonts, layers]);

  const activeLayer = useMemo(
    () => layers.find((l) => l.id === activeLayerId) || layers[0],
    [layers, activeLayerId]
  );

  // Push snapshot for Undo
  const pushHistory = useCallback(() => {
    setHistory((prev) => [
      ...prev.slice(-34),
      {
        layers: JSON.parse(JSON.stringify(layers)),
        activeLayerId,
        lighting: { ...lighting },
        background: { ...background },
        sceneId: activeSceneId,
      },
    ]);
    setRedoStack([]);
  }, [layers, activeLayerId, lighting, background, activeSceneId]);

  const handleUndo = useCallback(() => {
    setHistory((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setRedoStack((r) => [
        ...r,
        {
          layers: JSON.parse(JSON.stringify(layers)),
          activeLayerId,
          lighting: { ...lighting },
          background: { ...background },
          sceneId: activeSceneId,
        },
      ]);
      setLayers(last.layers);
      setActiveLayerId(last.activeLayerId);
      setLighting(last.lighting);
      setBackground(last.background);
      setActiveSceneId(last.sceneId);
      return prev.slice(0, -1);
    });
  }, [layers, activeLayerId, lighting, background, activeSceneId]);

  const handleRedo = useCallback(() => {
    setRedoStack((prev) => {
      if (prev.length === 0) return prev;
      const next = prev[prev.length - 1];
      setHistory((h) => [
        ...h,
        {
          layers: JSON.parse(JSON.stringify(layers)),
          activeLayerId,
          lighting: { ...lighting },
          background: { ...background },
          sceneId: activeSceneId,
        },
      ]);
      setLayers(next.layers);
      setActiveLayerId(next.activeLayerId);
      setLighting(next.lighting);
      setBackground(next.background);
      setActiveSceneId(next.sceneId);
      return prev.slice(0, -1);
    });
  }, [layers, activeLayerId, lighting, background, activeSceneId]);

  // Auto-save project cleanly
  const persistCurrentProject = useCallback(
    (showMsg = false) => {
      setProjects((prev) => {
        const updated = prev.map((p) =>
          p.id === currentProjectId
            ? {
                ...p,
                updatedAt: Date.now(),
                layers,
                activeLayerId,
                lighting,
                background,
                camera: cameraState,
                sceneId: activeSceneId,
              }
            : p
        );
        try {
          localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(updated));
        } catch {
          // ignore quota error
        }
        return updated;
      });
      setAutoSavedLabel(`حفظ تلقائي ${new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}`);
      if (showMsg) showToast('تم حفظ المشروع بنجاح ✓');
    },
    [currentProjectId, layers, activeLayerId, lighting, background, cameraState, activeSceneId, showToast]
  );

  useEffect(() => {
    const timer = setTimeout(() => persistCurrentProject(false), 1200);
    return () => clearTimeout(timer);
  }, [layers, lighting, background, cameraState, persistCurrentProject]);

  // Fullscreen listener
  useEffect(() => {
    const onFs = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT';
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        persistCurrentProject(true);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        setOpenExport(true);
      } else if (!typing && e.code === 'Space') {
        e.preventDefault();
        setLighting((l) => ({ ...l, shineSweep: !l.shineSweep }));
      } else if (!typing && e.key.toLowerCase() === 'r') {
        const resetCam: CameraState = { position: [0.8, 0.6, 9.0], target: [0, 0, 0], fov: 42 };
        engineRef.current?.setCamera(resetCam);
        setCameraState(resetCam);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo, persistCurrentProject]);

  // Layer Update Helpers
  const updateActiveLayer = useCallback(
    (updater: (layer: StudioLayer) => StudioLayer, recordHistory = false) => {
      if (recordHistory) pushHistory();
      setLayers((prev) =>
        prev.map((l) => {
          if (l.id !== activeLayerId) return l;
          if (l.locked) return l;
          return updater(l);
        })
      );
    },
    [activeLayerId, pushHistory]
  );

  const handleUpdateTypography = (patch: Partial<TypographyConfig>) => {
    updateActiveLayer((l) => ({ ...l, typography: { ...l.typography, ...patch } }));
  };

  const handleSelectFont = async (font: FontItem) => {
    await ensureFontLoaded(font);
    pushHistory();
    updateActiveLayer((l) => ({
      ...l,
      typography: {
        ...l.typography,
        fontFamily: font.family,
        isRTL: font.lang === 'ar',
      },
    }));
  };

  const handleUploadCustomFont = async (file: File) => {
    try {
      const item = await loadCustomFontFile(file);
      setFonts((prev) => [item, ...prev]);
      handleSelectFont(item);
      showToast(`تم تحميل الخط "${item.name}" بنجاح!`);
    } catch {
      showToast('تعذر قراءة ملف الخط. تأكد أنه بصيغة TTF أو OTF.');
    }
  };

  const handleUpdateGeometry = (patch: Partial<Geometry3DConfig>) => {
    updateActiveLayer((l) => ({ ...l, geometry: { ...l.geometry, ...patch } }));
  };

  const handleUpdateMaterial = (patch: Partial<MaterialConfig>) => {
    updateActiveLayer((l) => ({ ...l, material: { ...l.material, ...patch } }));
  };

  const handleUpdateShadows = (patch: Partial<ShadowOutlineConfig>) => {
    updateActiveLayer((l) => ({ ...l, shadows: { ...l.shadows, ...patch } }));
  };

  const handleApplyPreset = async (preset: TextPreset, applySampleText: boolean) => {
    pushHistory();
    const fontObj = fonts.find((f) => f.family === preset.fontFamily);
    if (fontObj) await ensureFontLoaded(fontObj);

    setLayers((prev) =>
      prev.map((l) => {
        if (l.id !== activeLayerId) return l;
        const isArabicSample = /[\u0600-\u06FF]/.test(preset.sampleText);
        return {
          ...l,
          presetId: preset.id,
          typography: {
            ...l.typography,
            fontFamily: preset.fontFamily,
            text: applySampleText && l.type === 'text' ? preset.sampleText : l.typography.text,
            isRTL: applySampleText ? isArabicSample : l.typography.isRTL,
          },
          geometry: { ...l.geometry, ...preset.geometry },
          material: { ...l.material, ...preset.material },
          shadows: { ...l.shadows, ...(preset.shadows || {}) },
        };
      })
    );

    if (preset.lighting) {
      setLighting((prev) => ({ ...prev, ...preset.lighting }));
    }
    showToast(`تم تطبيق قالب "${preset.nameAr}"`);
  };

  const handleSaveAsPreset = () => {
    if (!activeLayer) return;
    const newPreset: TextPreset = {
      id: `custom-pr-${Date.now()}`,
      name: `Custom ${customPresets.length + 1}`,
      nameAr: `قالبي الخاص ${customPresets.length + 1}`,
      category: 'Luxury Gold & Royal',
      usage: 'ads',
      sampleText: activeLayer.typography.text.slice(0, 18) || 'ALGAMMAL',
      fontFamily: activeLayer.typography.fontFamily,
      previewBg: 'linear-gradient(135deg,#1e293b,#090d16)',
      previewTextColor: activeLayer.material.primaryColor,
      geometry: { ...activeLayer.geometry },
      material: { ...activeLayer.material },
      shadows: { ...activeLayer.shadows },
    };
    const next = [newPreset, ...customPresets];
    setCustomPresets(next);
    localStorage.setItem(STORAGE_CUSTOM_PRESETS_KEY, JSON.stringify(next));
    showToast('تم حفظ التصميم كقالب خاص بك ✓');
  };

  const handleApplyScene = (scene: ScenePreset) => {
    pushHistory();
    setActiveSceneId(scene.id);
    setLighting((prev) => ({ ...prev, ...scene.lighting }));
    const bg = STUDIO_BACKGROUNDS.find((b) => b.id === scene.backgroundId);
    if (bg) {
      setBackground({ ...bg, floorType: scene.floorType });
    }
    const cam: CameraState = {
      position: scene.cameraPosition,
      target: scene.cameraTarget,
      fov: cameraState.fov || 42,
    };
    engineRef.current?.setCamera(cam);
    setCameraState(cam);
    showToast(`تم تطبيق مشهد "${scene.nameAr}"`);
  };

  const handleUploadCustomTexture = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      handleUpdateMaterial({ customTextureUrl: reader.result as string });
      showToast('تم تطبيق خريطة الخامة المخصصة ✓');
    };
    reader.readAsDataURL(file);
  };

  const handleCreateCustomMaterial = (mat: MaterialConfig) => {
    const next = [mat, ...customMaterials];
    setCustomMaterials(next);
    localStorage.setItem(STORAGE_CUSTOM_MATS_KEY, JSON.stringify(next));
    setFavoriteMaterialIds((f) => {
      const nf = [mat.id, ...f];
      localStorage.setItem(STORAGE_FAV_MATS_KEY, JSON.stringify(nf));
      return nf;
    });
    pushHistory();
    handleUpdateMaterial(mat);
    showToast(`تم إنشاء وحفظ خامة "${mat.name}" ✓`);
  };

  const handleToggleFavMaterial = (matId: string) => {
    setFavoriteMaterialIds((prev) => {
      const next = prev.includes(matId) ? prev.filter((x) => x !== matId) : [matId, ...prev];
      localStorage.setItem(STORAGE_FAV_MATS_KEY, JSON.stringify(next));
      return next;
    });
  };

  const handleSaveCurrentMaterialToFav = () => {
    if (!activeLayer) return;
    const mat = { ...activeLayer.material, id: `fav-${Date.now()}`, name: `مفضلة (${activeLayer.material.finish})` };
    handleCreateCustomMaterial(mat);
  };

  // Layers Operations
  const handleAddTextLayer = () => {
    pushHistory();
    const nl = createTextLayer(`نص ${layers.length + 1}`, 'كلمة جديدة', {
      geometry: {
        ...(activeLayer?.geometry || createTextLayer().geometry),
        positionY: layers.length * -0.9,
      },
    });
    setLayers((prev) => [...prev, nl]);
    setActiveLayerId(nl.id);
    showToast('تمت إضافة طبقة نصية جديدة');
  };

  const handleAddShapeLayer = (shapeId: string, nameAr: string) => {
    pushHistory();
    const nl = createTextLayer(nameAr, '', {
      type: 'shape',
      shapeId,
      geometry: {
        ...(activeLayer?.geometry || createTextLayer().geometry),
        extrusionDepth: 0.45,
        positionX: 0,
        positionY: 1.4,
      },
    });
    setLayers((prev) => [...prev, nl]);
    setActiveLayerId(nl.id);
    showToast(`تمت إضافة مجسم "${nameAr}"`);
  };

  const handleImportLogo3D = (dataUrl: string, name: string) => {
    pushHistory();
    const nl = createTextLayer(name, '', {
      type: 'logo',
      logoDataUrl: dataUrl,
      geometry: {
        ...(activeLayer?.geometry || createTextLayer().geometry),
        extrusionDepth: 0.55,
        bevelDepth: 0.12,
        bevelSize: 0.06,
      },
    });
    setLayers((prev) => [...prev, nl]);
    setActiveLayerId(nl.id);
    showToast(`تم تحويل شعار "${name}" إلى مجسم 3D ✓`);
  };

  // Export Handler
  const handleRunExport = async (opts: ExportOptions) => {
    const eng = engineRef.current;
    if (!eng) return;

    const stamp = new Date().toISOString().slice(0, 10);
    if (opts.format === 'obj') {
      const objText = eng.exportOBJ();
      downloadTextFile(objText, `ALGAMMAL-3D-${stamp}.obj`, 'text/plain');
      showToast('تم تصدير مجسم 3D بصيغة OBJ ✓');
      return;
    }
    if (opts.format === 'svg') {
      const svgText = eng.exportSVG(activeLayerId);
      downloadTextFile(svgText, `ALGAMMAL-Vector-${stamp}.svg`, 'image/svg+xml');
      showToast('تم تصدير ملف الفيكتور SVG ✓');
      return;
    }
    if (opts.format === 'turntable') {
      const sheetUrl = await eng.exportTurntableSpriteSheet(420, 320);
      downloadDataUrl(sheetUrl, `ALGAMMAL-Turntable360-${stamp}.png`);
      showToast('تم تصدير شيت الدوران 360° ✓');
      return;
    }
    if (opts.format === 'psd-layers') {
      const passes = await eng.exportLayeredPsdPasses(opts.width, opts.height);
      passes.forEach((p, idx) => {
        setTimeout(() => downloadDataUrl(p.dataUrl, p.name), idx * 250);
      });
      showToast('تم تصدير طبقات العمل المفصولة للفوتوشوب ✓');
      return;
    }
    if (opts.format === 'pdf') {
      const url = await eng.renderSnapshotDataUrl(opts.width, opts.height, false, background, 'image/png');
      const win = window.open('', '_blank');
      if (win) {
        win.document.write(
          `<html><head><title>ALGAMMAL 3D Print PDF</title></head><body style="margin:0;display:flex;align-items:center;justify-content:center;background:#fff;"><img src="${url}" style="max-width:100%;max-height:100vh;" onload="window.print()" /></body></html>`
        );
        win.document.close();
      }
      showToast('تم فتح معاينة الطباعة / حفظ كـ PDF ✓');
      return;
    }

    const transparent = opts.format === 'png-transparent';
    const mime =
      opts.format === 'jpg'
        ? 'image/jpeg'
        : opts.format === 'webp'
        ? 'image/webp'
        : 'image/png';
    const ext = opts.format === 'jpg' ? 'jpg' : opts.format === 'webp' ? 'webp' : 'png';
    const url = await eng.renderSnapshotDataUrl(opts.width, opts.height, transparent, background, mime);
    downloadDataUrl(url, `ALGAMMAL-3D-${opts.width}x${opts.height}-${stamp}.${ext}`);
    showToast(`تم التصدير بدقة ${opts.width}×${opts.height} بنجاح ✓`);
  };

  return (
    <div
      className="h-screen w-screen flex flex-col overflow-hidden"
      style={{
        backgroundColor: 'var(--studio-bg)',
        color: 'var(--studio-text)',
      }}
    >
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-[100] px-4 py-2 rounded-full bg-amber-500 text-slate-950 font-black text-xs shadow-2xl animate-bounce">
          {toast}
        </div>
      )}

      <TopBar
        currentTheme={currentTheme}
        onCycleTheme={() => {
          const next = (themeIndex + 1) % STUDIO_THEMES.length;
          setThemeIndex(next);
          showToast(`تم التبديل إلى ثيم: ${STUDIO_THEMES[next].nameAr}`);
        }}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
        canUndo={history.length > 0}
        canRedo={redoStack.length > 0}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onAddTextLayer={handleAddTextLayer}
        onOpenLogoImporter={() => setOpenLogoImporter(true)}
        onOpenCustomMaterial={() => setOpenCustomMat(true)}
        onOpenAI={() => setOpenAI(true)}
        onOpenProjects={() => setOpenProjects(true)}
        onSaveProjectNow={() => persistCurrentProject(true)}
        onOpenExport={() => setOpenExport(true)}
        onOpenActivation={() => setOpenActivation(true)}
        onOpenTourAndSuggestions={() => setOpenTour(true)}
        onInsertAlgammalEmblem={() => handleAddShapeLayer('algammal-emblem', 'شعار ALGAMMAL الملكي')}
        isActivated={activation.isActivated}
        autoSavedLabel={autoSavedLabel}
      />

      {/* Main 3-Column Studio Workspace */}
      <main className="flex-1 flex min-h-0 overflow-hidden">
        {/* Libraries & Layers (Right in RTL) */}
        <LeftSidebar
          presets={allPresets}
          scenes={STUDIO_SCENES}
          materials={allMaterials}
          favoriteMaterialIds={favoriteMaterialIds}
          backgrounds={STUDIO_BACKGROUNDS}
          layers={layers}
          activeLayerId={activeLayerId}
          activeSceneId={activeSceneId}
          activeBackgroundId={background.id}
          onApplyPreset={handleApplyPreset}
          onSaveAsPreset={handleSaveAsPreset}
          onApplyScene={handleApplyScene}
          onApplyMaterial={(mat) => {
            pushHistory();
            handleUpdateMaterial(mat);
            showToast(`تم تطبيق خامة "${mat.name}"`);
          }}
          onToggleFavoriteMaterial={handleToggleFavMaterial}
          onOpenCustomMaterial={() => setOpenCustomMat(true)}
          onApplyBackground={(bg) => {
            pushHistory();
            setBackground(bg);
          }}
          onUploadBackgroundImage={(file) => {
            const r = new FileReader();
            r.onload = () => {
              pushHistory();
              setBackground({
                id: `custom-bg-${Date.now()}`,
                name: 'صورة مخصصة',
                category: 'Abstract',
                type: 'image',
                color1: '#000000',
                imageUrl: r.result as string,
                floorType: background.floorType,
                floorColor: background.floorColor,
              });
            };
            r.readAsDataURL(file);
          }}
          onSelectLayer={setActiveLayerId}
          onToggleLayerVisibility={(id) =>
            setLayers((p) => p.map((l) => (l.id === id ? { ...l, visible: !l.visible } : l)))
          }
          onToggleLayerLock={(id) =>
            setLayers((p) => p.map((l) => (l.id === id ? { ...l, locked: !l.locked } : l)))
          }
          onMoveLayer={(id, dir) => {
            pushHistory();
            setLayers((prev) => {
              const idx = prev.findIndex((l) => l.id === id);
              const target = idx + dir;
              if (idx < 0 || target < 0 || target >= prev.length) return prev;
              const copy = [...prev];
              [copy[idx], copy[target]] = [copy[target], copy[idx]];
              return copy;
            });
          }}
          onDuplicateLayer={(id) => {
            pushHistory();
            const src = layers.find((l) => l.id === id);
            if (!src) return;
            const dup: StudioLayer = {
              ...JSON.parse(JSON.stringify(src)),
              id: `layer-${Date.now()}`,
              name: `${src.name} (نسخة)`,
              geometry: { ...src.geometry, positionY: src.geometry.positionY - 0.7 },
            };
            setLayers((prev) => [...prev, dup]);
            setActiveLayerId(dup.id);
          }}
          onDeleteLayer={(id) => {
            if (layers.length <= 1) return;
            pushHistory();
            setLayers((prev) => {
              const next = prev.filter((l) => l.id !== id);
              if (activeLayerId === id && next[0]) setActiveLayerId(next[0].id);
              return next;
            });
          }}
          onAddTextLayer={handleAddTextLayer}
          onAddShapeLayer={handleAddShapeLayer}
          onOpenLogoImporter={() => setOpenLogoImporter(true)}
        />

        {/* Center 3D WebGL Viewport */}
        <StudioViewport
          layers={layers}
          activeLayer={activeLayer}
          lighting={lighting}
          background={background}
          cameraState={cameraState}
          onCameraChange={setCameraState}
          onEngineReady={(eng) => {
            engineRef.current = eng;
          }}
          onQuickLightingMode={(mode) => {
            pushHistory();
            if (mode === 'gold') {
              setLighting((l) => ({ ...l, mainLightIntensity: 3.0, lightColor: '#fff3d6', rimLightColor: '#fbbf24', rimLightIntensity: 3.4, bloomEnabled: true, bloomStrength: 0.45 }));
            } else if (mode === 'neon') {
              setLighting((l) => ({ ...l, mainLightIntensity: 2.1, lightColor: '#e0f2fe', rimLightColor: '#ec4899', rimLightIntensity: 4.2, backLightColor: '#22d3ee', bloomEnabled: true, bloomStrength: 1.15 }));
            } else if (mode === 'cinema') {
              setLighting((l) => ({ ...l, mainLightIntensity: 2.8, lightColor: '#fed7aa', rimLightColor: '#38bdf8', rimLightIntensity: 3.8, bloomEnabled: true, bloomStrength: 0.6 }));
            } else {
              setLighting((l) => ({ ...l, mainLightIntensity: 2.5, lightColor: '#ffffff', fillIntensity: 1.8, rimLightColor: '#ffffff', rimLightIntensity: 2.0, bloomEnabled: false }));
            }
          }}
          onQuickExtrudeDelta={(delta) => {
            if (!activeLayer) return;
            pushHistory();
            const nextVal = Math.max(0.05, Math.min(2.6, activeLayer.geometry.extrusionDepth + delta));
            handleUpdateGeometry({ extrusionDepth: Number(nextVal.toFixed(2)) });
          }}
          onToggleBevelRim={() => {
            if (!activeLayer) return;
            pushHistory();
            handleUpdateGeometry({ outerRimEnabled: !activeLayer.geometry.outerRimEnabled });
          }}
          onToggleShineSweep={() => setLighting((l) => ({ ...l, shineSweep: !l.shineSweep }))}
          onToggleBloom={() => setLighting((l) => ({ ...l, bloomEnabled: !l.bloomEnabled }))}
          onSaveCompareSnapshot={async () => {
            if (!engineRef.current) return;
            const snap = await engineRef.current.renderSnapshotDataUrl(900, 560, true);
            setCompareSnapshotUrl(snap);
            showToast('تم التقاط لقطة للمقارنة ✓');
          }}
          compareSnapshotUrl={compareSnapshotUrl}
        />

        {/* Inspector Panel (Left in RTL) */}
        <RightSidebar
          activeLayer={activeLayer}
          fonts={fonts}
          lighting={lighting}
          background={background}
          onUpdateTypography={handleUpdateTypography}
          onSelectFont={handleSelectFont}
          onUploadCustomFont={handleUploadCustomFont}
          onUpdateGeometry={handleUpdateGeometry}
          onUpdateLayerMeta={(patch) => updateActiveLayer((l) => ({ ...l, ...patch }))}
          onUpdateMaterial={handleUpdateMaterial}
          onUploadCustomTexture={handleUploadCustomTexture}
          onSaveMaterialToFavorites={handleSaveCurrentMaterialToFav}
          onUpdateShadows={handleUpdateShadows}
          onUpdateLighting={(patch) => setLighting((l) => ({ ...l, ...patch }))}
          onUpdateFloor={(ft: FloorType) => setBackground((b) => ({ ...b, floorType: ft }))}
        />
      </main>

      <Footer isActivated={activation.isActivated} onOpenActivation={() => setOpenActivation(true)} />

      {/* Modals */}
      <ActivationModal
        open={openActivation}
        onClose={() => setOpenActivation(false)}
        deviceCode={deviceCode}
        isActivated={activation.isActivated}
        licenseKey={activation.licenseKey}
        onActivate={(key, user) => {
          if (verifyActivationKey(deviceCode, key)) {
            saveActivation(key, user);
            setActivation({ isActivated: true, licenseKey: key.toUpperCase(), customerName: user });
            return true;
          }
          return false;
        }}
      />

      <ExportModal
        open={openExport}
        onClose={() => setOpenExport(false)}
        onRunExport={handleRunExport}
      />

      <AIAssistantModal
        open={openAI}
        onClose={() => setOpenAI(false)}
        onApplyPrompt={async (prompt, applyText, apiKey) => {
          const res = await generateAIStyleFromPrompt(prompt, apiKey);
          await handleApplyPreset(
            {
              ...res.preset,
              sampleText: res.suggestedText || res.preset.sampleText,
            },
            applyText
          );
          handleApplyScene(res.scene);
          return `${res.explanationAr} (${res.source === 'gemini-api' ? 'Gemini AI' : 'المحرك الذكي المحلي'})`;
        }}
      />

      <LogoImporterModal
        open={openLogoImporter}
        onClose={() => setOpenLogoImporter(false)}
        onImportLogo3D={handleImportLogo3D}
      />

      <CustomMaterialModal
        open={openCustomMat}
        onClose={() => setOpenCustomMat(false)}
        onCreateMaterial={handleCreateCustomMaterial}
      />

      <ProjectsModal
        open={openProjects}
        onClose={() => setOpenProjects(false)}
        projects={projects}
        currentProjectId={currentProjectId}
        onNewProject={() => {
          const l = createTextLayer('النص الرئيسي', 'مشروع جديد');
          const np: StudioProject = {
            id: `proj-${Date.now()}`,
            name: `مشروع ${projects.length + 1}`,
            createdAt: Date.now(),
            updatedAt: Date.now(),
            layers: [l],
            activeLayerId: l.id,
            lighting: DEFAULT_LIGHTING,
            background: DEFAULT_BACKGROUND,
            camera: { position: [0.8, 0.6, 9.0], target: [0, 0, 0], fov: 42 },
            sceneId: 'sc-1',
          };
          setProjects((p) => [np, ...p]);
          setCurrentProjectId(np.id);
          setLayers(np.layers);
          setActiveLayerId(np.activeLayerId);
          setLighting(np.lighting);
          setBackground(np.background);
          setCameraState(np.camera);
          engineRef.current?.setCamera(np.camera);
        }}
        onSaveAsNew={(name) => {
          const np: StudioProject = {
            id: `proj-${Date.now()}`,
            name,
            createdAt: Date.now(),
            updatedAt: Date.now(),
            layers: JSON.parse(JSON.stringify(layers)),
            activeLayerId,
            lighting: { ...lighting },
            background: { ...background },
            camera: { ...cameraState },
            sceneId: activeSceneId,
          };
          setProjects((p) => [np, ...p]);
          setCurrentProjectId(np.id);
          showToast(`تم حفظ نسخة "${name}" ✓`);
        }}
        onOpenProject={(id) => {
          const found = projects.find((p) => p.id === id);
          if (!found) return;
          setCurrentProjectId(found.id);
          setLayers(found.layers);
          setActiveLayerId(found.activeLayerId);
          setLighting(found.lighting);
          setBackground(found.background);
          setCameraState(found.camera);
          setActiveSceneId(found.sceneId);
          engineRef.current?.setCamera(found.camera);
          showToast(`تم فتح "${found.name}"`);
        }}
        onDuplicateProject={(id) => {
          const found = projects.find((p) => p.id === id);
          if (!found) return;
          const dup: StudioProject = {
            ...JSON.parse(JSON.stringify(found)),
            id: `proj-${Date.now()}`,
            name: `${found.name} (نسخة)`,
            updatedAt: Date.now(),
          };
          setProjects((p) => [dup, ...p]);
        }}
        onDeleteProject={(id) => {
          setProjects((p) => p.filter((x) => x.id !== id));
        }}
        onExportJson={() => {
          const data = projects.find((p) => p.id === currentProjectId);
          if (data) {
            downloadTextFile(JSON.stringify(data, null, 2), `${data.name}.algammal.json`, 'application/json');
          }
        }}
        onImportJson={(file) => {
          const r = new FileReader();
          r.onload = () => {
            try {
              const parsed = JSON.parse(r.result as string) as StudioProject;
              if (parsed && Array.isArray(parsed.layers)) {
                parsed.id = `proj-${Date.now()}`;
                setProjects((p) => [parsed, ...p]);
                setCurrentProjectId(parsed.id);
                setLayers(parsed.layers);
                setActiveLayerId(parsed.activeLayerId || parsed.layers[0].id);
                setLighting(parsed.lighting || DEFAULT_LIGHTING);
                setBackground(parsed.background || DEFAULT_BACKGROUND);
                showToast('تم استيراد المشروع بنجاح ✓');
              }
            } catch {
              showToast('ملف مشروع غير صالح!');
            }
          };
          r.readAsText(file);
        }}
      />

      <TourAndSuggestionsModal
        open={openTour}
        onClose={() => setOpenTour(false)}
        shortcuts={shortcuts}
        onUpdateShortcuts={setShortcuts}
      />
    </div>
  );
}

export default App;
