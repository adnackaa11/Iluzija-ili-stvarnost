import { useState } from 'react';
import { Brain, Fingerprint, Gamepad2, Play, Trophy } from 'lucide-react';

interface FirstGameIntroViewProps {
  onBack?: () => void;
  onStartInvestigation: () => void;
}

const HUMAN_VS_AI_IMAGE = '/src/assets/images/human_vs_ai_face_1796825835725.jpg';

const STEPS = [
  {
    num: '1',
    content: (
      <>
        Pred tobom je pet dokaza. Neki su nastali ljudskom rukom, a neki pomoću umjetne
        inteligencije. Možeš li otkriti ko stoji iza njih?
      </>
    ),
  },
  {
    num: '2',
    content: (
      <>
        Prolaziš kroz 5 nivoa: Tajna poruka, Nepoznati autor, Digitalni umjetnik, Glas iz sjene i
        Posljednji dokaz.
      </>
    ),
  },
  {
    num: '3',
    content: (
      <>
        Na svakom nivou biraš između opcija:{' '}
        <strong className="font-semibold text-white">ČOVJEK</strong> ili{' '}
        <strong className="font-semibold text-white">UMJETNA INTELIGENCIJA</strong>.
      </>
    ),
  },
  {
    num: '4',
    content: (
      <>
        Nakon odgovora saznaješ da li si pogodio, čitaš objašnjenje i zanimljive tragove o
        porijeklu dokaza.
      </>
    ),
  },
  {
    num: '5',
    content: (
      <>
        Svaki tačan odgovor donosi <strong className="font-semibold text-cyan-200">+10 bodova</strong>{' '}
        (ukupno do 50 bodova) — započni istragu i provjeri svoje kritičko opažanje!
      </>
    ),
  },
];

const HEX_BADGE_CLIP = 'polygon(25% 4%, 75% 4%, 98% 50%, 75% 96%, 25% 96%, 2% 50%)';
const HEX_PILL_CLIP =
  'polygon(16px 0, calc(100% - 16px) 0, 100% 50%, calc(100% - 16px) 100%, 16px 100%, 0 50%)';
const HEX_CTA_CLIP =
  'polygon(24px 0, calc(100% - 24px) 0, 100% 50%, calc(100% - 24px) 100%, 24px 100%, 0 50%)';
const OCT_FRAME_CLIP =
  'polygon(22px 0, calc(100% - 22px) 0, 100% 22px, 100% calc(100% - 22px), calc(100% - 22px) 100%, 22px 100%, 0 calc(100% - 22px), 0 22px)';

