import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Home,
  Lock,
  Mic,
  RotateCcw,
  SkipForward,
  Sparkles,
  User,
} from 'lucide-react';
import { PITANJA_NA_IZVOLTE } from '../data/pitanjaNaIzvolte';
import { soundFX } from '../utils/sound';

interface PitanjeNaIzvoltePlayViewProps {
  onExit: () => void;
  onOpenFinalTest: () => void;
}

type Stage = 'PLAYING' | 'SUMMARY';
type CardState = 'CLOSED' | 'OPEN';

const THINK_SECONDS = 30;
const TOTAL_QUESTIONS = PITANJA_NA_IZVOLTE.length;

const HEX_BADGE_CLIP = 'polygon(25% 4%, 75% 4%, 98% 50%, 75% 96%, 25% 96%, 2% 50%)';
const HEX_PILL_CLIP =
  'polygon(16px 0, calc(100% - 16px) 0, 100% 50%, calc(100% - 16px) 100%, 16px 100%, 0 50%)';
const HEX_CTA_CLIP =
  'polygon(24px 0, calc(100% - 24px) 0, 100% 50%, calc(100% - 24px) 100%, 24px 100%, 0 50%)';
const OCT_CARD_CLIP =
  'polygon(22px 0, calc(100% - 22px) 0, 100% 22px, 100% calc(100% - 22px), calc(100% - 22px) 100%, 22px 100%, 0 calc(100% - 22px), 0 22px)';

function buildInitialIndices(): number[] {
  return Array.from({ length: TOTAL_QUESTIONS }, (_, i) => i);
}

