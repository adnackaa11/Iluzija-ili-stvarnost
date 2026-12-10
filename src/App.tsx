/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { CHAPTERS } from './data/chapters';
import {
  ApiError,
  fetchCurrentUser,
  getAuthToken,
  recordChapterCompletion,
  setAuthToken,
} from './services/apiService';
import type {
  AppView,
  AuthTabMode,
  ChapterId,
  CompletedRoundOutcome,
  UserProfile,
} from './types/game';
import { soundFX } from './utils/sound';
import { AdminView } from './components/AdminView';
import { AppTopBar } from './components/AppTopBar';
import { AuthScreen } from './components/AuthScreen';
import { AvatarCreatorView } from './components/AvatarCreatorView';
import { CaseSummaryView } from './components/CaseSummaryView';
import { ChaptersView } from './components/ChaptersView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FirstGameIntroView } from './components/FirstGameIntroView';
import { GamePlayView } from './components/GamePlayView';
import { HomeScreen } from './components/HomeScreen';
import { HowToPlayView } from './components/HowToPlayView';
import { LeaderboardView } from './components/LeaderboardView';
import { MachineOrHumanPlayView } from './components/MachineOrHumanPlayView';
import { MjestoNePostojiIntroView } from './components/MjestoNePostojiIntroView';
import { MjestoNePostojiPlayView } from './components/MjestoNePostojiPlayView';
import { PitanjeNaIzvolteIntroView } from './components/PitanjeNaIzvolteIntroView';
import { PitanjeNaIzvoltePlayView } from './components/PitanjeNaIzvoltePlayView';
import { PosljednjiTestView } from './components/PosljednjiTestView';
import { ProfileView } from './components/ProfileView';
import { UkradeniIdentitetIntroView } from './components/UkradeniIdentitetIntroView';
import { UkradeniIdentitetPlayView } from './components/UkradeniIdentitetPlayView';
import { WelcomeWorldView } from './components/WelcomeWorldView';

