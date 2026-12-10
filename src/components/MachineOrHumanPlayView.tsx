import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Check,
  CheckCircle2,
  FolderSearch,
  Home,
  Loader2,
  Lock,
  MapPin,
  ScanSearch,
  Star,
  User,
  XCircle,
} from 'lucide-react';
import type { ChapterData } from '../types/game';
import { soundFX } from '../utils/sound';

interface AnswerEntry {
  questionId: string;
  prompt: string;
  chosenId: string;
  correctId: string;
  isCorrect: boolean;
  principleTitle: string;
}

interface MachineOrHumanPlayViewProps {
  chapter: ChapterData;
  saving: boolean;
  onExit: () => void;
  onFinish: (result: {
    score: number;
    correctCount: number;
    totalQuestions: number;
    hintsUsed: number;
    durationSec: number;
    answers: AnswerEntry[];
  }) => Promise<void>;
}

const CITY_MYSTERY_BACKDROP = '/src/assets/images/hooded_city_mystery_1796826231772.jpg';

const HEX_PILL_CLIP =
  'polygon(16px 0, calc(100% - 16px) 0, 100% 50%, calc(100% - 16px) 100%, 16px 100%, 0 50%)';
const HEX_BADGE_CLIP = 'polygon(25% 4%, 75% 4%, 98% 50%, 75% 96%, 25% 96%, 2% 50%)';
const OCT_CARD_CLIP =
  'polygon(18px 0, calc(100% - 18px) 0, 100% 18px, 100% calc(100% - 18px), calc(100% - 18px) 100%, 18px 100%, 0 calc(100% - 18px), 0 18px)';

