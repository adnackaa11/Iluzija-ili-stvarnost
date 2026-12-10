import { useCallback, useEffect, useState } from 'react';
import { Loader2, RefreshCw, Search, Trophy } from 'lucide-react';
import { fetchPublicLeaderboard } from '../services/apiService';
import type { LeaderboardEntry } from '../types/game';
import { AvatarPortrait } from './AvatarPortrait';

interface LeaderboardViewProps {
  currentUserId: string | null;
  onStartGame: () => void;
  onOpenRegister: () => void;
}

export function LeaderboardView({
  currentUserId,
  onStartGame,
  onOpenRegister,
}: LeaderboardViewProps) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchPublicLeaderboard();
      setEntries(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Nije moguće učitati rang listu iz baze podataka.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const normalizedQuery = search.trim().toLowerCase();
  const filtered = normalizedQuery
    ? entries.filter(
        (e) =>
          e.username.toLowerCase().includes(normalizedQuery) ||
          e.rankTitle.toLowerCase().includes(normalizedQuery)
      )
    : entries;

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-white/10">
        <div>
          <p className="text-xs tracking-[0.22em] text-cyan-300 uppercase mb-2">
            Rang lista istražitelja
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold title-crystal">
            Najbolji istražitelji
          </h1>
          <p className="mt-2.5 text-sm text-slate-300 max-w-xl leading-relaxed">
            Javni prikaz igrača sa njihovim kreiranim avatarima, titulama i ukupnim bodovima iz baze podataka.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value.slice(0, 40))}
              placeholder="Pretraži nadimak..."
              aria-label="Pretraži rang listu"
              className="pl-9 pr-3 py-2 text-sm bg-[#070716] border border-white/15 text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none w-48 sm:w-56"
            />
          </div>
          <button
            type="button"
            onClick={() => void load()}
            disabled={loading}
            aria-label="Osvježi rang listu"
            className="px-3.5 py-2 text-sm text-slate-200 border border-white/15 bg-[#070716] hover:border-cyan-400/60 inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap focus-neon"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Osvježi</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center text-slate-400 gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-cyan-300" />
          <span className="text-sm">Učitavanje rezultata iz baze...</span>
        </div>
      ) : error ? (
        <div role="alert" className="mt-8 p-6 border border-rose-400/40 bg-rose-950/25 text-center">
          <p className="text-sm text-rose-200 mb-4">{error}</p>
          <button
            type="button"
            onClick={() => void load()}
            className="px-4 py-2 text-xs font-medium text-white border border-rose-300/50 hover:bg-rose-500/20 cursor-pointer"
          >
            Pokušaj ponovo
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-10 border border-white/12 bg-[#070716] p-12 text-center">
          <Trophy className="w-10 h-10 text-cyan-300/60 mx-auto mb-3" />
          <h2 className="font-display text-xl text-white mb-2">
            {normalizedQuery ? 'Nema rezultata za ovu pretragu' : 'Rang lista je još uvijek prazna'}
          </h2>
          <p className="text-sm text-slate-400 max-w-md mx-auto mb-6">
            {normalizedQuery
              ? 'Pokušaj s drugim korisničkim imenom ili obriši tekst pretrage.'
              : 'Budi prvi istražitelj koji će se registrovati i upisati svoj rezultat u bazu podataka.'}
          </p>
          {!normalizedQuery && (
            <div className="flex items-center justify-center gap-3 flex-wrap">
              {!currentUserId && (
                <button
                  type="button"
                  onClick={onOpenRegister}
                  className="px-5 py-2.5 text-sm font-medium text-white border border-cyan-400/60 bg-cyan-500/15 hover:bg-cyan-500/25 cursor-pointer whitespace-nowrap"
                >
                  Registruj se
                </button>
              )}
              <button
                type="button"
                onClick={onStartGame}
                className="px-5 py-2.5 text-sm font-medium text-white border border-violet-400/60 bg-violet-500/15 hover:bg-violet-500/25 cursor-pointer whitespace-nowrap"
              >
                Započni igru
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-8 border border-white/12 bg-[#070716] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-white/12 text-xs text-slate-400 uppercase tracking-wider">
                <th className="py-3.5 px-4 w-16">#</th>
                <th className="py-3.5 px-4">Istražitelj</th>
                <th className="py-3.5 px-4">Titula</th>
                <th className="py-3.5 px-4 text-right">Poglavlja</th>
                <th className="py-3.5 px-4 text-right">Tačnost</th>
                <th className="py-3.5 px-4 text-right">Bodovi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8 text-sm">
              {filtered.map((entry) => {
                const rank = entries.findIndex((x) => x.uid === entry.uid) + 1;
                const isMe = currentUserId === entry.uid;
                return (
                  <tr
                    key={entry.uid}
                    className={
                      isMe
                        ? 'bg-cyan-500/10 text-white'
                        : 'hover:bg-white/[0.02] text-slate-200 transition-colors'
                    }
                  >
                    <td className="py-4 px-4 font-mono tabular-nums font-semibold">
                      <span
                        className={
                          rank === 1
                            ? 'text-cyan-300'
                            : rank === 2
                              ? 'text-fuchsia-300'
                              : rank === 3
                                ? 'text-violet-300'
                                : 'text-slate-500'
                        }
                      >
                        {rank}.
                      </span>
                    </td>
                    <td className="py-4 px-4 font-medium">
                      <div className="flex items-center gap-3">
                        <AvatarPortrait avatar={entry.avatar} size="xs" showRing />
                        <span>
                          {entry.username}
                          {isMe && <span className="ml-2 text-xs text-cyan-300">(ti)</span>}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-slate-300">{entry.rankTitle}</td>
                    <td className="py-4 px-4 text-right font-mono tabular-nums text-slate-300">
                      {entry.completedCount} / 4
                    </td>
                    <td className="py-4 px-4 text-right font-mono tabular-nums text-slate-300">
                      {entry.accuracy}%
                    </td>
                    <td className="py-4 px-4 text-right font-mono tabular-nums font-semibold text-cyan-200">
                      {entry.totalScore}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
