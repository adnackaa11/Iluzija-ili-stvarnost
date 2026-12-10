import type { ReactNode } from 'react';
import { useId } from 'react';

interface BrainProps {
  className?: string;
}

export function NeonBrainEmblem({ className = 'w-44 h-24 sm:w-52 sm:h-28' }: BrainProps) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 260 130"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`orbitA-${uid}`} x1="15" y1="65" x2="245" y2="65" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38e1ff" stopOpacity="0.95" />
          <stop offset="32%" stopColor="#7dd3fc" stopOpacity="0.35" />
          <stop offset="68%" stopColor="#c084fc" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#d946ef" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id={`orbitB-${uid}`} x1="25" y1="45" x2="235" y2="85" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.2" />
          <stop offset="25%" stopColor="#38e1ff" stopOpacity="0.85" />
          <stop offset="75%" stopColor="#c056ff" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#f0abfc" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id={`brainLeft-${uid}`} x1="88" y1="16" x2="128" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#80f2ff" />
          <stop offset="55%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#3b82f6" />
        </linearGradient>
        <linearGradient id={`brainRight-${uid}`} x1="132" y1="16" x2="172" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f0abfc" />
          <stop offset="55%" stopColor="#c056ff" />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>
        <filter id={`glowCyan-${uid}`} x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="3.4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id={`glowViolet-${uid}`} x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="3.4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Tilted orbital energy rings */}
      <g opacity="0.9">
        <ellipse
          cx="130"
          cy="66"
          rx="106"
          ry="23"
          transform="rotate(-9 130 66)"
          stroke={`url(#orbitA-${uid})`}
          strokeWidth="1.6"
          filter={`url(#glowCyan-${uid})`}
        />
        <ellipse
          cx="130"
          cy="66"
          rx="96"
          ry="17"
          transform="rotate(8 130 66)"
          stroke={`url(#orbitB-${uid})`}
          strokeWidth="1.2"
          opacity="0.72"
        />
        <ellipse
          cx="130"
          cy="67"
          rx="114"
          ry="31"
          transform="rotate(-3 130 67)"
          stroke={`url(#orbitA-${uid})`}
          strokeWidth="0.8"
          strokeDasharray="18 14 42 12"
          opacity="0.5"
        />
        <circle cx="34" cy="79" r="2.6" fill="#baf4ff" filter={`url(#glowCyan-${uid})`} />
        <circle cx="226" cy="52" r="2.6" fill="#f5d0fe" filter={`url(#glowViolet-${uid})`} />
        <circle cx="62" cy="48" r="1.4" fill="#38e1ff" />
        <circle cx="198" cy="84" r="1.4" fill="#e879f9" />
      </g>

      {/* Left hemisphere (Electric Cyan - Logic / AI Circuits) */}
      <g
        stroke={`url(#brainLeft-${uid})`}
        strokeWidth="2.35"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter={`url(#glowCyan-${uid})`}
      >
        <path
          d="M126 19 C117 15, 106 18, 102 27 C93 27, 87 35, 89 44 C81 49, 80 61, 86 68 C80 76, 83 89, 93 93 C94 103, 104 111, 115 109 C120 113, 125 111, 126 105 Z"
          fill="#061224"
          fillOpacity="0.65"
        />
        {/* Inner gyri & subtle neural branches */}
        <path d="M124 31 C114 31, 111 39, 104 41" strokeWidth="1.8" />
        <path d="M124 46 C113 44, 108 54, 98 52 C92 51, 90 57, 94 61" strokeWidth="1.8" />
        <path d="M124 61 C116 61, 113 69, 103 69 C96 69, 92 75, 96 81" strokeWidth="1.8" />
        <path d="M124 77 C115 77, 114 87, 105 89 C100 90, 99 96, 105 98" strokeWidth="1.8" />
        <path d="M124 93 C118 93, 116 99, 112 102" strokeWidth="1.6" />
        <path d="M107 28 C108 33, 112 35, 116 35" strokeWidth="1.5" />
        <path d="M97 40 C100 44, 100 48, 97 50" strokeWidth="1.4" />
        <circle cx="104" cy="41" r="1.8" fill="#cffafe" stroke="none" />
        <circle cx="103" cy="69" r="1.8" fill="#cffafe" stroke="none" />
        <circle cx="105" cy="89" r="1.7" fill="#cffafe" stroke="none" />
      </g>

      {/* Right hemisphere (Neon Violet - Perception / Illusion) */}
      <g
        stroke={`url(#brainRight-${uid})`}
        strokeWidth="2.35"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter={`url(#glowViolet-${uid})`}
      >
        <path
          d="M134 19 C143 15, 154 18, 158 27 C167 27, 173 35, 171 44 C179 49, 180 61, 174 68 C180 76, 177 89, 167 93 C166 103, 156 111, 145 109 C140 113, 135 111, 134 105 Z"
          fill="#160726"
          fillOpacity="0.65"
        />
        <path d="M136 31 C146 31, 149 39, 156 41" strokeWidth="1.8" />
        <path d="M136 46 C147 44, 152 54, 162 52 C168 51, 170 57, 166 61" strokeWidth="1.8" />
        <path d="M136 61 C144 61, 147 69, 157 69 C164 69, 168 75, 164 81" strokeWidth="1.8" />
        <path d="M136 77 C145 77, 146 87, 155 89 C160 90, 161 96, 155 98" strokeWidth="1.8" />
        <path d="M136 93 C142 93, 144 99, 148 102" strokeWidth="1.6" />
        <path d="M153 28 C152 33, 148 35, 144 35" strokeWidth="1.5" />
        <path d="M163 40 C160 44, 160 48, 163 50" strokeWidth="1.4" />
        <circle cx="156" cy="41" r="1.8" fill="#fae8ff" stroke="none" />
        <circle cx="157" cy="69" r="1.8" fill="#fae8ff" stroke="none" />
        <circle cx="155" cy="89" r="1.7" fill="#fae8ff" stroke="none" />
      </g>

      {/* Luminous central synaptic axis */}
      <line x1="130" y1="21" x2="130" y2="108" stroke="#e0e7ff" strokeWidth="1.1" strokeOpacity="0.55" />
    </svg>
  );
}

