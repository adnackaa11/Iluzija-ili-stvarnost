import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Award,
  Check,
  ChevronsRight,
  Eye,
  EyeOff,
  Heart,
  KeyRound,
  Loader2,
  Lock,
  LogIn,
  Shield,
  ShieldCheck,
  User,
  UserPlus,
} from 'lucide-react';
import {
  AVATAR_HAIRSTYLES,
  HAIR_COLORS,
  getDefaultAvatarForGender,
  type AvatarConfig,
  type AvatarGender,
} from '../data/avatars';
import {
  claimAdminAccount,
  getAdminBootstrapStatus,
  loginUser,
  registerUser,
} from '../services/apiService';
import { VALIDATION_LIMITS, type AuthTabMode, type UserProfile } from '../types/game';
import { AvatarDuoHeader, AvatarPortrait } from './AvatarPortrait';

interface AuthScreenProps {
  initialTab: AuthTabMode;
  gateNotice?: string | null;
  onBackHome: () => void;
  onRegistered: (user: UserProfile) => void;
  onLoggedIn: (user: UserProfile) => void;
}

const REMEMBERED_USER_KEY = 'iluzija_remembered_username';
const LOGIN_DUO_IMAGE = '/src/assets/images/login_characters_duo_1796824932607.jpg';

const HEX_INPUT_OUTER_CLIP =
  'polygon(14px 0, calc(100% - 14px) 0, 100% 50%, calc(100% - 14px) 100%, 14px 100%, 0 50%)';
const HEX_INPUT_INNER_CLIP =
  'polygon(13px 0, calc(100% - 13px) 0, 100% 50%, calc(100% - 13px) 100%, 13px 100%, 0 50%)';
const OCT_CARD_OUTER_CLIP =
  'polygon(22px 0, calc(100% - 22px) 0, 100% 22px, 100% calc(100% - 22px), calc(100% - 22px) 100%, 22px 100%, 0 calc(100% - 22px), 0 22px)';
const OCT_CARD_INNER_CLIP =
  'polygon(21px 0, calc(100% - 21px) 0, 100% 21px, 100% calc(100% - 21px), calc(100% - 21px) 100%, 21px 100%, 0 calc(100% - 21px), 0 21px)';

