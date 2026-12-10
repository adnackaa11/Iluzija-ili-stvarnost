import { useEffect, useRef, useState } from 'react';
import {
  Settings,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { UserProfile } from '../types/game';
import { AvatarPortrait } from './AvatarPortrait';
import { BottomDiamondDivider, HexNeonButton } from './NeonEmblems';

interface WelcomeWorldViewProps {
  profile: UserProfile;
  muted: boolean;
  onToggleMute: () => void;
  onEnterWorld: () => void;
  onOpenChapters?: () => void;
  onOpenProfile?: () => void;
}

const WELCOME_MIRROR_IMAGE = '/src/assets/images/welcome_ai_mirror_hero_1796866091991.jpg';

function NeonButterfly({
  side,
  className = '',
}: {
  side: 'left' | 'right';
  className?: string;
}) {
  const isLeft = side === 'left';
  const primary = isLeft ? '#38e1ff' : '#e879f9';
  const secondary = isLeft ? '#818cf8' : '#a855f7';

  return (
    <svg viewBox="0 0 110 96" fill="none" aria-hidden="true" className={className}>
      <defs>
        <filter id={`bfGlow-${side}`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2.6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#bfGlow-${side})`}>
        <path
          d="M55 46 C44 20, 14 8, 10 26 C7 39, 25 50, 52 50 Z"
          fill={primary}
          fillOpacity="0.18"
          stroke={primary}
          strokeWidth="1.6"
        />
        <path
          d="M55 46 C66 20, 96 8, 100 26 C103 39, 85 50, 58 50 Z"
          fill={secondary}
          fillOpacity="0.18"
          stroke={primary}
          strokeWidth="1.6"
        />
        <path
          d="M54 52 C36 52, 18 65, 24 79 C30 89, 48 76, 54 56 Z"
          fill={secondary}
          fillOpacity="0.14"
          stroke={secondary}
          strokeWidth="1.4"
        />
        <path
          d="M56 52 C74 52, 92 65, 86 79 C80 89, 62 76, 56 56 Z"
          fill={primary}
          fillOpacity="0.14"
          stroke={secondary}
          strokeWidth="1.4"
        />
        <path
          d="M51 46 L23 26 M49 48 L22 39 M60 46 L87 26 M61 48 L88 39"
          stroke="#e0f2fe"
          strokeOpacity="0.55"
          strokeWidth="0.9"
        />
        <ellipse cx="55" cy="52" rx="2.1" ry="11" fill="#f8fafc" />
        <path
          d="M54 41 C51 34, 47 31, 44 31 M56 41 C59 34, 63 31, 66 31"
          stroke={primary}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

function FacetedGlassShard({
  className = '',
  tone = 'cyan',
  points = '16,12 90,34 44,90',
  ridge = '16,12 52,44 44,90',
}: {
  className?: string;
  tone?: 'cyan' | 'violet';
  points?: string;
  ridge?: string;
}) {
  const stroke = tone === 'cyan' ? '#67e8f9' : '#e879f9';
  const fill = tone === 'cyan' ? 'rgba(56,225,255,0.12)' : 'rgba(192,86,255,0.12)';

  return (
    <svg viewBox="0 0 100 100" fill="none" aria-hidden="true" className={className}>
      <polygon points={points} fill={fill} stroke={stroke} strokeOpacity="0.78" strokeWidth="1.5" />
      <polyline
        points={ridge}
        stroke="#f8fafc"
        strokeOpacity="0.32"
        strokeWidth="1"
        fill="none"
      />
    </svg>
  );
}

export function WelcomeWorldView({
  profile,
  muted,
  onToggleMute,
  onEnterWorld,
  onOpenChapters,
}: WelcomeWorldViewProps) {
  const [heroError, setHeroError] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  return (
    <main className="relative min-h-dvh w-full overflow-hidden bg-[#030309] flex flex-col justify-between pb-6">
      {/* Split neon cyan (left) & violet (right) atmospheric lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 48% 55% at 12% 44%, rgba(34, 211, 238, 0.2), transparent 72%), radial-gradient(ellipse 48% 55% at 88% 44%, rgba(192, 86, 255, 0.22), transparent 72%), radial-gradient(ellipse 72% 34% at 50% 96%, rgba(88, 28, 135, 0.34), transparent 74%)',
        }}
      />

      {/* Side Glass Shards & Butterflies (desktop/tablet flanks so center reading zone stays uncluttered) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <NeonButterfly
          side="left"
          className="hidden sm:block absolute left-[4%] lg:left-[11%] top-[20%] w-16 h-14 -rotate-12 opacity-85 animate-drift-slow"
        />
        <NeonButterfly
          side="right"
          className="hidden sm:block absolute right-[4%] lg:right-[11%] top-[24%] w-16 h-14 rotate-12 opacity-85 animate-drift-delayed"
        />

        <FacetedGlassShard
          tone="cyan"
          points="14,18 90,34 46,86"
          className="hidden md:block absolute left-[5%] top-[42%] w-14 h-14 animate-drift-delayed opacity-75"
        />
        <FacetedGlassShard
          tone="violet"
          points="86,14 92,72 18,64"
          className="hidden md:block absolute right-[5%] top-[40%] w-14 h-14 animate-drift-slow opacity-75"
        />
        <FacetedGlassShard
          tone="cyan"
          points="16,10 88,52 38,94"
          className="hidden lg:block absolute left-[9%] bottom-[20%] w-16 h-16 animate-drift-slow opacity-70"
        />
        <FacetedGlassShard
          tone="violet"
          points="72,8 92,82 14,56"
          className="hidden lg:block absolute right-[9%] bottom-[22%] w-16 h-16 animate-drift-delayed opacity-70"
        />

        {/* Subtle diamond glints (no circles) */}
        <span className="hidden sm:block absolute left-[18%] top-[18%] w-1.5 h-1.5 rotate-45 bg-cyan-300/80 animate-drift-slow" />
        <span className="hidden sm:block absolute right-[19%] top-[16%] w-1.5 h-1.5 rotate-45 bg-fuchsia-300/80 animate-drift-delayed" />
        <span className="hidden md:block absolute left-[22%] bottom-[28%] w-1.5 h-1.5 rotate-45 bg-cyan-200/70 animate-drift-delayed" />
        <span className="hidden md:block absolute right-[22%] bottom-[26%] w-1.5 h-1.5 rotate-45 bg-violet-200/70 animate-drift-slow" />
      </div>

      {/* Subtle Bottom Chess Floor Anchors */}
      <div aria-hidden="true" className="pointer-events-none">
        <div
          className="absolute inset-x-0 bottom-0 h-24"
          style={{
            background:
              'linear-gradient(180deg, transparent 0%, rgba(56,225,255,0.05) 50%, rgba(192,86,255,0.1) 100%)',
          }}
        />
        <svg
          viewBox="0 0 110 155"
          className="hidden md:block absolute left-8 lg:left-14 bottom-2 w-20 h-28 opacity-75 drop-shadow-[0_0_16px_rgba(56,225,255,0.25)]"
          fill="none"
        >
          <defs>
            <linearGradient id="kingRim" x1="20" y1="10" x2="90" y2="145" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38e1ff" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#818cf8" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#d946ef" stopOpacity="0.7" />
            </linearGradient>
          </defs>
          <path
            d="M55 8 V24 M47 16 H63 M39 28 C37 40, 44 48, 42 64 L32 124 L18 142 H92 L78 124 L68 64 C66 48, 73 40, 71 28 Z"
            fill="#070713"
            stroke="url(#kingRim)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M36 124 H74 M42 64 H68" stroke="url(#kingRim)" strokeWidth="1.2" strokeOpacity="0.7" />
        </svg>

        <svg
          viewBox="0 0 130 90"
          className="hidden md:block absolute right-8 lg:right-14 bottom-2 w-24 h-16 opacity-75 drop-shadow-[0_0_16px_rgba(217,70,239,0.25)]"
          fill="none"
        >
          <defs>
            <linearGradient id="pawnRim" x1="40" y1="20" x2="96" y2="78" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38e1ff" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#e879f9" stopOpacity="0.95" />
            </linearGradient>
          </defs>
          <g transform="rotate(66 68 48)">
            <polygon points="68,8 78,20 68,32 58,20" fill="#070713" stroke="#e879f9" strokeWidth="1.7" />
            <path
              d="M56 32 L50 68 L40 78 H96 L86 68 L80 32 Z"
              fill="#070713"
              stroke="url(#pawnRim)"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
          </g>
        </svg>
      </div>

      {/* TOP BAR: Player Avatar + Username (left, non-button display) & Settings Icon (right) */}
      <header className="relative z-30 w-full max-w-6xl mx-auto px-4 sm:px-8 pt-4 sm:pt-5 flex items-center justify-between gap-4">
        <div className="inline-flex items-center select-none">
          <div className="relative z-10 shrink-0">
            <AvatarPortrait avatar={profile.avatar} size="sm" showRing />
          </div>
          <div
            className="-ml-4 pl-6 pr-5 py-1.5 min-w-[128px] max-w-[200px] sm:max-w-[250px] border border-cyan-400/55 bg-[#070718]/92 shadow-[0_0_20px_rgba(56,225,255,0.2)] text-left"
            style={{
              borderRadius: '0 14px 14px 0',
              backgroundImage:
                'linear-gradient(90deg, rgba(7,14,32,0.92), rgba(17,8,34,0.92))',
            }}
          >
            <span className="block font-display text-sm sm:text-base font-medium text-white truncate">
              {profile.username}
            </span>
          </div>
        </div>

        {/* Settings Icon + Quick Menu */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-label="Postavke"
            title="Postavke"
            className="w-11 h-11 rounded-xl border border-fuchsia-400/70 bg-[#08071a]/90 inline-flex items-center justify-center text-fuchsia-200 hover:text-cyan-200 hover:border-cyan-400 shadow-[0_0_24px_rgba(192,86,255,0.38)] transition-all duration-200 cursor-pointer focus-neon"
          >
            <Settings className="w-5 h-5" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              aria-label="Brze postavke"
              className="absolute right-0 mt-2.5 w-56 border border-cyan-400/40 bg-[#070718]/95 backdrop-blur-md shadow-[0_12px_40px_rgba(0,0,0,0.85),0_0_25px_rgba(56,225,255,0.16)] py-1.5 z-50"
            >
              <button
                type="button"
                role="menuitem"
                onClick={onToggleMute}
                className="w-full px-4 py-2.5 text-left text-xs sm:text-sm text-slate-200 hover:bg-cyan-500/15 hover:text-white flex items-center justify-between gap-2.5 cursor-pointer"
              >
                <span className="inline-flex items-center gap-2.5">
                  {muted ? (
                    <VolumeX className="w-4 h-4 text-slate-400 shrink-0" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-cyan-300 shrink-0" />
                  )}
                  <span>Zvučni efekti</span>
                </span>
                <span className="text-[11px] font-mono text-cyan-300">
                  {muted ? 'Isklj.' : 'Uklj.'}
                </span>
              </button>
              {onOpenChapters && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenChapters();
                  }}
                  className="w-full px-4 py-2.5 text-left text-xs sm:text-sm text-slate-200 hover:bg-cyan-500/15 hover:text-white border-t border-white/10 cursor-pointer"
                >
                  Sve igre i poglavlja
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      {/* CENTRAL CINEMATIC STAGE */}
      <section className="animate-level-reveal relative z-10 w-full max-w-[660px] mx-auto px-4 sm:px-6 flex-1 flex flex-col items-center justify-center">
        {/* Framed Mirror Artwork (Real woman gazing into her neural AI reflection) */}
        <div className="relative w-full max-w-[560px] aspect-[16/9] mt-1 sm:mt-0 overflow-hidden select-none pointer-events-none">
          {!heroError ? (
            <img
              src={WELCOME_MIRROR_IMAGE}
              alt="Žena gleda u napuklo ogledalo sa svojim digitalnim AI odrazom"
              referrerPolicy="no-referrer"
              onError={() => setHeroError(true)}
              className="w-full h-full object-cover object-center opacity-95"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-cyan-950/35 via-[#050512] to-fuchsia-950/35" />
          )}

          {/* Subtle holographic HUD scanner brackets over the mirror side */}
          <div aria-hidden="true" className="absolute right-[10%] top-[12%] bottom-[16%] w-[42%] opacity-60">
            <span className="absolute left-0 top-0 w-3.5 h-3.5 border-l border-t border-cyan-300/80" />
            <span className="absolute right-0 top-0 w-3.5 h-3.5 border-r border-t border-fuchsia-300/80" />
            <span className="absolute left-0 bottom-0 w-3.5 h-3.5 border-l border-b border-cyan-300/80" />
            <span className="absolute right-0 bottom-0 w-3.5 h-3.5 border-r border-b border-fuchsia-300/80" />
          </div>

          {/* Soft obsidian spotlight blend around edges */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(3,3,9,0.55) 0%, rgba(3,3,9,0.02) 18%, rgba(3,3,9,0.08) 72%, #030309 100%), linear-gradient(90deg, #030309 0%, transparent 14%, transparent 86%, #030309 100%)',
            }}
          />
        </div>

        {/* Chamfered Neon Story Card + Bridging CTA */}
        <div className="relative z-20 -mt-5 sm:-mt-6 w-full max-w-[580px]">
          <div
            aria-hidden="true"
            className="absolute left-1/2 -top-3.5 -translate-x-1/2 z-20 inline-flex items-center gap-1.5"
          >
            <span className="w-4 h-[1.5px] bg-cyan-300/80" />
            <svg viewBox="0 0 28 28" className="w-7 h-7 drop-shadow-[0_0_12px_rgba(56,225,255,0.9)]">
              <defs>
                <linearGradient id="crestGrad" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#38e1ff" />
                  <stop offset="100%" stopColor="#e879f9" />
                </linearGradient>
              </defs>
              <polygon
                points="14,2 25,14 14,26 3,14"
                fill="#0b1024"
                stroke="url(#crestGrad)"
                strokeWidth="2"
              />
            </svg>
            <span className="w-4 h-[1.5px] bg-fuchsia-300/80" />
          </div>

          <div
            className="p-[1.5px]"
            style={{
              clipPath:
                'polygon(24px 0, calc(100% - 24px) 0, 100% 24px, 100% calc(100% - 24px), calc(100% - 24px) 100%, 24px 100%, 0 calc(100% - 24px), 0 24px)',
              background:
                'linear-gradient(125deg, #38e1ff 0%, #6366f1 48%, #d946ef 100%)',
              boxShadow: '0 0 42px rgba(56,225,255,0.16), 0 0 48px rgba(192,86,255,0.2)',
            }}
          >
            <div
              className="bg-[#060616]/90 backdrop-blur-md px-5 sm:px-8 pt-7 pb-12 text-center"
              style={{
                clipPath:
                  'polygon(23px 0, calc(100% - 23px) 0, 100% 23px, 100% calc(100% - 23px), calc(100% - 23px) 100%, 23px 100%, 0 calc(100% - 23px), 0 23px)',
              }}
            >
              <div className="space-y-4 text-sm sm:text-[15.5px] leading-relaxed text-slate-200 max-w-lg mx-auto">
                <p className="text-base sm:text-lg font-medium text-white">
                  Dobrodošao u svijet u kojem{' '}
                  <span className="text-fuchsia-300 drop-shadow-[0_0_12px_rgba(232,121,249,0.55)]">
                    ništa nije onako kako izgleda...
                  </span>
                </p>

                <p className="text-slate-200/95">
                  Granica između stvarnosti i iluzije sve je tanja. Umjetna inteligencija može stvarati glasove, lica, slike i razgovore koji djeluju potpuno stvarno. Ali možeš li uvijek prepoznati{' '}
                  <span className="text-cyan-300 font-medium">šta je istina</span>, a šta vješto stvorena{' '}
                  <span className="text-cyan-300 font-medium">obmana?</span>
                </p>

                <div className="flex items-center justify-center gap-3" aria-hidden="true">
                  <span className="h-px w-24 sm:w-32 bg-gradient-to-r from-transparent to-cyan-400/65" />
                  <span className="w-2 h-2 rotate-45 border border-violet-300 bg-[#070716]" />
                  <span className="h-px w-24 sm:w-32 bg-gradient-to-l from-transparent to-fuchsia-400/65" />
                </div>

                <p className="text-slate-200/95">
                  Pred tobom su izazovi koji će testirati tvoje{' '}
                  <span className="text-cyan-300 font-medium">opažanje</span>,{' '}
                  <span className="text-cyan-300 font-medium">logiku</span>,{' '}
                  <span className="text-fuchsia-300 font-medium">intuiciju</span> i sposobnost kritičkog razmišljanja.
                </p>

                <div className="py-1 space-y-0.5 font-medium">
                  <p className="text-fuchsia-300">Ne vjeruj svemu što vidiš.</p>
                  <p className="text-cyan-300">Ne prihvataj sve što čuješ.</p>
                </div>

                <div className="pt-1 space-y-1.5">
                  <p className="font-display italic text-base sm:text-lg text-fuchsia-300 drop-shadow-[0_0_14px_rgba(232,121,249,0.55)]">
                    Možeš li razlikovati iluziju od stvarnosti?
                  </p>
                  <div
                    aria-hidden="true"
                    className="mx-auto w-44 h-px bg-gradient-to-r from-transparent via-fuchsia-400/75 to-transparent"
                  />
                  <p className="text-slate-100 font-medium pt-0.5">Tvoja istraga počinje sada.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Primary Hexagonal Button */}
          <div className="relative z-20 -mt-8 max-w-[430px] mx-auto px-2">
            <HexNeonButton
              variant="primary"
              onClick={onEnterWorld}
              className="hover:scale-[1.018] active:scale-[0.985]"
            >
              <svg
                viewBox="0 0 28 28"
                className="w-6 h-6 sm:w-7 sm:h-7 shrink-0 drop-shadow-[0_0_10px_rgba(56,225,255,0.95)]"
                fill="none"
                aria-hidden="true"
              >
                <polygon
                  points="7,4 24,14 7,24"
                  stroke="#4fe6ff"
                  strokeWidth="2.3"
                  strokeLinejoin="round"
                  fill="rgba(56, 225, 255, 0.12)"
                />
              </svg>
              <span className="font-display text-sm sm:text-lg font-semibold tracking-[0.06em] uppercase text-white">
                Započni prvi izazov
              </span>
            </HexNeonButton>
          </div>
        </div>

        {onOpenChapters && (
          <button
            type="button"
            onClick={onOpenChapters}
            className="mt-4 text-xs sm:text-sm text-cyan-300 hover:text-white underline underline-offset-4 transition-colors cursor-pointer focus-neon"
          >
            Odaberi igru (Sve igre i poglavlja)
          </button>
        )}

        <BottomDiamondDivider className="mt-5" />
      </section>
    </main>
  );
}
