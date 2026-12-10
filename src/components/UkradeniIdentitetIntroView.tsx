import { useState } from 'react';
import { FolderLock, FolderOpen, ShieldAlert, Trophy } from 'lucide-react';
import { soundFX } from '../utils/sound';

interface UkradeniIdentitetIntroViewProps {
  onBack?: () => void;
  onOpenDossier: () => void;
}

const STOLEN_HERO_IMAGE = '/src/assets/images/stolen_identity_hero_1796904113738.jpg';

const RULES = [
  'Otvori tajni dosje.',
  'Pregledaj profil i sve dokaze.',
  'Pronađi detalje koji se ne podudaraju.',
  'Odgovori na pitanja istražitelja.',
  'Donesi konačnu odluku i riješi slučaj.',
];

const HEX_BADGE_CLIP = 'polygon(25% 4%, 75% 4%, 98% 50%, 75% 96%, 25% 96%, 2% 50%)';
const HEX_PILL_CLIP =
  'polygon(16px 0, calc(100% - 16px) 0, 100% 50%, calc(100% - 16px) 100%, 16px 100%, 0 50%)';
const HEX_CTA_CLIP =
  'polygon(24px 0, calc(100% - 24px) 0, 100% 50%, calc(100% - 24px) 100%, 24px 100%, 0 50%)';
const OCT_FRAME_CLIP =
  'polygon(22px 0, calc(100% - 22px) 0, 100% 22px, 100% calc(100% - 22px), calc(100% - 22px) 100%, 22px 100%, 0 calc(100% - 22px), 0 22px)';

