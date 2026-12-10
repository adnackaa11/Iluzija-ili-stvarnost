import { HelpCircle, Play, Sparkles } from 'lucide-react';
import { soundFX } from '../utils/sound';

interface PitanjeNaIzvolteIntroViewProps {
  onBack?: () => void;
  onStartGame: () => void;
  onOpenFinalTest?: () => void;
}

const RULES = [
  'Svaki učesnik izvlači nasumično pitanje.',
  'Pitanje mora pročitati i odgovoriti naglas pred ostalim učesnicima.',
  'Za razmišljanje ima 30 sekundi.',
  'Može preskočiti pitanje ako ne želi odgovoriti.',
  'Pitanja se ne ponavljaju dok se ne iskoristi svih 50.',
];

const HEX_BADGE_CLIP = 'polygon(25% 4%, 75% 4%, 98% 50%, 75% 96%, 25% 96%, 2% 50%)';
const HEX_PILL_CLIP =
  'polygon(16px 0, calc(100% - 16px) 0, 100% 50%, calc(100% - 16px) 100%, 16px 100%, 0 50%)';
const HEX_CTA_CLIP =
  'polygon(24px 0, calc(100% - 24px) 0, 100% 50%, calc(100% - 24px) 100%, 24px 100%, 0 50%)';
const OCT_FRAME_CLIP =
  'polygon(22px 0, calc(100% - 22px) 0, 100% 22px, 100% calc(100% - 22px), calc(100% - 22px) 100%, 22px 100%, 0 calc(100% - 22px), 0 22px)';

