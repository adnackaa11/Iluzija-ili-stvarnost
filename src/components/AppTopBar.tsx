import { Volume2, VolumeX } from 'lucide-react';
import type { AppView, UserProfile } from '../types/game';
import { AvatarPortrait } from './AvatarPortrait';

interface AppTopBarProps {
  currentView: AppView;
  profile: UserProfile | null;
  muted: boolean;
  onToggleMute: () => void;
  onNavigate: (view: AppView) => void;
  onOpenLogin: () => void;
}

export function AppTopBar({
  currentView,
  profile,
  muted,
  onToggleMute,
  onNavigate,
  onOpenLogin,
}: AppTopBarProps) {
  const navItems: { view: AppView; label: string }[] = [
    { view: 'HOME', label: 'Početna' },
    { view: 'FIRST_GAME_INTRO', label: 'Čovjek ili mašina?' },
    { view: 'STOLEN_IDENTITY_INTRO', label: 'Ukradeni identitet' },
    { view: 'NONEXISTENT_PLACE_INTRO', label: 'Mjesto koje ne postoji' },
    { view: 'QUESTION_ROULETTE_INTRO', label: "Pitanje na izvol'te" },
    { view: 'CHAPTERS', label: 'Poglavlja' },
    { view: 'LEADERBOARD', label: 'Rang lista' },
    { view: 'HOW_TO_PLAY', label: 'Upute' },
    ...(profile?.role === 'admin' ? [{ view: 'ADMIN' as AppView, label: 'Admin' }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#04040e]/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 lg:gap-6">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('HOME')}
          className="font-display text-base sm:text-lg font-semibold tracking-wider title-crystal whitespace-nowrap shrink-0 cursor-pointer focus-neon"
        >
          Iluzija ili stvarnost
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Glavna navigacija" className="hidden md:flex items-center gap-3 lg:gap-4 xl:gap-5 text-xs xl:text-sm overflow-x-auto">
          {navItems.map((item) => {
            const active =
              currentView === item.view ||
              (item.view === 'STOLEN_IDENTITY_INTRO' && currentView === 'STOLEN_IDENTITY_PLAY') ||
              (item.view === 'NONEXISTENT_PLACE_INTRO' && currentView === 'NONEXISTENT_PLACE_PLAY') ||
              (item.view === 'QUESTION_ROULETTE_INTRO' &&
                (currentView === 'QUESTION_ROULETTE_PLAY' || currentView === 'QUESTION_ROULETTE_FINAL')) ||
              (item.view === 'CHAPTERS' && (currentView === 'PLAYING' || currentView === 'CASE_SUMMARY'));
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => onNavigate(item.view)}
                className={`relative py-1 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-neon ${
                  active ? 'text-cyan-200 font-medium' : 'text-slate-400 hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[19px] h-[2px] bg-gradient-to-r from-cyan-400 to-fuchsia-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action (+ quiet mute affordance) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Uključi zvuk' : 'Isključi zvuk'}
            title={muted ? 'Uključi zvuk' : 'Isključi zvuk'}
            className="w-10 h-10 inline-flex items-center justify-center text-slate-400 hover:text-cyan-200 transition-colors cursor-pointer focus-neon shrink-0"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {profile ? (
            <button
              type="button"
              onClick={() => onNavigate('PROFILE')}
              className="inline-flex items-center gap-2.5 pl-1.5 pr-3.5 py-1 text-xs sm:text-sm font-medium text-white border border-violet-400/50 bg-violet-500/15 hover:bg-violet-500/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-neon max-w-[180px]"
            >
              <AvatarPortrait avatar={profile.avatar} size="xs" showRing />
              <span className="truncate">{profile.username}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="px-4 py-2 text-xs sm:text-sm font-medium text-white border border-cyan-400/55 bg-cyan-500/15 hover:bg-cyan-500/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-neon"
            >
              Prijavi se
            </button>
          )}
        </div>
      </div>

      {/* Compact mobile text nav strip */}
      <nav
        aria-label="Mobilna navigacija"
        className="md:hidden flex items-center justify-between gap-2 overflow-x-auto border-t border-white/5 px-3 h-10 text-xs"
      >
        {navItems.map((item) => {
          const active =
            currentView === item.view ||
            (item.view === 'STOLEN_IDENTITY_INTRO' && currentView === 'STOLEN_IDENTITY_PLAY') ||
            (item.view === 'NONEXISTENT_PLACE_INTRO' && currentView === 'NONEXISTENT_PLACE_PLAY') ||
            (item.view === 'QUESTION_ROULETTE_INTRO' &&
              (currentView === 'QUESTION_ROULETTE_PLAY' || currentView === 'QUESTION_ROULETTE_FINAL')) ||
            (item.view === 'CHAPTERS' && (currentView === 'PLAYING' || currentView === 'CASE_SUMMARY'));
          return (
            <button
              key={item.view}
              type="button"
              onClick={() => onNavigate(item.view)}
              className={`px-1.5 py-1 whitespace-nowrap shrink-0 cursor-pointer ${
                active ? 'text-cyan-200 font-semibold' : 'text-slate-400'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