export function UkradeniIdentitetIntroView({
  onOpenDossier,
}: UkradeniIdentitetIntroViewProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <main className="relative min-h-dvh w-full overflow-hidden bg-[#030412] px-3 sm:px-6 py-4 sm:py-6 flex justify-center">
      {/* Split neon violet & electric blue atmospheric backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 48% 58% at 15% 42%, rgba(168, 85, 247, 0.24), transparent 72%), radial-gradient(ellipse 50% 60% at 86% 42%, rgba(56, 189, 248, 0.24), transparent 72%), radial-gradient(ellipse 65% 32% at 50% 95%, rgba(139, 92, 246, 0.22), transparent 72%)',
        }}
      />

      <div className="relative z-10 w-full max-w-[560px] rounded-[24px] p-[1.5px] bg-gradient-to-b from-cyan-400/70 via-violet-500/55 to-fuchsia-400/70 shadow-[0_0_50px_rgba(56,225,255,0.16),0_0_60px_rgba(192,86,255,0.18)]">
        <div className="animate-level-reveal relative h-full w-full rounded-[22.5px] bg-[#040514] overflow-hidden px-4 sm:px-7 pt-5 pb-6 flex flex-col items-center">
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

          {/* Top Navigation Bar */}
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
              <ShieldAlert className="w-7 h-7 drop-shadow-[0_0_12px_rgba(56,225,255,0.75)]" />
            </div>
          </header>

          {/* Title & Hero Dossier Scene */}
          <div className="relative w-full mt-2 flex flex-col items-center">
            <div className="relative z-20 text-center">
              <h1
                className="font-display italic font-bold uppercase tracking-[0.04em] leading-[1.04] text-transparent bg-clip-text bg-gradient-to-b from-white via-cyan-100 to-fuchsia-400 drop-shadow-[0_0_24px_rgba(192,86,255,0.7)]"
                style={{
                  fontSize: 'clamp(2rem, 5.8vw, 2.85rem)',
                  textWrap: 'balance',
                }}
              >
                UKRADENI
                <br />
                IDENTITET
              </h1>

              <div
                className="mt-2 inline-block p-[1.5px] bg-gradient-to-r from-cyan-400 via-indigo-400 to-fuchsia-400 shadow-[0_0_22px_rgba(56,225,255,0.3)]"
                style={{ clipPath: HEX_PILL_CLIP }}
              >
                <div
                  className="bg-[#06091e]/92 px-5 py-1.5 text-xs sm:text-sm font-medium tracking-wide whitespace-nowrap"
                  style={{ clipPath: HEX_PILL_CLIP }}
                >
                  <span className="text-cyan-200">Tajni dosje</span>{' '}
                  <span className="text-white">· Digitalna istraga</span>
                </div>
              </div>
            </div>

            {/* Hero Detective Dossier Artwork */}
            <div className="relative mt-2 w-full max-w-[480px] aspect-[16/9] rounded-xl overflow-hidden select-none pointer-events-none">
              {!imgError ? (
                <img
                  src={STOLEN_HERO_IMAGE}
                  alt="Futuristički detektivski dosje s nepoznatim digitalnim identitetom"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover object-center opacity-95"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-r from-fuchsia-950/60 via-[#040514] to-cyan-950/60 flex items-center justify-center">
                  <FolderLock className="w-12 h-12 text-cyan-300/70" />
                </div>
              )}

              <div
                aria-hidden="true"
                className="animate-scan-beam pointer-events-none absolute inset-x-0 top-0 h-16 z-10"
                style={{
                  background:
                    'linear-gradient(180deg, transparent 0%, rgba(56, 225, 255, 0.22) 65%, rgba(217, 70, 239, 0.3) 95%, transparent 100%)',
                  borderBottom: '1px solid rgba(56, 225, 255, 0.7)',
                }}
              />

              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(4,5,20,0.6) 0%, rgba(4,5,20,0.06) 20%, rgba(4,5,20,0.06) 72%, #040514 100%), linear-gradient(90deg, #040514 0%, transparent 12%, transparent 88%, #040514 100%)',
                }}
              />
            </div>
          </div>

          {/* Story Briefing & Rules Container */}
          <section aria-label="Kako se igra?" className="relative z-20 w-full -mt-6">
            <div className="relative z-20 flex justify-center -mb-5">
              <div
                className="p-[1.5px] bg-gradient-to-r from-cyan-400 via-indigo-400 to-fuchsia-400 shadow-[0_0_24px_rgba(56,225,255,0.3)]"
                style={{ clipPath: HEX_PILL_CLIP }}
              >
                <div
                  className="bg-[#06091e] px-6 py-2 inline-flex items-center gap-2.5"
                  style={{ clipPath: HEX_PILL_CLIP }}
                >
                  <FolderLock className="w-5 h-5 text-fuchsia-300 shrink-0" />
                  <h2 className="font-display text-base sm:text-lg font-bold text-white tracking-wide whitespace-nowrap">
                    Kako se igra?
                  </h2>
                </div>
              </div>
            </div>

            <div
              className="p-[1.5px] bg-gradient-to-b from-cyan-400/75 via-violet-500/65 to-cyan-400/75 shadow-[0_0_36px_rgba(56,225,255,0.16)]"
              style={{ clipPath: OCT_FRAME_CLIP }}
            >
              <div
                className="bg-[#06081a]/94 backdrop-blur-md px-4 sm:px-6 pt-9 pb-6 space-y-4"
                style={{ clipPath: OCT_FRAME_CLIP }}
              >
                <p className="text-xs sm:text-sm leading-relaxed text-cyan-100/95 text-center italic border-b border-white/10 pb-3.5">
                  „Neko se krije iza tuđeg identiteta. Fotografije, poruke i informacije izgledaju
                  uvjerljivo, ali nešto nije kako se čini. Tvoj zadatak je da istražiš digitalne
                  tragove, pronađeš sumnjive detalje i otkriješ šta se zaista dogodilo.“
                </p>

                <div className="space-y-2.5">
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
            </div>
          </section>

          {/* Bottom Challenge Prompt & Primary CTA */}
          <div className="relative z-20 w-full mt-5 flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.65)] shrink-0" />
              <span className="font-display text-sm sm:text-base font-bold text-amber-300">
                Individualna detektivska istraga · Do 30 bodova
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                soundFX.levelOpen();
                onOpenDossier();
              }}
              className="group relative mt-4 w-full max-w-[390px] p-[2px] cursor-pointer transition-transform duration-200 hover:scale-[1.02] active:scale-[0.985] focus-neon"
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
                <FolderOpen className="w-5 h-5 text-[#070618] shrink-0" />
                <span className="font-display text-sm sm:text-base font-bold tracking-[0.06em] uppercase text-[#070618] whitespace-nowrap">
                  OTVORI TAJNI DOSJE
                </span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