export function AuthScreen({
  initialTab,
  gateNotice,
  onBackHome,
  onRegistered,
  onLoggedIn,
}: AuthScreenProps) {
  const [tab, setTab] = useState<AuthTabMode>(initialTab);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [forgotInfo, setForgotInfo] = useState(false);
  const [duoImgFailed, setDuoImgFailed] = useState(false);

  // Live avatar builder state inside Registration view
  const [regAvatar, setRegAvatar] = useState<AvatarConfig>(() => getDefaultAvatarForGender('male'));

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // First-run admin bootstrap state
  const [needsAdminSetup, setNeedsAdminSetup] = useState(false);
  const [showAdminSetup, setShowAdminSetup] = useState(false);
  const [adminUser, setAdminUser] = useState('');
  const [adminPass, setAdminPass] = useState('');

  useEffect(() => {
    setTab(initialTab);
    setError(null);
    setForgotInfo(false);
  }, [initialTab]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(REMEMBERED_USER_KEY);
      if (saved) {
        setUsername(saved);
        setRememberMe(true);
      }
    } catch {
      // ignore storage access issues
    }
  }, []);

  useEffect(() => {
    let active = true;
    void getAdminBootstrapStatus()
      .then((res) => {
        if (active) setNeedsAdminSetup(res.needsAdminSetup);
      })
      .catch(() => {
        // ignore silently
      });
    return () => {
      active = false;
    };
  }, []);

  const genderHairstyles = AVATAR_HAIRSTYLES.filter((h) => h.gender === regAvatar.gender);
  const activeHairLabel =
    genderHairstyles.find((h) => h.id === regAvatar.hairStyle)?.label ?? '';
  const activeHairColorLabel =
    HAIR_COLORS.find((c) => c.hex === regAvatar.hairColor)?.label ?? '';
  const isUsernameValid =
    username.trim().length >= VALIDATION_LIMITS.USERNAME_MIN &&
    VALIDATION_LIMITS.USERNAME_PATTERN.test(username.trim());

  const handleRegGenderChange = (nextGender: AvatarGender) => {
    if (nextGender === regAvatar.gender) return;
    const defaults = getDefaultAvatarForGender(nextGender);
    setRegAvatar((prev) => ({
      ...prev,
      gender: nextGender,
      character: defaults.character,
      hairStyle: defaults.hairStyle,
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setForgotInfo(false);

    const trimmedUser = username.trim();
    if (
      trimmedUser.length < VALIDATION_LIMITS.USERNAME_MIN ||
      trimmedUser.length > VALIDATION_LIMITS.USERNAME_MAX ||
      !VALIDATION_LIMITS.USERNAME_PATTERN.test(trimmedUser)
    ) {
      setError('Korisničko ime mora imati 2 do 24 znaka (slova, brojevi, _, . ili -).');
      return;
    }

    if (password.length < VALIDATION_LIMITS.PASSWORD_MIN) {
      setError(`Šifra mora imati najmanje ${VALIDATION_LIMITS.PASSWORD_MIN} znaka.`);
      return;
    }

    if (tab === 'register' && password !== confirmPassword) {
      setError('Šifra i potvrda šifre se ne podudaraju.');
      return;
    }

    setBusy(true);
    try {
      if (tab === 'register') {
        const res = await registerUser(trimmedUser, password, regAvatar);
        try {
          if (rememberMe) {
            window.localStorage.setItem(REMEMBERED_USER_KEY, res.user.username);
          }
        } catch {
          // ignore
        }
        onRegistered(res.user);
      } else {
        const res = await loginUser(trimmedUser, password);
        try {
          if (rememberMe) {
            window.localStorage.setItem(REMEMBERED_USER_KEY, res.user.username);
          } else {
            window.localStorage.removeItem(REMEMBERED_USER_KEY);
          }
        } catch {
          // ignore
        }
        onLoggedIn(res.user);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Greška pri komunikaciji sa serverom.');
    } finally {
      setBusy(false);
    }
  };

  const handleAdminClaim = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmed = adminUser.trim();
    if (trimmed.length < 2 || adminPass.length < 4) {
      setError('Unesi administratorsko korisničko ime (min 2 znaka) i šifru (min 4 znaka).');
      return;
    }
    setBusy(true);
    try {
      const res = await claimAdminAccount(trimmed, adminPass);
      setNeedsAdminSetup(false);
      setShowAdminSetup(false);
      onLoggedIn(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Postavljanje administratora nije uspjelo.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="relative min-h-dvh w-full overflow-hidden bg-[#030309] flex flex-col justify-between px-4 sm:px-8 py-6">
      {/* Mystical cyan/violet atmospheric glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 50% 55% at 18% 42%, rgba(34, 211, 238, 0.16), transparent 72%), radial-gradient(ellipse 50% 55% at 82% 45%, rgba(192, 86, 255, 0.2), transparent 72%)',
        }}
      />

      {/* Subtle ambient butterflies & nocturnal roses matching login design */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg viewBox="0 0 80 120" className="absolute left-[4%] top-[16%] w-10 h-14 text-cyan-400/45 animate-drift-slow">
          <polygon points="40,4 74,48 44,114 8,62" fill="rgba(56,225,255,0.06)" stroke="currentColor" strokeWidth="1.4" />
        </svg>
        <svg viewBox="0 0 80 120" className="absolute right-[5%] top-[22%] w-11 h-15 text-fuchsia-400/45 animate-drift-delayed">
          <polygon points="38,6 72,56 36,112 10,48" fill="rgba(192,86,255,0.06)" stroke="currentColor" strokeWidth="1.4" />
        </svg>

        {/* Bottom dark nocturnal rose silhouettes */}
        <svg
          viewBox="0 0 560 120"
          className="absolute inset-x-0 bottom-0 w-full max-w-2xl mx-auto h-24 opacity-45"
          fill="none"
        >
          <g stroke="#1e3a5f" strokeWidth="1.2" fill="#050816">
            <circle cx="80" cy="94" r="24" />
            <circle cx="80" cy="94" r="14" stroke="#38bdf8" strokeOpacity="0.35" />
            <circle cx="135" cy="108" r="20" />
            <circle cx="280" cy="112" r="22" stroke="#7c3aed" strokeOpacity="0.3" />
            <circle cx="425" cy="106" r="21" stroke="#a855f7" strokeOpacity="0.35" />
            <circle cx="480" cy="92" r="25" stroke="#c084fc" strokeOpacity="0.3" />
          </g>
        </svg>
      </div>

      {/* Top Navigation Row */}
      <div className="relative z-20 max-w-6xl w-full mx-auto flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackHome}
          disabled={busy}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-medium text-slate-200 hover:text-white border border-cyan-400/35 bg-[#070716]/90 hover:border-cyan-300/75 hover:bg-cyan-500/10 transition-all cursor-pointer focus-neon"
        >
          <ArrowLeft className="w-4 h-4 text-cyan-300" />
          Početna
        </button>

        <div className="hidden sm:flex items-center gap-2 text-[11px] text-slate-400 font-display tracking-[0.26em] uppercase">
          <span>IGRAJ</span>
          <span className="text-cyan-300">·</span>
          <span>RAZMIŠLJAJ</span>
          <span className="text-fuchsia-300">·</span>
          <span>OTKRIVAJ</span>
        </div>
      </div>

      {/* Center Content */}
      <div className="relative z-10 max-w-5xl w-full mx-auto my-auto py-4 sm:py-6">
        {gateNotice && (
          <div className="max-w-lg mx-auto mb-4 p-3.5 border border-cyan-400/45 bg-cyan-950/30 text-xs sm:text-sm text-cyan-100 text-center">
            {gateNotice}
          </div>
        )}

        {tab === 'login' && !showAdminSetup ? (
          /* LOGIN VIEW — Faithful to user's attached Prijavi se screenshot */
          <div className="max-w-[460px] mx-auto flex flex-col items-center">
            {/* Character duo illustration seamlessly framing the top of the card */}
            <div className="relative w-full max-w-[440px] -mb-9 sm:-mb-11 z-0 flex justify-center overflow-hidden">
              {!duoImgFailed ? (
                <div className="relative w-full aspect-[16/9]">
                  <img
                    src={LOGIN_DUO_IMAGE}
                    alt="Dva misteriozna istražitelja — muški i ženski lik u cijan i ljubičastoj izmaglici"
                    referrerPolicy="no-referrer"
                    onError={() => setDuoImgFailed(true)}
                    className="w-full h-full object-cover object-top"
                  />
                  {/* Seamless edge fade into #030309 */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(3,3,9,0.75) 0%, rgba(3,3,9,0.02) 24%, rgba(3,3,9,0.05) 70%, #030309 100%), linear-gradient(90deg, #030309 0%, transparent 18%, transparent 82%, #030309 100%)',
                    }}
                  />
                </div>
              ) : (
                <div className="py-4">
                  <AvatarDuoHeader />
                </div>
              )}
            </div>

            {/* Outer glowing double-bordered octagonal card */}
            <div
              className="relative z-10 w-full p-[1.5px]"
              style={{
                clipPath: OCT_CARD_OUTER_CLIP,
                background: 'linear-gradient(135deg, #38e1ff 0%, #6366f1 50%, #d946ef 100%)',
                boxShadow: '0 0 46px rgba(56,225,255,0.2), 0 0 54px rgba(192,86,255,0.22)',
              }}
            >
              <div
                className="relative bg-[#050511]/95 px-5 sm:px-8 pt-7 pb-7"
                style={{ clipPath: OCT_CARD_INNER_CLIP }}
              >
                {/* Inner subtle second chamfered border */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[6px] opacity-35"
                  style={{
                    clipPath:
                      'polygon(17px 0, calc(100% - 17px) 0, 100% 17px, 100% calc(100% - 17px), calc(100% - 17px) 100%, 17px 100%, 0 calc(100% - 17px), 0 17px)',
                    border: '1px solid rgba(167, 139, 250, 0.5)',
                  }}
                />

                <div className="relative z-10 flex flex-col items-center text-center mb-6">
                  <div className="inline-flex items-center gap-2.5">
                    <User className="w-6 h-6 text-violet-300 fill-violet-300/20" />
                    <h1 className="font-display text-2xl sm:text-[2rem] font-semibold text-white tracking-wide">
                      Prijavi se
                    </h1>
                  </div>
                  <div className="mt-2 h-[1.5px] w-48 bg-gradient-to-r from-cyan-400 via-indigo-400 to-fuchsia-400 shadow-[0_0_10px_rgba(56,225,255,0.45)]" />
                  <p className="mt-3 text-sm text-slate-200 inline-flex items-center gap-1.5">
                    <span>Dobrodošao nazad!</span>
                    <Heart className="w-4 h-4 text-violet-300" />
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="relative z-10 space-y-4">
                  {/* Chamfered hexagonal Username input (NO email) */}
                  <div
                    className="p-[1.5px] transition-all focus-within:brightness-125"
                    style={{
                      clipPath: HEX_INPUT_OUTER_CLIP,
                      background: 'linear-gradient(90deg, rgba(56,225,255,0.75) 0%, rgba(139,92,246,0.72) 55%, rgba(217,70,239,0.78) 100%)',
                    }}
                  >
                    <div
                      className="flex items-center bg-[#060614] px-4"
                      style={{ clipPath: HEX_INPUT_INNER_CLIP }}
                    >
                      <User className="w-4 h-4 text-slate-200 shrink-0" />
                      <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value.slice(0, VALIDATION_LIMITS.USERNAME_MAX))}
                        maxLength={VALIDATION_LIMITS.USERNAME_MAX}
                        autoComplete="username"
                        placeholder="Korisničko ime ili nadimak"
                        aria-label="Korisničko ime ili nadimak"
                        required
                        className="w-full px-3 py-3 text-sm bg-transparent text-white placeholder:text-slate-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Chamfered hexagonal Password input with eye toggle */}
                  <div
                    className="p-[1.5px] transition-all focus-within:brightness-125"
                    style={{
                      clipPath: HEX_INPUT_OUTER_CLIP,
                      background: 'linear-gradient(90deg, rgba(56,225,255,0.72) 0%, rgba(139,92,246,0.76) 55%, rgba(217,70,239,0.82) 100%)',
                    }}
                  >
                    <div
                      className="flex items-center bg-[#060614] pl-4 pr-2"
                      style={{ clipPath: HEX_INPUT_INNER_CLIP }}
                    >
                      <Lock className="w-4 h-4 text-slate-200 shrink-0" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value.slice(0, VALIDATION_LIMITS.PASSWORD_MAX))}
                        maxLength={VALIDATION_LIMITS.PASSWORD_MAX}
                        autoComplete="current-password"
                        placeholder="Šifra"
                        aria-label="Šifra"
                        required
                        className="w-full px-3 py-3 text-sm bg-transparent text-white placeholder:text-slate-400 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Sakrij šifru' : 'Prikaži šifru'}
                        className="px-2.5 py-2 text-slate-300 hover:text-cyan-200 cursor-pointer"
                      >
                        {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Remember me & Forgot password */}
                  <div className="flex items-center justify-between gap-2 px-1 text-xs">
                    <label className="inline-flex items-center gap-2 text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="accent-cyan-400 w-4 h-4 rounded-sm"
                      />
                      <span>Zapamti me</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => setForgotInfo((v) => !v)}
                      className="inline-flex items-center gap-1.5 text-violet-200 hover:text-cyan-200 underline underline-offset-4 cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5 text-violet-300" />
                      <span>Zaboravili ste šifru?</span>
                    </button>
                  </div>

                  {forgotInfo && (
                    <div className="p-3 border border-cyan-400/35 bg-cyan-950/25 text-xs text-cyan-100 leading-relaxed">
                      Administrator može resetovati tvoju šifru kroz Admin panel nakon prijave na administratorski račun.
                    </div>
                  )}

                  {error && (
                    <div role="alert" className="p-3 border border-rose-400/45 bg-rose-950/35 text-xs text-rose-200">
                      {error}
                    </div>
                  )}

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={busy}
                      className="group relative w-full p-[1.5px] transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer focus-neon"
                      style={{
                        clipPath: HEX_INPUT_OUTER_CLIP,
                        background:
                          'linear-gradient(90deg, #38e1ff 0%, #818cf8 50%, #e879f9 100%)',
                        boxShadow:
                          '0 0 26px rgba(56,225,255,0.28), 0 0 30px rgba(217,70,239,0.24)',
                      }}
                    >
                      <div
                        className="w-full py-3.5 px-6 flex items-center justify-center gap-3 bg-gradient-to-r from-[#07162b] via-[#09081b] to-[#200833] group-hover:from-[#0a2140] group-hover:via-[#0d0a26] group-hover:to-[#2b0b44] transition-colors"
                        style={{ clipPath: HEX_INPUT_INNER_CLIP }}
                      >
                        {busy ? (
                          <Loader2 className="w-5 h-5 animate-spin text-cyan-200" />
                        ) : (
                          <LogIn className="w-5 h-5 text-cyan-300" />
                        )}
                        <span className="font-display text-lg font-semibold tracking-wide text-white">
                          {busy ? 'Prijavljivanje...' : 'Prijavi se'}
                        </span>
                      </div>
                    </button>
                  </div>
                </form>

                {/* Divider */}
                <div className="relative z-10 my-4 flex items-center gap-3">
                  <span className="h-px flex-1 bg-gradient-to-r from-transparent to-cyan-400/55" />
                  <span className="text-xs text-slate-300">ili</span>
                  <span className="h-px flex-1 bg-gradient-to-l from-transparent to-fuchsia-400/55" />
                </div>

                <div className="relative z-10 text-center text-xs sm:text-sm text-slate-200">
                  <span>Nemate nalog? </span>
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setTab('register');
                    }}
                    className="inline-flex items-center gap-1 text-fuchsia-300 hover:text-cyan-200 font-medium underline underline-offset-4 cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Registrujte se</span>
                  </button>
                </div>

                {needsAdminSetup && (
                  <div className="relative z-10 mt-4 pt-3 border-t border-white/10 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setShowAdminSetup(true);
                      }}
                      className="inline-flex items-center gap-1.5 text-[11px] text-cyan-300/90 hover:text-cyan-100 cursor-pointer"
                    >
                      <Shield className="w-3.5 h-3.5" />
                      <span>Prvo postavljanje administratorskog računa</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : showAdminSetup ? (
          /* ONE-TIME ADMIN SETUP CARD */
          <div className="max-w-md mx-auto border border-cyan-400/45 bg-[#060614]/95 p-7 shadow-[0_0_50px_rgba(56,225,255,0.16)]">
            <div className="flex items-center gap-2.5 mb-2">
              <Shield className="w-5 h-5 text-cyan-300" />
              <h1 className="font-display text-xl font-semibold text-white">
                Postavljanje administratora
              </h1>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed mb-5">
              Jednokratno postavljanje glavnog administratorskog računa u PostgreSQL bazi. Nakon čuvanja, ova opcija se automatski zaključava.
            </p>

            <form onSubmit={handleAdminClaim} className="space-y-4">
              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Administratorsko ime</label>
                <input
                  type="text"
                  value={adminUser}
                  onChange={(e) => setAdminUser(e.target.value.slice(0, VALIDATION_LIMITS.USERNAME_MAX))}
                  placeholder="npr. adna"
                  required
                  className="w-full px-3.5 py-2.5 text-sm bg-[#04040e] border border-cyan-400/45 text-white focus:border-cyan-300 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Administratorska šifra</label>
                <input
                  type="password"
                  value={adminPass}
                  onChange={(e) => setAdminPass(e.target.value.slice(0, VALIDATION_LIMITS.PASSWORD_MAX))}
                  placeholder="Unesi šifru..."
                  required
                  className="w-full px-3.5 py-2.5 text-sm bg-[#04040e] border border-violet-400/45 text-white focus:border-fuchsia-300 focus:outline-none"
                />
              </div>

              {error && (
                <div role="alert" className="p-3 border border-rose-400/45 bg-rose-950/35 text-xs text-rose-200">
                  {error}
                </div>
              )}

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={busy}
                  className="flex-1 py-2.5 px-4 text-sm font-semibold text-white bg-gradient-to-r from-cyan-500/80 to-fuchsia-600/80 hover:from-cyan-500 hover:to-fuchsia-600 cursor-pointer disabled:opacity-60"
                >
                  {busy ? 'Čuvanje...' : 'Sačuvaj administratora'}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setError(null);
                    setShowAdminSetup(false);
                  }}
                  className="py-2.5 px-4 text-sm text-slate-300 border border-white/15 hover:text-white cursor-pointer"
                >
                  Nazad
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* REGISTRATION VIEW — Faithful to user's Registracija mockup with live avatar creator */
          <div className="max-w-[540px] mx-auto flex flex-col items-center pt-4">
            <div className="relative w-full">
              {/* Top Chamfered Crest Header: [+user] Registracija */}
              <div className="absolute left-1/2 -top-5 -translate-x-1/2 z-20">
                <div
                  className="p-[1.5px]"
                  style={{
                    clipPath: HEX_INPUT_OUTER_CLIP,
                    background: 'linear-gradient(90deg, #38e1ff 0%, #6366f1 50%, #e879f9 100%)',
                    boxShadow: '0 0 24px rgba(56,225,255,0.28)',
                  }}
                >
                  <div
                    className="bg-[#060615] px-7 py-2 inline-flex items-center gap-2.5"
                    style={{ clipPath: HEX_INPUT_INNER_CLIP }}
                  >
                    <UserPlus className="w-5 h-5 text-white" />
                    <h1 className="font-display text-lg sm:text-xl font-semibold text-white tracking-wide whitespace-nowrap">
                      Registracija
                    </h1>
                  </div>
                </div>
              </div>

              {/* Double-bordered Octagonal Neon Card */}
              <div
                className="w-full p-[1.5px]"
                style={{
                  clipPath: OCT_CARD_OUTER_CLIP,
                  background: 'linear-gradient(135deg, #38e1ff 0%, #6366f1 50%, #d946ef 100%)',
                  boxShadow: '0 0 44px rgba(56,225,255,0.18), 0 0 54px rgba(192,86,255,0.2)',
                }}
              >
                <div
                  className="relative bg-[#050511]/95 px-4 sm:px-7 pt-9 pb-6 space-y-5"
                  style={{ clipPath: OCT_CARD_INNER_CLIP }}
                >
                  {/* Subtle inner chamfered line */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[6px] opacity-30"
                    style={{
                      clipPath:
                        'polygon(17px 0, calc(100% - 17px) 0, 100% 17px, 100% calc(100% - 17px), calc(100% - 17px) 100%, 17px 100%, 0 calc(100% - 17px), 0 17px)',
                      border: '1px solid rgba(167, 139, 250, 0.5)',
                    }}
                  />

                  {/* Top Row: Live Avatar Preview + Step 1 (Gender) */}
                  <div className="relative z-10 flex flex-col sm:flex-row items-center gap-5 sm:gap-6 pt-1">
                    <div className="shrink-0 flex justify-center">
                      <AvatarPortrait
                        avatar={regAvatar}
                        size="lg"
                        showRing
                        className="w-28 h-28 sm:w-32 sm:h-32"
                      />
                    </div>

                    <div className="w-full flex-1 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs sm:text-sm font-medium text-slate-200">
                          1. Odaberi spol:
                        </p>
                        <span
                          className={`text-xs font-medium ${
                            regAvatar.gender === 'male' ? 'text-cyan-300' : 'text-fuchsia-300'
                          }`}
                        >
                          {regAvatar.gender === 'male' ? 'Muško' : 'Žensko'}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => handleRegGenderChange('male')}
                          className="group relative p-[1.5px] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer focus-neon"
                          style={{
                            clipPath: HEX_INPUT_OUTER_CLIP,
                            background:
                              regAvatar.gender === 'male'
                                ? 'linear-gradient(90deg, #38e1ff 0%, #60a5fa 100%)'
                                : 'rgba(139, 92, 246, 0.35)',
                            boxShadow:
                              regAvatar.gender === 'male'
                                ? '0 0 22px rgba(56,225,255,0.35)'
                                : 'none',
                          }}
                        >
                          <div
                            className={`w-full py-2.5 px-4 flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold transition-colors ${
                              regAvatar.gender === 'male'
                                ? 'bg-cyan-950/75 text-white'
                                : 'bg-[#070718] text-slate-300 group-hover:text-white'
                            }`}
                            style={{ clipPath: HEX_INPUT_INNER_CLIP }}
                          >
                            <span aria-hidden="true" className="text-base leading-none text-cyan-300">
                              ♂
                            </span>
                            <span>Muško</span>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleRegGenderChange('female')}
                          className="group relative p-[1.5px] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer focus-neon"
                          style={{
                            clipPath: HEX_INPUT_OUTER_CLIP,
                            background:
                              regAvatar.gender === 'female'
                                ? 'linear-gradient(90deg, #c084fc 0%, #f472b6 100%)'
                                : 'rgba(139, 92, 246, 0.35)',
                            boxShadow:
                              regAvatar.gender === 'female'
                                ? '0 0 22px rgba(217,70,239,0.38)'
                                : 'none',
                          }}
                        >
                          <div
                            className={`w-full py-2.5 px-4 flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold transition-colors ${
                              regAvatar.gender === 'female'
                                ? 'bg-fuchsia-950/70 text-white'
                                : 'bg-[#070718] text-slate-300 group-hover:text-white'
                            }`}
                            style={{ clipPath: HEX_INPUT_INNER_CLIP }}
                          >
                            <span aria-hidden="true" className="text-base leading-none text-fuchsia-300">
                              ♀
                            </span>
                            <span>Žensko</span>
                          </div>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* 2. Odaberi frizuru */}
                  <div className="relative z-10">
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="text-xs sm:text-sm font-medium text-slate-200">
                        2. Odaberi frizuru:
                      </span>
                      <span className="text-xs text-cyan-300 font-medium">{activeHairLabel}</span>
                    </div>

                    <div className="grid grid-cols-4 gap-2.5">
                      {genderHairstyles.map((hair) => {
                        const selected = regAvatar.hairStyle === hair.id;
                        return (
                          <button
                            key={hair.id}
                            type="button"
                            onClick={() =>
                              setRegAvatar((prev) => ({ ...prev, hairStyle: hair.id }))
                            }
                            className="flex flex-col items-center text-center group cursor-pointer focus-neon"
                          >
                            <div
                              className={`relative w-full aspect-square p-0.5 rounded-xl border bg-[#070716] flex items-center justify-center transition-all duration-200 ${
                                selected
                                  ? 'border-cyan-300 shadow-[0_0_18px_rgba(56,225,255,0.48)] -translate-y-0.5'
                                  : 'border-violet-400/35 group-hover:border-white/50'
                              }`}
                            >
                              <AvatarPortrait
                                avatar={{ ...regAvatar, hairStyle: hair.id }}
                                size="sm"
                                shape="rounded"
                                showRing={false}
                                className="w-full h-full"
                              />
                              {selected && (
                                <span className="absolute -bottom-1.5 -right-1.5 z-20 w-5 h-5 rounded-full bg-sky-400 text-[#030309] inline-flex items-center justify-center shadow-md ring-2 ring-[#050511]">
                                  <Check className="w-3 h-3 stroke-[3]" />
                                </span>
                              )}
                            </div>
                            <span
                              className={`mt-2 text-[11px] sm:text-xs leading-tight line-clamp-1 ${
                                selected ? 'text-cyan-300 font-semibold' : 'text-slate-300'
                              }`}
                            >
                              {hair.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 3. Odaberi boju kose */}
                  <div className="relative z-10">
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="text-xs sm:text-sm font-medium text-slate-200">
                        3. Odaberi boju kose:
                      </span>
                      <span className="text-xs text-slate-300">{activeHairColorLabel}</span>
                    </div>
                    <div className="grid grid-cols-7 gap-2 place-items-center">
                      {HAIR_COLORS.map((swatch) => {
                        const active = regAvatar.hairColor === swatch.hex;
                        return (
                          <button
                            key={swatch.hex}
                            type="button"
                            onClick={() =>
                              setRegAvatar((prev) => ({ ...prev, hairColor: swatch.hex }))
                            }
                            aria-label={`Boja kose: ${swatch.label}`}
                            title={swatch.label}
                            className={`relative w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 transition-transform duration-150 cursor-pointer focus-neon ${
                              active
                                ? 'border-cyan-300 scale-110 shadow-[0_0_16px_rgba(56,225,255,0.78)]'
                                : 'border-white/25 hover:scale-105'
                            }`}
                            style={{
                              background: `radial-gradient(circle at 32% 28%, ${swatch.highlightHex} 0%, ${swatch.hex} 58%, #04040c 100%)`,
                            }}
                          >
                            {active && (
                              <span className="absolute -bottom-1 -right-1 z-20 w-4 h-4 rounded-full bg-sky-400 text-[#030309] inline-flex items-center justify-center shadow-sm ring-1 ring-[#050511]">
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Registration Form Fields (NO email) */}
                  <form onSubmit={handleSubmit} className="relative z-10 space-y-3 pt-1">
                    {/* Username */}
                    <div
                      className="p-[1.5px] transition-all focus-within:brightness-125"
                      style={{
                        clipPath: HEX_INPUT_OUTER_CLIP,
                        background:
                          'linear-gradient(90deg, rgba(56,225,255,0.75) 0%, rgba(139,92,246,0.72) 55%, rgba(217,70,239,0.78) 100%)',
                      }}
                    >
                      <div
                        className="flex items-center bg-[#060614] px-4"
                        style={{ clipPath: HEX_INPUT_INNER_CLIP }}
                      >
                        <User className="w-4 h-4 text-slate-200 shrink-0" />
                        <input
                          type="text"
                          value={username}
                          onChange={(e) =>
                            setUsername(e.target.value.slice(0, VALIDATION_LIMITS.USERNAME_MAX))
                          }
                          maxLength={VALIDATION_LIMITS.USERNAME_MAX}
                          autoComplete="username"
                          placeholder="Korisničko ime ili nadimak"
                          aria-label="Korisničko ime ili nadimak"
                          required
                          className="w-full px-3 py-2.5 text-sm bg-transparent text-white placeholder:text-slate-400 focus:outline-none"
                        />
                        <Award
                          className={`w-4 h-4 shrink-0 transition-colors ${
                            isUsernameValid ? 'text-amber-300' : 'text-slate-600'
                          }`}
                          aria-hidden="true"
                        />
                      </div>
                    </div>

                    {/* Password */}
                    <div
                      className="p-[1.5px] transition-all focus-within:brightness-125"
                      style={{
                        clipPath: HEX_INPUT_OUTER_CLIP,
                        background:
                          'linear-gradient(90deg, rgba(56,225,255,0.72) 0%, rgba(139,92,246,0.76) 55%, rgba(217,70,239,0.82) 100%)',
                      }}
                    >
                      <div
                        className="flex items-center bg-[#060614] pl-4 pr-2"
                        style={{ clipPath: HEX_INPUT_INNER_CLIP }}
                      >
                        <Lock className="w-4 h-4 text-slate-200 shrink-0" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) =>
                            setPassword(e.target.value.slice(0, VALIDATION_LIMITS.PASSWORD_MAX))
                          }
                          maxLength={VALIDATION_LIMITS.PASSWORD_MAX}
                          autoComplete="new-password"
                          placeholder="Šifra"
                          aria-label="Šifra"
                          required
                          className="w-full px-3 py-2.5 text-sm bg-transparent text-white placeholder:text-slate-400 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          aria-label={showPassword ? 'Sakrij šifru' : 'Prikaži šifru'}
                          className="px-2.5 py-1.5 text-slate-300 hover:text-cyan-200 cursor-pointer"
                        >
                          {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Confirm Password */}
                    <div
                      className="p-[1.5px] transition-all focus-within:brightness-125"
                      style={{
                        clipPath: HEX_INPUT_OUTER_CLIP,
                        background:
                          'linear-gradient(90deg, rgba(56,225,255,0.72) 0%, rgba(139,92,246,0.76) 55%, rgba(217,70,239,0.82) 100%)',
                      }}
                    >
                      <div
                        className="flex items-center bg-[#060614] pl-4 pr-2"
                        style={{ clipPath: HEX_INPUT_INNER_CLIP }}
                      >
                        <Lock className="w-4 h-4 text-slate-200 shrink-0" />
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          value={confirmPassword}
                          onChange={(e) =>
                            setConfirmPassword(
                              e.target.value.slice(0, VALIDATION_LIMITS.PASSWORD_MAX)
                            )
                          }
                          maxLength={VALIDATION_LIMITS.PASSWORD_MAX}
                          autoComplete="new-password"
                          placeholder="Potvrdi šifru"
                          aria-label="Potvrdi šifru"
                          required
                          className="w-full px-3 py-2.5 text-sm bg-transparent text-white placeholder:text-slate-400 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword((v) => !v)}
                          aria-label={showConfirmPassword ? 'Sakrij potvrdu šifre' : 'Prikaži potvrdu šifre'}
                          className="px-2.5 py-1.5 text-slate-300 hover:text-cyan-200 cursor-pointer"
                        >
                          {showConfirmPassword ? (
                            <Eye className="w-4 h-4" />
                          ) : (
                            <EyeOff className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Security notice */}
                    <p className="flex items-center justify-center gap-1.5 text-[11px] sm:text-xs text-slate-300 pt-0.5 text-center">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Profil, avatar i šifrovana lozinka čuvaju se sigurno u bazi.</span>
                    </p>

                    {error && (
                      <div
                        role="alert"
                        className="p-3 border border-rose-400/45 bg-rose-950/35 text-xs text-rose-200"
                      >
                        {error}
                      </div>
                    )}

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={busy}
                        className="group relative w-full p-[1.5px] transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer focus-neon"
                        style={{
                          clipPath: HEX_INPUT_OUTER_CLIP,
                          background:
                            'linear-gradient(90deg, #38e1ff 0%, #818cf8 50%, #e879f9 100%)',
                          boxShadow:
                            '0 0 26px rgba(56,225,255,0.28), 0 0 32px rgba(217,70,239,0.26)',
                        }}
                      >
                        <div
                          className="w-full py-3.5 px-6 flex items-center justify-center gap-3 bg-gradient-to-r from-[#07162b] via-[#09081b] to-[#200833] group-hover:from-[#0a2140] group-hover:via-[#0d0a26] group-hover:to-[#2b0b44] transition-colors"
                          style={{ clipPath: HEX_INPUT_INNER_CLIP }}
                        >
                          {busy ? (
                            <Loader2 className="w-5 h-5 animate-spin text-cyan-200" />
                          ) : (
                            <UserPlus className="w-5 h-5 text-cyan-300" />
                          )}
                          <span className="font-display text-lg font-semibold tracking-wide text-white">
                            {busy ? 'Kreiranje računa...' : 'Registruj se'}
                          </span>
                          {!busy && (
                            <ChevronsRight className="w-5 h-5 text-fuchsia-300 transition-transform group-hover:translate-x-0.5" />
                          )}
                        </div>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>

            {/* Bottom Link: Već imaš nalog? Prijavi se */}
            <div className="mt-5 text-center text-xs sm:text-sm text-slate-200">
              <span>Već imaš nalog? </span>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setTab('login');
                }}
                className="text-fuchsia-300 hover:text-cyan-200 font-medium underline underline-offset-4 cursor-pointer"
              >
                Prijavi se
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="h-4" aria-hidden="true" />
    </main>
  );
}
