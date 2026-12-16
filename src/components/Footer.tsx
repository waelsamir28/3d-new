import React from 'react';
import { Phone, ShieldCheck } from 'lucide-react';

interface FooterProps {
  isActivated: boolean;
  onOpenActivation: () => void;
}

export const Footer: React.FC<FooterProps> = ({ isActivated, onOpenActivation }) => {
  return (
    <footer
      className="h-9 px-4 flex flex-wrap items-center justify-between gap-2 border-t text-[11px] select-none shrink-0"
      style={{
        backgroundColor: 'var(--studio-panel)',
        borderColor: 'var(--studio-border)',
        color: 'var(--studio-muted)',
      }}
    >
      <div className="flex items-center gap-3">
        <span className="font-bold" style={{ color: 'var(--studio-text)' }}>
          جميع الحقوق محفوظة | 2026 -2027
        </span>
        <button
          onClick={onOpenActivation}
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border transition ${
            isActivated
              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
              : 'bg-amber-500/15 border-amber-500/30 text-amber-400 hover:bg-amber-500/25'
          }`}
        >
          <ShieldCheck className="w-3 h-3" />
          {isActivated ? 'نسخة مفعلة رسمياً' : 'نسخة تجريبية - اضغط للتفعيل'}
        </button>
      </div>

      <div className="flex items-center gap-2 font-semibold" style={{ color: 'var(--studio-text)' }}>
        <Phone className="w-3 h-3 text-amber-400" />
        <span>تطوير وبرمجة م / وائل الجمال | 01222355769</span>
      </div>
    </footer>
  );
};