function AppShell() {
  const [view, setView] = useState<AppView>('HOME');
  const [authTab, setAuthTab] = useState<AuthTabMode>('login');
  const [authGateNotice, setAuthGateNotice] = useState<string | null>(null);
  const [isPostRegistrationAvatar, setIsPostRegistrationAvatar] = useState(false);

  const [activeChapterId, setActiveChapterId] = useState<ChapterId>('ch1');
  const [playInstance, setPlayInstance] = useState(0);
  const [lastOutcome, setLastOutcome] = useState<CompletedRoundOutcome | null>(null);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [savingSession, setSavingSession] = useState(false);

  // Sound preference
  const [muted, setMuted] = useState(false);

  // Subtle transient banner notification
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) return;
    let active = true;
    fetchCurrentUser()
      .then((user) => {
        if (active) setProfile(user);
      })
      .catch(() => {
        setAuthToken(null);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundFX.setMuted(next);
    if (!next) soundFX.click();
  };

  const openAuth = (mode: AuthTabMode, gateNotice: string | null = null) => {
    soundFX.click();
    setAuthTab(mode);
    setAuthGateNotice(gateNotice);
    setView('AUTH');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleNavigate = (nextView: AppView) => {
    soundFX.click();
    // Enforce strict authentication gate for games, profile, avatar creator, and admin
    if (
      !profile &&
      (nextView === 'WELCOME_WORLD' ||
        nextView === 'FIRST_GAME_INTRO' ||
        nextView === 'STOLEN_IDENTITY_INTRO' ||
        nextView === 'STOLEN_IDENTITY_PLAY' ||
        nextView === 'NONEXISTENT_PLACE_INTRO' ||
        nextView === 'NONEXISTENT_PLACE_PLAY' ||
        nextView === 'QUESTION_ROULETTE_INTRO' ||
        nextView === 'QUESTION_ROULETTE_PLAY' ||
        nextView === 'QUESTION_ROULETTE_FINAL' ||
        nextView === 'CHAPTERS' ||
        nextView === 'PLAYING' ||
        nextView === 'CASE_SUMMARY' ||
        nextView === 'PROFILE' ||
        nextView === 'CREATE_AVATAR' ||
        nextView === 'ADMIN')
    ) {
      openAuth('login', 'Prijavi se ili se registruj da bi pristupio igrama i svom profilu.');
      return;
    }

    if (nextView === 'ADMIN' && profile?.role !== 'admin') {
      showToast('Pristup je dozvoljen samo administratoru.');
      return;
    }

    setAuthGateNotice(null);
    if (
      nextView === 'STOLEN_IDENTITY_PLAY' ||
      nextView === 'NONEXISTENT_PLACE_PLAY' ||
      nextView === 'QUESTION_ROULETTE_PLAY' ||
      nextView === 'QUESTION_ROULETTE_FINAL'
    ) {
      setPlayInstance((n) => n + 1);
    }
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleRegistered = (user: UserProfile) => {
    soundFX.unlock();
    setProfile(user);
    setAuthGateNotice(null);
    setIsPostRegistrationAvatar(false);
    setView('WELCOME_WORLD');
    showToast(`Račun ${user.username} i avatar su sačuvani! Dobrodošao u svijet iluzija.`);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleLoggedIn = (user: UserProfile) => {
    soundFX.unlock();
    setProfile(user);
    setAuthGateNotice(null);
    setView('WELCOME_WORLD');
    showToast(
      user.role === 'admin'
        ? `Dobrodošao nazad, administratore ${user.username}.`
        : `Dobrodošao nazad, ${user.username}.`
    );
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleAvatarSaved = (updated: UserProfile) => {
    soundFX.unlock();
    setProfile(updated);
    if (isPostRegistrationAvatar) {
      setIsPostRegistrationAvatar(false);
      setView('WELCOME_WORLD');
      showToast('Avatar je sačuvan u bazi! Dobrodošao u svijet iluzija.');
    } else {
      setView('PROFILE');
      showToast('Avatar je uspješno ažuriran.');
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleSignOut = () => {
    soundFX.click();
    setAuthToken(null);
    setProfile(null);
    setLastOutcome(null);
    setView('HOME');
    showToast('Uspješno si odjavljen.');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleStartChapter = (chapterId: ChapterId) => {
    if (!profile) {
      openAuth('login', 'Prijavi se da bi pokrenuo poglavlje.');
      return;
    }
    soundFX.click();
    setActiveChapterId(chapterId);
    setPlayInstance((n) => n + 1);
    setView('PLAYING');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleFinishChapter = async (result: {
    score: number;
    correctCount: number;
    totalQuestions: number;
    hintsUsed: number;
    durationSec: number;
    answers: CompletedRoundOutcome['answers'];
  }) => {
    if (!profile) {
      openAuth('login', 'Sesija je istekla. Prijavi se ponovo.');
      return;
    }
    const chapter = CHAPTERS.find((c) => c.id === activeChapterId) ?? CHAPTERS[0];

    setSavingSession(true);
    try {
      const saved = await recordChapterCompletion({
        chapterId: chapter.id,
        chapterTitle: chapter.title,
        score: result.score,
        correctCount: result.correctCount,
        totalQuestions: result.totalQuestions,
        hintsUsed: result.hintsUsed,
        durationSec: result.durationSec,
      });
      setProfile(saved.user);
      setLastOutcome({
        chapterId: chapter.id,
        chapterTitle: chapter.title,
        ...result,
        unlockedNextChapter: saved.unlockedNext,
        savedToCloud: true,
      });
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setAuthToken(null);
        showToast('Sesija je istekla. Prijavi se ponovo za trajno čuvanje rezultata.');
      } else {
        showToast('Greška pri čuvanju rezultata u bazu podataka.');
      }
      setLastOutcome({
        chapterId: chapter.id,
        chapterTitle: chapter.title,
        ...result,
        savedToCloud: false,
      });
    } finally {
      setSavingSession(false);
    }

    setView('CASE_SUMMARY');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const activeChapter = CHAPTERS.find((c) => c.id === activeChapterId) ?? CHAPTERS[0];
  const hideTopChrome =
    view === 'HOME' ||
    view === 'AUTH' ||
    view === 'CREATE_AVATAR' ||
    view === 'WELCOME_WORLD' ||
    view === 'FIRST_GAME_INTRO' ||
    view === 'STOLEN_IDENTITY_INTRO' ||
    view === 'STOLEN_IDENTITY_PLAY' ||
    view === 'NONEXISTENT_PLACE_INTRO' ||
    view === 'NONEXISTENT_PLACE_PLAY' ||
    view === 'QUESTION_ROULETTE_INTRO' ||
    view === 'QUESTION_ROULETTE_PLAY' ||
    view === 'QUESTION_ROULETTE_FINAL' ||
    (view === 'PLAYING' && activeChapter.id === 'ch1') ||
    (view === 'CASE_SUMMARY' && lastOutcome?.chapterId === 'ch1');

  return (
    <div className="min-h-dvh bg-[#030309] text-slate-100 flex flex-col">
      {!hideTopChrome && (
        <AppTopBar
          currentView={view}
          profile={profile}
          muted={muted}
          onToggleMute={handleToggleMute}
          onNavigate={handleNavigate}
          onOpenLogin={() => openAuth('login')}
        />
      )}

      <div className="flex-1">
        {view === 'HOME' && (
          <HomeScreen
            profile={profile}
            authReady
            muted={muted}
            onToggleMute={handleToggleMute}
            onStartGame={() => {
              if (!profile) {
                openAuth('login', 'Prijavi se ili se registruj kako bi pristupio igrama.');
              } else {
                handleNavigate('WELCOME_WORLD');
              }
            }}
            onOpenRegister={() => openAuth('register')}
            onOpenLogin={() => openAuth('login')}
            onNavigate={handleNavigate}
            onSignOut={handleSignOut}
          />
        )}

        {view === 'AUTH' && (
          <AuthScreen
            initialTab={authTab}
            gateNotice={authGateNotice}
            onBackHome={() => handleNavigate('HOME')}
            onRegistered={handleRegistered}
            onLoggedIn={handleLoggedIn}
          />
        )}

        {view === 'CREATE_AVATAR' && profile && (
          <AvatarCreatorView
            profile={profile}
            isPostRegistration={isPostRegistrationAvatar}
            onBack={() => handleNavigate('PROFILE')}
            onSaved={handleAvatarSaved}
          />
        )}

        {view === 'WELCOME_WORLD' && profile && (
          <WelcomeWorldView
            profile={profile}
            muted={muted}
            onToggleMute={handleToggleMute}
            onEnterWorld={() => handleNavigate('FIRST_GAME_INTRO')}
            onOpenChapters={() => handleNavigate('CHAPTERS')}
          />
        )}

        {view === 'FIRST_GAME_INTRO' && profile && (
          <FirstGameIntroView
            onBack={() => handleNavigate('WELCOME_WORLD')}
            onStartInvestigation={() => handleStartChapter('ch1')}
          />
        )}

        {view === 'STOLEN_IDENTITY_INTRO' && profile && (
          <UkradeniIdentitetIntroView
            onBack={() => handleNavigate('CHAPTERS')}
            onOpenDossier={() => handleNavigate('STOLEN_IDENTITY_PLAY')}
          />
        )}

        {view === 'STOLEN_IDENTITY_PLAY' && profile && (
          <UkradeniIdentitetPlayView
            key={playInstance}
            userId={profile.uid}
            onExit={() => handleNavigate('STOLEN_IDENTITY_INTRO')}
            onOpenNonexistentPlace={() => handleNavigate('NONEXISTENT_PLACE_INTRO')}
            onProfileUpdated={setProfile}
          />
        )}

        {view === 'NONEXISTENT_PLACE_INTRO' && profile && (
          <MjestoNePostojiIntroView
            onBack={() => handleNavigate('CHAPTERS')}
            onStartInvestigation={() => handleNavigate('NONEXISTENT_PLACE_PLAY')}
          />
        )}

        {view === 'NONEXISTENT_PLACE_PLAY' && profile && (
          <MjestoNePostojiPlayView
            key={playInstance}
            userId={profile.uid}
            onExit={() => handleNavigate('NONEXISTENT_PLACE_INTRO')}
            onOpenQuestionGame={() => handleNavigate('QUESTION_ROULETTE_INTRO')}
            onProfileUpdated={setProfile}
          />
        )}

        {view === 'QUESTION_ROULETTE_INTRO' && profile && (
          <PitanjeNaIzvolteIntroView
            onBack={() => handleNavigate('CHAPTERS')}
            onStartGame={() => handleNavigate('QUESTION_ROULETTE_PLAY')}
            onOpenFinalTest={() => handleNavigate('QUESTION_ROULETTE_FINAL')}
          />
        )}

        {view === 'QUESTION_ROULETTE_PLAY' && profile && (
          <PitanjeNaIzvoltePlayView
            key={playInstance}
            onExit={() => handleNavigate('QUESTION_ROULETTE_INTRO')}
            onOpenFinalTest={() => handleNavigate('QUESTION_ROULETTE_FINAL')}
          />
        )}

        {view === 'QUESTION_ROULETTE_FINAL' && profile && (
          <PosljednjiTestView
            key={playInstance}
            onBackToQuestions={() => handleNavigate('QUESTION_ROULETTE_PLAY')}
            onReplayQuestionGame={() => handleNavigate('QUESTION_ROULETTE_PLAY')}
            onGoHome={() => handleNavigate('HOME')}
          />
        )}

        {view === 'CHAPTERS' && profile && (
          <ChaptersView
            profile={profile}
            guestUnlocked={profile.unlockedChapters}
            guestCompleted={profile.completedChapters}
            guestScore={profile.totalScore}
            onSelectChapter={handleStartChapter}
            onOpenFirstGame={() => handleNavigate('FIRST_GAME_INTRO')}
            onOpenStolenIdentity={() => handleNavigate('STOLEN_IDENTITY_INTRO')}
            onOpenNonexistentPlace={() => handleNavigate('NONEXISTENT_PLACE_INTRO')}
            onOpenQuestionGame={() => handleNavigate('QUESTION_ROULETTE_INTRO')}
            onOpenAuth={(mode) => openAuth(mode)}
          />
        )}

        {view === 'PLAYING' && profile && (
          activeChapter.id === 'ch1' ? (
            <MachineOrHumanPlayView
              key={`${activeChapter.id}-${playInstance}`}
              chapter={activeChapter}
              saving={savingSession}
              onExit={() => handleNavigate('FIRST_GAME_INTRO')}
              onFinish={handleFinishChapter}
            />
          ) : (
            <GamePlayView
              key={`${activeChapter.id}-${playInstance}`}
              chapter={activeChapter}
              saving={savingSession}
              onExit={() => handleNavigate('CHAPTERS')}
              onFinish={handleFinishChapter}
            />
          )
        )}

        {view === 'CASE_SUMMARY' && profile && lastOutcome && (
          <CaseSummaryView
            outcome={lastOutcome}
            isSignedIn={Boolean(profile)}
            onReplay={handleStartChapter}
            onPlayNext={handleStartChapter}
            onNavigate={handleNavigate}
            onOpenRegister={() => openAuth('register')}
            onOpenStolenIdentity={() => handleNavigate('STOLEN_IDENTITY_INTRO')}
          />
        )}

        {view === 'LEADERBOARD' && (
          <LeaderboardView
            currentUserId={profile?.uid ?? null}
            onStartGame={() => handleNavigate('CHAPTERS')}
            onOpenRegister={() => openAuth('register')}
          />
        )}

        {view === 'PROFILE' && profile && (
          <ProfileView
            profile={profile}
            onProfileUpdated={setProfile}
            onEditAvatar={() => {
              setIsPostRegistrationAvatar(false);
              setView('CREATE_AVATAR');
              window.scrollTo({ top: 0, behavior: 'instant' });
            }}
            onOpenAdmin={() => handleNavigate('ADMIN')}
            onSignOut={handleSignOut}
            onPlayChapters={() => handleNavigate('CHAPTERS')}
          />
        )}

        {view === 'ADMIN' && profile?.role === 'admin' && (
          <AdminView currentUserId={profile.id} />
        )}

        {view === 'HOW_TO_PLAY' && (
          <HowToPlayView onStartGame={() => handleNavigate('CHAPTERS')} />
        )}
      </div>

      {!hideTopChrome && (
        <footer className="border-t border-white/10 py-6 px-4 sm:px-6 text-center text-xs text-slate-500">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <span className="font-display tracking-wider text-slate-400">Iluzija ili stvarnost</span>
            <span>Igraj · Razmišljaj · Otključaj</span>
          </div>
        </footer>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-3 bg-[#09091c]/95 border border-cyan-400/50 text-xs sm:text-sm text-cyan-100 shadow-[0_0_30px_rgba(56,225,255,0.2)] max-w-[92vw] text-center"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppShell />
    </ErrorBoundary>
  );
}
