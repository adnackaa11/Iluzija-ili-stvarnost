import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Shield,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import {
  createDetectiveNote,
  deleteDetectiveNote,
  deleteUserSession,
  fetchDetectiveNotes,
  fetchUserSessions,
  resetPlayerProgress,
  updateDetectiveNote,
  updateProfileSettings,
} from '../services/apiService';
import {
  VALIDATION_LIMITS,
  type ChapterId,
  type DetectiveNote,
  type GameSessionRecord,
  type UserProfile,
} from '../types/game';
import { AvatarPortrait } from './AvatarPortrait';

interface ProfileViewProps {
  profile: UserProfile;
  onProfileUpdated: (profile: UserProfile) => void;
  onEditAvatar: () => void;
  onOpenAdmin: () => void;
  onSignOut: () => void;
  onPlayChapters: () => void;
}

function formatDate(iso?: string): string {
  if (!iso) return 'Upravo sada';
  try {
    return new Date(iso).toLocaleDateString('hr-HR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

export function ProfileView({
  profile,
  onProfileUpdated,
  onEditAvatar,
  onOpenAdmin,
  onSignOut,
  onPlayChapters,
}: ProfileViewProps) {
  const [username, setUsername] = useState(profile.username);
  const [isPublic, setIsPublic] = useState(profile.isPublicOnLeaderboard);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [sessions, setSessions] = useState<GameSessionRecord[]>([]);
  const [notes, setNotes] = useState<DetectiveNote[]>([]);
  const [loadingSub, setLoadingSub] = useState(true);
  const [subError, setSubError] = useState<string | null>(null);

  // Create / edit note form
  const [noteChapter, setNoteChapter] = useState<ChapterId>('ch1');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteError, setNoteError] = useState<string | null>(null);

  // Reset confirmation
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);

  const loadSubcollections = useCallback(async () => {
    setLoadingSub(true);
    setSubError(null);
    try {
      const [sessList, noteList] = await Promise.all([fetchUserSessions(), fetchDetectiveNotes()]);
      setSessions(sessList);
      setNotes(noteList);
    } catch {
      setSubError('Nije moguće učitati historiju i bilješke iz baze.');
    } finally {
      setLoadingSub(false);
    }
  }, []);

  useEffect(() => {
    void loadSubcollections();
  }, [loadSubcollections]);

  useEffect(() => {
    setUsername(profile.username);
    setIsPublic(profile.isPublicOnLeaderboard);
  }, [profile.username, profile.isPublicOnLeaderboard]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setProfileNotice(null);
    setProfileError(null);
    const trimmed = username.trim();
    if (
      trimmed.length < VALIDATION_LIMITS.USERNAME_MIN ||
      !VALIDATION_LIMITS.USERNAME_PATTERN.test(trimmed)
    ) {
      setProfileError('Korisničko ime mora imati najmanje 2 znaka (slova, brojevi, _, . ili -).');
      return;
    }
    if (trimmed === profile.username && isPublic === profile.isPublicOnLeaderboard) {
      setProfileNotice('Nema novih izmjena za čuvanje.');
      return;
    }
    setSavingProfile(true);
    try {
      const updated = await updateProfileSettings(trimmed, isPublic);
      onProfileUpdated(updated);
      setProfileNotice('Postavke profila su sačuvane u bazi podataka.');
    } catch (err) {
      setProfileError(
        err instanceof Error ? err.message : 'Greška pri čuvanju postavki profila.'
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveNote = async (e: FormEvent) => {
    e.preventDefault();
    setNoteError(null);
    const t = noteTitle.trim();
    const c = noteContent.trim();
    if (!t || !c) {
      setNoteError('Unesite naslov i tekst bilješke.');
      return;
    }
    setSavingNote(true);
    try {
      if (editingNoteId) {
        const updated = await updateDetectiveNote(editingNoteId, {
          chapterId: noteChapter,
          title: t,
          content: c,
        });
        setNotes((prev) => prev.map((n) => (n.id === editingNoteId ? updated : n)));
        setEditingNoteId(null);
      } else {
        const created = await createDetectiveNote({
          chapterId: noteChapter,
          title: t,
          content: c,
        });
        setNotes((prev) => [created, ...prev]);
      }
      setNoteTitle('');
      setNoteContent('');
    } catch {
      setNoteError('Greška pri čuvanju bilješke u bazu podataka.');
    } finally {
      setSavingNote(false);
    }
  };

  const handleDeleteNote = async (id: string) => {
    try {
      await deleteDetectiveNote(id);
      setNotes((prev) => prev.filter((n) => n.id !== id));
      if (editingNoteId === id) {
        setEditingNoteId(null);
        setNoteTitle('');
        setNoteContent('');
      }
    } catch {
      setNoteError('Nije moguće obrisati bilješku.');
    }
  };

  const handleDeleteSession = async (id: string) => {
    try {
      await deleteUserSession(id);
      setSessions((prev) => prev.filter((s) => s.id !== id));
    } catch {
      setSubError('Nije moguće ukloniti zapis sesije.');
    }
  };

  const handleConfirmReset = async () => {
    setResetting(true);
    setProfileError(null);
    try {
      const updated = await resetPlayerProgress();
      onProfileUpdated(updated);
      setConfirmReset(false);
      setProfileNotice('Napredak i bodovi su vraćeni na početak.');
    } catch {
      setProfileError('Resetovanje napretka nije uspjelo.');
    } finally {
      setResetting(false);
    }
  };

  const accuracy =
    profile.totalAnswered > 0 ? Math.round((profile.totalCorrect / profile.totalAnswered) * 100) : 0;

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      {/* Header with Live Custom Avatar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-8 border-b border-white/10">
        <div className="flex items-center gap-5">
          <AvatarPortrait avatar={profile.avatar} size="lg" showRing />
          <div>
            <p className="text-xs tracking-[0.22em] text-cyan-300 uppercase mb-1">
              {profile.role === 'admin' ? 'Administratorski profil' : 'Profil istražitelja'}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold title-crystal">
              {profile.username}
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-300">
              {profile.rankTitle} · {profile.avatar.gender === 'female' ? 'Ženski lik' : 'Muški lik'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
          <button
            type="button"
            onClick={onEditAvatar}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white border border-cyan-400/60 bg-cyan-500/15 hover:bg-cyan-500/25 transition-colors cursor-pointer whitespace-nowrap focus-neon"
          >
            <Sparkles className="w-4 h-4 text-cyan-200" />
            Promijeni avatar
          </button>

          {profile.role === 'admin' && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white border border-violet-400/60 bg-violet-500/20 hover:bg-violet-500/30 transition-colors cursor-pointer whitespace-nowrap focus-neon"
            >
              <Shield className="w-4 h-4 text-fuchsia-200" />
              Admin panel
            </button>
          )}

          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm text-slate-200 border border-white/15 hover:border-fuchsia-400/60 hover:text-fuchsia-100 transition-colors cursor-pointer whitespace-nowrap focus-neon"
          >
            <LogOut className="w-4 h-4" />
            Odjavi se
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 border border-white/12 bg-[#070716] divide-x divide-y lg:divide-y-0 divide-white/10">
        <div className="p-5">
          <div className="text-xs text-slate-400 mb-1">Ukupno bodova</div>
          <div className="font-mono tabular-nums text-2xl font-semibold text-cyan-200">
            {profile.totalScore}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs text-slate-400 mb-1">Najbolje poglavlje</div>
          <div className="font-mono tabular-nums text-2xl font-semibold text-white">
            {profile.bestChapterScore}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs text-slate-400 mb-1">Tačnost</div>
          <div className="font-mono tabular-nums text-2xl font-semibold text-fuchsia-200">
            {profile.totalAnswered > 0 ? `${accuracy}%` : '—'}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs text-slate-400 mb-1">Otključano</div>
          <div className="font-mono tabular-nums text-2xl font-semibold text-slate-100">
            {profile.unlockedChapters.length} / {CHAPTERS.length}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Profile Settings (Username + Avatar link + Leaderboard visibility — NO email) */}
        <section className="lg:col-span-5 border border-white/12 bg-[#070716] p-6 space-y-6">
          <h2 className="font-display text-xl text-white">Postavke profila</h2>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="profile-name" className="text-xs text-slate-300">
                  Korisničko ime (Username)
                </label>
                <span className="text-[11px] font-mono tabular-nums text-slate-500">
                  {username.length}/{VALIDATION_LIMITS.USERNAME_MAX}
                </span>
              </div>
              <input
                id="profile-name"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value.slice(0, VALIDATION_LIMITS.USERNAME_MAX))}
                maxLength={VALIDATION_LIMITS.USERNAME_MAX}
                minLength={VALIDATION_LIMITS.USERNAME_MIN}
                required
                className="w-full px-3.5 py-2.5 text-sm bg-[#04040d] border border-white/15 text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <label className="flex items-start gap-3 p-3.5 border border-white/10 bg-[#04040d] cursor-pointer">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="mt-0.5 accent-cyan-400 w-4 h-4 shrink-0"
              />
              <span className="text-xs text-slate-300 leading-relaxed">
                Vidljiv na javnoj rang listi (prikazuju se avatar, korisničko ime, titula, tačnost i bodovi).
              </span>
            </label>

            {profileNotice && (
              <div className="p-3 border border-emerald-400/40 bg-emerald-950/30 text-xs text-emerald-200 flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                {profileNotice}
              </div>
            )}
            {profileError && (
              <div role="alert" className="p-3 border border-rose-400/40 bg-rose-950/30 text-xs text-rose-200">
                {profileError}
              </div>
            )}

            <button
              type="submit"
              disabled={savingProfile}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white border border-cyan-400/60 bg-cyan-500/15 hover:bg-cyan-500/25 transition-colors cursor-pointer disabled:opacity-50 focus-neon"
            >
              {savingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Sačuvaj postavke
            </button>
          </form>

          <div className="pt-5 border-t border-white/10">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Resetovanje napretka
            </h3>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-rose-200 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Vrati bodove i otključana poglavlja na početak
              </button>
            ) : (
              <div className="p-3.5 border border-rose-400/40 bg-rose-950/25 space-y-3">
                <p className="text-xs text-rose-100 leading-relaxed">
                  Jesi li siguran? Ukupni bodovi biće postavljeni na 0 i ponovo će biti otključano samo prvo poglavlje. Tvoj avatar i bilješke ostaju sačuvani.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={resetting}
                    onClick={() => void handleConfirmReset()}
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-rose-600/80 hover:bg-rose-600 cursor-pointer disabled:opacity-50"
                  >
                    {resetting ? 'Resetovanje...' : 'Potvrdi reset'}
                  </button>
                  <button
                    type="button"
                    disabled={resetting}
                    onClick={() => setConfirmReset(false)}
                    className="px-3 py-1.5 text-xs text-slate-300 border border-white/15 hover:text-white cursor-pointer"
                  >
                    Odustani
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Right: Detective Notes */}
        <section className="lg:col-span-7 border border-white/12 bg-[#070716] p-6 space-y-6">
          <div>
            <h2 className="font-display text-xl text-white">Dnevnik tragova</h2>
            <p className="text-xs text-slate-400 mt-1">
              Privatne bilješke o AI zagonetkama i zapažanjima — sačuvane u bazi podataka.
            </p>
          </div>

          <form onSubmit={handleSaveNote} className="space-y-3 pb-6 border-b border-white/10">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={noteChapter}
                onChange={(e) => setNoteChapter(e.target.value as ChapterId)}
                aria-label="Poglavlje bilješke"
                className="px-3 py-2 text-sm bg-[#04040d] border border-white/15 text-slate-100 focus:border-cyan-400 focus:outline-none"
              >
                {CHAPTERS.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {ch.number}. {ch.title}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value.slice(0, VALIDATION_LIMITS.NOTE_TITLE_MAX))}
                maxLength={VALIDATION_LIMITS.NOTE_TITLE_MAX}
                placeholder="Naslov zapažanja..."
                aria-label="Naslov bilješke"
                className="sm:col-span-2 px-3 py-2 text-sm bg-[#04040d] border border-white/15 text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <textarea
                rows={3}
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value.slice(0, VALIDATION_LIMITS.NOTE_CONTENT_MAX))}
                maxLength={VALIDATION_LIMITS.NOTE_CONTENT_MAX}
                placeholder="Zapiši detalj, pravilo ili trag koji si primijetio..."
                aria-label="Tekst bilješke"
                className="w-full px-3 py-2 text-sm bg-[#04040d] border border-white/15 text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none resize-none"
              />
              <div className="text-right text-[11px] font-mono tabular-nums text-slate-500 mt-1">
                {noteContent.length}/{VALIDATION_LIMITS.NOTE_CONTENT_MAX}
              </div>
            </div>

            {noteError && (
              <div role="alert" className="text-xs text-rose-200">
                {noteError}
              </div>
            )}

            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={savingNote}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white border border-violet-400/60 bg-violet-500/20 hover:bg-violet-500/30 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap focus-neon"
              >
                {savingNote ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : editingNoteId ? (
                  <Save className="w-4 h-4" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
                {editingNoteId ? 'Ažuriraj bilješku' : 'Dodaj bilješku'}
              </button>

              {editingNoteId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingNoteId(null);
                    setNoteTitle('');
                    setNoteContent('');
                    setNoteError(null);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs text-slate-400 hover:text-white border border-white/10 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  Otkaži
                </button>
              )}
            </div>
          </form>

          {loadingSub ? (
            <div className="py-8 flex items-center justify-center gap-2 text-sm text-slate-400">
              <Loader2 className="w-4 h-4 animate-spin text-cyan-300" />
              Učitavanje bilješki...
            </div>
          ) : notes.length === 0 ? (
            <p className="text-sm text-slate-400 py-4">
              Još nemaš sačuvanih bilješki. Dodaj prvo zapažanje iznad.
            </p>
          ) : (
            <ul className="divide-y divide-white/10">
              {notes.map((note) => {
                const ch = CHAPTERS.find((c) => c.id === note.chapterId);
                return (
                  <li key={note.id} className="py-4 first:pt-0 last:pb-0 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="text-xs text-cyan-300 mb-0.5">
                        {ch ? `${ch.number}. ${ch.title}` : note.chapterId} ·{' '}
                        <span className="text-slate-500">{formatDate(note.updatedAt)}</span>
                      </div>
                      <h3 className="text-sm font-semibold text-white">{note.title}</h3>
                      <p className="text-sm text-slate-300 mt-1 leading-relaxed whitespace-pre-wrap break-words">
                        {note.content}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        aria-label="Uredi bilješku"
                        onClick={() => {
                          setEditingNoteId(note.id);
                          setNoteChapter(note.chapterId);
                          setNoteTitle(note.title);
                          setNoteContent(note.content);
                        }}
                        className="w-8 h-8 inline-flex items-center justify-center text-slate-400 hover:text-cyan-200 cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Obriši bilješku"
                        onClick={() => void handleDeleteNote(note.id)}
                        className="w-8 h-8 inline-flex items-center justify-center text-slate-400 hover:text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* Session history */}
      <section className="border border-white/12 bg-[#070716] p-6">
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2 className="font-display text-xl text-white">Historija završenih poglavlja</h2>
          <button
            type="button"
            onClick={onPlayChapters}
            className="text-xs text-cyan-300 hover:text-cyan-100 underline underline-offset-4 cursor-pointer whitespace-nowrap"
          >
            Igraj novo poglavlje
          </button>
        </div>

        {subError && <p className="text-xs text-rose-200 mb-4">{subError}</p>}

        {loadingSub ? (
          <div className="py-8 flex items-center justify-center gap-2 text-sm text-slate-400">
            <Loader2 className="w-4 h-4 animate-spin text-cyan-300" />
            Učitavanje historije...
          </div>
        ) : sessions.length === 0 ? (
          <p className="text-sm text-slate-400 py-4">
            Još nisi završio nijedno poglavlje. Započni prvi slučaj da ovdje vidiš evidenciju rezultata.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[580px] text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs text-slate-400 uppercase tracking-wider">
                  <th className="py-3 pr-4">Poglavlje</th>
                  <th className="py-3 px-3 text-right">Tačno</th>
                  <th className="py-3 px-3 text-right">Tragovi</th>
                  <th className="py-3 px-3 text-right">Vrijeme</th>
                  <th className="py-3 px-3 text-right">Bodovi</th>
                  <th className="py-3 px-3 text-right">Datum</th>
                  <th className="py-3 pl-3 w-10" />
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {sessions.map((s) => (
                  <tr key={s.id} className="text-slate-200">
                    <td className="py-3.5 pr-4 font-medium">{s.chapterTitle}</td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums">
                      {s.correctCount}/{s.totalQuestions}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-400">
                      {s.hintsUsed}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-400">
                      {s.durationSec}s
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums font-semibold text-cyan-200">
                      +{s.score}
                    </td>
                    <td className="py-3.5 px-3 text-right text-xs text-slate-400 whitespace-nowrap">
                      {formatDate(s.createdAt)}
                    </td>
                    <td className="py-3.5 pl-3 text-right">
                      <button
                        type="button"
                        aria-label="Ukloni zapis"
                        onClick={() => void handleDeleteSession(s.id)}
                        className="w-8 h-8 inline-flex items-center justify-center text-slate-500 hover:text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
