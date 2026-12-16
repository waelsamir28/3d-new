import React from 'react';

interface Logo3DPreviewProps {
  size?: number;
  interactive?: boolean;
  onClick?: () => void;
  title?: string;
}

export const Logo3DPreview: React.FC<Logo3DPreviewProps> = ({
  size = 44,
  interactive = true,
  onClick,
  title = 'ALGAMMAL 3D Emblem',
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`group relative flex items-center justify-center rounded-xl transition-transform duration-500 ${
        interactive ? 'hover:scale-110 cursor-pointer' : 'cursor-default'
      }`}
      style={{
        width: size,
        height: size,
        perspective: '500px',
      }}
    >
      <div
        className="relative flex items-center justify-center w-full h-full rounded-xl bg-gradient-to-br from-amber-500/20 via-amber-900/20 to-slate-950 border border-amber-400/40 shadow-[0_0_20px_rgba(245,158,11,0.28)] overflow-hidden"
        style={{
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Animated metallic sweep */}
        <div className="pointer-events-none absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-amber-200/35 to-transparent animate-shine-sweep" />

        {/* Back Extrusion Layer */}
        <svg
          viewBox="0 0 64 64"
          className="absolute inset-0 w-full h-full p-1.5 opacity-65"
          style={{ transform: 'translate(2px, 2.5px)' }}
        >
          <path d="M32 10L51 49H41.5L32 28.5L22.5 49H13L32 10Z" fill="#78350f" />
          <path d="M22 41H42L39 48H25L22 41Z" fill="#451a03" />
        </svg>

        {/* Front Beveled 3D Gold Face */}
        <svg
          viewBox="0 0 64 64"
          className="relative w-full h-full p-1.5 drop-shadow-[0_3px_6px_rgba(0,0,0,0.8)] transition-transform duration-500 group-hover:[transform:rotateY(18deg)_rotateX(10deg)]"
        >
          <defs>
            <linearGradient id="algGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="35%" stopColor="#fbbf24" />
              <stop offset="70%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#78350f" />
            </linearGradient>
            <linearGradient id="algBevel" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#fef08a" />
            </linearGradient>
          </defs>
          <path
            d="M32 9L51 48H41.5L32 27.5L22.5 48H13L32 9Z"
            fill="url(#algGold)"
            stroke="url(#algBevel)"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M22 40H42L39 47H25L22 40Z"
            fill="url(#algBevel)"
          />
        </svg>
      </div>
    </button>
  );
};