interface HexNeonButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'cyan' | 'violet';
  className?: string;
  disabled?: boolean;
  type?: 'button' | 'submit';
  ariaLabel?: string;
}

export function HexNeonButton({
  children,
  onClick,
  variant = 'primary',
  className = '',
  disabled = false,
  type = 'button',
  ariaLabel,
}: HexNeonButtonProps) {
  const uid = useId().replace(/:/g, '');
  const isPrimary = variant === 'primary';

  const stops =
    variant === 'primary'
      ? { c1: '#38e1ff', c2: '#7dd3fc', c3: '#a855f7', c4: '#e879f9' }
      : variant === 'cyan'
        ? { c1: '#38e1ff', c2: '#38bdf8', c3: '#818cf8', c4: '#a78bfa' }
        : { c1: '#8b5cf6', c2: '#a855f7', c3: '#d946ef', c4: '#f0abfc' };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={`group relative inline-flex items-center justify-center select-none cursor-pointer focus-neon transition-transform duration-200 ease-out hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed ${
        isPrimary ? 'h-[66px] sm:h-[74px] w-full' : 'h-[50px] sm:h-[54px] w-full'
      } ${className}`}
    >
      {/* Crisp scalable hexagonal double border */}
      {isPrimary ? (
        <svg
          viewBox="0 0 460 88"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`hexStroke-${uid}`} x1="0" y1="44" x2="460" y2="44" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={stops.c1} />
              <stop offset="35%" stopColor={stops.c2} />
              <stop offset="65%" stopColor={stops.c3} />
              <stop offset="100%" stopColor={stops.c4} />
            </linearGradient>
            <linearGradient id={`hexFill-${uid}`} x1="0" y1="0" x2="460" y2="88" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#051326" stopOpacity="0.88" />
              <stop offset="50%" stopColor="#070714" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#1b0729" stopOpacity="0.88" />
            </linearGradient>
            <filter id={`hexGlow-${uid}`} x="-12%" y="-40%" width="124%" height="180%">
              <feGaussianBlur stdDeviation="4.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Outer extending hairline flares */}
          <line x1="-18" y1="44" x2="18" y2="44" stroke={stops.c1} strokeWidth="1.4" opacity="0.7" />
          <line x1="442" y1="44" x2="478" y2="44" stroke={stops.c4} strokeWidth="1.4" opacity="0.7" />

          {/* Outer glowing hexagonal frame */}
          <polygon
            points="18,44 50,11 410,11 442,44 410,77 50,77"
            fill={`url(#hexFill-${uid})`}
            stroke={`url(#hexStroke-${uid})`}
            strokeWidth="2.4"
            filter={`url(#hexGlow-${uid})`}
            className="transition-opacity duration-200 group-hover:opacity-100 opacity-95"
          />

          {/* Inner nested chamfered border */}
          <polygon
            points="29,44 56,17 404,17 431,44 404,71 56,71"
            fill="none"
            stroke={`url(#hexStroke-${uid})`}
            strokeWidth="1"
            strokeOpacity="0.58"
          />

          {/* Top & bottom diamond crests */}
          <polygon points="230,4 236,11 230,18 224,11" fill="#070818" stroke={`url(#hexStroke-${uid})`} strokeWidth="1.4" />
          <polygon points="230,70 236,77 230,84 224,77" fill="#070818" stroke={`url(#hexStroke-${uid})`} strokeWidth="1.4" />
        </svg>
      ) : (
        <svg
          viewBox="0 0 220 60"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`hexSec-${uid}`} x1="0" y1="30" x2="220" y2="30" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={stops.c1} />
              <stop offset="50%" stopColor={stops.c2} />
              <stop offset="100%" stopColor={stops.c4} />
            </linearGradient>
            <filter id={`hexSecGlow-${uid}`} x="-12%" y="-35%" width="124%" height="170%">
              <feGaussianBlur stdDeviation="2.6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <polygon
            points="6,30 24,7 196,7 214,30 196,53 24,53"
            fill="#060715"
            fillOpacity="0.86"
            stroke={`url(#hexSec-${uid})`}
            strokeWidth="1.7"
            filter={`url(#hexSecGlow-${uid})`}
          />
          <polygon
            points="13,30 28,12 192,12 207,30 192,48 28,48"
            fill="none"
            stroke={`url(#hexSec-${uid})`}
            strokeWidth="0.7"
            strokeOpacity="0.42"
          />
        </svg>
      )}

      {/* Subtle hover shimmer layer */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-10 inset-y-2 rounded-full opacity-0 transition-opacity duration-200 group-hover:opacity-100 blur-xl ${
          variant === 'violet'
            ? 'bg-fuchsia-500/20'
            : variant === 'cyan'
              ? 'bg-cyan-400/20'
              : 'bg-gradient-to-r from-cyan-400/25 via-indigo-400/15 to-fuchsia-500/25'
        }`}
      />

      <span className="relative z-10 inline-flex items-center justify-center gap-3 px-6 whitespace-nowrap shrink-0">
        {children}
      </span>
    </button>
  );
}

export function BottomDiamondDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 w-full max-w-xs mx-auto ${className}`} aria-hidden="true">
      <span className="h-px flex-1 bottom-line-left" />
      <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0 drop-shadow-[0_0_8px_rgba(192,86,255,0.85)]">
        <defs>
          <linearGradient id="diamondGrad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38e1ff" />
            <stop offset="100%" stopColor="#e879f9" />
          </linearGradient>
        </defs>
        <polygon points="12,2 22,12 12,22 2,12" fill="#050614" stroke="url(#diamondGrad)" strokeWidth="2.2" />
      </svg>
      <span className="h-px flex-1 bottom-line-right" />
    </div>
  );
}