export function MachineOrHumanPlayView({
  chapter,
  saving,
  onExit,
  onFinish,
}: MachineOrHumanPlayViewProps) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [answers, setAnswers] = useState<AnswerEntry[]>([]);
  const [bgError, setBgError] = useState(false);
  const [evImgError, setEvImgError] = useState(false);

  const currentQuestion = chapter.questions[questionIndex];
  const isLast = questionIndex === chapter.questions.length - 1;
  const isAnswered = selectedOption !== null;
  const maxScore = chapter.questions.length * 10;

  useEffect(() => {
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    soundFX.levelOpen();
  }, [questionIndex]);

  const handleChooseOption = (optionId: string) => {
    if (isAnswered || saving) return;
    setSelectedOption(optionId);

    const correct = optionId === currentQuestion.correctOptionId;
    const earned = correct ? 10 : 0;

    if (correct) {
      soundFX.correct();
      setScore((prev) => prev + earned);
    } else {
      soundFX.wrong();
    }

    setAnswers((prev) => [
      ...prev,
      {
        questionId: currentQuestion.id,
        prompt: currentQuestion.prompt,
        chosenId: optionId,
        correctId: currentQuestion.correctOptionId,
        isCorrect: correct,
        principleTitle: currentQuestion.principleTitle,
      },
    ]);
  };

  const handleNext = async () => {
    if (!isAnswered || saving) return;
    soundFX.click();

    if (!isLast) {
      setQuestionIndex((prev) => prev + 1);
      setSelectedOption(null);
      setEvImgError(false);
    } else {
      soundFX.unlock();
      const correctCount = answers.filter((a) => a.isCorrect).length;
      await onFinish({
        score,
        correctCount,
        totalQuestions: chapter.questions.length,
        hintsUsed: 0,
        durationSec: elapsedSec,
        answers,
      });
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (!isAnswered) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < currentQuestion.options.length) {
          handleChooseOption(currentQuestion.options[idx].id);
        }
      } else if (e.key === 'Enter') {
        void handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const levelHeading =
    currentQuestion.levelTitle ||
    currentQuestion.proofTag ||
    `Nivo ${questionIndex + 1}`;

  return (
    <main className="relative min-h-dvh w-full overflow-hidden bg-[#030412] px-3 sm:px-6 py-4 sm:py-6 flex justify-center">
      {/* Ambient magenta/cyan background aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 46% 58% at 14% 48%, rgba(192, 86, 255, 0.2), transparent 72%), radial-gradient(ellipse 48% 60% at 86% 42%, rgba(34, 211, 238, 0.22), transparent 72%)',
        }}
      />

      {/* Outer Glowing Cyber Poster Card */}
      <div className="relative z-10 w-full max-w-[580px] rounded-[24px] p-[1.5px] bg-gradient-to-b from-cyan-400/75 via-violet-500/60 to-cyan-400/75 shadow-[0_0_46px_rgba(56,225,255,0.16),0_0_54px_rgba(192,86,255,0.18)]">
        <div className="relative h-full w-full rounded-[22.5px] bg-[#040514] overflow-hidden px-3.5 sm:px-6 pt-4 pb-6 flex flex-col justify-between">
          {/* Bottom Circuit Trace Decoration */}
          <svg
            viewBox="0 0 420 56"
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-14 opacity-40"
            fill="none"
          >
            <path d="M0 36 H54 L72 18 H130 M420 36 H366 L348 18 H290" stroke="#38bdf8" strokeWidth="1.3" />
            <path d="M18 50 H96 L112 34 H172 M402 50 H324 L308 34 H248" stroke="#a855f7" strokeWidth="1.1" />
            <circle cx="130" cy="18" r="2.5" fill="#38e1ff" />
            <circle cx="290" cy="18" r="2.5" fill="#e879f9" />
          </svg>

          <div>
            {/* 1. TOP HUD BAR: [Star] X / 50 bodova | Nivo X / 5 | [Home] */}
            <header className="relative z-20 flex items-center justify-between gap-2">
              <div
                className="p-[1.5px] bg-gradient-to-r from-amber-300/75 via-violet-400/60 to-cyan-400/60"
                style={{ clipPath: HEX_PILL_CLIP }}
              >
                <div
                  className="bg-[#070a1f] px-3.5 py-1.5 inline-flex items-center gap-2"
                  style={{ clipPath: HEX_PILL_CLIP }}
                >
                  <Star className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300 fill-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.7)] shrink-0" />
                  <span className="font-mono tabular-nums text-xs sm:text-sm font-semibold text-white whitespace-nowrap">
                    {score} / {maxScore} bodova
                  </span>
                </div>
              </div>

              <div
                className="p-[1.5px] bg-gradient-to-r from-cyan-400 via-sky-400 to-cyan-300 shadow-[0_0_20px_rgba(56,225,255,0.3)]"
                style={{ clipPath: HEX_PILL_CLIP }}
              >
                <div
                  className="bg-[#06091e] px-4 sm:px-5 py-1.5 font-display text-xs sm:text-base font-bold text-white whitespace-nowrap"
                  style={{ clipPath: HEX_PILL_CLIP }}
                >
                  Nivo {questionIndex + 1} / {chapter.questions.length}
                </div>
              </div>

              <button
                type="button"
                onClick={onExit}
                disabled={saving}
                aria-label="Nazad na uvod igre"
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

            {/* 2. 5-NODE PROGRESS TRACK */}
            <div className="relative z-20 mt-4 px-3">
              <div className="relative flex items-center justify-between">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-4 top-1/2 -translate-y-1/2 h-[2px] bg-indigo-900/80"
                />
                <div
                  aria-hidden="true"
                  className="absolute left-4 top-1/2 -translate-y-1/2 h-[2px] bg-gradient-to-r from-fuchsia-400 to-cyan-300 transition-all duration-300"
                  style={{
                    width: `${(questionIndex / Math.max(1, chapter.questions.length - 1)) * 90}%`,
                  }}
                />

                {chapter.questions.map((q, idx) => {
                  const ans = answers[idx];
                  const isDone = idx < questionIndex;
                  const isCurrent = idx === questionIndex;
                  return (
                    <div
                      key={q.id}
                      className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                        isCurrent
                          ? 'bg-gradient-to-br from-fuchsia-500 to-violet-600 border-2 border-fuchsia-200 shadow-[0_0_16px_rgba(217,70,239,0.8)]'
                          : isDone
                            ? ans?.isCorrect
                              ? 'bg-emerald-500/30 border border-emerald-300 text-emerald-200 shadow-[0_0_12px_rgba(16,185,129,0.45)]'
                              : 'bg-rose-500/25 border border-rose-300 text-rose-200 shadow-[0_0_12px_rgba(244,63,94,0.4)]'
                            : 'bg-[#121433] border border-indigo-400/35 text-slate-300'
                      }`}
                      aria-label={`Nivo ${idx + 1}: ${isDone ? 'Završeno' : isCurrent ? 'Trenutni' : 'Zaključano'}`}
                    >
                      {isDone ? (
                        ans?.isCorrect ? (
                          <Check className="w-4 h-4 stroke-[2.8]" />
                        ) : (
                          <XCircle className="w-4 h-4" />
                        )
                      ) : isCurrent ? (
                        <MapPin className="w-4 h-4 text-white fill-white/90" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-slate-200/85" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Keyed Level Container for smooth level-opening transition + digital scan sweep */}
            <div key={currentQuestion.id} className="animate-level-reveal">
              {/* 3. LEVEL HEADER CREST + SCENE BACKDROP + EVIDENCE BUBBLE */}
              <div className="relative z-10 mt-4">
                <div className="relative z-20 flex justify-center -mb-5">
                  <div
                    className="p-[1.5px] bg-gradient-to-r from-cyan-400 via-indigo-400 to-fuchsia-400 shadow-[0_0_24px_rgba(56,225,255,0.3)]"
                    style={{ clipPath: HEX_PILL_CLIP }}
                  >
                    <div
                      className="bg-[#06091e] px-5 sm:px-7 py-2 text-center inline-flex items-center gap-2"
                      style={{ clipPath: HEX_PILL_CLIP }}
                    >
                      <ScanSearch className="w-4 h-4 text-cyan-300 shrink-0" />
                      <h1 className="font-display text-xs sm:text-base font-bold text-white tracking-wide whitespace-nowrap">
                        {levelHeading}
                      </h1>
                    </div>
                  </div>
                </div>

                {/* Cyberpunk City & Hooded '?' Figure Backdrop */}
                <div className="relative w-full min-h-[260px] sm:min-h-[295px] rounded-xl overflow-hidden bg-[#040514] flex items-center">
                  {!bgError ? (
                    <img
                      src={CITY_MYSTERY_BACKDROP}
                      alt="Noćni futuristički grad i misteriozna figura s kapuljačom"
                      referrerPolicy="no-referrer"
                      onError={() => setBgError(true)}
                      className="absolute inset-0 w-full h-full object-cover object-right opacity-90"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-950 via-[#040514] to-cyan-950" />
                  )}

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, #040514 0%, rgba(4,5,20,0.12) 18%, rgba(4,5,20,0.12) 76%, #040514 100%), linear-gradient(90deg, rgba(4,5,20,0.55) 0%, transparent 20%, transparent 85%, #040514 100%)',
                    }}
                  />

                  {/* Digital scanning laser sweep when a level opens */}
                  <div
                    aria-hidden="true"
                    className="animate-scan-beam pointer-events-none absolute inset-x-0 top-0 h-20 z-20"
                    style={{
                      background:
                        'linear-gradient(180deg, transparent 0%, rgba(56, 225, 255, 0.24) 65%, rgba(217, 70, 239, 0.35) 95%, transparent 100%)',
                      borderBottom: '1px solid rgba(56, 225, 255, 0.75)',
                    }}
                  />

                  {/* Luminous Frosted Translucent Evidence Bubble */}
                  <div className="relative z-10 w-[84%] sm:w-[76%] ml-1 sm:ml-2 my-7">
                    <div className="relative rounded-2xl p-[1.5px] bg-gradient-to-br from-white/90 via-cyan-200/80 to-violet-300/75 shadow-[0_0_32px_rgba(56,225,255,0.42)]">
                      <div className="relative rounded-[14.5px] bg-gradient-to-br from-white/94 via-slate-100/90 to-sky-100/88 backdrop-blur-md px-4 sm:px-5 pt-7 pb-4 text-[#0d132b]">
                        <BookOpen
                          aria-hidden="true"
                          className="absolute left-3.5 top-2.5 w-4 h-4 text-indigo-400/60"
                        />
                        <FolderSearch
                          aria-hidden="true"
                          className="absolute right-3.5 top-2.5 w-4 h-4 text-cyan-600/60"
                        />

                        {/* Level context line */}
                        <p className="text-[11px] sm:text-xs font-medium text-indigo-950/75 mb-2.5 leading-snug">
                          {currentQuestion.context}
                        </p>

                        {/* Evidence Image (Nivo 3 & Nivo 5) */}
                        {currentQuestion.evidenceImage && !evImgError && (
                          <div className="mb-3 rounded-lg overflow-hidden border border-slate-300/80 bg-slate-950 aspect-[4/4] sm:aspect-[4/3] max-h-64 w-full">
                            <img
                              src={currentQuestion.evidenceImage}
                              alt={currentQuestion.levelTitle || currentQuestion.prompt}
                              referrerPolicy="no-referrer"
                              onError={() => setEvImgError(true)}
                              className="w-full h-full object-cover object-center"
                            />
                          </div>
                        )}

                        {/* Text Excerpt */}
                        {currentQuestion.textExcerpt && (
                          <div className="space-y-1">
                            <p className="text-sm sm:text-[15px] font-medium leading-snug text-[#0b1026]">
                              „{currentQuestion.textExcerpt}“
                            </p>
                          </div>
                        )}

                        {/* Neutral technical metadata cards */}
                        {currentQuestion.evidence && currentQuestion.evidence.length > 0 && (
                          <div className="mt-2.5 pt-2 border-t border-indigo-900/15 grid grid-cols-1 gap-1 text-[11px] text-slate-700">
                            {currentQuestion.evidence.map((ev) => (
                              <div key={ev.label} className="flex items-baseline justify-between gap-2">
                                <span className="font-semibold text-indigo-950">{ev.label}:</span>
                                <span className="text-right text-slate-700">{ev.value}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div
                        aria-hidden="true"
                        className="absolute -bottom-2.5 left-5 w-5 h-5 rotate-45 bg-sky-100/90 border-r border-b border-cyan-200/80"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 4. QUESTION PROMPT BANNER */}
              <div className="relative z-20 -mt-3">
                <div
                  className="p-[1.5px] bg-gradient-to-r from-fuchsia-400 via-indigo-400 to-cyan-400 shadow-[0_0_24px_rgba(56,225,255,0.22)]"
                  style={{ clipPath: HEX_PILL_CLIP }}
                >
                  <div
                    className="bg-[#06091e] px-5 py-3 text-center"
                    style={{ clipPath: HEX_PILL_CLIP }}
                  >
                    <h2 className="font-display text-sm sm:text-lg font-bold text-white tracking-wide">
                      {currentQuestion.prompt}
                    </h2>
                  </div>
                </div>
              </div>

              {/* 5. TWO SIDE-BY-SIDE DECISION CARDS: ČOVJEK vs UMJETNA INTELIGENCIJA */}
              <div className="relative z-20 mt-4 grid grid-cols-2 gap-3">
                {currentQuestion.options.map((opt) => {
                  const isHumanOption = opt.id === 'human';
                  const isChosen = selectedOption === opt.id;
                  const isRightOption = opt.id === currentQuestion.correctOptionId;

                  let outerGrad = isHumanOption
                    ? 'linear-gradient(135deg, #e879f9 0%, #9333ea 100%)'
                    : 'linear-gradient(135deg, #38e1ff 0%, #2563eb 100%)';
                  let innerBg = isHumanOption
                    ? 'linear-gradient(180deg, rgba(88, 28, 135, 0.55) 0%, rgba(28, 11, 56, 0.92) 100%)'
                    : 'linear-gradient(180deg, rgba(14, 116, 144, 0.55) 0%, rgba(7, 25, 62, 0.92) 100%)';
                  let glowShadow = isHumanOption
                    ? '0 0 24px rgba(217, 70, 239, 0.3)'
                    : '0 0 24px rgba(56, 225, 255, 0.3)';

                  if (isAnswered) {
                    if (isRightOption) {
                      outerGrad = 'linear-gradient(135deg, #34d399 0%, #10b981 100%)';
                      innerBg = 'linear-gradient(180deg, rgba(6, 78, 59, 0.78) 0%, rgba(4, 34, 28, 0.96) 100%)';
                      glowShadow = '0 0 28px rgba(16, 185, 129, 0.5)';
                    } else if (isChosen && !isRightOption) {
                      outerGrad = 'linear-gradient(135deg, #fb7185 0%, #e11d48 100%)';
                      innerBg = 'linear-gradient(180deg, rgba(136, 19, 55, 0.78) 0%, rgba(45, 8, 22, 0.96) 100%)';
                      glowShadow = '0 0 28px rgba(244, 63, 94, 0.5)';
                    } else {
                      outerGrad = 'rgba(148, 163, 184, 0.25)';
                      innerBg = 'rgba(7, 9, 24, 0.85)';
                      glowShadow = 'none';
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={isAnswered || saving}
                      onClick={() => handleChooseOption(opt.id)}
                      className={`group relative p-[2px] transition-all duration-200 focus-neon ${
                        !isAnswered
                          ? 'cursor-pointer hover:-translate-y-0.5 active:translate-y-0'
                          : 'cursor-default'
                      }`}
                      style={{
                        clipPath: OCT_CARD_CLIP,
                        background: outerGrad,
                        boxShadow: glowShadow,
                      }}
                    >
                      <div
                        className="relative w-full h-full min-h-[104px] py-4 px-2.5 sm:px-3 flex flex-col items-center justify-center gap-2 text-center"
                        style={{
                          clipPath: OCT_CARD_CLIP,
                          background: innerBg,
                        }}
                      >
                        {isHumanOption ? (
                          <User className="w-8 h-8 sm:w-9 sm:h-9 text-fuchsia-200 fill-fuchsia-200/90 drop-shadow-[0_0_10px_rgba(240,171,252,0.75)] shrink-0" />
                        ) : (
                          <Bot className="w-8 h-8 sm:w-9 sm:h-9 text-cyan-200 drop-shadow-[0_0_10px_rgba(103,232,249,0.8)] shrink-0" />
                        )}
                        <span className="font-display text-sm sm:text-base font-bold tracking-wide uppercase text-white leading-tight">
                          {opt.label}
                        </span>

                        {isAnswered && isRightOption && (
                          <CheckCircle2 className="absolute top-2.5 right-2.5 w-5 h-5 text-emerald-300" />
                        )}
                        {isAnswered && isChosen && !isRightOption && (
                          <XCircle className="absolute top-2.5 right-2.5 w-5 h-5 text-rose-300" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 6. NEXT LEVEL CTA (POST-ANSWER) */}
          {isAnswered && (
            <div className="relative z-20 mt-4 flex justify-center py-1" role="status">
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleNext()}
                className="inline-flex items-center justify-center gap-2.5 w-full sm:w-auto min-w-[240px] px-7 py-3.5 text-sm sm:text-base font-display font-bold tracking-wide text-[#050614] bg-gradient-to-r from-cyan-300 via-sky-300 to-fuchsia-300 hover:brightness-110 shadow-[0_0_24px_rgba(56,225,255,0.35)] transition-all cursor-pointer disabled:opacity-60 focus-neon"
                style={{ clipPath: HEX_PILL_CLIP }}
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Čuvanje...
                  </>
                ) : isLast ? (
                  <>
                    Prikaži završni rezultat
                    <ArrowRight className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    Sljedeći nivo
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
