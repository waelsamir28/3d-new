import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Eye,
  Layers,
  Minus,
  Plus,
  RotateCcw,
  RotateCw,
  Sparkles,
  Sun,
  Zap,
  Monitor,
} from 'lucide-react';
import {
  BackgroundConfig,
  CameraState,
  LightingConfig,
  StudioLayer,
} from '../types/studio';
import { StudioWebGLEngine } from '../engine/studioRenderer';

interface StudioViewportProps {
  layers: StudioLayer[];
  activeLayer: StudioLayer | undefined;
  lighting: LightingConfig;
  background: BackgroundConfig;
  cameraState: CameraState;
  onCameraChange: (cam: CameraState) => void;
  onEngineReady: (engine: StudioWebGLEngine) => void;
  onQuickLightingMode: (mode: 'gold' | 'neon' | 'cinema' | 'daylight') => void;
  onQuickExtrudeDelta: (delta: number) => void;
  onToggleBevelRim: () => void;
  onToggleShineSweep: () => void;
  onToggleBloom: () => void;
  onSaveCompareSnapshot: () => void;
  compareSnapshotUrl: string | null;
}

type SocialFrame = 'none' | 'yt-16-9' | 'ig-1-1' | 'reels-9-16';

export const StudioViewport: React.FC<StudioViewportProps> = ({
  layers,
  activeLayer,
  lighting,
  background,
  cameraState,
  onCameraChange,
  onEngineReady,
  onQuickLightingMode,
  onQuickExtrudeDelta,
  onToggleBevelRim,
  onToggleShineSweep,
  onToggleBloom,
  onSaveCompareSnapshot,
  compareSnapshotUrl,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<StudioWebGLEngine | null>(null);
  const [autoRotate, setAutoRotate] = useState(false);
  const [socialFrame, setSocialFrame] = useState<SocialFrame>('none');
  const [showCompare, setShowCompare] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;
    const engine = new StudioWebGLEngine(containerRef.current, onCameraChange);
    engineRef.current = engine;
    onEngineReady(engine);

    const obs = new ResizeObserver(() => engine.resize());
    obs.observe(containerRef.current);

    return () => {
      obs.disconnect();
      engine.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    engineRef.current?.updateLighting(lighting);
  }, [lighting]);

  useEffect(() => {
    engineRef.current?.updateBackgroundAndFloor(background);
  }, [background]);

  useEffect(() => {
    engineRef.current?.setAutoRotate(autoRotate);
  }, [autoRotate]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    let cancelled = false;
    setIsSyncing(true);
    engine
      .syncLayers(layers, lighting.envIntensity)
      .finally(() => {
        if (!cancelled) setIsSyncing(false);
      });
    return () => {
      cancelled = true;
    };
  }, [layers, lighting.envIntensity]);

  const applyCameraPreset = (pos: [number, number, number]) => {
    const next: CameraState = { position: pos, target: [0, 0, 0], fov: cameraState.fov || 42 };
    engineRef.current?.setCamera(next);
    onCameraChange(next);
  };

  // Compute CSS background style
  const bgStyle: React.CSSProperties = {};
  if (background.type === 'solid') {
    bgStyle.backgroundColor = background.color1;
  } else if (background.type === 'gradient') {
    const stops = background.color3
      ? `${background.color1}, ${background.color2 || background.color1}, ${background.color3}`
      : `${background.color1}, ${background.color2 || background.color1}`;
    bgStyle.backgroundImage = `linear-gradient(${background.angle || 135}deg, ${stops})`;
  } else if (background.type === 'image' && background.imageUrl) {
    bgStyle.backgroundImage = `url(${background.imageUrl})`;
    bgStyle.backgroundSize = 'cover';
    bgStyle.backgroundPosition = 'center';
  }

  return (
    <div className="relative flex-1 h-full overflow-hidden select-none flex flex-col">
      {/* Main Canvas Area */}
      <div
        className={`relative flex-1 w-full h-full ${
          background.type === 'transparent' ? 'checkerboard-bg' : ''
        }`}
        style={bgStyle}
      >
        {/* Three.js WebGL Mount */}
        <div ref={containerRef} className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing" />

        {/* Optional Star Sparkles / Lens Glow Overlay */}
        {lighting.starSparkles && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-60">
            <div className="absolute top-[22%] left-[28%] w-2 h-2 rounded-full bg-white shadow-[0_0_16px_4px_rgba(253,224,71,0.9)] animate-pulse" />
            <div className="absolute top-[36%] right-[24%] w-1.5 h-1.5 rounded-full bg-amber-200 shadow-[0_0_14px_4px_rgba(255,255,255,0.85)] animate-ping" style={{ animationDuration: '3.2s' }} />
            <div className="absolute bottom-[32%] left-[44%] w-1.5 h-1.5 rounded-full bg-cyan-200 shadow-[0_0_12px_3px_rgba(56,189,248,0.85)] animate-pulse" />
          </div>
        )}

        {/* Light Streaks Overlay */}
        {lighting.lightStreaks && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-35">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[75%] h-[2px] bg-gradient-to-r from-transparent via-amber-300 to-transparent blur-[1px]" />
          </div>
        )}

        {/* Social Media Safe Frame Guide */}
        {socialFrame !== 'none' && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
            <div
              className={`border-2 border-dashed border-amber-400/70 rounded-xl relative shadow-[0_0_0_9999px_rgba(0,0,0,0.42)] ${
                socialFrame === 'yt-16-9'
                  ? 'w-full max-w-3xl aspect-video'
                  : socialFrame === 'ig-1-1'
                  ? 'h-[82%] aspect-square'
                  : 'h-[88%] aspect-[9/16]'
              }`}
            >
              <span className="absolute -top-6 right-2 text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500 text-slate-950">
                {socialFrame === 'yt-16-9'
                  ? 'YouTube 16:9'
                  : socialFrame === 'ig-1-1'
                  ? 'Instagram 1:1'
                  : 'Reels / TikTok 9:16'}
              </span>
            </div>
          </div>
        )}

        {/* Compare Snapshot Overlay */}
        {showCompare && compareSnapshotUrl && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/75 backdrop-blur-sm p-6">
            <div className="relative max-w-2xl w-full rounded-2xl overflow-hidden border border-amber-400/40 bg-slate-950 shadow-2xl">
              <div className="px-4 py-2 flex items-center justify-between bg-slate-900 border-b border-white/10 text-xs">
                <span className="font-bold text-amber-300">مقارنة النسخة المحفوظة (Before Snapshot)</span>
                <button
                  onClick={() => setShowCompare(false)}
                  className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 font-bold"
                >
                  إغلاق المقارنة
                </button>
              </div>
              <img src={compareSnapshotUrl} alt="Compare" className="w-full h-auto checkerboard-bg" />
            </div>
          </div>
        )}

        {/* FLOATING QUICK ACTION BAR (Top Center inside Viewport) */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10 flex flex-wrap items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-2xl bg-slate-950/80 backdrop-blur-md border border-white/15 shadow-2xl max-w-[96%]">
          {/* Quick Lighting Presets */}
          <div className="flex items-center gap-1 border-l border-white/10 pl-2">
            <Sun className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <button
              onClick={() => onQuickLightingMode('gold')}
              className="px-2 py-1 rounded-md text-[10px] font-bold bg-amber-500/20 text-amber-300 hover:bg-amber-500/35 transition"
              title="إضاءة ذهب ملكية سريعة"
            >
              ذهبي
            </button>
            <button
              onClick={() => onQuickLightingMode('neon')}
              className="px-2 py-1 rounded-md text-[10px] font-bold bg-fuchsia-500/20 text-fuchsia-300 hover:bg-fuchsia-500/35 transition"
              title="إضاءة نيون سريعة"
            >
              نيون
            </button>
            <button
              onClick={() => onQuickLightingMode('cinema')}
              className="px-2 py-1 rounded-md text-[10px] font-bold bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/35 transition"
              title="إضاءة سينمائية"
            >
              سينما
            </button>
            <button
              onClick={() => onQuickLightingMode('daylight')}
              className="px-2 py-1 rounded-md text-[10px] font-bold bg-slate-200/15 text-slate-200 hover:bg-slate-200/30 transition"
              title="ضوء نهار نقي"
            >
              نهار
            </button>
          </div>

          {/* Quick Extrusion Depth +/- */}
          <div className="flex items-center gap-1 border-l border-white/10 pl-2">
            <span className="text-[10px] text-slate-400 font-bold">التجسيم:</span>
            <button
              onClick={() => onQuickExtrudeDelta(-0.15)}
              className="p-1 rounded bg-white/10 hover:bg-white/20"
              title="تقليل عمق التجسيم"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="text-[10px] font-mono font-bold text-amber-300 w-8 text-center">
              {activeLayer ? activeLayer.geometry.extrusionDepth.toFixed(2) : '0.70'}
            </span>
            <button
              onClick={() => onQuickExtrudeDelta(0.15)}
              className="p-1 rounded bg-white/10 hover:bg-white/20"
              title="زيادة عمق التجسيم"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          {/* Quick Toggles: Rim, Shine Sweep, Bloom, AutoRotate */}
          <button
            onClick={onToggleBevelRim}
            className={`px-2 py-1 rounded-md text-[10px] font-bold flex items-center gap-1 transition ${
              activeLayer?.geometry.outerRimEnabled
                ? 'bg-amber-500 text-slate-950'
                : 'bg-white/10 text-slate-300 hover:bg-white/20'
            }`}
            title="تبديل الإطار الخارجي المجسم (Outer Rim)"
          >
            <Layers className="w-3 h-3" />
            <span>إطار مجسم</span>
          </button>

          <button
            onClick={onToggleShineSweep}
            className={`px-2 py-1 rounded-md text-[10px] font-bold flex items-center gap-1 transition ${
              lighting.shineSweep
                ? 'bg-cyan-400 text-slate-950'
                : 'bg-white/10 text-slate-300 hover:bg-white/20'
            }`}
            title="لمعان متحرك يمر فوق النص (Shine Sweep)"
          >
            <Sparkles className="w-3 h-3" />
            <span>لمعان متحرك</span>
          </button>

          <button
            onClick={onToggleBloom}
            className={`px-2 py-1 rounded-md text-[10px] font-bold flex items-center gap-1 transition ${
              lighting.bloomEnabled
                ? 'bg-pink-500 text-white'
                : 'bg-white/10 text-slate-300 hover:bg-white/20'
            }`}
            title="توهج النيون والإضاءة (Bloom)"
          >
            <Zap className="w-3 h-3" />
            <span>توهج</span>
          </button>

          <button
            onClick={() => setAutoRotate((v) => !v)}
            className={`px-2 py-1 rounded-md text-[10px] font-bold flex items-center gap-1 transition ${
              autoRotate
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-white/10 text-slate-300 hover:bg-white/20'
            }`}
            title="دوران استعراضي 360 درجة"
          >
            <RotateCw className={`w-3 h-3 ${autoRotate ? 'animate-spin' : ''}`} />
            <span>360°</span>
          </button>
        </div>

        {/* Bottom Floating Camera & Social Frame Bar */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex flex-wrap items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950/75 backdrop-blur-md border border-white/10 text-[10px]">
          <div className="flex items-center gap-1 border-l border-white/10 pl-2">
            <Camera className="w-3.5 h-3.5 text-sky-400" />
            <button onClick={() => applyCameraPreset([0, 0, 9.2])} className="px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20">
              أمامي
            </button>
            <button onClick={() => applyCameraPreset([2.4, 1.3, 8.6])} className="px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20">
              أيزومتريك
            </button>
            <button onClick={() => applyCameraPreset([-1.6, -0.9, 8.4])} className="px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20">
              بطولي
            </button>
            <button onClick={() => applyCameraPreset([0.8, 0.6, 9.0])} className="p-1 rounded bg-white/10 hover:bg-white/20" title="إعادة ضبط الكاميرا (R)">
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>

          <div className="flex items-center gap-1 border-l border-white/10 pl-2">
            <Monitor className="w-3.5 h-3.5 text-amber-400" />
            <select
              value={socialFrame}
              onChange={(e) => setSocialFrame(e.target.value as SocialFrame)}
              className="bg-slate-900 text-slate-200 rounded px-1.5 py-0.5 border border-white/10 outline-none"
            >
              <option value="none">بدون إطار مقاس</option>
              <option value="yt-16-9">يوتيوب 16:9</option>
              <option value="ig-1-1">إنستغرام 1:1</option>
              <option value="reels-9-16">ريلز / تيك توك 9:16</option>
            </select>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={onSaveCompareSnapshot}
              className="px-2 py-0.5 rounded bg-indigo-500/25 text-indigo-200 hover:bg-indigo-500/40 font-bold"
              title="حفظ لقطة للمقارنة مع التعديلات الجديدة"
            >
              حفظ للمقارنة
            </button>
            {compareSnapshotUrl && (
              <button
                onClick={() => setShowCompare(true)}
                className="px-2 py-0.5 rounded bg-amber-500/25 text-amber-200 hover:bg-amber-500/40 font-bold flex items-center gap-1"
              >
                <Eye className="w-3 h-3" />
                مقارنة
              </button>
            )}
          </div>

          {isSyncing && (
            <span className="text-amber-300 font-bold animate-pulse mr-1">جاري بناء 3D...</span>
          )}
        </div>
      </div>
    </div>
  );
};