export function VoiceWaveformVisualizer({ mode }: { mode: 'synthetic' | 'human' }) {
  // Deterministic bars comparing flat-cutoff synthetic audio vs natural dynamic human speech
  const syntheticBars = [
    22, 48, 52, 50, 49, 2, 2, 51, 53, 50, 48, 52, 2, 2, 50, 51, 52, 49, 2, 2, 51, 50, 52, 49, 50, 2, 2, 52, 51, 48, 50, 18,
  ];
  const humanBars = [
    10, 14, 28, 62, 44, 78, 36, 18, 12, 9, 24, 54, 86, 48, 30, 14, 19, 11, 35, 70, 52, 26, 64, 90, 41, 22, 16, 13, 38, 25, 14, 9,
  ];
  const bars = mode === 'synthetic' ? syntheticBars : humanBars;

  return (
    <div className="border border-white/10 bg-[#050612] p-4">
      <div className="flex items-center justify-between text-xs text-slate-400 font-mono tabular-nums mb-3">
        <span>{mode === 'synthetic' ? 'UZORAK A · 00:24' : 'UZORAK B · 00:19'}</span>
        <span className={mode === 'synthetic' ? 'text-fuchsia-300' : 'text-cyan-300'}>
          {mode === 'synthetic' ? 'REZ: 16.0 kHz · TIŠINA: 0.0 dB' : 'PUN RASPON: 20.4 kHz · ŠUM: -48 dB'}
        </span>
      </div>
      <div className="h-20 flex items-center justify-between gap-1 px-1" aria-label="Vizuelni prikaz zvučnog talasa">
        {bars.map((val, idx) => (
          <div
            key={idx}
            className={`flex-1 rounded-xs transition-all duration-200 ${
              mode === 'synthetic'
                ? val <= 4
                  ? 'bg-slate-700/40'
                  : 'bg-gradient-to-t from-violet-600/80 via-fuchsia-400/90 to-cyan-300/75'
                : 'bg-gradient-to-t from-cyan-600/80 via-cyan-300/90 to-violet-300/80'
            }`}
            style={{ height: `${Math.max(4, val)}%` }}
          />
        ))}
      </div>
    </div>
  );
}
