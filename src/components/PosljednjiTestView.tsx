import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Home,
  Loader2,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { fetchCurrentFinalPoll, submitFinalPollVote } from '../services/apiService';
import type { FinalPollChoice } from '../types/game';
import { soundFX } from '../utils/sound';

interface PosljednjiTestViewProps {
  onBackToQuestions: () => void;
  onReplayQuestionGame: () => void;
  onGoHome: () => void;
}

type TestStep = 1 | 2 | 3;

const POLL_OPTIONS: {
  id: FinalPollChoice;
  label: string;
  reflection: string;
  accentText: string;
  borderActive: string;
}[] = [
  {
    id: 'friend',
    label: 'AI je više prijatelj.',
    reflection:
      'Tehnologija može pomoći, ubrzati učenje i otvoriti nove horizonte — sve dok mi biramo kada joj vjerujemo.',
    accentText: 'text-cyan-200',
    borderActive: 'border-cyan-400 bg-cyan-950/35',
  },
  {
    id: 'threat',
    label: 'AI je više prijetnja.',
    reflection:
      'Oprez je ključan tamo gdje se granica između stvarnosti i digitalne iluzije lako zamagli.',
    accentText: 'text-fuchsia-200',
    borderActive: 'border-fuchsia-400 bg-fuchsia-950/35',
  },
  {
    id: 'depends',
    label: 'Zavisi kako ga koristimo.',
    reflection:
      'Alat sam po sebi nema namjeru — kritičko razmišljanje i odgovornost uvijek ostaju u ljudskim rukama.',
    accentText: 'text-violet-200',
    borderActive: 'border-violet-400 bg-violet-950/35',
  },
];

const HEX_BADGE_CLIP = 'polygon(25% 4%, 75% 4%, 98% 50%, 75% 96%, 25% 96%, 2% 50%)';
const HEX_PILL_CLIP =
  'polygon(16px 0, calc(100% - 16px) 0, 100% 50%, calc(100% - 16px) 100%, 16px 100%, 0 50%)';
const OCT_CARD_CLIP =
  'polygon(22px 0, calc(100% - 22px) 0, 100% 22px, 100% calc(100% - 22px), calc(100% - 22px) 100%, 22px 100%, 0 calc(100% - 22px), 0 22px)';

