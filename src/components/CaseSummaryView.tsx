import {
  ArrowRight,
  Award,
  CloudCheck,
  CloudOff,
  Home,
  RotateCcw,
  ShieldCheck,
  Trophy,
  Unlock,
} from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import type { AppView, ChapterId, CompletedRoundOutcome } from '../types/game';
import { soundFX } from '../utils/sound';

interface CaseSummaryViewProps {
  outcome: CompletedRoundOutcome;
  isSignedIn: boolean;
  onReplay: (chapterId: ChapterId) => void;
  onPlayNext: (chapterId: ChapterId) => void;
  onNavigate: (view: AppView) => void;
  onOpenRegister: () => void;
  onOpenStolenIdentity?: () => void;
}

const HEX_BADGE_CLIP = 'polygon(25% 4%, 75% 4%, 98% 50%, 75% 96%, 25% 96%, 2% 50%)';
const HEX_PILL_CLIP =
  'polygon(16px 0, calc(100% - 16px) 0, 100% 50%, calc(100% - 16px) 100%, 16px 100%, 0 50%)';
const OCT_CARD_CLIP =
  'polygon(22px 0, calc(100% - 22px) 0, 100% 22px, 100% calc(100% - 22px), calc(100% - 22px) 100%, 22px 100%, 0 calc(100% - 22px), 0 22px)';

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