export function PitanjeNaIzvolteIntroView({
  onStartGame,
  onOpenFinalTest,
}: PitanjeNaIzvolteIntroViewProps) {
  return (
    <main className="relative min-h-dvh w-full overflow-hidden bg-[#030412] px-3 sm:px-6 py-4 sm:py-6 flex justify-center">
      {/* Split neon violet & electric blue atmospheric backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 48% 58% at 15% 42%, rgba(168, 85, 247, 0.25), transparent 72%), radial-gradient(ellipse 50% 60% at 86% 42%, rgba(56, 189, 248, 0.24), transparent 72%), radial-gradient(ellipse 65% 32% at 50% 95%, rgba(139, 92, 246, 0.22), transparent 72%)',
        }}
      />

      <div className="relative z-10 w-full max-w-[580px] rounded-[24px] p-[1.5px] bg-gradient-to-b from-cyan-400/75 via-violet-500/60 to-fuchsia-400/75 shadow-[0_0_50px_rgba(56,225,255,0.16),0_0_60px_rgba(192,86,255,0.18)]">
        <div className="animate-level-reveal relative h-full w-full rounded-[22.5px] bg-[#040514] overflow-hidden px-4 sm:px-7 pt-5 pb-6 flex flex-col items-center justify-between">
          {/* Subtle circuit trace lines in bottom corners */}
          <svg
            viewBox="0 0 180 120"
            aria-hidden="true"
            className="pointer-events-none absolute left-0 bottom-0 w-36 h-24 opacity-35"
            fill="none"
          >
            <path d="M0 90 H42 L64 68 H108 M18 112 H72 L94 90 H136" stroke="#a855f7" strokeWidth="1.4" />
            <circle cx="108" cy="68" r="2.5" fill="#c084fc" />
            <circle cx="136" cy="90" r="2.5" fill="#38e1ff" />
          </svg>
          <svg
            viewBox="0 0 180 120"
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-0 w-36 h-24 opacity-35 scale-x-[-1]"
            fill="none"
          >
            <path d="M0 90 H42 L64 68 H108 M18 112 H72 L94 90 H136" stroke="#38bdf8" strokeWidth="1.4" />
            <circle cx="108" cy="68" r="2.5" fill="#38e1ff" />
            <circle cx="136" cy="90" r="2.5" fill="#e879f9" />
          </svg>

          <div className="w-full flex flex-col items-center">
            {/* Top Bar */}
            <header className="relative z-20 w-full flex items-start justify-between gap-2">
              <div aria-hidden="true" className="w-11 h-10 shrink-0" />

              <div className="text-center pt-0.5">
                <div className="text-[11px] sm:text-xs font-semibold tracking-[0.14em] uppercase text-fuchsia-300 drop-shadow-[0_0_10px_rgba(217,70,239,0.55)]">
                  UMJETNA INTELIGENCIJA
                </div>
                <div className="text-xs sm:text-sm text-slate-200 mt-0.5">
                  Stvarnost ili iluzija?
                </div>
              </div>

              <div
                aria-hidden="true"
                className="w-11 h-10 inline-flex items-center justify-center shrink-0 text-cyan-300 pointer-events-none select-none"
              >
                <Sparkles className="w-6 h-6 drop-shadow-[0_0_12px_rgba(56,225,255,0.75)]" />
              </div>
            </header>

            {/* Title & Subtitle */}
            <div className="relative z-20 text-center mt-4 space-y-2.5">
              <h1
                className="font-display italic font-bold uppercase tracking-[0.04em] leading-[1.06] text-transparent bg-clip-text bg-gradient-to-b from-white via-cyan-100 to-fuchsia-400 drop-shadow-[0_0_24px_rgba(192,86,255,0.7)]"
                style={{
                  fontSize: 'clamp(1.9rem, 5.5vw, 2.75rem)',
                  textWrap: 'balance',
                }}
              >
                PITANJE NA IZVOL&apos;TE
              </h1>

              <p
                className="text-sm sm:text-base text-cyan-100/95 italic max-w-md mx-auto leading-relaxed"
                style={{ textWrap: 'balance' }}
              >
                „Jedno pitanje. Jedan odgovor. Bez unaprijed pripremljenog odgovora.“
              </p>

              <div
                className="mt-2 inline-block p-[1.5px] bg-gradient-to-r from-cyan-400 via-indigo-400 to-fuchsia-400 shadow-[0_0_22px_rgba(56,225,255,0.28)]"
                style={{ clipPath: HEX_PILL_CLIP }}
              >
                <div
                  className="bg-[#06091e]/92 px-5 py-1.5 text-xs sm:text-sm font-medium tracking-wide whitespace-nowrap"
                  style={{ clipPath: HEX_PILL_CLIP }}
                >
                  <span className="text-cyan-200 font-mono tabular-nums">50 pitanja</span>{' '}
                  <span className="text-white">· 30 sekundi za razmišljanje</span>
                </div>
              </div>
            </div>

            {/* Futuristic Mystery Box Crest */}
            <div className="relative z-10 mt-5 mb-2 flex items-center justify-center">
              <div
                aria-hidden="true"
                className="absolute w-36 h-36 rounded-full bg-gradient-to-tr from-fuchsia-500/25 via-indigo-500/20 to-cyan-400/25 blur-xl"
              />
              <svg viewBox="0 0 180 120" className="relative w-44 h-28 drop-shadow-[0_0_22px_rgba(168,85,247,0.45)]" fill="none">
                <defs>
                  <linearGradient id="introBoxGrad" x1="20" y1="10" x2="160" y2="110" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#38e1ff" />
                    <stop offset="50%" stopColor="#8b5cf6" />
                    <stop offset="100%" stopColor="#e879f9" />
                  </linearGradient>
                </defs>
                <polygon
                  points="90,10 156,36 156,84 90,110 24,84 24,36"
                  fill="#080b22"
                  stroke="url(#introBoxGrad)"
                  strokeWidth="2"
                />
                <polygon
                  points="90,18 146,40 146,80 90,102 34,80 34,40"
                  fill="#050716"
                  stroke="rgba(168,85,247,0.45)"
                  strokeWidth="1"
                />
                <path d="M24 36 L90 60 L156 36 M90 60 V110" stroke="url(#introBoxGrad)" strokeWidth="1.5" opacity="0.7" />
                <circle cx="90" cy="54" r="16" fill="#0b0f2c" stroke="#38e1ff" strokeWidth="1.6" />
                <text
                  x="90"
                  y="60"
                  textAnchor="middle"
                  fill="#f0abfc"
                  fontSize="18"
                  fontWeight="700"
                  fontFamily="Cinzel, Georgia, serif"
                >
                  ?
                </text>
              </svg>
            </div>

            {/* Rules Frame */}
            <section aria-label="Pravila igre" className="relative z-20 w-full mt-2">
              <div className="relative z-20 flex justify-center -mb-5">
                <div
                  className="p-[1.5px] bg-gradient-to-r from-cyan-400 via-indigo-400 to-fuchsia-400 shadow-[0_0_24px_rgba(56,225,255,0.3)]"
                  style={{ clipPath: HEX_PILL_CLIP }}
                >
                  <div
                    className="bg-[#06091e] px-6 py-2 inline-flex items-center gap-2.5"
                    style={{ clipPath: HEX_PILL_CLIP }}
                  >
                    <HelpCircle className="w-5 h-5 text-fuchsia-300 shrink-0" />
                    <h2 className="font-display text-base sm:text-lg font-bold text-white tracking-wide whitespace-nowrap">
                      Pravila igre
                    </h2>
                  </div>
                </div>
              </div>

              <div
                className="p-[1.5px] bg-gradient-to-b from-cyan-400/75 via-violet-500/65 to-cyan-400/75 shadow-[0_0_36px_rgba(56,225,255,0.16)]"
                style={{ clipPath: OCT_FRAME_CLIP }}
              >
                <div
                  className="bg-[#06081a]/94 backdrop-blur-md px-4 sm:px-6 pt-9 pb-6 space-y-3"
                  style={{ clipPath: OCT_FRAME_CLIP }}
                >
                  {RULES.map((rule, idx) => (
                    <div key={rule} className="flex items-center gap-3.5">
                      <div className="relative w-8 h-8 shrink-0 inline-flex items-center justify-center">
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-br from-fuchsia-400 via-violet-500 to-cyan-400 p-[1.5px] shadow-[0_0_12px_rgba(192,86,255,0.5)]"
                          style={{ clipPath: HEX_BADGE_CLIP }}
                        >
                          <span
                            className="block w-full h-full bg-[#120b2e]"
                            style={{ clipPath: HEX_BADGE_CLIP }}
                          />
                        </span>
                        <span className="relative z-10 font-mono tabular-nums text-xs sm:text-sm font-bold text-white">
                          {idx + 1}
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm leading-snug text-slate-100">{rule}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* Primary CTA */}
          <div className="relative z-20 w-full mt-6 flex flex-col items-center text-center gap-3">
            <button
              type="button"
              onClick={() => {
                soundFX.levelOpen();
                onStartGame();
              }}
              className="group relative w-full max-w-[390px] p-[2px] cursor-pointer transition-transform duration-200 hover:scale-[1.02] active:scale-[0.985] focus-neon"
              style={{
                clipPath: HEX_CTA_CLIP,
                background: 'linear-gradient(90deg, #f8fafc 0%, #f0abfc 35%, #67e8f9 100%)',
                boxShadow:
                  '0 0 28px rgba(217, 70, 239, 0.42), 0 0 30px rgba(34, 211, 238, 0.35)',
              }}
            >
              <div
                className="w-full py-3.5 px-6 flex items-center justify-center gap-3"
                style={{
                  clipPath: HEX_CTA_CLIP,
                  background:
                    'linear-gradient(90deg, #d946ef 0%, #a855f7 42%, #38bdf8 82%, #22d3ee 100%)',
                }}
              >
                <Play className="w-5 h-5 text-[#070618] fill-[#070618] shrink-0" />
                <span className="font-display text-sm sm:text-base font-bold tracking-[0.06em] uppercase text-[#070618] whitespace-nowrap">
                  ZAPOČNI IGRU
                </span>
              </div>
            </button>

            {onOpenFinalTest && (
              <button
                type="button"
                onClick={() => {
                  soundFX.levelOpen();
                  onOpenFinalTest();
                }}
                className="text-xs sm:text-sm text-cyan-300 hover:text-white underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap focus-neon"
              >
                Posljednji test: Stvarnost ili iluzija
              </button>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
