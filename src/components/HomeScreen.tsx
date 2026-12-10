import { useState } from 'react';
import { LogIn, LogOut, Shield, UserPlus, Volume2, VolumeX } from 'lucide-react';
import { HERO_IMAGES } from '../data/chapters';
import type { AppView, UserProfile } from '../types/game';
import { AvatarPortrait } from './AvatarPortrait';
import { BottomDiamondDivider, HexNeonButton, NeonBrainEmblem } from './NeonEmblems';

interface HomeScreenProps {
  profile: UserProfile | null;
  authReady: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onStartGame: () => void;
  onOpenRegister: () => void;
  onOpenLogin: () => void;
  onNavigate: (view: AppView) => void;
  onSignOut: () => void;
}

export function HomeScreen({
  profile,
  authReady,
  muted,
  onToggleMute,
  onStartGame,
  onOpenRegister,
  onOpenLogin,
  onNavigate,
  onSignOut,
}: HomeScreenProps) {
  const [wideError, setWideError] = useState(false);
  const [portraitError, setPortraitError] = useState(false);
  const [mirrorCycle, setMirrorCycle] = useState(0);

  const replayMirrorWhisper = () => {
    setMirrorCycle((c) => c + 1);
  };

  return (
    <main className="relative min-h-dvh w-full overflow-hidden bg-[#030309] flex flex-col justify-between">
      {/* Ambient split cyan/violet atmospheric glow behind artwork */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 46% 52% at 22% 52%, rgba(34, 211, 238, 0.16), transparent 72%), radial-gradient(ellipse 46% 52% at 78% 52%, rgba(192, 86, 255, 0.18), transparent 72%)',
        }}
      />

      {/* Full-bleed responsive AI Mirror Artwork (aspect-locked so mirror inscription aligns with the glass) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
        {/* Desktop / tablet widescreen artwork (16:9 locked) */}
        <div className="hidden md:block relative aspect-video w-[max(100%,calc(100dvh*16/9))] shrink-0">
          {!wideError ? (
            <img
              src={HERO_IMAGES.wide}
              alt="Žena gleda u napuklo ogledalo sa svojim digitalnim odrazom umjetne inteligencije"
              referrerPolicy="no-referrer"
              onError={() => setWideError(true)}
              className="w-full h-full object-fill opacity-95"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-cyan-950/30 via-[#04040e] to-fuchsia-950/35" />
          )}

          {/* Oval mirror glass mask & etched condensation inscription (Desktop) */}
          <div
            key={`wide-mirror-${mirrorCycle}`}
            className="absolute left-[38.6%] top-[19.5%] w-[22.8%] h-[60.5%] rounded-[50%] overflow-hidden flex items-end justify-center pb-[12%]"
            style={{
              transform: 'perspective(720px) rotateY(10deg) rotate(-1.6deg)',
            }}
          >
            {/* Condensation mist halo behind lettering */}
            <div
              className="animate-mirror-frost pointer-events-none absolute inset-x-[6%] bottom-[7%] h-[34%] rounded-[50%] blur-md"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(186, 243, 255, 0.2) 0%, rgba(192, 86, 255, 0.14) 48%, transparent 76%)',
              }}
            />

            {/* Etched glass inscription */}
            <div className="animate-mirror-etch relative px-3 py-2 text-center select-none">
              <p className="mirror-etch-text text-[clamp(0.85rem,1.28vw,1.35rem)] font-semibold tracking-[0.06em] leading-[1.28]">
                Vjeruješ li
                <br />
                svojim očima?
              </p>

              {/* Faint glass crack glint intersecting the letters */}
              <svg
                viewBox="0 0 220 70"
                className="pointer-events-none absolute inset-0 w-full h-full mix-blend-screen opacity-40"
                fill="none"
              >
                <path
                  d="M28 56 L78 39 L126 44 L172 18"
                  stroke="rgba(224,242,254,0.65)"
                  strokeWidth="0.7"
                />
                <path
                  d="M78 39 L94 12"
                  stroke="rgba(240,171,252,0.45)"
                  strokeWidth="0.55"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Mobile / vertical portrait artwork (9:16 locked) */}
        <div className="block md:hidden relative aspect-[9/16] w-[max(100%,calc(100dvh*9/16))] shrink-0">
          {!portraitError ? (
            <img
              src={HERO_IMAGES.portrait}
              alt="Žena gleda u napuklo ogledalo sa svojim digitalnim odrazom umjetne inteligencije"
              referrerPolicy="no-referrer"
              onError={() => setPortraitError(true)}
              className="w-full h-full object-fill opacity-95"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-b from-cyan-950/30 via-[#04040e] to-fuchsia-950/35" />
          )}

          {/* Mirror glass mask & etched condensation inscription (Mobile) */}
          <div
            key={`portrait-mirror-${mirrorCycle}`}
            className="absolute left-[47%] top-[33%] w-[39%] h-[34%] rounded-[50%] overflow-hidden flex items-end justify-center pb-[12%]"
            style={{
              transform: 'perspective(620px) rotateY(-8deg) rotate(1.4deg)',
            }}
          >
            <div
              className="animate-mirror-frost pointer-events-none absolute inset-x-[4%] bottom-[6%] h-[40%] rounded-[50%] blur-md"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(186, 243, 255, 0.22) 0%, rgba(192, 86, 255, 0.15) 48%, transparent 76%)',
              }}
            />

            <div className="animate-mirror-etch relative px-2 py-1.5 text-center select-none">
              <p className="mirror-etch-text text-[13px] xs:text-sm font-semibold tracking-[0.05em] leading-[1.26]">
                Vjeruješ li
                <br />
                svojim očima?
              </p>

              <svg
                viewBox="0 0 180 60"
                className="pointer-events-none absolute inset-0 w-full h-full mix-blend-screen opacity-40"
                fill="none"
              >
                <path
                  d="M22 46 L72 31 L118 36 L154 14"
                  stroke="rgba(224,242,254,0.65)"
                  strokeWidth="0.7"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Seamless obsidian gradient scrims fading top, bottom, and ultra-wide edges into #030309 */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, #030309 0%, rgba(3,3,9,0.94) 14%, rgba(3,3,9,0.34) 28%, rgba(3,3,9,0.02) 48%, rgba(3,3,9,0.08) 65%, rgba(3,3,9,0.86) 83%, #030309 100%)',
          }}
        />
        <div
          className="hidden md:block absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, #030309 0%, rgba(3,3,9,0.28) 12%, transparent 26%, transparent 74%, rgba(3,3,9,0.28) 88%, #030309 100%)',
          }}
        />
      </div>

      {/* Subtle floating crystalline dust motes (compositor-only) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <span className="absolute left-[14%] top-[34%] w-1.5 h-1.5 rounded-full bg-cyan-300/70 blur-[1px] animate-drift-slow" />
        <span className="absolute left-[24%] top-[62%] w-1 h-1 rounded-full bg-cyan-200/80 animate-drift-delayed" />
        <span className="absolute right-[16%] top-[38%] w-1.5 h-1.5 rounded-full bg-fuchsia-300/70 blur-[1px] animate-drift-delayed" />
        <span className="absolute right-[26%] top-[64%] w-1 h-1 rounded-full bg-violet-200/80 animate-drift-slow" />
      </div>

      {/* Subtle top-right sound toggle (keeps poster top completely faithful and clean) */}
      <div className="relative z-20 flex items-center justify-end px-4 sm:px-8 pt-3 sm:pt-4">
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Uključi zvučne efekte' : 'Isključi zvučne efekte'}
          title={muted ? 'Uključi zvuk' : 'Isključi zvuk'}
          className="w-10 h-10 inline-flex items-center justify-center text-slate-400/85 hover:text-cyan-200 transition-colors cursor-pointer focus-neon"
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>

      {/* TOP LOCKUP: Neon Brain + "ILUZIJA IL STVARNOST" + Motto Strip */}
      <header className="relative z-10 flex flex-col items-center text-center px-4 sm:px-8 -mt-4 sm:-mt-6">
        <div className="animate-aura">
          <NeonBrainEmblem className="w-40 h-20 sm:w-52 sm:h-24 lg:w-60 lg:h-28" />
        </div>

        <h1
          className="title-crystal font-display font-bold uppercase tracking-[0.07em] leading-[1.08] mt-0.5 max-w-5xl"
          style={{
            fontSize: 'clamp(1.75rem, 4.7vw, 4.25rem)',
            textWrap: 'balance',
          }}
        >
          Iluzija ili stvarnost
        </h1>

        <div className="mt-2.5 sm:mt-3 flex items-center justify-center gap-3 sm:gap-5 w-full max-w-2xl">
          <span aria-hidden="true" className="h-[1.5px] flex-1 max-w-[110px] sm:max-w-[150px] motto-line-left" />
          <p className="text-[11px] sm:text-xs md:text-[13px] font-medium tracking-[0.26em] sm:tracking-[0.32em] text-slate-200/95 uppercase whitespace-nowrap">
            IGRAJ <span className="text-cyan-300 mx-1 sm:mx-1.5">•</span> RAZMIŠLJAJ{' '}
            <span className="text-fuchsia-300 mx-1 sm:mx-1.5">•</span> OTKLJUČAJ
          </p>
          <span aria-hidden="true" className="h-[1.5px] flex-1 max-w-[110px] sm:max-w-[150px] motto-line-right" />
        </div>
      </header>

      {/* CENTRAL OPEN STAGE — clicking the mirror gently re-condenses the whisper on the glass */}
      <div
        onClick={replayMirrorWhisper}
        role="presentation"
        className="relative z-[5] flex-1 min-h-[38vh] sm:min-h-[42vh] lg:min-h-[45vh]"
      />

      {/* BOTTOM ACTION CLUSTER — Exact hexagonal double-bordered neon buttons matching reference */}
      <section
        aria-label="Glavne akcije"
        className="relative z-10 w-full max-w-[460px] mx-auto px-5 sm:px-6 pb-6 sm:pb-8 flex flex-col items-center gap-3.5"
      >
        <HexNeonButton variant="primary" onClick={onStartGame}>
          <svg
            viewBox="0 0 28 28"
            className="w-7 h-7 sm:w-8 sm:h-8 shrink-0 drop-shadow-[0_0_10px_rgba(56,225,255,0.95)]"
            fill="none"
            aria-hidden="true"
          >
            <polygon
              points="7,4 24,14 7,24"
              stroke="#4fe6ff"
              strokeWidth="2.3"
              strokeLinejoin="round"
              fill="rgba(56, 225, 255, 0.08)"
            />
          </svg>
          <span className="font-display text-xl sm:text-[1.65rem] font-semibold tracking-[0.04em] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
            {profile && profile.completedChapters.length > 0 ? 'Nastavi igru' : 'Započni igru'}
          </span>
        </HexNeonButton>

        {authReady && profile ? (
          <div className="grid grid-cols-2 gap-3 w-full">
            <div
              className="relative flex items-center justify-center gap-2.5 px-4 py-3 border border-cyan-400/50 bg-[#07081a]/88 select-none"
              style={{
                clipPath:
                  'polygon(14px 0, calc(100% - 14px) 0, 100% 50%, calc(100% - 14px) 100%, 14px 100%, 0 50%)',
              }}
            >
              <AvatarPortrait avatar={profile.avatar} size="xs" showRing />
              <span className="font-display text-sm sm:text-[15px] font-medium tracking-[0.03em] text-slate-100 truncate max-w-[115px]">
                {profile.username}
              </span>
            </div>

            <HexNeonButton variant="violet" onClick={onSignOut}>
              <LogOut className="w-4 h-4 text-fuchsia-200 shrink-0" />
              <span className="font-display text-sm sm:text-[15px] font-medium tracking-[0.03em] text-slate-100">
                Odjavi se
              </span>
            </HexNeonButton>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 w-full">
            <HexNeonButton variant="cyan" onClick={onOpenRegister}>
              <UserPlus className="w-4 h-4 text-white shrink-0" />
              <span className="font-display text-sm sm:text-[15px] font-medium tracking-[0.03em] text-slate-100">
                Registruj se
              </span>
            </HexNeonButton>

            <HexNeonButton variant="violet" onClick={onOpenLogin}>
              <LogIn className="w-4 h-4 text-white shrink-0" />
              <span className="font-display text-sm sm:text-[15px] font-medium tracking-[0.03em] text-slate-100">
                Prijavi se
              </span>
            </HexNeonButton>
          </div>
        )}

        {authReady && profile && (
          <div className="pt-1 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs text-slate-400">
            <span className="font-mono tabular-nums text-cyan-300">{profile.totalScore} bodova</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onNavigate('CHAPTERS')}
              className="text-cyan-200 hover:text-white underline underline-offset-4 cursor-pointer focus-neon"
            >
              Sve igre
            </button>
            {profile.role === 'admin' && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => onNavigate('ADMIN')}
                  className="inline-flex items-center gap-1 text-cyan-200 hover:text-white cursor-pointer focus-neon"
                >
                  <Shield className="w-3 h-3" />
                  Admin
                </button>
              </>
            )}
          </div>
        )}

        <BottomDiamondDivider className="pt-1" />
      </section>
    </main>
  );
}
