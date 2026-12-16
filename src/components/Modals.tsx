import React, { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  FileCode2,
  FolderPlus,
  KeyRound,
  Keyboard,
  Palette,
  Play,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import {
  MaterialConfig,
  MaterialFinish,
  ShortcutMap,
  StudioProject,
  SurfacePatternType,
} from '../types/studio';
import { removeImageBackground } from '../engine/contourExtractor';
import { TWENTY_SUGGESTIONS } from '../engine/defaults';
import { ExportOptions } from '../engine/studioRenderer';

/* 1. ACTIVATION MODAL */
export const ActivationModal: React.FC<{
  open: boolean;
  onClose: () => void;
  deviceCode: string;
  isActivated: boolean;
  licenseKey: string | null;
  onActivate: (key: string, userName: string) => boolean;
}> = ({ open, onClose, deviceCode, isActivated, licenseKey, onActivate }) => {
  const [inputKey, setInputKey] = useState('');
  const [userName, setUserName] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [justActivated, setJustActivated] = useState(false);

  if (!open) return null;

  const copyDevice = () => {
    navigator.clipboard.writeText(deviceCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleActivate = () => {
    setError('');
    if (!inputKey.trim()) {
      setError('الرجاء إدخال كود التفعيل المستلم من المطور.');
      return;
    }
    const ok = onActivate(inputKey, userName || 'مستخدم محترف');
    if (ok) {
      setJustActivated(true);
    } else {
      setError('كود التفعيل غير صحيح لهذا الجهاز! تأكد من إرسال كود الجهاز الصحيح للدعم الفني.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl bg-slate-950 border border-amber-400/35 shadow-2xl overflow-hidden">
        <div className="px-5 py-3.5 bg-gradient-to-r from-amber-500/20 to-slate-900 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2 font-black text-sm text-amber-300">
            <KeyRound className="w-4 h-4" />
            <span>تفعيل برنامج Design 3D Studio</span>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {isActivated || justActivated ? (
            <div className="text-center space-y-3 py-3">
              <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-400">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-black text-emerald-300">
                تهانينا! تم تفعيل البرنامج بنجاح 🎉
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                أصبح لديك الآن ترخيص رسمي كامل لجميع مميزات{' '}
                <strong className="text-amber-300">Design 3D Studio</strong>.
                <br />
                شكراً لثقتكم — مع تحيات مطور ومبرمج البرنامج:
              </p>
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/30 text-amber-200 font-black text-sm">
                م / وائل الجمال (WAEL ALGAMMAL)
              </div>
              {licenseKey && (
                <div className="text-[10px] font-mono text-slate-400">
                  كود الترخيص: {licenseKey}
                </div>
              )}
              <button
                onClick={onClose}
                className="w-full py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-black text-sm hover:brightness-110"
              >
                متابعة العمل في الاستوديو
              </button>
            </div>
          ) : (
            <>
              <div className="p-3 rounded-xl bg-slate-900 border border-white/10 space-y-2">
                <div className="text-xs text-slate-400 font-bold">
                  1. انسخ كود الجهاز الخاص بك وأرسله للدعم الفني أو مطور البرنامج:
                </div>
                <div className="flex items-center gap-2">
                  <code className="flex-1 px-3 py-2 rounded-lg bg-black/50 border border-amber-400/30 text-amber-300 font-mono text-sm font-bold text-center select-all">
                    {deviceCode}
                  </code>
                  <button
                    onClick={copyDevice}
                    className="px-3 py-2 rounded-lg bg-amber-500 text-slate-950 font-black text-xs flex items-center gap-1 hover:brightness-110"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copied ? 'تم النسخ' : 'نسخ'}
                  </button>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                  <span>واتساب الدعم الفني والمطور: 01222355769</span>
                  <a
                    href={`https://wa.me/201222355769?text=${encodeURIComponent(
                      `السلام عليكم م/ وائل، أرجو تزويدي بكود تفعيل برنامج Design 3D Studio.\nكود الجهاز الخاص بي: ${deviceCode}`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-emerald-400 font-bold hover:underline"
                  >
                    إرسال عبر واتساب ↗
                  </a>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300 block">
                  2. أدخل اسمك (اختياري) وكود التفعيل:
                </label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="الاسم أو اسم الشركة"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-xs outline-none focus:border-amber-400"
                />
                <input
                  type="text"
                  value={inputKey}
                  onChange={(e) => setInputKey(e.target.value)}
                  placeholder="مثال: WAEL-XXXXX-XXXXX-XXXX"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-white/15 font-mono text-sm text-center uppercase outline-none focus:border-amber-400"
                />
              </div>

              {error && (
                <div className="p-2.5 rounded-lg bg-red-500/15 border border-red-500/30 text-red-300 text-xs">
                  {error}
                </div>
              )}

              <button
                onClick={handleActivate}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black text-sm hover:brightness-110 transition"
              >
                تفعيل البرنامج الآن
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

/* 2. ULTIMATE EXPORT SUITE MODAL */
export const ExportModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onRunExport: (opts: ExportOptions) => Promise<void>;
}> = ({ open, onClose, onRunExport }) => {
  const [format, setFormat] = useState<ExportOptions['format']>('png-transparent');
  const [resPreset, setResPreset] = useState<'1080' | '1920' | '2k' | '4k' | 'custom'>('1920');
  const [customW, setCustomW] = useState(2000);
  const [customH, setCustomH] = useState(1200);
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const getDims = (): [number, number] => {
    if (resPreset === '1080') return [1080, 1080];
    if (resPreset === '1920') return [1920, 1080];
    if (resPreset === '2k') return [2560, 1440];
    if (resPreset === '4k') return [3840, 2160];
    return [Math.max(256, customW), Math.max(256, customH)];
  };

  const handleExport = async () => {
    setBusy(true);
    const [width, height] = getDims();
    try {
      await onRunExport({ format, width, height });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl bg-slate-950 border border-white/15 shadow-2xl overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-900 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2 font-black text-sm text-amber-300">
            <Download className="w-4 h-4" />
            <span>خيارات التصدير الشاملة (Ultimate Export Suite)</span>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {(
              [
                { id: 'png-transparent', label: 'PNG مفرغ شفاف', sub: 'بدون خلفية 100%' },
                { id: 'png-bg', label: 'PNG مع الخلفية', sub: 'تصميم كامل' },
                { id: 'jpg', label: 'JPG عالي الجودة', sub: 'مناسب للسوشيال' },
                { id: 'webp', label: 'WebP خفيف', sub: 'مناسب للويب' },
                { id: 'pdf', label: 'PDF للطباعة', sub: 'ملف طباعة فوري' },
                { id: 'psd-layers', label: 'طبقات PSD منفصلة', sub: 'وجه + جسم + ظل' },
                { id: 'obj', label: 'مجسم 3D (.OBJ)', sub: 'Blender / C4D' },
                { id: 'svg', label: 'فيكتور (.SVG)', sub: 'ليزر وطباعة' },
                { id: 'turntable', label: 'شيت دوران 360°', sub: '12 إطار حركة' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                onClick={() => setFormat(opt.id)}
                className={`p-2.5 rounded-xl border text-right transition ${
                  format === opt.id
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : 'bg-slate-900/70 border-white/10 hover:border-white/25'
                }`}
              >
                <div className="text-xs font-black">{opt.label}</div>
                <div className="text-[10px] text-slate-400">{opt.sub}</div>
              </button>
            ))}
          </div>

          {format !== 'obj' && format !== 'svg' && (
            <div className="p-3 rounded-xl bg-slate-900/70 border border-white/10 space-y-2.5">
              <div className="text-xs font-bold text-slate-300">دقة التصدير (Resolution):</div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: '1080', label: '1080×1080' },
                  { id: '1920', label: '1920×1080 (FHD)' },
                  { id: '2k', label: '2K (2560×1440)' },
                  { id: '4k', label: '4K Ultra HD' },
                  { id: 'custom', label: 'مقاس مخصص' },
                ].map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setResPreset(r.id as typeof resPreset)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border ${
                      resPreset === r.id
                        ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                        : 'bg-black/30 border-white/10'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              {resPreset === 'custom' && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <input
                    type="number"
                    value={customW}
                    onChange={(e) => setCustomW(Number(e.target.value))}
                    placeholder="العرض px"
                    className="px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/15 text-xs"
                  />
                  <input
                    type="number"
                    value={customH}
                    onChange={(e) => setCustomH(Number(e.target.value))}
                    placeholder="الارتفاع px"
                    className="px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/15 text-xs"
                  />
                </div>
              )}
            </div>
          )}

          <button
            onClick={handleExport}
            disabled={busy}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black text-sm hover:brightness-110 disabled:opacity-50 transition"
          >
            {busy ? 'جاري التجهيز والتصدير بأعلى دقة...' : 'تصدير التصميم الآن'}
          </button>
        </div>
      </div>
    </div>
  );
};

/* 3. AI STYLE ASSISTANT MODAL */
export const AIAssistantModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onApplyPrompt: (prompt: string, applyText: boolean, apiKey?: string) => Promise<string>;
}> = ({ open, onClose, onApplyPrompt }) => {
  const [prompt, setPrompt] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [applyText, setApplyText] = useState(true);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const chips = [
    'عرض تخفيضات ذهبي فاخر',
    'شعار بطولة ألعاب إلكترونية ناري',
    'نيون أزرق سايبربانك مشع',
    'تصميم زجاج كريستال للشركات',
    'عنوان رمضان كريم ذهبي إسلامي',
    'حروف كاندي مرح للأطفال',
  ];

  const handleRun = async (textPrompt?: string) => {
    const q = (textPrompt ?? prompt).trim();
    if (!q) return;
    setLoading(true);
    try {
      const msg = await onApplyPrompt(q, applyText, apiKey);
      setStatus(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl bg-slate-950 border border-violet-400/35 shadow-2xl overflow-hidden">
        <div className="px-5 py-3.5 bg-gradient-to-r from-violet-900/50 to-slate-900 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2 font-black text-sm text-violet-200">
            <Sparkles className="w-4 h-4 text-fuchsia-400" />
            <span>مساعد الذكاء الاصطناعي (Gemini AI + Offline Smart Engine)</span>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <textarea
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="اكتب وصف التصميم الذي تريده (مثلاً: عرض تخفيضات ذهبي فاخر أو شعار بطولة ألعاب إلكترونية)..."
            className="w-full p-3 rounded-xl bg-slate-900 border border-white/15 focus:border-violet-400 outline-none text-sm"
          />

          <div className="flex flex-wrap gap-1.5">
            {chips.map((c) => (
              <button
                key={c}
                onClick={() => {
                  setPrompt(c);
                  handleRun(c);
                }}
                className="px-2.5 py-1 rounded-full bg-violet-500/15 border border-violet-400/25 text-[11px] text-violet-200 hover:bg-violet-500/30 transition"
              >
                ✨ {c}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={applyText}
              onChange={(e) => setApplyText(e.target.checked)}
              className="accent-violet-500"
            />
            <span>اقتراح نص عنوان مناسب تلقائياً مع النمط</span>
          </label>

          <details className="text-xs text-slate-400 bg-slate-900/60 p-2.5 rounded-xl border border-white/10">
            <summary className="cursor-pointer font-bold text-slate-300">
              مفتاح Gemini API اختياري (يعمل المحرك الذكي المحلي تلقائياً بدون إنترنت)
            </summary>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIzaSy... (اختياري)"
              className="mt-2 w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs font-mono"
            />
          </details>

          {status && (
            <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs">
              {status}
            </div>
          )}

          <button
            onClick={() => handleRun()}
            disabled={loading || !prompt.trim()}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-black text-sm hover:brightness-110 disabled:opacity-50"
          >
            {loading ? 'جاري التحليل والتطبيق...' : 'توليد وتطبيق التصميم فوراً'}
          </button>
        </div>
      </div>
    </div>
  );
};

/* 4. LOGO IMPORTER WITH BACKGROUND REMOVER */
export const LogoImporterModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onImportLogo3D: (dataUrl: string, name: string) => void;
}> = ({ open, onClose, onImportLogo3D }) => {
  const [rawUrl, setRawUrl] = useState<string>('');
  const [cleanUrl, setCleanUrl] = useState<string>('');
  const [fileName, setFileName] = useState('شعار 3D');
  const [tolerance, setTolerance] = useState(38);

  if (!open) return null;

  const handleFile = (file: File) => {
    setFileName(file.name.replace(/\.[^.]+$/, ''));
    const reader = new FileReader();
    reader.onload = () => {
      const url = reader.result as string;
      setRawUrl(url);
      setCleanUrl(url);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveBg = async () => {
    if (!rawUrl) return;
    const cleaned = await removeImageBackground(rawUrl, tolerance);
    setCleanUrl(cleaned);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl bg-slate-950 border border-cyan-400/35 shadow-2xl overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-900 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2 font-black text-sm text-cyan-300">
            <Upload className="w-4 h-4" />
            <span>استيراد شعار بدون خلفية وتحويله لمجسم 3D</span>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <label className="block w-full p-5 rounded-xl border-2 border-dashed border-cyan-400/40 bg-cyan-500/5 hover:bg-cyan-500/15 text-center cursor-pointer transition">
            <Upload className="w-7 h-7 mx-auto mb-1.5 text-cyan-400" />
            <div className="text-xs font-bold">اضغط لاختيار صورة الشعار (PNG / JPG / SVG)</div>
            <div className="text-[10px] text-slate-400 mt-0.5">يفضل شعار بلون واضح أو مفرغ PNG</div>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
              }}
            />
          </label>

          {cleanUrl && (
            <>
              <div className="h-40 rounded-xl checkerboard-bg border border-white/15 flex items-center justify-center p-3 overflow-hidden">
                <img src={cleanUrl} alt="Logo preview" className="max-h-full max-w-full object-contain" />
              </div>

              <div className="p-3 rounded-xl bg-slate-900 border border-white/10 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-200">إزالة الخلفية تلقائياً (Background Remover)</span>
                  <span className="font-mono text-cyan-300">{tolerance}</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={110}
                  value={tolerance}
                  onChange={(e) => setTolerance(Number(e.target.value))}
                  className="w-full h-1.5"
                />
                <button
                  onClick={handleRemoveBg}
                  className="w-full py-1.5 rounded-lg bg-cyan-500/20 text-cyan-200 border border-cyan-400/35 text-xs font-bold hover:bg-cyan-500/30 flex items-center justify-center gap-1"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  تنظيف وإزالة خلفية الصورة الآن
                </button>
              </div>

              <button
                onClick={() => {
                  onImportLogo3D(cleanUrl, fileName);
                  onClose();
                }}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-slate-950 font-black text-sm hover:brightness-110"
              >
                تحويل الشعار إلى مجسم 3D وإدراجه
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

/* 5. CUSTOM MATERIAL CREATOR MODAL */
export const CustomMaterialModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onCreateMaterial: (mat: MaterialConfig) => void;
}> = ({ open, onClose, onCreateMaterial }) => {
  const [name, setName] = useState('خامتي الخاصة');
  const [finish, setFinish] = useState<MaterialFinish>('Gold');
  const [primaryColor, setPrimaryColor] = useState('#f59e0b');
  const [bevelColor, setBevelColor] = useState('#fef08a');
  const [sideColor, setSideColor] = useState('#92400e');
  const [metalness, setMetalness] = useState(0.92);
  const [roughness, setRoughness] = useState(0.14);
  const [clearcoat, setClearcoat] = useState(0.9);
  const [pattern, setPattern] = useState<SurfacePatternType>('none');
  const [customTextureUrl, setCustomTextureUrl] = useState<string | undefined>();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl bg-slate-950 border border-pink-400/35 shadow-2xl overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-900 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2 font-black text-sm text-pink-300">
            <Palette className="w-4 h-4" />
            <span>إضافة خامة / ماتريال مخصصة (Custom PBR)</span>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3 text-xs">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="اسم الخامة"
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/15 outline-none"
          />

          <div className="grid grid-cols-2 gap-2">
            <select
              value={finish}
              onChange={(e) => setFinish(e.target.value as MaterialFinish)}
              className="bg-slate-900 border border-white/15 rounded-xl px-2.5 py-2 outline-none"
            >
              <option value="Gold">Gold</option>
              <option value="Chrome">Chrome</option>
              <option value="Glass">Glass</option>
              <option value="Glossy">Glossy</option>
              <option value="Matte">Matte</option>
              <option value="Holographic">Holographic</option>
              <option value="Metallic Foil">Metallic Foil</option>
            </select>
            <select
              value={pattern}
              onChange={(e) => setPattern(e.target.value as SurfacePatternType)}
              className="bg-slate-900 border border-white/15 rounded-xl px-2.5 py-2 outline-none"
            >
              <option value="none">بدون نقش</option>
              <option value="brushed">معدن مصقول</option>
              <option value="carbon">ألياف كربون</option>
              <option value="glitter">جليتر</option>
              <option value="diamond">صفائح ألماسية</option>
              <option value="islamic">زخارف إسلامية</option>
              <option value="marble">رخام</option>
            </select>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <label className="p-2 rounded-xl bg-slate-900 border border-white/10 flex flex-col items-center gap-1">
              <span>الأساسي</span>
              <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} />
            </label>
            <label className="p-2 rounded-xl bg-slate-900 border border-white/10 flex flex-col items-center gap-1">
              <span>الحواف</span>
              <input type="color" value={bevelColor} onChange={(e) => setBevelColor(e.target.value)} />
            </label>
            <label className="p-2 rounded-xl bg-slate-900 border border-white/10 flex flex-col items-center gap-1">
              <span>الجوانب</span>
              <input type="color" value={sideColor} onChange={(e) => setSideColor(e.target.value)} />
            </label>
          </div>

          <div className="space-y-2 p-3 rounded-xl bg-slate-900 border border-white/10">
            <div className="flex justify-between"><span>المعدنية (Metalness)</span><span>{metalness.toFixed(2)}</span></div>
            <input type="range" min={0} max={1} step={0.05} value={metalness} onChange={(e) => setMetalness(Number(e.target.value))} className="w-full" />
            <div className="flex justify-between"><span>الخشونة (Roughness)</span><span>{roughness.toFixed(2)}</span></div>
            <input type="range" min={0.02} max={1} step={0.05} value={roughness} onChange={(e) => setRoughness(Number(e.target.value))} className="w-full" />
            <div className="flex justify-between"><span>اللمعان الزجاجي (Clearcoat)</span><span>{clearcoat.toFixed(2)}</span></div>
            <input type="range" min={0} max={1} step={0.05} value={clearcoat} onChange={(e) => setClearcoat(Number(e.target.value))} className="w-full" />
          </div>

          <label className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl border border-dashed border-pink-400/40 bg-pink-500/10 cursor-pointer font-bold">
            <Upload className="w-3.5 h-3.5" />
            <span>{customTextureUrl ? 'تم إرفاق صورة خامة ✓' : 'إرفاق صورة Texture مخصصة (اختياري)'}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  const r = new FileReader();
                  r.onload = () => setCustomTextureUrl(r.result as string);
                  r.readAsDataURL(f);
                }
              }}
            />
          </label>

          <button
            onClick={() => {
              onCreateMaterial({
                id: `custom-mat-${Date.now()}`,
                name: name || 'خامة مخصصة',
                finish,
                primaryColor,
                secondaryColor: bevelColor,
                bevelColor,
                sideColor,
                emissiveColor: '#000000',
                emissiveIntensity: 0,
                metalness,
                roughness,
                clearcoat,
                clearcoatRoughness: 0.06,
                reflectionIntensity: 1.5,
                shineStrength: 1,
                opacity: 1,
                transmission: finish === 'Glass' ? 0.8 : 0,
                iridescence: finish === 'Holographic' ? 1 : 0,
                pattern,
                patternScale: 2,
                customTextureUrl,
              });
              onClose();
            }}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-amber-500 text-slate-950 font-black text-sm"
          >
            إضافة الخامة وحفظها وتطبيقها
          </button>
        </div>
      </div>
    </div>
  );
};

/* 6. PROJECTS MANAGER MODAL */
export const ProjectsModal: React.FC<{
  open: boolean;
  onClose: () => void;
  projects: StudioProject[];
  currentProjectId: string;
  onNewProject: () => void;
  onSaveAsNew: (name: string) => void;
  onOpenProject: (id: string) => void;
  onDuplicateProject: (id: string) => void;
  onDeleteProject: (id: string) => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
}> = ({
  open,
  onClose,
  projects,
  currentProjectId,
  onNewProject,
  onSaveAsNew,
  onOpenProject,
  onDuplicateProject,
  onDeleteProject,
  onExportJson,
  onImportJson,
}) => {
  const [newName, setNewName] = useState('');
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl bg-slate-950 border border-white/15 shadow-2xl overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-900 border-b border-white/10 flex items-center justify-between">
          <span className="font-black text-sm text-amber-300">إدارة المشاريع والنسخ الاحتياطي</span>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="اسم مشروع جديد أو نسخة..."
              className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-xs outline-none"
            />
            <button
              onClick={() => {
                onSaveAsNew(newName || `مشروع ${projects.length + 1}`);
                setNewName('');
              }}
              className="px-3 py-2 rounded-xl bg-amber-500 text-slate-950 font-black text-xs flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              حفظ كنسخة
            </button>
            <button
              onClick={() => {
                onNewProject();
                onClose();
              }}
              className="px-3 py-2 rounded-xl bg-white/10 text-xs font-bold flex items-center gap-1 hover:bg-white/20"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              جديد
            </button>
          </div>

          <div className="max-h-60 overflow-y-auto space-y-2">
            {projects.map((pr) => (
              <div
                key={pr.id}
                className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                  pr.id === currentProjectId
                    ? 'bg-amber-500/15 border-amber-400/60'
                    : 'bg-slate-900/70 border-white/10'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-black truncate">{pr.name}</div>
                  <div className="text-[10px] text-slate-400">
                    {pr.layers.length} طبقات • {new Date(pr.updatedAt).toLocaleString('ar-EG')}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => {
                      onOpenProject(pr.id);
                      onClose();
                    }}
                    className="px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-200 text-[11px] font-bold hover:bg-cyan-500/35"
                  >
                    فتح
                  </button>
                  <button
                    onClick={() => onDuplicateProject(pr.id)}
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"
                    title="إنشاء نسخة للمقارنة"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDeleteProject(pr.id)}
                    disabled={projects.length <= 1}
                    className="p-1.5 rounded-lg bg-red-500/15 text-red-400 hover:bg-red-500/30 disabled:opacity-25"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 pt-2 border-t border-white/10">
            <button
              onClick={onExportJson}
              className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <FileCode2 className="w-3.5 h-3.5 text-amber-300" />
              تصدير نسخة JSON للمشروع
            </button>
            <label className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-cyan-300" />
              استيراد مشروع JSON
              <input
                type="file"
                accept=".json"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    onImportJson(f);
                    onClose();
                  }
                }}
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};

/* 7. TOUR, SHORTCUTS & 20 SUGGESTIONS MODAL */
export const TourAndSuggestionsModal: React.FC<{
  open: boolean;
  onClose: () => void;
  shortcuts: ShortcutMap;
  onUpdateShortcuts: (s: ShortcutMap) => void;
}> = ({ open, onClose, shortcuts, onUpdateShortcuts }) => {
  const [tab, setTab] = useState<'tour' | 'suggestions' | 'shortcuts'>('tour');
  const [tourStep, setTourStep] = useState(0);

  if (!open) return null;

  const tourSteps = [
    {
      title: '1. مكتبة القوالب والمشاهد والخامات (العمود الأيمن)',
      desc: 'تصفح 50 قالباً مجسماً و50 مشهداً و50 خامة واقعية و50 خلفية. عند اختيار أي قالب يتم تطبيقه مع النص الخاص به ويمكنك تعديل كل طبقة بحرية.',
    },
    {
      title: '2. مساحة العمل التفاعلية والأزرار السريعة (المنتصف)',
      desc: 'اسحب لتدوير المجسم بالماوس 360°، واستخدم الشريط العائم السريع لتغيير الإضاءة أو زيادة عمق التجسيم أو تشغيل اللمعان المتحرك وإطارات السوشيال ميديا.',
    },
    {
      title: '3. محرر النصوص والخطوط والتجسيم (العمود الأيسر)',
      desc: 'اكتب أي نص عربي أو إنجليزي واختر من 50 خطاً أو ارفع خط TTF/OTF خاص بك، وتحكم في Bevel Segments حتى 10 درجات والإطار الخارجي المجسم والانحناء 3D.',
    },
    {
      title: '4. الشعارات 3D والتصدير الاحترافي 4K',
      desc: 'ارفع شعارك وأزل خلفيته تلقائياً ليصبح مجسماً ثلاثي الأبعاد، ثم صدّر عملك بصيغة PNG مفرغ 4K أو طبقات PSD أو مجسم OBJ أو فيكتور SVG.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-slate-950 border border-white/15 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        <div className="px-5 py-3.5 bg-slate-900 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {[
              { id: 'tour', label: 'جولة تعريفية', icon: Play },
              { id: 'suggestions', label: 'الـ 20 اقتراحاً للبرنامج', icon: Sparkles },
              { id: 'shortcuts', label: 'اختصارات لوحة المفاتيح', icon: Keyboard },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id as typeof tab)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition ${
                    tab === t.id ? 'bg-amber-500 text-slate-950' : 'bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {tab === 'tour' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-500/15 to-cyan-500/10 border border-amber-400/30">
                <div className="text-xs text-amber-300 font-bold mb-1">
                  الخطوة {tourStep + 1} من {tourSteps.length}
                </div>
                <h3 className="text-base font-black text-white mb-2">{tourSteps[tourStep].title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{tourSteps[tourStep].desc}</p>
              </div>
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setTourStep((s) => Math.max(0, s - 1))}
                  disabled={tourStep === 0}
                  className="px-4 py-2 rounded-xl bg-white/10 text-xs font-bold disabled:opacity-30"
                >
                  السابق
                </button>
                <div className="flex gap-1.5">
                  {tourSteps.map((_, idx) => (
                    <span
                      key={idx}
                      className={`w-2.5 h-2.5 rounded-full ${
                        idx === tourStep ? 'bg-amber-400' : 'bg-white/20'
                      }`}
                    />
                  ))}
                </div>
                {tourStep < tourSteps.length - 1 ? (
                  <button
                    onClick={() => setTourStep((s) => s + 1)}
                    className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-black"
                  >
                    التالي
                  </button>
                ) : (
                  <button
                    onClick={onClose}
                    className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 text-xs font-black"
                  >
                    ابدأ التصميم الآن!
                  </button>
                )}
              </div>
            </div>
          )}

          {tab === 'suggestions' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {TWENTY_SUGGESTIONS.map((s) => (
                <div key={s.title} className="p-3 rounded-xl bg-slate-900/80 border border-white/10">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-black text-amber-300">{s.title}</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 shrink-0 font-bold">
                      {s.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">{s.desc}</p>
                </div>
              ))}
            </div>
          )}

          {tab === 'shortcuts' && (
            <div className="space-y-2 text-xs">
              {(
                [
                  ['undo', 'تراجع (Undo)'],
                  ['redo', 'إعادة (Redo)'],
                  ['toggleShine', 'تشغيل/إيقاف اللمعان المتحرك'],
                  ['resetCamera', 'إعادة ضبط الكاميرا'],
                  ['saveProject', 'حفظ المشروع'],
                  ['exportPng', 'فتح نافذة التصدير'],
                ] as const
              ).map(([key, label]) => (
                <div
                  key={key}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900 border border-white/10"
                >
                  <span className="font-bold">{label}</span>
                  <input
                    type="text"
                    value={shortcuts[key]}
                    onChange={(e) => onUpdateShortcuts({ ...shortcuts, [key]: e.target.value })}
                    className="w-28 px-2 py-1 rounded bg-black/50 border border-white/15 font-mono text-center text-amber-300"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
