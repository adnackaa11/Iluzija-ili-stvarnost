import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Lightbulb,
  Loader2,
  XCircle,
} from 'lucide-react';
import type { ChapterData } from '../types/game';
import { soundFX } from '../utils/sound';
import { VoiceWaveformVisualizer } from './NeonEmblems';

interface AnswerEntry {
  questionId: string;
  prompt: string;
  chosenId: string;
  correctId: string;
  isCorrect: boolean;
  principleTitle: string;
}

interface GamePlayViewProps {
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

const HINT_PENALTY = 30;

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function GamePlayView({ chapter, saving, onExit, onFinish }: GamePlayViewProps) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [hintRevealed, setHintRevealed] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lastEarned, setLastEarned] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [answers, setAnswers] = useState<AnswerEntry[]>([]);
  const [imgFailed, setImgFailed] = useState(false);

  const currentQuestion = chapter.questions[questionIndex];
  const isLast = questionIndex === chapter.questions.length - 1;
  const isAnswered = selectedOption !== null;
  const isCorrect = selectedOption === currentQuestion.correctOptionId;

  useEffect(() => {
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const handleRevealHint = () => {
    if (hintRevealed || isAnswered) return;
    soundFX.hint();
    setHintRevealed(true);
    setHintsUsed((prev) => prev + 1);
  };

  const handleChooseOption = (optionId: string) => {
    if (isAnswered || saving) return;
    setSelectedOption(optionId);

    const correct = optionId === currentQuestion.correctOptionId;
    let earned = 0;

    if (correct) {
      soundFX.correct();
      const nextStreak = streak + 1;
      const multiplier = nextStreak >= 3 ? 1.5 : nextStreak === 2 ? 1.25 : 1;
      const raw = Math.round(currentQuestion.basePoints * multiplier) - (hintRevealed ? HINT_PENALTY : 0);
      earned = Math.max(40, raw);
      setScore((prev) => prev + earned);
      setStreak(nextStreak);
    } else {
      soundFX.wrong();
      setStreak(0);
    }

    setLastEarned(earned);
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
      setHintRevealed(false);
      setLastEarned(0);
    } else {
      soundFX.unlock();
      const correctCount = answers.filter((a) => a.isCorrect).length;
      await onFinish({
        score,
        correctCount,
        totalQuestions: chapter.questions.length,
        hintsUsed,
        durationSec: elapsedSec,
        answers,
      });
    }
  };

  // Keyboard shortcuts (1-4 to pick option, Enter to continue)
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

  const progressPct = ((questionIndex + (isAnswered ? 1 : 0)) / chapter.questions.length) * 100;
  const nextMultiplierLabel = streak >= 2 ? '×1.5' : streak === 1 ? '×1.25' : '×1.0';

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      {/* Compact unobtrusive HUD */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
        <button
          type="button"
          onClick={onExit}
          disabled={saving}
          className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-300 hover:text-white transition-colors cursor-pointer focus-neon whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          Nazad na poglavlja
        </button>

        <div className="flex items-center flex-wrap gap-x-5 gap-y-1 text-xs sm:text-sm font-mono tabular-nums text-slate-300">
          <span>
            Zagonetka <strong className="text-white">{questionIndex + 1}</strong>/{chapter.questions.length}
          </span>
          <span className="text-cyan-300">
            Bodovi: <strong>{score}</strong>
          </span>
          <span className="text-fuchsia-300">
            Niz: <strong>{nextMultiplierLabel}</strong>
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-400">
            <Clock className="w-3.5 h-3.5" />
            {formatTimer(elapsedSec)}
          </span>
        </div>
      </div>

      {/* Hairline progress track */}
      <div className="h-[2px] w-full bg-white/10 mb-8 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-cyan-400 via-indigo-400 to-fuchsia-400 transition-transform duration-300 origin-left"
          style={{ transform: `scaleX(${progressPct / 100})` }}
        />
      </div>

      {/* 2-Column balanced investigation stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left column: Visual dossier & forensic evidence */}
        <aside className="lg:col-span-5 space-y-5">
          <div className="border border-white/15 bg-[#070716] overflow-hidden">
            <div className="relative aspect-[4/3] bg-[#04040c]">
              {!imgFailed ? (
                <img
                  src={chapter.image}
                  alt={chapter.title}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-cyan-950/40 to-fuchsia-950/40" />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#070716] via-transparent to-transparent"
              />
              <div className="absolute bottom-3 left-4 right-4">
                <div className="text-[11px] font-mono text-cyan-300">
                  Poglavlje {chapter.number} · {chapter.theme}
                </div>
                <h1 className="font-display text-xl font-semibold text-white">{chapter.title}</h1>
              </div>
            </div>
          </div>

          {currentQuestion.showWaveform && (
            <VoiceWaveformVisualizer mode={currentQuestion.showWaveform} />
          )}

          {currentQuestion.evidence && currentQuestion.evidence.length > 0 && (
            <div className="border border-white/12 bg-[#070716] p-5">
              <h2 className="text-xs font-semibold tracking-[0.16em] uppercase text-slate-400 mb-3">
                Prikupljeni tragovi
              </h2>
              <dl className="divide-y divide-white/8 text-sm">
                {currentQuestion.evidence.map((ev) => (
                  <div key={ev.label} className="py-2.5 first:pt-0 last:pb-0">
                    <dt className="text-xs text-slate-400">{ev.label}</dt>
                    <dd
                      className={`mt-0.5 leading-snug ${
                        ev.tone === 'cyan'
                          ? 'text-cyan-100'
                          : ev.tone === 'violet'
                            ? 'text-fuchsia-100'
                            : 'text-slate-200'
                      }`}
                    >
                      {ev.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </aside>

        {/* Right column: Active deduction challenge */}
        <section className="lg:col-span-7 border border-white/15 bg-[#070716] p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4 text-xs text-slate-400 mb-3">
            <span>
              {currentQuestion.proofTag ? (
                <>
                  <span className="text-cyan-300 font-semibold">{currentQuestion.proofTag}</span>
                  {' · '}
                </>
              ) : null}
              Zadatak {questionIndex + 1} od {chapter.questions.length} · Osnovna vrijednost{' '}
              <span className="font-mono tabular-nums text-cyan-300">{currentQuestion.basePoints}</span> bodova
            </span>
          </div>

          <h2 className="font-display text-xl sm:text-2xl font-semibold text-white leading-snug">
            {currentQuestion.prompt}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
            {currentQuestion.context}
          </p>

          {/* Text proof excerpt (Dokaz 1 · Tekst) */}
          {currentQuestion.textExcerpt && (
            <blockquote className="mt-5 p-4 sm:p-5 border border-cyan-400/30 bg-[#040512] text-sm sm:text-base text-slate-100 leading-relaxed italic">
              „{currentQuestion.textExcerpt}”
            </blockquote>
          )}

          {/* Compare text blocks (Chapter 3) */}
          {currentQuestion.compareBlocks && (
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 border border-cyan-400/25 bg-[#040510]">
                <div className="text-xs font-semibold text-cyan-300 mb-2">
                  {currentQuestion.compareBlocks.tagA}
                </div>
                <p className="text-sm text-slate-200 leading-relaxed italic">
                  „{currentQuestion.compareBlocks.textA}”
                </p>
              </div>
              <div className="p-4 border border-fuchsia-400/25 bg-[#040510]">
                <div className="text-xs font-semibold text-fuchsia-300 mb-2">
                  {currentQuestion.compareBlocks.tagB}
                </div>
                <p className="text-sm text-slate-200 leading-relaxed italic">
                  „{currentQuestion.compareBlocks.textB}”
                </p>
              </div>
            </div>
          )}

          {/* Chat lines (Chapter 4) */}
          {currentQuestion.chatLines && (
            <div className="mt-6 space-y-3">
              {currentQuestion.chatLines.map((line) => (
                <div key={line.sender} className="p-4 border border-white/12 bg-[#040510]">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-cyan-200">{line.sender}</span>
                    <span className="font-mono tabular-nums text-slate-500">{line.time}</span>
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">{line.text}</p>
                </div>
              ))}
            </div>
          )}

          {/* Tactical hint reveal */}
          <div className="mt-6">
            {hintRevealed ? (
              <div className="p-4 border border-amber-300/35 bg-amber-950/20 text-xs sm:text-sm text-amber-100 flex items-start gap-2.5">
                <Lightbulb className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">Forenzički trag: </span>
                  {currentQuestion.hint}
                </div>
              </div>
            ) : (
              !isAnswered && (
                <button
                  type="button"
                  onClick={handleRevealHint}
                  className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-amber-200 transition-colors cursor-pointer focus-neon"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  Otkrij forenzički trag (-{HINT_PENALTY} bodova ako pogodiš)
                </button>
              )
            )}
          </div>

          {/* Options */}
          <div
            className={`mt-6 grid gap-3 ${
              currentQuestion.kind === 'binary' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
            }`}
          >
            {currentQuestion.options.map((opt, idx) => {
              const isChosen = selectedOption === opt.id;
              const isRightOption = opt.id === currentQuestion.correctOptionId;

              let stateClasses =
                'border-white/15 bg-[#050612] hover:border-cyan-400/60 hover:bg-cyan-500/8 text-slate-100';

              if (isAnswered) {
                if (isRightOption) {
                  stateClasses = 'border-emerald-400/70 bg-emerald-950/35 text-emerald-50';
                } else if (isChosen && !isRightOption) {
                  stateClasses = 'border-rose-400/70 bg-rose-950/35 text-rose-100';
                } else {
                  stateClasses = 'border-white/8 bg-[#04040c] text-slate-500 opacity-65';
                }
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isAnswered || saving}
                  onClick={() => handleChooseOption(opt.id)}
                  className={`min-h-[56px] w-full text-left p-4 border transition-all duration-150 flex items-start gap-3 focus-neon ${stateClasses} ${
                    !isAnswered ? 'cursor-pointer' : 'cursor-default'
                  }`}
                >
                  <span className="font-mono text-xs tabular-nums w-6 h-6 shrink-0 border border-current/35 flex items-center justify-center mt-0.5">
                    {idx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm sm:text-base font-semibold leading-snug">{opt.label}</div>
                    {opt.sublabel && (
                      <div className="text-xs opacity-80 mt-0.5 leading-snug">{opt.sublabel}</div>
                    )}
                  </div>
                  {isAnswered && isRightOption && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
                  )}
                  {isAnswered && isChosen && !isRightOption && (
                    <XCircle className="w-5 h-5 text-rose-300 shrink-0 mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Instant verdict & AI literacy explanation */}
          {isAnswered && (
            <div
              role="status"
              className={`mt-6 p-5 border ${
                isCorrect
                  ? 'border-emerald-400/45 bg-emerald-950/25'
                  : 'border-rose-400/45 bg-rose-950/25'
              }`}
            >
              <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  {isCorrect ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                      <span className="text-emerald-200">Tačna procjena · {currentQuestion.verdictLabel}</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-rose-300" />
                      <span className="text-rose-200">Iluzija te zavarala · {currentQuestion.verdictLabel}</span>
                    </>
                  )}
                </div>
                <span className="font-mono tabular-nums text-xs font-semibold text-cyan-200">
                  {isCorrect ? `+${lastEarned} bodova` : '+0 bodova'}
                </span>
              </div>

              <div className="text-xs font-semibold text-violet-200 mb-1">
                Princip: {currentQuestion.principleTitle}
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">{currentQuestion.explanation}</p>

              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleNext()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white border border-cyan-400/65 bg-gradient-to-r from-cyan-500/25 to-fuchsia-500/25 hover:from-cyan-500/35 hover:to-fuchsia-500/35 transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap focus-neon"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Čuvanje u bazu...
                    </>
                  ) : isLast ? (
                    <>
                      Završi poglavlje
                      <ArrowRight className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      Sljedeća zagonetka
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