export function PosljednjiTestView({
  onBackToQuestions,
  onReplayQuestionGame,
  onGoHome,
}: PosljednjiTestViewProps) {
  const [step, setStep] = useState<TestStep>(1);
  const [myChoice, setMyChoice] = useState<FinalPollChoice | null>(null);
  const [loadingChoice, setLoadingChoice] = useState(false);
  const [submittingVote, setSubmittingVote] = useState(false);
  const [voteError, setVoteError] = useState<string | null>(null);

  const loadMyChoice = useCallback(async () => {
    setLoadingChoice(true);
    try {
      const data = await fetchCurrentFinalPoll();
      if (data.myChoice) {
        setMyChoice(data.myChoice);
      }
      setVoteError(null);
    } catch {
      // Allow local/fresh personal choice if initial read fails
    } finally {
      setLoadingChoice(false);
    }
  }, []);

  useEffect(() => {
    if (step !== 2) return;
    void loadMyChoice();
  }, [step, loadMyChoice]);

  const handleVote = async (choice: FinalPollChoice) => {
    if (submittingVote) return;
    setSubmittingVote(true);
    setVoteError(null);
    try {
      const updated = await submitFinalPollVote(choice);
      soundFX.scan();
      setMyChoice(updated.myChoice ?? choice);
    } catch (err) {
      setVoteError(err instanceof Error ? err.message : 'Spremanje izbora nije uspjelo.');
    } finally {
      setSubmittingVote(false);
    }
  };

  const goToStep = (nextStep: TestStep) => {
    soundFX.levelOpen();
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectedOption = POLL_OPTIONS.find((opt) => opt.id === myChoice) ?? null;

  return (
    <main className="relative min-h-dvh w-full overflow-hidden bg-[#030412] px-3 sm:px-6 py-4 sm:py-6 flex justify-center">
      {/* Dark futuristic violet & cyan atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 46% 58% at 14% 44%, rgba(168, 85, 247, 0.25), transparent 72%), radial-gradient(ellipse 48% 60% at 86% 42%, rgba(56, 189, 248, 0.24), transparent 72%)',
        }}
      />

      <div className="relative z-10 w-full max-w-[720px] rounded-[24px] p-[1.5px] bg-gradient-to-b from-cyan-400/75 via-violet-500/60 to-fuchsia-400/75 shadow-[0_0_46px_rgba(56,225,255,0.16),0_0_54px_rgba(192,86,255,0.18)]">
        <div className="relative h-full w-full rounded-[22.5px] bg-[#040514] overflow-hidden px-3.5 sm:px-6 pt-4 pb-6 flex flex-col justify-between">
          {/* Bottom Circuit Decoration */}
          <svg
            viewBox="0 0 420 56"
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-14 opacity-35"
            fill="none"
          >
            <path d="M0 36 H54 L72 18 H130 M420 36 H366 L348 18 H290" stroke="#38bdf8" strokeWidth="1.3" />
            <path d="M18 50 H96 L112 34 H172 M402 50 H324 L308 34 H248" stroke="#a855f7" strokeWidth="1.1" />
            <circle cx="130" cy="18" r="2.5" fill="#38e1ff" />
            <circle cx="290" cy="18" r="2.5" fill="#e879f9" />
          </svg>

          <div>
            {/* TOP HUD BAR */}
            <header className="relative z-20 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  soundFX.click();
                  onBackToQuestions();
                }}
                style={{ clipPath: HEX_PILL_CLIP }}
                className="px-3.5 py-1.5 text-xs font-medium text-slate-200 border border-white/15 bg-[#070a1f] hover:border-cyan-400/60 transition-colors cursor-pointer whitespace-nowrap focus-neon"
              >
                Nazad na pitanja
              </button>

              <div
                className="p-[1.5px] bg-gradient-to-r from-cyan-400 via-sky-400 to-fuchsia-400 shadow-[0_0_20px_rgba(56,225,255,0.28)]"
                style={{ clipPath: HEX_PILL_CLIP }}
              >
                <div
                  className="bg-[#06091e] px-4 py-1.5 font-mono tabular-nums text-xs sm:text-sm font-bold text-white whitespace-nowrap"
                  style={{ clipPath: HEX_PILL_CLIP }}
                >
                  Korak {step} / 3
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundFX.click();
                  onGoHome();
                }}
                aria-label="Početna stranica"
                title="Početna"
                className="group relative w-11 h-10 inline-flex items-center justify-center shrink-0 cursor-pointer focus-neon"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-br from-cyan-400 via-indigo-400 to-fuchsia-400 p-[1.5px] transition-transform group-hover:scale-105"
                  style={{ clipPath: HEX_BADGE_CLIP }}
                >
                  <span className="block w-full h-full bg-[#090c24]" style={{ clipPath: HEX_BADGE_CLIP }} />
                </span>
                <Home className="relative z-10 w-4 h-4 text-white" />
              </button>
            </header>

            {/* 3-Step Indicator */}
            <nav aria-label="Koraci završnog testa" className="relative z-20 mt-4 grid grid-cols-3 gap-2">
              {[
                { num: 1 as TestStep, title: '1. Ogledalo istine' },
                { num: 2 as TestStep, title: '2. Posljednji izbor' },
                { num: 3 as TestStep, title: '3. Poruka iz budućnosti' },
              ].map((item) => {
                const active = step === item.num;
                const done = step > item.num;
                return (
                  <button
                    key={item.num}
                    type="button"
                    onClick={() => goToStep(item.num)}
                    className={`px-2 py-2 rounded-xl border text-[11px] sm:text-xs font-medium transition-colors text-center cursor-pointer truncate focus-neon ${
                      active
                        ? 'border-cyan-400 bg-gradient-to-r from-cyan-500/20 to-fuchsia-500/20 text-white shadow-[0_0_16px_rgba(56,225,255,0.22)]'
                        : done
                          ? 'border-emerald-400/50 bg-emerald-950/20 text-emerald-200'
                          : 'border-white/10 bg-[#070a1d] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {item.title}
                  </button>
                );
              })}
            </nav>

            {/* Main Event Title */}
            <div className="relative z-20 mt-4 text-center">
              <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-fuchsia-300">
                Završni dio igre
              </div>
              <h1
                className="font-display text-lg sm:text-2xl font-bold uppercase tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-cyan-200 via-white to-fuchsia-300 mt-1"
                style={{ textWrap: 'balance' }}
              >
                POSLJEDNJI TEST: STVARNOST ILI ILUZIJA
              </h1>
            </div>

            {/* ===============================================================
                STEP 1: 1. OGLEDALO ISTINE
               =============================================================== */}
            {step === 1 && (
              <section key="step1" className="animate-level-reveal relative z-10 mt-5 space-y-6">
                <div
                  className="p-[1.5px] bg-gradient-to-br from-cyan-400 via-violet-500 to-fuchsia-400 shadow-[0_0_40px_rgba(56,225,255,0.2)]"
                  style={{ clipPath: OCT_CARD_CLIP }}
                >
                  <div
                    className="relative bg-[#06091e]/95 px-5 sm:px-8 py-8 text-center space-y-5 overflow-hidden"
                    style={{ clipPath: OCT_CARD_CLIP }}
                  >
                    <div
                      aria-hidden="true"
                      className="animate-scan-beam pointer-events-none absolute inset-x-0 top-0 h-16 z-10"
                      style={{
                        background:
                          'linear-gradient(180deg, transparent 0%, rgba(56, 225, 255, 0.2) 65%, rgba(217, 70, 239, 0.25) 95%, transparent 100%)',
                        borderBottom: '1px solid rgba(56, 225, 255, 0.6)',
                      }}
                    />

                    {/* Digital Mirror Visual */}
                    <div className="relative mx-auto w-44 h-56 sm:w-48 sm:h-60 flex items-center justify-center">
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 rounded-[50%] bg-gradient-to-b from-cyan-400/25 via-violet-500/20 to-fuchsia-500/25 blur-xl animate-aura"
                      />
                      <svg viewBox="0 0 180 230" className="relative w-full h-full drop-shadow-[0_0_24px_rgba(56,225,255,0.4)]" fill="none">
                        <defs>
                          <linearGradient id="digitalMirrorRim" x1="20" y1="10" x2="160" y2="220" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stopColor="#38e1ff" />
                            <stop offset="50%" stopColor="#8b5cf6" />
                            <stop offset="100%" stopColor="#e879f9" />
                          </linearGradient>
                          <radialGradient id="digitalMirrorGlass" cx="50%" cy="42%" r="60%">
                            <stop offset="0%" stopColor="#172554" stopOpacity="0.85" />
                            <stop offset="65%" stopColor="#090d28" stopOpacity="0.95" />
                            <stop offset="100%" stopColor="#040514" stopOpacity="1" />
                          </radialGradient>
                        </defs>
                        <ellipse cx="90" cy="115" rx="72" ry="102" fill="url(#digitalMirrorGlass)" stroke="url(#digitalMirrorRim)" strokeWidth="2.5" />
                        <ellipse cx="90" cy="115" rx="62" ry="91" stroke="#38e1ff" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="4 4" />
                        <path d="M38 158 L78 124 L112 132 L144 82" stroke="#bae6fd" strokeOpacity="0.55" strokeWidth="1.2" />
                        <path d="M78 124 L94 58" stroke="#f0abfc" strokeOpacity="0.5" strokeWidth="1" />
                        <circle cx="90" cy="96" r="20" stroke="#38e1ff" strokeOpacity="0.6" strokeWidth="1.4" />
                        <circle cx="90" cy="96" r="7" fill="#38e1ff" fillOpacity="0.5" />
                      </svg>
                    </div>

                    <div className="space-y-3">
                      <div className="text-xs font-mono uppercase tracking-[0.2em] text-cyan-300">
                        1. Ogledalo istine
                      </div>
                      <h2
                        className="font-sans text-xl sm:text-2xl font-bold text-white leading-snug max-w-lg mx-auto"
                        style={{ textWrap: 'balance' }}
                      >
                        „Koliko puta si danas povjerovao nečemu što možda nije bilo stvarno?“
                      </h2>
                      <p className="text-xs sm:text-sm text-fuchsia-200/90 max-w-md mx-auto">
                        Učesnici razmišljaju i odgovaraju naglas pred grupom.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    style={{ clipPath: HEX_PILL_CLIP }}
                    className="w-full sm:w-auto min-w-[240px] inline-flex items-center justify-center gap-2.5 px-8 py-3.5 text-sm sm:text-base font-display font-bold uppercase tracking-wider text-[#050614] bg-gradient-to-r from-cyan-300 via-sky-300 to-fuchsia-300 hover:brightness-110 transition-all shadow-[0_0_24px_rgba(56,225,255,0.35)] cursor-pointer whitespace-nowrap focus-neon"
                  >
                    NASTAVI
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </section>
            )}

            {/* ===============================================================
                STEP 2: 2. POSLJEDNJI IZBOR (INDIVIDUAL PERSONAL VOTE)
               =============================================================== */}
            {step === 2 && (
              <section key="step2" className="animate-level-reveal relative z-10 mt-5 space-y-5">
                {/* Question Card */}
                <div
                  className="p-[1.5px] bg-gradient-to-r from-fuchsia-400 via-indigo-400 to-cyan-400 shadow-[0_0_28px_rgba(56,225,255,0.18)]"
                  style={{ clipPath: OCT_CARD_CLIP }}
                >
                  <div
                    className="bg-[#06091e] px-5 py-6 text-center space-y-2"
                    style={{ clipPath: OCT_CARD_CLIP }}
                  >
                    <div className="text-xs font-mono uppercase tracking-[0.18em] text-cyan-300">
                      2. Posljednji izbor
                    </div>
                    <h2
                      className="font-display text-xl sm:text-2xl font-bold text-white"
                      style={{ textWrap: 'balance' }}
                    >
                      „Kako ti vidiš umjetnu inteligenciju?“
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto">
                      {myChoice
                        ? 'Tvoj lični odgovor je sačuvan.'
                        : 'Svaki učesnik glasa za sebe. Odaberi odgovor koji najbolje opisuje tvoj lični stav.'}
                    </p>
                  </div>
                </div>

                {voteError && (
                  <div
                    role="alert"
                    className="p-3 rounded-xl border border-rose-400/50 bg-rose-950/30 text-xs sm:text-sm text-rose-200 text-center"
                  >
                    {voteError}
                  </div>
                )}

                {loadingChoice && !myChoice ? (
                  <div className="py-10 flex items-center justify-center gap-2 text-sm text-slate-300">
                    <Loader2 className="w-5 h-5 animate-spin text-cyan-300" />
                    Učitavanje...
                  </div>
                ) : (
                  <div className="space-y-3">
                    {POLL_OPTIONS.map((opt) => {
                      const isSelected = myChoice === opt.id;

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={submittingVote}
                          onClick={() => void handleVote(opt.id)}
                          className={`w-full text-left p-4 sm:p-5 rounded-xl border transition-all duration-200 flex items-center justify-between gap-3 cursor-pointer focus-neon ${
                            isSelected
                              ? `${opt.borderActive} shadow-[0_0_24px_rgba(56,225,255,0.22)]`
                              : 'border-violet-400/40 bg-[#080b22] hover:border-cyan-400/80 hover:bg-[#0c1333]'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {isSelected ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
                            ) : (
                              <span
                                aria-hidden="true"
                                className="w-4 h-4 rounded-full border border-violet-300/60 shrink-0"
                              />
                            )}
                            <span className={`text-sm sm:text-base font-semibold ${isSelected ? 'text-white' : 'text-slate-100'}`}>
                              {opt.label}
                            </span>
                          </div>

                          {isSelected && (
                            <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-300 whitespace-nowrap shrink-0">
                              Tvoj izbor
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                {selectedOption && (
                  <div className="animate-level-reveal rounded-xl border border-cyan-400/35 bg-[#070b22] p-4 sm:p-5 text-center space-y-1.5">
                    <div className={`text-xs font-mono uppercase tracking-[0.16em] ${selectedOption.accentText}`}>
                      Lični odraz zabilježen
                    </div>
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-lg mx-auto">
                      {selectedOption.reflection}
                    </p>
                  </div>
                )}

                <div className="flex justify-center pt-1">
                  <button
                    type="button"
                    disabled={!myChoice}
                    onClick={() => goToStep(3)}
                    style={{ clipPath: HEX_PILL_CLIP }}
                    className={`w-full sm:w-auto min-w-[260px] inline-flex items-center justify-center gap-2 px-7 py-3.5 text-xs sm:text-sm font-display font-bold uppercase tracking-wider transition-all whitespace-nowrap focus-neon ${
                      myChoice
                        ? 'text-[#050614] bg-gradient-to-r from-cyan-300 via-sky-300 to-fuchsia-300 hover:brightness-110 shadow-[0_0_22px_rgba(56,225,255,0.32)] cursor-pointer'
                        : 'text-slate-500 bg-white/5 border border-white/10 cursor-not-allowed'
                    }`}
                  >
                    NASTAVI
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </section>
            )}

            {/* ===============================================================
                STEP 3: 3. PORUKA IZ BUDUĆNOSTI
               =============================================================== */}
            {step === 3 && (
              <section key="step3" className="animate-portal-open relative z-10 mt-5 space-y-6">
                <div
                  className="p-[1.5px] bg-gradient-to-br from-cyan-400 via-violet-500 to-fuchsia-400 shadow-[0_0_50px_rgba(56,225,255,0.25),0_0_50px_rgba(192,86,255,0.22)]"
                  style={{ clipPath: OCT_CARD_CLIP }}
                >
                  <div
                    className="relative bg-[#050719]/95 px-5 sm:px-9 py-9 text-center space-y-6 overflow-hidden"
                    style={{ clipPath: OCT_CARD_CLIP }}
                  >
                    {/* Mysterious Digital Portal Animation */}
                    <div className="relative mx-auto w-44 h-44 sm:w-52 sm:h-52 flex items-center justify-center">
                      <div
                        aria-hidden="true"
                        className="absolute inset-2 rounded-full bg-gradient-to-tr from-cyan-500/25 via-indigo-500/20 to-fuchsia-500/30 blur-xl animate-aura"
                      />
                      <svg viewBox="0 0 200 200" className="relative w-full h-full" fill="none">
                        <defs>
                          <linearGradient id="portalRingOuter" x1="10" y1="10" x2="190" y2="190" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stopColor="#38e1ff" />
                            <stop offset="50%" stopColor="#8b5cf6" />
                            <stop offset="100%" stopColor="#e879f9" />
                          </linearGradient>
                          <radialGradient id="portalCore" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.95" />
                            <stop offset="32%" stopColor="#38e1ff" stopOpacity="0.55" />
                            <stop offset="70%" stopColor="#a855f7" stopOpacity="0.22" />
                            <stop offset="100%" stopColor="#040514" stopOpacity="0" />
                          </radialGradient>
                        </defs>
                        <g className="animate-portal-spin origin-center">
                          <circle cx="100" cy="100" r="88" stroke="url(#portalRingOuter)" strokeWidth="2" strokeDasharray="16 8 4 8" />
                          <circle cx="100" cy="100" r="76" stroke="#38e1ff" strokeOpacity="0.5" strokeWidth="1.2" strokeDasharray="6 10" />
                        </g>
                        <g className="animate-portal-spin-reverse origin-center">
                          <circle cx="100" cy="100" r="64" stroke="#e879f9" strokeOpacity="0.75" strokeWidth="1.8" strokeDasharray="24 10" />
                          <polygon points="100,44 148,100 100,156 52,100" stroke="#38e1ff" strokeOpacity="0.45" strokeWidth="1.2" />
                        </g>
                        <circle cx="100" cy="100" r="46" fill="url(#portalCore)" />
                      </svg>
                      <Sparkles className="absolute w-7 h-7 text-white drop-shadow-[0_0_12px_rgba(56,225,255,0.95)]" />
                    </div>

                    <div className="space-y-4 max-w-xl mx-auto">
                      <div className="text-xs font-mono uppercase tracking-[0.22em] text-cyan-300">
                        3. Poruka iz budućnosti
                      </div>

                      <p
                        className="text-base sm:text-xl text-slate-100 leading-relaxed italic"
                        style={{ textWrap: 'balance' }}
                      >
                        „U budućnosti možda više nećemo moći razlikovati stvarnost od iluzije. Ali uvijek možemo naučiti da preispitujemo ono što vidimo.“
                      </p>

                      <div className="pt-3 border-t border-white/10">
                        <p
                          className="font-display text-lg sm:text-2xl font-bold uppercase tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-200 via-white to-fuchsia-300 leading-snug"
                          style={{ textWrap: 'balance' }}
                        >
                          NE VJERUJ SVEMU ŠTO VIDIŠ. NE PRIHVATAJ SVE ŠTO ČUJEŠ. NAUČI POSTAVLJATI PITANJA.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.levelOpen();
                      onReplayQuestionGame();
                    }}
                    style={{ clipPath: HEX_PILL_CLIP }}
                    className="w-full sm:w-auto min-w-[220px] inline-flex items-center justify-center gap-2 px-6 py-3.5 text-xs sm:text-sm font-display font-bold uppercase tracking-wider text-white border border-cyan-400/60 bg-[#080d24] hover:bg-cyan-500/20 transition-colors cursor-pointer whitespace-nowrap focus-neon"
                  >
                    <RotateCcw className="w-4 h-4 shrink-0" />
                    NOVA RUNDA PITANJA
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundFX.click();
                      onGoHome();
                    }}
                    style={{ clipPath: HEX_PILL_CLIP }}
                    className="w-full sm:w-auto min-w-[210px] inline-flex items-center justify-center gap-2 px-7 py-3.5 text-xs sm:text-sm font-display font-bold uppercase tracking-wider text-[#050614] bg-gradient-to-r from-cyan-300 via-sky-300 to-fuchsia-300 hover:brightness-110 transition-all shadow-[0_0_24px_rgba(56,225,255,0.35)] cursor-pointer whitespace-nowrap focus-neon"
                  >
                    <Home className="w-4 h-4 shrink-0" />
                    POČETNA STRANICA
                  </button>
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
