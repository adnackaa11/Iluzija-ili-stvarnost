import { useState } from 'react';
import { ArrowRight, CheckCircle2, Lock, RotateCcw, Sparkles } from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import type { ChapterId, UserProfile } from '../types/game';

interface ChaptersViewProps {
  profile: UserProfile | null;
  guestUnlocked: ChapterId[];
  guestCompleted: ChapterId[];
  guestScore: number;
  onSelectChapter: (chapterId: ChapterId) => void;
  onOpenFirstGame?: () => void;
  onOpenStolenIdentity?: () => void;
  onOpenNonexistentPlace?: () => void;
  onOpenQuestionGame?: () => void;
  onOpenAuth: (mode: 'register' | 'login') => void;
}

export function ChaptersView({
  profile,
  guestUnlocked,
  guestCompleted,
  guestScore,
  onSelectChapter,
  onOpenFirstGame,
  onOpenStolenIdentity,
  onOpenNonexistentPlace,
  onOpenQuestionGame,
  onOpenAuth,
}: ChaptersViewProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const unlocked = profile ? profile.unlockedChapters : guestUnlocked;
  const completed = profile ? profile.completedChapters : guestCompleted;
  const totalScore = profile ? profile.totalScore : guestScore;
  const accuracy =
    profile && profile.totalAnswered > 0
      ? Math.round((profile.totalCorrect / profile.totalAnswered) * 100)
      : null;

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-white/10">
        <div>
          <p className="text-xs tracking-[0.22em] text-cyan-300 uppercase mb-2">Dosijei istrage</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-wide title-crystal">
            Odaberi poglavlje
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
            Svako poglavlje donosi forenzičke zagonetke iz svijeta umjetne inteligencije. Riješi aktivni slučaj da otključaš sljedeće ogledalo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {onOpenFirstGame && (
            <button
              type="button"
              onClick={onOpenFirstGame}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white border border-fuchsia-400/60 bg-gradient-to-r from-fuchsia-500/20 to-cyan-500/20 hover:from-fuchsia-500/30 hover:to-cyan-500/30 transition-colors cursor-pointer whitespace-nowrap focus-neon"
            >
              Čovjek ili mašina?
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
          {onOpenStolenIdentity && (
            <button
              type="button"
              onClick={onOpenStolenIdentity}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white border border-cyan-400/60 bg-gradient-to-r from-cyan-500/20 to-violet-500/20 hover:from-cyan-500/30 hover:to-violet-500/30 transition-colors cursor-pointer whitespace-nowrap focus-neon"
            >
              Ukradeni identitet
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
          {onOpenNonexistentPlace && (
            <button
              type="button"
              onClick={onOpenNonexistentPlace}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white border border-violet-400/60 bg-gradient-to-r from-violet-500/20 to-fuchsia-500/20 hover:from-violet-500/30 hover:to-fuchsia-500/30 transition-colors cursor-pointer whitespace-nowrap focus-neon"
            >
              Mjesto koje ne postoji
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
          {onOpenQuestionGame && (
            <button
              type="button"
              onClick={onOpenQuestionGame}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white border border-fuchsia-400/60 bg-gradient-to-r from-fuchsia-500/20 to-indigo-500/20 hover:from-fuchsia-500/30 hover:to-indigo-500/30 transition-colors cursor-pointer whitespace-nowrap focus-neon"
            >
              Pitanje na izvol&apos;te
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
          {!profile && (
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="px-4 py-2.5 text-xs sm:text-sm font-medium text-white border border-cyan-400/55 bg-cyan-500/15 hover:bg-cyan-500/25 transition-colors cursor-pointer whitespace-nowrap focus-neon"
            >
              Registruj se i čuvaj napredak
            </button>
          )}
        </div>
      </div>

      {/* 4-column summary metric strip (full width, tabular numerals, zero pills) */}
      <section
        aria-label="Pregled napretka"
        className="grid grid-cols-2 lg:grid-cols-4 border-b border-white/10 divide-x divide-y lg:divide-y-0 divide-white/10 bg-[#070715]"
      >
        <div className="p-5">
          <div className="text-xs text-slate-400 mb-1">Ukupno bodova</div>
          <div className="font-mono tabular-nums text-2xl font-semibold text-cyan-200">{totalScore}</div>
        </div>
        <div className="p-5">
          <div className="text-xs text-slate-400 mb-1">Završena poglavlja</div>
          <div className="font-mono tabular-nums text-2xl font-semibold text-white">
            {completed.length} / {CHAPTERS.length}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs text-slate-400 mb-1">Tačnost procjene</div>
          <div className="font-mono tabular-nums text-2xl font-semibold text-fuchsia-200">
            {accuracy !== null ? `${accuracy}%` : '—'}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs text-slate-400 mb-1">Trenutna titula</div>
          <div className="font-display text-lg font-medium text-slate-100 truncate">
            {profile ? profile.rankTitle : 'Gost istražitelj'}
          </div>
        </div>
      </section>

      {!profile && (
        <div className="mt-6 p-4 border border-violet-400/25 bg-violet-950/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm text-slate-300">
          <span>
            Igraš u gostujućem režimu. Za trajno čuvanje bodova, bilješki i ulazak na rang listu u bazi podataka, prijavi se svojim nalogom.
          </span>
          <button
            type="button"
            onClick={() => onOpenAuth('login')}
            className="text-cyan-300 hover:text-cyan-100 font-medium underline underline-offset-4 cursor-pointer whitespace-nowrap self-start sm:self-auto"
          >
            Prijavi se
          </button>
        </div>
      )}

      {/* 2x2 Chapter dossier grid */}
      <section aria-label="Lista poglavlja" className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {CHAPTERS.map((chapter) => {
          const isUnlocked = unlocked.includes(chapter.id);
          const isCompleted = completed.includes(chapter.id);
          const imgFailed = failedImages[chapter.id];

          return (
            <article
              key={chapter.id}
              className={`group flex flex-col border transition-colors duration-200 bg-[#070716] ${
                isUnlocked
                  ? 'border-white/15 hover:border-cyan-400/50'
                  : 'border-white/8 opacity-75'
              }`}
            >
              {/* Chapter 4:3 visual */}
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#04040c]">
                {!imgFailed ? (
                  <img
                    src={chapter.image}
                    alt={`${chapter.title} — ${chapter.subtitle}`}
                    referrerPolicy="no-referrer"
                    onError={() => setFailedImages((prev) => ({ ...prev, [chapter.id]: true }))}
                    className={`w-full h-full object-cover transition-transform duration-300 ${
                      isUnlocked ? 'group-hover:scale-[1.03]' : 'grayscale brightness-50'
                    }`}
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-cyan-950/40 via-[#050512] to-fuchsia-950/40 p-6 text-center">
                    <Sparkles className="w-8 h-8 text-cyan-300/60 mb-2" />
                    <span className="font-display text-lg text-slate-300">{chapter.title}</span>
                  </div>
                )}

                {/* Measured scrim for crisp contrast */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#070716] via-[#070716]/25 to-transparent"
                />

                {!isUnlocked && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/45">
                    <div className="flex items-center gap-2 px-4 py-2 bg-[#050512]/90 border border-white/15 text-xs text-slate-200">
                      <Lock className="w-4 h-4 text-slate-400" />
                      <span>Otključaj prethodnim poglavljem</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Card content */}
              <div className="flex-1 flex flex-col p-6">
                <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-slate-400 mb-2">
                  <span className="font-mono tabular-nums text-cyan-300">Poglavlje {chapter.number}</span>
                  <span aria-hidden="true">·</span>
                  <span>{chapter.difficulty}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{chapter.questions.length} zagonetke</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">~{chapter.estimatedMin} min</span>
                </div>

                <h2 className="font-display text-2xl font-semibold text-white tracking-wide">
                  {chapter.title}
                </h2>
                <p className="text-sm text-violet-200/90 mt-0.5">{chapter.subtitle}</p>

                <p className="mt-3 text-sm text-slate-300 leading-relaxed flex-1">
                  {chapter.briefing}
                </p>

                <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between gap-4">
                  <div className="text-xs flex items-center gap-1.5">
                    {isCompleted ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                        <span className="text-emerald-200">Riješeno</span>
                      </>
                    ) : isUnlocked ? (
                      <span className="text-cyan-200">Spremno za istragu</span>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span className="text-slate-500">Zaključano</span>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => onSelectChapter(chapter.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-neon ${
                      isUnlocked
                        ? isCompleted
                          ? 'border border-violet-400/50 text-violet-100 bg-violet-500/10 hover:bg-violet-500/20 cursor-pointer'
                          : 'border border-cyan-400/60 text-white bg-gradient-to-r from-cyan-500/25 to-fuchsia-500/25 hover:from-cyan-500/35 hover:to-fuchsia-500/35 cursor-pointer'
                        : 'border border-white/10 text-slate-500 bg-white/5 cursor-not-allowed'
                    }`}
                  >
                    {isCompleted ? (
                      <>
                        <RotateCcw className="w-3.5 h-3.5" />
                        Igraj ponovo
                      </>
                    ) : (
                      <>
                        Otvori slučaj
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </main>
  );
}
