import { useCallback, useEffect, useState } from 'react';
import { KeyRound, Loader2, RefreshCw, Shield, Trash2 } from 'lucide-react';
import {
  adminDeleteUser,
  adminResetUserPassword,
  fetchAdminUsers,
} from '../services/apiService';
import { VALIDATION_LIMITS, type AdminUserSummary } from '../types/game';
import { AvatarPortrait } from './AvatarPortrait';

interface AdminViewProps {
  currentUserId: number;
}

export function AdminView({ currentUserId }: AdminViewProps) {
  const [usersList, setUsersList] = useState<AdminUserSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [resetTargetId, setResetTargetId] = useState<number | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchAdminUsers();
      setUsersList(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nije moguće učitati korisnike.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const handleResetPassword = async (id: number, username: string) => {
    setError(null);
    setNotice(null);
    if (newPassword.length < VALIDATION_LIMITS.PASSWORD_MIN) {
      setError(`Nova šifra mora imati najmanje ${VALIDATION_LIMITS.PASSWORD_MIN} znaka.`);
      return;
    }
    setBusyId(id);
    try {
      await adminResetUserPassword(id, newPassword);
      setNotice(`Šifra za korisnika ${username} je uspješno resetovana.`);
      setResetTargetId(null);
      setNewPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Resetovanje šifre nije uspjelo.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteUser = async (id: number, username: string) => {
    setError(null);
    setNotice(null);
    setBusyId(id);
    try {
      await adminDeleteUser(id);
      setUsersList((prev) => prev.filter((u) => u.id !== id));
      setNotice(`Korisnički račun ${username} je uklonjen.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Brisanje nije uspjelo.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-white/10">
        <div>
          <p className="text-xs tracking-[0.22em] text-cyan-300 uppercase mb-2 inline-flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5" />
            <span>Administratorski pregled</span>
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold title-crystal">
            Upravljanje računima
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Pregled svih registrovanih korisnika, njihovih avatara i resetovanje zaboravljenih šifri u PostgreSQL bazi.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadUsers()}
          disabled={loading}
          className="px-4 py-2 text-sm text-slate-200 border border-white/15 bg-[#070716] hover:border-cyan-400/60 inline-flex items-center gap-2 cursor-pointer disabled:opacity-50 self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Osvježi
        </button>
      </div>

      {notice && (
        <div className="p-4 border border-emerald-400/40 bg-emerald-950/30 text-sm text-emerald-200">
          {notice}
        </div>
      )}
      {error && (
        <div role="alert" className="p-4 border border-rose-400/40 bg-rose-950/30 text-sm text-rose-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-20 flex items-center justify-center gap-2 text-slate-400">
          <Loader2 className="w-5 h-5 animate-spin text-cyan-300" />
          <span className="text-sm">Učitavanje korisnika...</span>
        </div>
      ) : (
        <div className="border border-white/12 bg-[#070716] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px] text-sm">
            <thead>
              <tr className="border-b border-white/12 text-xs text-slate-400 uppercase tracking-wider">
                <th className="py-3.5 px-4">Korisnik</th>
                <th className="py-3.5 px-4">Uloga</th>
                <th className="py-3.5 px-4">Titula</th>
                <th className="py-3.5 px-4 text-right">Poglavlja</th>
                <th className="py-3.5 px-4 text-right">Bodovi</th>
                <th className="py-3.5 px-4 text-right">Akcije</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {usersList.map((u) => (
                <tr key={u.id} className="text-slate-200">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <AvatarPortrait avatar={u.avatar} size="xs" showRing />
                      <span className="font-medium text-white">{u.username}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-300">
                    {u.role === 'admin' ? 'Administrator' : 'Igrač'}
                  </td>
                  <td className="py-3.5 px-4 text-slate-300">{u.rankTitle}</td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums">{u.completedCount}/4</td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-cyan-200">
                    {u.totalScore}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {resetTargetId === u.id ? (
                      <div className="inline-flex items-center gap-2 justify-end">
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Nova šifra"
                          className="px-2.5 py-1 text-xs bg-[#04040e] border border-cyan-400/50 text-white w-32 focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={busyId === u.id}
                          onClick={() => void handleResetPassword(u.id, u.username)}
                          className="px-2.5 py-1 text-xs bg-cyan-500/25 border border-cyan-400/60 text-white cursor-pointer"
                        >
                          Sačuvaj
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setResetTargetId(null);
                            setNewPassword('');
                          }}
                          className="px-2 py-1 text-xs text-slate-400 hover:text-white cursor-pointer"
                        >
                          Otkaži
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setResetTargetId(u.id);
                            setNewPassword('');
                          }}
                          title="Resetuj šifru"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs border border-white/15 hover:border-cyan-400/50 text-slate-200 cursor-pointer"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                          <span>Šifra</span>
                        </button>
                        {u.id !== currentUserId && (
                          <button
                            type="button"
                            disabled={busyId === u.id}
                            onClick={() => void handleDeleteUser(u.id, u.username)}
                            aria-label={`Obriši korisnika ${u.username}`}
                            className="p-1.5 text-slate-400 hover:text-rose-300 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