export function CaseSummaryView({
  outcome,
  isSignedIn,
  onReplay,
  onPlayNext,
  onNavigate,
  onOpenRegister,
  onOpenStolenIdentity,
}: CaseSummaryViewProps) {
  const currentIdx = CHAPTERS.findIndex((c) => c.id === outcome.chapterId);
  const nextChapter = currentIdx >= 0 && currentIdx + 1 < CHAPTERS.length ? CHAPTERS[currentIdx + 1] : null;
  const accuracy = Math.round((outcome.correctCount / outcome.totalQuestions) * 100);
  const isMachineGame = outcome.chapterId === 'ch1';
  const passThreshold = Math.ceil(outcome.totalQuestions * 0.6);

  const closingMessage = isMachineGame
    ? outcome.correctCount === outcome.totalQuestions
      ? 'Izvanredno zapažanje! Uspješno si prošao svih pet nivoa i prepoznao kako i ljudski rad i umjetna inteligencija mogu izgledati varljivo. U digitalnom svijetu najviše vrijede smirena provjera konteksta i nezavisni dokazi.'
      : outcome.correctCount >= passThreshold
        ? 'Odličan rezultat! Ovaj izazov je namjerno težak jer se savremeni AI sadržaj više ne odaje samo stilom ili izgledom — svaka greška bila je podsjetnik koliko je važno provjeriti izvor prije konačnog suda.'
        : 'Pravi istražitelj najviše uči na teškim tragovima. Savremena umjetna inteligencija može zvučati toplo i izgledati stvarno, baš kao što i ljudski rad može djelovati futuristički. Pokušaj ponovo i poveži sve detalje.'
    : outcome.correctCount >= passThreshold
      ? 'Uspješno si zatvorio slučaj i otkrio skrivene tragove digitalne obmane.'
      : 'Ogledalo je ostalo zamagljeno — poveži tragove pažljivije i pokušaj ponovo.';

  const headline =
    outcome.correctCount === outcome.totalQuestions
      ? 'Savršeno razotkrivanje'
      : outcome.correctCount >= passThreshold
        ? 'Istraga uspješno završena'
        : 'Ogledalo je ostalo zamagljeno';

  return (
    <main className="relative min-h-dvh w-full overflow-hidden bg-[#030412] px-3 sm:px-6 py-5 sm:py-8 flex items-center justify-center">
      {/* Ambient neon violet & cyan aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 46% 58% at 14% 44%, rgba(168, 85, 247, 0.24), transparent 72%), radial-gradient(ellipse 48% 60% at 86% 42%, rgba(56, 189, 248, 0.22), transparent 72%)',
        }}
      />

      <div className="relative z-10 w-full max-w-[680px] rounded-[24px] p-[1.5px] bg-gradient-to-b from-cyan-400/75 via-violet-500/60 to-fuchsia-400/75 shadow-[0_0_46px_rgba(56,225,255,0.16),0_0_54px_rgba(192,86,255,0.18)]">
        <div className="animate-level-reveal relative w-full rounded-[22.5px] bg-[#040514] overflow-hidden px-4 sm:px-8 pt-5 pb-7">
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

          {/* Compact Top Crest */}
          <header className="relative z-20 flex items-center justify-between gap-2 pb-5">
            <div
              className="p-[1.5px] bg-gradient-to-r from-cyan-400 via-indigo-400 to-fuchsia-400"
              style={{ clipPath: HEX_PILL_CLIP }}
            >
              <div
                className="bg-[#06091e] px-4 py-1.5 text-xs sm:text-sm font-display font-semibold text-white whitespace-nowrap"
                style={{ clipPath: HEX_PILL_CLIP }}
              >
                Izvještaj istrage · {outcome.chapterTitle}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                soundFX.click();
                onNavigate('HOME');
              }}
              aria-label="Nazad na početnu stranicu"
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

          {/* Main Octagonal Summary Card */}
          <div
            className="relative z-10 p-[1.5px] bg-gradient-to-br from-cyan-400/75 via-violet-500/60 to-fuchsia-400/75 shadow-[0_0_32px_rgba(56,225,255,0.18)]"
            style={{ clipPath: OCT_CARD_CLIP }}
          >
            <div
              className="bg-[#06091e]/95 px-5 sm:px-8 py-7 text-center space-y-5"
              style={{ clipPath: OCT_CARD_CLIP }}
            >
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500/25 to-fuchsia-500/25 border border-cyan-300/50 mx-auto">
                {outcome.correctCount === outcome.totalQuestions ? (
                  <Award className="w-8 h-8 text-amber-300" />
                ) : (
                  <ShieldCheck className="w-8 h-8 text-cyan-300" />
                )}
              </div>

              <div className="space-y-2.5">
                <h1
                  className="font-display text-2xl sm:text-4xl font-bold uppercase tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-cyan-200 via-white to-fuchsia-300"
                  style={{ textWrap: 'balance' }}
                >
                  {headline}
                </h1>

                <p className="max-w-xl mx-auto text-sm sm:text-base text-slate-200 leading-relaxed">
                  {closingMessage}
                </p>
              </div>

              {/* 4 KPI Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
                <div className="p-3.5 rounded-xl bg-white/[0.04] border border-cyan-400/30">
                  <div className="text-[11px] sm:text-xs text-slate-400 mb-1">Osvojeni bodovi</div>
                  <div className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-cyan-300">
                    {isMachineGame ? `${outcome.score} / 50` : `+${outcome.score}`}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-white/[0.04] border border-emerald-400/30">
                  <div className="text-[11px] sm:text-xs text-slate-400 mb-1">Tačni odgovori</div>
                  <div className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-emerald-300">
                    {outcome.correctCount}/{outcome.totalQuestions}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-white/[0.04] border border-fuchsia-400/30">
                  <div className="text-[11px] sm:text-xs text-slate-400 mb-1">Uspješnost</div>
                  <div className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-fuchsia-200">
                    {accuracy}%
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-white/[0.04] border border-violet-400/30">
                  <div className="text-[11px] sm:text-xs text-slate-400 mb-1">Vrijeme</div>
                  <div className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-slate-200">
                    {formatDuration(outcome.durationSec)}
                  </div>
                </div>
              </div>

              <div className="pt-1 inline-flex items-center justify-center gap-2 text-xs">
                {outcome.savedToCloud ? (
                  <>
                    <CloudCheck className="w-4 h-4 text-emerald-300 shrink-0" />
                    <span className="text-emerald-200">Rezultat je sačuvan u bazi podataka</span>
                  </>
                ) : (
                  <>
                    <CloudOff className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="text-slate-400">Rezultat nije sačuvan u bazi</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {!isMachineGame && outcome.unlockedNextChapter && nextChapter && (
            <div className="mt-5 p-4 rounded-xl border border-cyan-400/40 bg-cyan-950/25 flex items-center gap-3 text-sm text-cyan-100">
              <Unlock className="w-5 h-5 text-cyan-300 shrink-0" />
              <span>
                Otključano novo poglavlje: <strong>{nextChapter.number}. {nextChapter.title}</strong>
              </span>
            </div>
          )}

          {!isSignedIn && (
            <div className="mt-5 p-4 rounded-xl border border-violet-400/35 bg-violet-950/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-slate-200">
              <span>Registruj se kako bi budući rezultati i otključana poglavlja ostali trajno sačuvani.</span>
              <button
                type="button"
                onClick={onOpenRegister}
                className="px-4 py-2 text-xs font-semibold text-white border border-cyan-400/60 bg-cyan-500/20 hover:bg-cyan-500/30 transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
              >
                Registruj se
              </button>
            </div>
          )}

          {/* Focused CTA Actions */}
          {isMachineGame && onOpenStolenIdentity ? (
            <div className="relative z-20 mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onReplay(outcome.chapterId)}
                style={{ clipPath: HEX_PILL_CLIP }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold text-slate-200 border border-white/20 bg-[#080c22] hover:border-cyan-400/60 transition-colors cursor-pointer whitespace-nowrap focus-neon"
              >
                <RotateCcw className="w-4 h-4" />
                Igraj ponovo
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFX.levelOpen();
                  onOpenStolenIdentity();
                }}
                style={{ clipPath: HEX_PILL_CLIP }}
                className="w-full sm:w-auto min-w-[230px] inline-flex items-center justify-center gap-2 px-7 py-3 text-sm sm:text-base font-display font-bold text-[#050614] bg-gradient-to-r from-cyan-300 via-sky-300 to-fuchsia-300 hover:brightness-110 transition-all shadow-[0_0_24px_rgba(56,225,255,0.35)] cursor-pointer whitespace-nowrap focus-neon"
              >
                Ukradeni identitet
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="relative z-20 mt-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onReplay(outcome.chapterId)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm text-slate-200 border border-white/15 hover:border-white/35 transition-colors cursor-pointer whitespace-nowrap focus-neon"
                >
                  <RotateCcw className="w-4 h-4" />
                  Igraj ponovo
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('LEADERBOARD')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm text-violet-100 border border-violet-400/40 hover:bg-violet-500/15 transition-colors cursor-pointer whitespace-nowrap focus-neon"
                >
                  <Trophy className="w-4 h-4" />
                  Rang lista
                </button>
              </div>

              {nextChapter ? (
                <button
                  type="button"
                  onClick={() => onPlayNext(nextChapter.id)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white border border-cyan-400/65 bg-gradient-to-r from-cyan-500/25 to-fuchsia-500/25 hover:from-cyan-500/35 hover:to-fuchsia-500/35 transition-colors cursor-pointer whitespace-nowrap focus-neon"
                >
                  Sljedeće poglavlje: {nextChapter.title}
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('CHAPTERS')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white border border-cyan-400/65 bg-gradient-to-r from-cyan-500/25 to-fuchsia-500/25 hover:from-cyan-500/35 hover:to-fuchsia-500/35 transition-colors cursor-pointer whitespace-nowrap focus-neon"
                >
                  Sva poglavlja
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
