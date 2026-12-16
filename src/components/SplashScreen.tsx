import React, { useEffect, useState } from 'react';
import { Logo3DPreview } from './Logo3DPreview';
import { Sparkles } from 'lucide-react';

interface SplashScreenProps {
  onComplete: () => void;
}

const STEPS = [
  'تهيئة محرك التجسيم WebGL 2.0 & True 3D Bevels...',
  'تحميل مكتبة الـ 50 خامة واقعية (PBR Materials)...',
  'تجهيز الـ 50 خطاً عربياً وعالمياً مع دعم RTL الكامل...',
  'ضبط استوديو الإضاءة الثلاثية وتوهج Bloom...',
  'تفعيل مكتبة الـ 50 قالباً والـ 50 مشهداً جاهزاً...',
  'جاهز للإبداع — Design 3D Studio',
];

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const duration = 2200; // 2.2 seconds smooth counter
    let raf = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (pct < 100) {
        raf = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          setExiting(true);
          setTimeout(onComplete, 420);
        }, 200);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onComplete]);

  const stepIndex = Math.min(STEPS.length - 1, Math.floor((progress / 100) * STEPS.length));

  return (
    <div
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#05070c] text-white transition-all duration-500 ${
        exiting ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Ambient glows */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] rounded-full bg-amber-500/10 blur-[130px]" />
        <div className="absolute top-1/3 left-1/3 w-[320px] h-[320px] rounded-full bg-cyan-500/10 blur-[110px]" />
      </div>

      <div className="relative z-10 flex flex-col items-center max-w-md w-full px-6 text-center">
        <div className="animate-float-slow mb-6">
          <Logo3DPreview size={108} interactive={false} />
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-400/25 text-amber-300 text-xs font-bold mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>ALGAMMAL 3D TEXT &amp; TYPOGRAPHY ENGINE</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-black tracking-tight bg-gradient-to-r from-amber-200 via-amber-400 to-yellow-200 bg-clip-text text-transparent mb-1">
          Design 3D Studio
        </h1>
        <p className="text-sm text-slate-400 mb-8">
          3D TEXT STUDIO – استوديو تجسيم النصوص والشعارات الاحترافي
        </p>

        {/* Counter & Progress Bar */}
        <div className="w-full bg-slate-900/90 border border-white/10 rounded-2xl p-4 shadow-2xl">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-slate-300 font-medium truncate">{STEPS[stepIndex]}</span>
            <span className="font-mono font-black text-base text-amber-400 tabular-nums mr-3">
              {progress}%
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden p-0.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-500 via-yellow-300 to-cyan-400 transition-all duration-75 shadow-[0_0_12px_rgba(245,158,11,0.7)]"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="mt-6 text-[11px] text-slate-500 flex flex-col gap-0.5">
          <span>تطوير وبرمجة: م / وائل الجمال (WAEL ALGAMMAL)</span>
          <span>جميع الحقوق محفوظة | 2026 -2027</span>
        </div>
      </div>
    </div>
  );
};