export function FirstGameIntroView({
  onStartInvestigation,
}: FirstGameIntroViewProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <main className="relative min-h-dvh w-full overflow-hidden bg-[#030412] px-3 sm:px-6 py-4 sm:py-6 flex justify-center">
      {/* Split neon magenta/purple (left) & electric cyan (right) background aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 48% 58% at 15% 42%, rgba(192, 86, 255, 0.24), transparent 72%), radial-gradient(ellipse 50% 60% at 86% 42%, rgba(34, 211, 238, 0.24), transparent 72%), radial-gradient(ellipse 65% 32% at 50% 95%, rgba(139, 92, 246, 0.22), transparent 72%)',
        }}
      />

      {/* Outer illuminated frame matching the mobile/desktop cyber poster */}
      <div className="relative z-10 w-full max-w-[540px] rounded-[24px] p-[1.5px] bg-gradient-to-b from-cyan-400/70 via-violet-500/55 to-cyan-400/70 shadow-[0_0_50px_rgba(56,225,255,0.16),0_0_60px_rgba(192,86,255,0.16)]">
        <div className="relative h-full w-full rounded-[22.5px] bg-[#040514] overflow-hidden px-4 sm:px-7 pt-5 pb-6 flex flex-col items-center">
          {/* Subtle circuit trace lines in bottom corners */}
          <svg
            viewBox="0 0 180 120"
            aria-hidden="true"
            className="pointer-events-none absolute left-0 bottom-0 w-36 h-24 opacity-35"
            fill="none"
          >
            <path d="M0 90 H42 L64 68 H108 M18 112 H72 L94 90 H136" stroke="#8b5cf6" strokeWidth="1.4" />
            <circle cx="108" cy="68" r="2.5" fill="#c084fc" />
            <circle cx="136" cy="90" r="2.5" fill="#38e1ff" />
          </svg>
          <svg
            viewBox="0 0 180 120"
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-0 w-36 h-24 opacity-35 scale-x-[-1]"
            fill="none"
          >
            <path d="M0 90 H42 L64 68 H108 M18 112 H72 L94 90 H136" stroke="#38e1ff" strokeWidth="1.4" />
            <circle cx="108" cy="68" r="2.5" fill="#38e1ff" />
            <circle cx="136" cy="90" r="2.5" fill="#c084fc" />
          </svg>

          {/* Top Navigation Bar: Spacer | Subtitle | Glowing Brain */}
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
              className="w-11 h-10 inline-flex items-center justify-center shrink-0 text-fuchsia-300 pointer-events-none select-none"
            >
              <Brain className="w-8 h-8 drop-shadow-[0_0_12px_rgba(192,86,255,0.75)]" />
            </div>
          </header>

          {/* Hero Split-Face Backdrop behind Title & Crest */}
          <div className="relative w-full mt-1 flex flex-col items-center">
            {/* Hero Title: ČOVJEK ILI MAŠINA? */}
            <div className="relative z-20 text-center">
              <h1
                className="font-display italic font-bold uppercase tracking-[0.04em] leading-[1.02] text-transparent bg-clip-text bg-gradient-to-b from-white via-fuchsia-100 to-fuchsia-400 drop-shadow-[0_0_24px_rgba(192,86,255,0.7)]"
                style={{
                  fontSize: 'clamp(2.15rem, 6.2vw, 3rem)',
                  textWrap: 'balance',
                }}
              >
                ČOVJEK ILI
                <br />
                MAŠINA?
              </h1>

              {/* Chamfered Subtitle Crest: Igra istine i zagonetki */}
              <div className="mt-2 inline-block p-[1.5px] bg-gradient-to-r from-cyan-400 via-indigo-400 to-fuchsia-400 shadow-[0_0_22px_rgba(56,225,255,0.35)]" style={{ clipPath: HEX_PILL_CLIP }}>
                <div
                  className="bg-[#06091e]/92 px-6 py-1.5 text-sm sm:text-base font-medium tracking-wide whitespace-nowrap"
                  style={{ clipPath: HEX_PILL_CLIP }}
                >
                  <span className="text-sky-200">Igra istine</span>{' '}
                  <span className="text-white">i zagonetki</span>
                </div>
              </div>
            </div>

            {/* Center Split-Face Portrait (Human left / Cyber AI right) */}
            <div className="relative -mt-4 w-full max-w-[440px] aspect-[4/3] overflow-hidden select-none pointer-events-none">
              {!imgError ? (
                <img
                  src={HUMAN_VS_AI_IMAGE}
                  alt="Lice podijeljeno na stvarnu ljudsku stranu i digitalnu AI mrežu"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-r from-fuchsia-950/60 via-[#040514] to-cyan-950/60" />
              )}

              {/* Subtle HUD eye-scan targeting brackets */}
              <div aria-hidden="true" className="absolute inset-x-[16%] top-[24%] bottom-[26%] opacity-55">
                <span className="absolute left-0 top-0 w-4 h-4 border-l border-t border-cyan-300/75" />
                <span className="absolute right-0 top-0 w-4 h-4 border-r border-t border-cyan-300/75" />
                <span className="absolute left-0 bottom-0 w-4 h-4 border-l border-b border-fuchsia-300/75" />
                <span className="absolute right-0 bottom-0 w-4 h-4 border-r border-b border-cyan-300/75" />
              </div>

              {/* Seamless obsidian fades */}
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, #040514 0%, rgba(4,5,20,0.08) 18%, rgba(4,5,20,0.05) 68%, #040514 100%), linear-gradient(90deg, #040514 0%, transparent 14%, transparent 86%, #040514 100%)',
                }}
              />
            </div>
          </div>

          {/* "Kako se igra?" Octagonal Instruction Card bridging bottom of portrait */}
          <section aria-label="Kako se igra?" className="relative z-20 w-full -mt-10 sm:-mt-12">
            {/* Bridging Crest Header: [Gamepad] Kako se igra? */}
            <div className="relative z-20 flex justify-center -mb-5">
              <div
                className="p-[1.5px] bg-gradient-to-r from-cyan-400 via-indigo-400 to-fuchsia-400 shadow-[0_0_24px_rgba(56,225,255,0.3)]"
                style={{ clipPath: HEX_PILL_CLIP }}
              >
                <div
                  className="bg-[#06091e] px-6 py-2 inline-flex items-center gap-3"
                  style={{ clipPath: HEX_PILL_CLIP }}
                >
                  <Gamepad2 className="w-6 h-6 text-sky-400 drop-shadow-[0_0_8px_rgba(56,189,248,0.8)] shrink-0" />
                  <h2 className="font-display text-lg sm:text-xl font-bold text-white tracking-wide">
                    Kako se igra?
                  </h2>
                </div>
              </div>
            </div>

            {/* Octagonal Neon Container with 5 Numbered Steps */}
            <div
              className="p-[1.5px] bg-gradient-to-b from-cyan-400/75 via-violet-500/65 to-cyan-400/75 shadow-[0_0_36px_rgba(56,225,255,0.16)]"
              style={{ clipPath: OCT_FRAME_CLIP }}
            >
              <div
                className="bg-[#06081a]/94 backdrop-blur-md px-4 sm:px-6 pt-9 pb-6 space-y-3.5"
                style={{ clipPath: OCT_FRAME_CLIP }}
              >
                {STEPS.map((step) => (
                  <div key={step.num} className="flex items-start gap-3.5">
                    <div className="relative w-8 h-8 shrink-0 inline-flex items-center justify-center mt-0.5">
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-br from-fuchsia-400 via-violet-500 to-cyan-400 p-[1.5px] shadow-[0_0_12px_rgba(192,86,255,0.55)]"
                        style={{ clipPath: HEX_BADGE_CLIP }}
                      >
                        <span
                          className="block w-full h-full bg-[#120b2e]"
                          style={{ clipPath: HEX_BADGE_CLIP }}
                        />
                      </span>
                      <span className="relative z-10 font-mono tabular-nums text-xs sm:text-sm font-bold text-white">
                        {step.num}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm leading-snug text-slate-100 pt-0.5">
                      {step.content}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Bottom Challenge Prompt & Primary Hex CTA */}
          <div className="relative z-20 w-full mt-5 flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-2">
              <Trophy className="w-6 h-6 text-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.65)] shrink-0" />
              <span className="font-display text-base sm:text-lg font-bold text-amber-300">
                Spreman/na za izazov?
              </span>
            </div>
            <p className="mt-0.5 text-xs sm:text-sm text-slate-200">
              Pokreni istragu i provjeri svoje znanje!
            </p>

            {/* Bright Magenta-to-Cyan Hexagonal CTA Button: ZAPOČNI ISTRAGU */}
            <button
              type="button"
              onClick={onStartInvestigation}
              className="group relative mt-4 w-full max-w-[380px] p-[2px] cursor-pointer transition-transform duration-200 hover:scale-[1.02] active:scale-[0.985] focus-neon"
              style={{
                clipPath: HEX_CTA_CLIP,
                background:
                  'linear-gradient(90deg, #f8fafc 0%, #f0abfc 35%, #67e8f9 100%)',
                boxShadow:
                  '0 0 28px rgba(217, 70, 239, 0.45), 0 0 30px rgba(34, 211, 238, 0.35)',
              }}
            >
              <div
                className="w-full py-3.5 px-6 flex items-center justify-center gap-3.5"
                style={{
                  clipPath: HEX_CTA_CLIP,
                  background:
                    'linear-gradient(90deg, #d946ef 0%, #a855f7 42%, #38bdf8 82%, #22d3ee 100%)',
                }}
              >
                <span className="w-8 h-8 rounded-full bg-[#1b0b38]/85 border border-white/40 inline-flex items-center justify-center shrink-0">
                  <Play className="w-4 h-4 text-white fill-white translate-x-[1px]" />
                </span>
                <span className="font-display text-base sm:text-lg font-bold tracking-[0.06em] uppercase text-[#070618]">
                  ZAPOČNI ISTRAGU
                </span>
              </div>
            </button>

            {/* Bottom Fingerprint Emblem */}
            <button
              type="button"
              onClick={onStartInvestigation}
              aria-label="Pokreni istragu"
              className="mt-4 text-fuchsia-400/85 hover:text-cyan-300 transition-colors cursor-pointer"
            >
              <Fingerprint className="w-8 h-8 drop-shadow-[0_0_12px_rgba(192,86,255,0.65)]" />
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