export function PitanjeNaIzvoltePlayView({
  onExit,
  onOpenFinalTest,
}: PitanjeNaIzvoltePlayViewProps) {
  const [stage, setStage] = useState<Stage>('PLAYING');
  const [cardState, setCardState] = useState<CardState>('CLOSED');
  const [remainingIndices, setRemainingIndices] = useState<number[]>(buildInitialIndices);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState<number | null>(null);
  const [drawSerial, setDrawSerial] = useState(0);

  const [participantNumber, setParticipantNumber] = useState(1);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [skippedCount, setSkippedCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(THINK_SECONDS);

  const usedCount = TOTAL_QUESTIONS - remainingIndices.length;

  // 30-second countdown runs only while a question card is open
  useEffect(() => {
    if (stage !== 'PLAYING' || cardState !== 'OPEN') return;
    if (timeLeft <= 0) return;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          soundFX.scan();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [stage, cardState, timeLeft]);

  const drawNextRandomQuestion = () => {
    if (remainingIndices.length === 0) {
      soundFX.unlock();
      setCurrentQuestionIdx(null);
      setCardState('CLOSED');
      setStage('SUMMARY');
      return;
    }

    const pickPos = Math.floor(Math.random() * remainingIndices.length);
    const chosenIdx = remainingIndices[pickPos];
    const nextRemaining = remainingIndices.filter((_, idx) => idx !== pickPos);

    soundFX.levelOpen();
    setRemainingIndices(nextRemaining);
    setCurrentQuestionIdx(chosenIdx);
    setDrawSerial((s) => s + 1);
    setTimeLeft(THINK_SECONDS);
    setCardState('OPEN');
  };

  const handleDrawQuestion = () => {
    if (cardState !== 'CLOSED') return;
    drawNextRandomQuestion();
  };

  const handleNextParticipant = () => {
    setAnsweredCount((c) => c + 1);
    if (remainingIndices.length === 0) {
      soundFX.unlock();
      setCurrentQuestionIdx(null);
      setCardState('CLOSED');
      setStage('SUMMARY');
      return;
    }
    soundFX.click();
    setParticipantNumber((n) => n + 1);
    setCurrentQuestionIdx(null);
    setCardState('CLOSED');
    setTimeLeft(THINK_SECONDS);
  };

  const handleSkipQuestion = () => {
    setSkippedCount((c) => c + 1);
    if (remainingIndices.length === 0) {
      soundFX.unlock();
      setCurrentQuestionIdx(null);
      setCardState('CLOSED');
      setStage('SUMMARY');
      return;
    }
    drawNextRandomQuestion();
  };

  const handleNewRound = () => {
    soundFX.levelOpen();
    setRemainingIndices(buildInitialIndices());
    setCurrentQuestionIdx(null);
    setCardState('CLOSED');
    setParticipantNumber(1);
    setAnsweredCount(0);
    setSkippedCount(0);
    setTimeLeft(THINK_SECONDS);
    setDrawSerial(0);
    setStage('PLAYING');
  };

  const currentQuestionText =
    currentQuestionIdx !== null ? PITANJA_NA_IZVOLTE[currentQuestionIdx] : '';
  const progressPercent = Math.round((timeLeft / THINK_SECONDS) * 100);
  const isUrgent = timeLeft <= 5 && timeLeft > 0;

  return (
    <main className="relative min-h-dvh w-full overflow-hidden bg-[#030412] px-3 sm:px-6 py-4 sm:py-6 flex justify-center">
      {/* Dark futuristic neon violet & blue aura */}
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
              <div
                className="p-[1.5px] bg-gradient-to-r from-fuchsia-400/70 via-violet-400/60 to-cyan-400/70"
                style={{ clipPath: HEX_PILL_CLIP }}
              >
                <div
                  className="bg-[#070a1f] px-3.5 py-1.5 inline-flex items-center gap-2"
                  style={{ clipPath: HEX_PILL_CLIP }}
                >
                  <User className="w-4 h-4 text-fuchsia-300 shrink-0" />
                  <span className="font-mono tabular-nums text-xs sm:text-sm font-semibold text-white whitespace-nowrap">
                    Učesnik #{participantNumber}
                  </span>
                </div>
              </div>

              <div
                className="p-[1.5px] bg-gradient-to-r from-cyan-400 via-sky-400 to-fuchsia-400 shadow-[0_0_20px_rgba(56,225,255,0.28)]"
                style={{ clipPath: HEX_PILL_CLIP }}
              >
                <div
                  className="bg-[#06091e] px-4 py-1.5 font-mono tabular-nums text-xs sm:text-sm font-bold text-white whitespace-nowrap"
                  style={{ clipPath: HEX_PILL_CLIP }}
                >
                  {stage === 'PLAYING'
                    ? `Iskorišteno: ${usedCount} / ${TOTAL_QUESTIONS}`
                    : `Završeno: ${TOTAL_QUESTIONS} / ${TOTAL_QUESTIONS}`}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundFX.click();
                  onExit();
                }}
                aria-label="Nazad na početni ekran igre"
                title="Nazad"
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

            {/* Title Banner */}
            <div className="relative z-20 mt-4 flex justify-center">
              <div
                className="p-[1.5px] bg-gradient-to-r from-cyan-400 via-indigo-400 to-fuchsia-400 shadow-[0_0_24px_rgba(56,225,255,0.25)]"
                style={{ clipPath: HEX_PILL_CLIP }}
              >
                <div
                  className="bg-[#06091e] px-5 sm:px-7 py-2 inline-flex items-center gap-2"
                  style={{ clipPath: HEX_PILL_CLIP }}
                >
                  <Sparkles className="w-4 h-4 text-fuchsia-300 shrink-0" />
                  <h1 className="font-display text-xs sm:text-base font-bold text-white tracking-wider whitespace-nowrap">
                    PITANJE NA IZVOL&apos;TE
                  </h1>
                </div>
              </div>
            </div>

            {/* Progress bar across 50-question deck */}
            <div className="relative z-20 mt-4 px-1">
              <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-400 mb-1.5">
                <span>Špil pitanja</span>
                <span>Preostalo još {remainingIndices.length}</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#0c102b] overflow-hidden border border-white/10">
                <div
                  className="h-full bg-gradient-to-r from-fuchsia-400 via-violet-400 to-cyan-300 transition-transform duration-300 origin-left"
                  style={{
                    transform: `scaleX(${Math.max(0.02, usedCount / TOTAL_QUESTIONS)})`,
                  }}
                />
              </div>
            </div>

            {/* PLAYING STAGE */}
            {stage === 'PLAYING' && (
              <div className="relative z-10 mt-6 space-y-6">
                {/* CLOSED DIGITAL MYSTERY BOX / SEALED CARD */}
                {cardState === 'CLOSED' && (
                  <div className="animate-level-reveal flex flex-col items-center space-y-6 py-2">
                    <div className="relative w-full max-w-[440px]">
                      {/* Ambient back glow */}
                      <div
                        aria-hidden="true"
                        className="absolute -inset-3 rounded-3xl bg-gradient-to-r from-fuchsia-500/20 via-violet-500/15 to-cyan-400/20 blur-xl pointer-events-none"
                      />

                      <div
                        className="relative p-[1.5px] bg-gradient-to-br from-cyan-400/80 via-violet-500/75 to-fuchsia-400/85 shadow-[0_0_40px_rgba(168,85,247,0.28)]"
                        style={{ clipPath: OCT_CARD_CLIP }}
                      >
                        <div
                          className="relative bg-[#07091e] px-6 py-10 flex flex-col items-center text-center overflow-hidden"
                          style={{ clipPath: OCT_CARD_CLIP }}
                        >
                          {/* Subtle inner corner grid lines */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-3 border border-violet-400/20"
                            style={{ clipPath: OCT_CARD_CLIP }}
                          />

                          {/* Futuristic sealed mystery box SVG */}
                          <div className="relative mb-5">
                            <div
                              aria-hidden="true"
                              className="absolute inset-0 rounded-full bg-fuchsia-500/20 blur-lg animate-aura"
                            />
                            <svg
                              viewBox="0 0 160 120"
                              className="relative w-40 h-28 drop-shadow-[0_0_24px_rgba(56,225,255,0.45)]"
                              fill="none"
                            >
                              <defs>
                                <linearGradient id="vaultBorder" x1="16" y1="10" x2="144" y2="110" gradientUnits="userSpaceOnUse">
                                  <stop offset="0%" stopColor="#38e1ff" />
                                  <stop offset="50%" stopColor="#a855f7" />
                                  <stop offset="100%" stopColor="#e879f9" />
                                </linearGradient>
                              </defs>
                              <polygon
                                points="80,8 142,32 142,88 80,112 18,88 18,32"
                                fill="#050717"
                                stroke="url(#vaultBorder)"
                                strokeWidth="2.2"
                              />
                              <path
                                d="M18 32 L80 58 L142 32 M80 58 V112"
                                stroke="url(#vaultBorder)"
                                strokeWidth="1.6"
                                opacity="0.75"
                              />
                              <circle cx="80" cy="54" r="19" fill="#0d1130" stroke="#38e1ff" strokeWidth="1.6" />
                              <circle cx="80" cy="54" r="13" stroke="#e879f9" strokeWidth="1" strokeDasharray="3 3" />
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center pb-1">
                              <Lock className="w-5 h-5 text-cyan-200 drop-shadow-[0_0_8px_rgba(56,225,255,0.85)]" />
                            </div>
                          </div>

                          <div className="text-xs font-mono uppercase tracking-[0.2em] text-cyan-300 mb-1.5">
                            Digitalna misteriozna karta
                          </div>
                          <h2
                            className="font-display text-xl sm:text-2xl font-bold text-white"
                            style={{ textWrap: 'balance' }}
                          >
                            Učesnik #{participantNumber} je na redu
                          </h2>
                          <p className="mt-2 text-xs sm:text-sm text-slate-300 max-w-xs leading-relaxed">
                            Pritisni dugme ispod da otvoriš zatvorenu kartu i izvučeš nasumično pitanje iz špila.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Big IZVUCI PITANJE Button */}
                    <button
                      type="button"
                      onClick={handleDrawQuestion}
                      className="group relative w-full max-w-[380px] p-[2px] cursor-pointer transition-transform duration-200 hover:scale-[1.02] active:scale-[0.985] focus-neon"
                      style={{
                        clipPath: HEX_CTA_CLIP,
                        background: 'linear-gradient(90deg, #f8fafc 0%, #f0abfc 35%, #67e8f9 100%)',
                        boxShadow:
                          '0 0 30px rgba(217, 70, 239, 0.45), 0 0 32px rgba(34, 211, 238, 0.35)',
                      }}
                    >
                      <div
                        className="w-full py-4 px-7 flex items-center justify-center gap-3"
                        style={{
                          clipPath: HEX_CTA_CLIP,
                          background:
                            'linear-gradient(90deg, #d946ef 0%, #a855f7 44%, #38bdf8 85%, #22d3ee 100%)',
                        }}
                      >
                        <Sparkles className="w-5 h-5 text-[#070618] shrink-0" />
                        <span className="font-display text-base sm:text-lg font-bold tracking-[0.07em] uppercase text-[#070618] whitespace-nowrap">
                          IZVUCI PITANJE
                        </span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        soundFX.levelOpen();
                        onOpenFinalTest();
                      }}
                      className="text-xs sm:text-sm text-cyan-300 hover:text-white underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap focus-neon"
                    >
                      Završi pitanja i pokreni: Posljednji test
                    </button>
                  </div>
                )}

                {/* OPENED QUESTION CARD + 30S TIMER + CONTROLS */}
                {cardState === 'OPEN' && currentQuestionIdx !== null && (
                  <div key={drawSerial} className="animate-card-unseal space-y-5">
                    {/* 30-second countdown bar */}
                    <div className="rounded-xl border border-violet-400/35 bg-[#070a20] p-3.5 sm:p-4">
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-200">
                          <Clock className={`w-4 h-4 ${isUrgent || timeLeft === 0 ? 'text-fuchsia-300' : 'text-cyan-300'}`} />
                          <span>
                            {timeLeft > 0
                              ? 'Vrijeme za razmišljanje i odgovor'
                              : '30 sekundi je isteklo — dovrši svoj odgovor naglas'}
                          </span>
                        </div>
                        <span
                          className={`font-mono tabular-nums text-base sm:text-lg font-bold whitespace-nowrap ${
                            timeLeft === 0
                              ? 'text-fuchsia-300'
                              : isUrgent
                                ? 'text-amber-300'
                                : 'text-cyan-200'
                          }`}
                        >
                          {timeLeft}s
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#040614] overflow-hidden border border-white/10">
                        <div
                          className={`h-full transition-transform duration-500 origin-left ${
                            timeLeft === 0
                              ? 'bg-fuchsia-500'
                              : isUrgent
                                ? 'bg-gradient-to-r from-amber-400 to-fuchsia-400'
                                : 'bg-gradient-to-r from-cyan-400 via-violet-400 to-fuchsia-400'
                          }`}
                          style={{ transform: `scaleX(${progressPercent / 100})` }}
                        />
                      </div>
                    </div>

                    {/* Revealed Mystery Question Card */}
                    <div
                      className="relative p-[1.5px] bg-gradient-to-br from-cyan-400 via-violet-500 to-fuchsia-400 shadow-[0_0_40px_rgba(56,225,255,0.22),0_0_40px_rgba(192,86,255,0.22)]"
                      style={{ clipPath: OCT_CARD_CLIP }}
                    >
                      <div
                        className="relative bg-[#06091e] px-5 sm:px-9 py-8 sm:py-10 text-center overflow-hidden"
                        style={{ clipPath: OCT_CARD_CLIP }}
                      >
                        {/* One-shot neon scan beam on card open */}
                        <div
                          aria-hidden="true"
                          className="animate-scan-beam pointer-events-none absolute inset-x-0 top-0 h-16 z-10"
                          style={{
                            background:
                              'linear-gradient(180deg, transparent 0%, rgba(56, 225, 255, 0.2) 65%, rgba(217, 70, 239, 0.28) 95%, transparent 100%)',
                            borderBottom: '1px solid rgba(56, 225, 255, 0.65)',
                          }}
                        />

                        <div className="relative z-10 space-y-4">
                          <div className="text-xs font-mono tabular-nums uppercase tracking-[0.18em] text-cyan-300">
                            Otvorena karta · Pitanje #{usedCount} od {TOTAL_QUESTIONS}
                          </div>

                          <h2
                            className="font-sans text-xl sm:text-3xl font-bold text-white leading-snug tracking-tight"
                            style={{ textWrap: 'balance' }}
                          >
                            {currentQuestionText}
                          </h2>

                          <div className="pt-2 inline-flex items-center gap-2 text-xs sm:text-sm text-fuchsia-200/90">
                            <Mic className="w-4 h-4 text-fuchsia-300 shrink-0" />
                            <span>Pročitaj pitanje i odgovori naglas pred ostalim učesnicima.</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Round Controls: SLJEDEĆI UČESNIK & PRESKOČI PITANJE */}
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={handleSkipQuestion}
                        className="w-full sm:w-auto min-w-[210px] inline-flex items-center justify-center gap-2 px-5 py-3.5 text-xs sm:text-sm font-semibold text-violet-100 border border-violet-400/55 bg-violet-500/15 hover:bg-violet-500/25 transition-colors cursor-pointer whitespace-nowrap focus-neon"
                        style={{ clipPath: HEX_PILL_CLIP }}
                      >
                        <SkipForward className="w-4 h-4 text-violet-300 shrink-0" />
                        PRESKOČI PITANJE
                      </button>

                      <button
                        type="button"
                        onClick={handleNextParticipant}
                        style={{ clipPath: HEX_PILL_CLIP }}
                        className="w-full sm:w-auto min-w-[230px] inline-flex items-center justify-center gap-2 px-6 py-3.5 text-xs sm:text-sm font-display font-bold text-[#050614] bg-gradient-to-r from-cyan-300 via-sky-300 to-fuchsia-300 hover:brightness-110 transition-all shadow-[0_0_24px_rgba(56,225,255,0.35)] cursor-pointer whitespace-nowrap focus-neon"
                      >
                        {remainingIndices.length === 0 ? 'ZAVRŠI RUNDU' : 'SLJEDEĆI UČESNIK'}
                        <ArrowRight className="w-4 h-4 shrink-0" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* SUMMARY / END SCREEN WHEN ALL 50 QUESTIONS ARE USED */}
            {stage === 'SUMMARY' && (
              <div className="animate-level-reveal relative z-10 mt-6 space-y-6">
                <div
                  className="p-[1.5px] bg-gradient-to-br from-cyan-400 via-violet-500 to-fuchsia-400 shadow-[0_0_40px_rgba(56,225,255,0.22)]"
                  style={{ clipPath: OCT_CARD_CLIP }}
                >
                  <div
                    className="bg-[#06091e]/95 px-5 sm:px-8 py-8 text-center space-y-5"
                    style={{ clipPath: OCT_CARD_CLIP }}
                  >
                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-fuchsia-500/25 to-cyan-500/25 border border-fuchsia-300/50 mx-auto">
                      <Sparkles className="w-7 h-7 text-cyan-300" />
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-mono uppercase tracking-[0.2em] text-fuchsia-300">
                        Svih {TOTAL_QUESTIONS} pitanja je iskorišteno
                      </div>
                      <h2
                        className="font-display text-2xl sm:text-4xl font-bold uppercase tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-cyan-200 via-white to-fuchsia-300"
                        style={{ textWrap: 'balance' }}
                      >
                        KRAJ IGRE
                      </h2>
                    </div>

                    <p
                      className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-md mx-auto italic"
                      style={{ textWrap: 'balance' }}
                    >
                      „Svaki odgovor otkriva drugačiji pogled na granicu između stvarnosti i iluzije.“
                    </p>

                    <div className="grid grid-cols-3 gap-2.5 pt-2 max-w-md mx-auto">
                      <div className="p-3 rounded-xl bg-white/5 border border-cyan-400/30">
                        <div className="text-[11px] sm:text-xs text-slate-400 mb-1">Pitanja</div>
                        <div className="font-mono tabular-nums text-lg sm:text-xl font-bold text-cyan-300">
                          {TOTAL_QUESTIONS} / {TOTAL_QUESTIONS}
                        </div>
                      </div>
                      <div className="p-3 rounded-xl bg-white/5 border border-emerald-400/30">
                        <div className="text-[11px] sm:text-xs text-slate-400 mb-1">Odgovoreno</div>
                        <div className="font-mono tabular-nums text-lg sm:text-xl font-bold text-emerald-300">
                          {answeredCount}
                        </div>
                      </div>
                      <div className="p-3 rounded-xl bg-white/5 border border-violet-400/30">
                        <div className="text-[11px] sm:text-xs text-slate-400 mb-1">Preskočeno</div>
                        <div className="font-mono tabular-nums text-lg sm:text-xl font-bold text-fuchsia-300">
                          {skippedCount}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Posljednji test + NOVA RUNDA Buttons */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleNewRound}
                    style={{ clipPath: HEX_PILL_CLIP }}
                    className="w-full sm:w-auto min-w-[220px] inline-flex items-center justify-center gap-2 px-6 py-3.5 text-xs sm:text-sm font-display font-bold uppercase tracking-wider text-white border border-cyan-400/60 bg-[#080d24] hover:bg-cyan-500/20 transition-colors cursor-pointer whitespace-nowrap focus-neon"
                  >
                    <RotateCcw className="w-4 h-4 shrink-0" />
                    NOVA RUNDA
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundFX.levelOpen();
                      onOpenFinalTest();
                    }}
                    style={{ clipPath: HEX_PILL_CLIP }}
                    className="w-full sm:w-auto min-w-[260px] inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-xs sm:text-sm font-display font-bold uppercase tracking-wider text-[#050614] bg-gradient-to-r from-cyan-300 via-sky-300 to-fuchsia-300 hover:brightness-110 transition-all shadow-[0_0_24px_rgba(56,225,255,0.35)] cursor-pointer whitespace-nowrap focus-neon"
                  >
                    <Sparkles className="w-4 h-4 shrink-0" />
                    POSLJEDNJI TEST
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
