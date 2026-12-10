import { useState } from 'react';
import { Check, ChevronLeft, Eye, Loader2, Palette, Sparkles, User } from 'lucide-react';
import {
  AVATAR_CHARACTERS,
  AVATAR_HAIRSTYLES,
  EYE_COLORS,
  HAIR_COLORS,
  getDefaultAvatarForGender,
  type AvatarConfig,
  type AvatarGender,
} from '../data/avatars';
import { saveUserAvatar } from '../services/apiService';
import type { UserProfile } from '../types/game';
import { AvatarPortrait } from './AvatarPortrait';
import { HexNeonButton } from './NeonEmblems';

interface AvatarCreatorViewProps {
  profile: UserProfile;
  isPostRegistration?: boolean;
  onBack?: () => void;
  onSaved: (updated: UserProfile) => void;
}

function normalizeAvatarForEditor(raw: AvatarConfig): AvatarConfig {
  const defaults = getDefaultAvatarForGender(raw.gender);
  const validChar = AVATAR_CHARACTERS.some((c) => c.gender === raw.gender && c.id === raw.character);
  const validHair = AVATAR_HAIRSTYLES.some((h) => h.gender === raw.gender && h.id === raw.hairStyle);
  const validHairColor = HAIR_COLORS.some((c) => c.hex === raw.hairColor);
  const validEyeColor = EYE_COLORS.some((c) => c.hex === raw.eyeColor);

  return {
    gender: raw.gender,
    character: validChar ? raw.character : defaults.character,
    hairStyle: validHair ? raw.hairStyle : defaults.hairStyle,
    hairColor: validHairColor ? raw.hairColor : defaults.hairColor,
    eyeColor: validEyeColor ? raw.eyeColor : defaults.eyeColor,
  };
}

export function AvatarCreatorView({
  profile,
  isPostRegistration = false,
  onBack,
  onSaved,
}: AvatarCreatorViewProps) {
  const [avatar, setAvatar] = useState<AvatarConfig>(() => normalizeAvatarForEditor(profile.avatar));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const genderCharacters = AVATAR_CHARACTERS.filter((c) => c.gender === avatar.gender);
  const genderHairstyles = AVATAR_HAIRSTYLES.filter((h) => h.gender === avatar.gender);

  const handleGenderChange = (nextGender: AvatarGender) => {
    if (nextGender === avatar.gender) return;
    const defaults = getDefaultAvatarForGender(nextGender);
    setAvatar((prev) => ({
      ...prev,
      gender: nextGender,
      character: defaults.character,
      hairStyle: defaults.hairStyle,
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const updated = await saveUserAvatar(avatar);
      onSaved(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Greška pri čuvanju avatara.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="relative min-h-dvh w-full overflow-hidden bg-[#030309] flex flex-col px-4 sm:px-8 py-6">
      {/* Ambient cyan & violet aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 46% 54% at 24% 48%, rgba(34, 211, 238, 0.16), transparent 72%), radial-gradient(ellipse 48% 56% at 76% 45%, rgba(192, 86, 255, 0.22), transparent 72%)',
        }}
      />

      {/* Top Header Crest: KREIRAJ AVATAR + Back button */}
      <header className="relative z-10 max-w-6xl w-full mx-auto flex items-center justify-between gap-4 pb-4">
        <div className="w-10" aria-hidden="true" />

        <div className="inline-flex items-center gap-3">
          <span className="hidden sm:block h-px w-12 bg-gradient-to-r from-transparent to-cyan-400" />
          <div className="px-6 py-2 border border-cyan-400/55 bg-[#070716]/90 shadow-[0_0_24px_rgba(56,225,255,0.2)]">
            <h1 className="font-display text-lg sm:text-xl font-semibold tracking-[0.14em] uppercase title-crystal">
              Kreiraj avatar
            </h1>
          </div>
          <span className="hidden sm:block h-px w-12 bg-gradient-to-l from-transparent to-fuchsia-400" />
        </div>

        {onBack && !isPostRegistration ? (
          <button
            type="button"
            onClick={onBack}
            disabled={saving}
            aria-label="Nazad na profil"
            className="w-10 h-10 rounded-full border border-white/25 bg-[#070716]/80 inline-flex items-center justify-center text-slate-200 hover:border-cyan-400 hover:text-white transition-colors cursor-pointer focus-neon"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        ) : (
          <div className="w-10" aria-hidden="true" />
        )}
      </header>

      {/* Main 2-column Avatar Studio */}
      <div className="relative z-10 max-w-6xl w-full mx-auto my-auto py-4 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Live Avatar Preview Stage */}
        <section
          aria-label="Prikaz avatara uživo"
          className="lg:col-span-5 flex flex-col items-center justify-center text-center"
        >
          <div className="relative flex items-center justify-center">
            <svg
              viewBox="0 0 60 90"
              aria-hidden="true"
              className="pointer-events-none absolute -left-8 top-4 w-9 h-14 text-cyan-300/70 animate-drift-slow"
            >
              <polygon points="30,4 54,36 32,86 6,46" fill="rgba(56,225,255,0.12)" stroke="currentColor" strokeWidth="1.4" />
            </svg>
            <svg
              viewBox="0 0 60 90"
              aria-hidden="true"
              className="pointer-events-none absolute -right-7 top-12 w-10 h-14 text-fuchsia-300/70 animate-drift-delayed"
            >
              <polygon points="30,4 54,40 28,86 8,44" fill="rgba(217,70,239,0.12)" stroke="currentColor" strokeWidth="1.4" />
            </svg>

            <AvatarPortrait avatar={avatar} size="xl" showRing />
          </div>

          <div className="mt-5">
            <div className="font-display text-lg text-white">{profile.username}</div>
            <p className="text-xs text-slate-400 mt-0.5">
              {avatar.gender === 'female' ? 'Ženski lik' : 'Muški lik'} ·{' '}
              {genderCharacters.find((c) => c.id === avatar.character)?.name} ·{' '}
              {genderHairstyles.find((h) => h.id === avatar.hairStyle)?.label}
            </p>
          </div>
        </section>

        {/* Customization Controls (Gender, Mood, HairStyle, HairColor, EyeColor — ZERO clothing) */}
        <section aria-label="Postavke izgleda avatara" className="lg:col-span-7 space-y-4">
          {/* 1. Gender (Muško / Žensko) & Character Style Picker */}
          <div className="border border-white/15 bg-[#070716]/90 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 text-sm font-medium text-white">
                <User className="w-4 h-4 text-cyan-300" />
                <span>Spol i stil avatara</span>
              </div>

              {/* Muško / Žensko Switcher */}
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#04040c] border border-white/12 rounded-full">
                <button
                  type="button"
                  onClick={() => handleGenderChange('male')}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    avatar.gender === 'male'
                      ? 'bg-cyan-500/25 text-cyan-100 border border-cyan-400/55'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  ♂ Muško
                </button>
                <button
                  type="button"
                  onClick={() => handleGenderChange('female')}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    avatar.gender === 'female'
                      ? 'bg-fuchsia-500/25 text-fuchsia-100 border border-fuchsia-400/55'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  ♀ Žensko
                </button>
              </div>
            </div>

            {/* Mood Style Options (Klasični / Cijan / Neon) */}
            <div className="grid grid-cols-3 gap-3">
              {genderCharacters.map((char) => {
                const selected = avatar.character === char.id;
                return (
                  <button
                    key={char.id}
                    type="button"
                    onClick={() => setAvatar((prev) => ({ ...prev, character: char.id }))}
                    className={`p-3 rounded-xl border flex flex-col items-center text-center transition-all cursor-pointer focus-neon ${
                      selected
                        ? 'border-cyan-300 bg-cyan-500/15 shadow-[0_0_20px_rgba(56,225,255,0.24)]'
                        : 'border-white/12 bg-[#04040e] hover:border-white/30'
                    }`}
                  >
                    <div className="relative">
                      <AvatarPortrait
                        avatar={{ ...avatar, character: char.id }}
                        size="md"
                        shape="rounded"
                        showRing={false}
                      />
                      {selected && (
                        <span className="absolute -bottom-1 -right-1 z-20 w-4 h-4 rounded-full bg-sky-400 text-[#030309] inline-flex items-center justify-center shadow-sm">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                      )}
                    </div>
                    <span className="mt-2 text-xs font-semibold text-white">{char.name}</span>
                    <span className="text-[11px] text-slate-400">{char.trait}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Hairstyle Selector (4-column grid matching registration) */}
          <div className="border border-white/15 bg-[#070716]/90 p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="inline-flex items-center gap-2 text-sm font-medium text-white">
                <Sparkles className="w-4 h-4 text-fuchsia-300" />
                <span>Odaberi frizuru</span>
              </div>
              <span className="text-xs text-cyan-300 font-medium">
                {genderHairstyles.find((h) => h.id === avatar.hairStyle)?.label}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {genderHairstyles.map((hair) => {
                const selected = avatar.hairStyle === hair.id;
                return (
                  <button
                    key={hair.id}
                    type="button"
                    onClick={() => setAvatar((prev) => ({ ...prev, hairStyle: hair.id }))}
                    className={`p-2 rounded-xl border flex flex-col items-center text-center transition-all cursor-pointer focus-neon ${
                      selected
                        ? 'border-cyan-300 bg-cyan-500/15 shadow-[0_0_18px_rgba(56,225,255,0.24)]'
                        : 'border-white/12 bg-[#04040e] hover:border-white/30'
                    }`}
                  >
                    <div className="relative w-full aspect-square">
                      <AvatarPortrait
                        avatar={{ ...avatar, hairStyle: hair.id }}
                        size="md"
                        shape="rounded"
                        showRing={false}
                        className="w-full h-full"
                      />
                      {selected && (
                        <span className="absolute -bottom-1 -right-1 z-20 w-4 h-4 rounded-full bg-sky-400 text-[#030309] inline-flex items-center justify-center shadow-sm">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                      )}
                    </div>
                    <span className="mt-2 text-xs font-medium text-slate-200 leading-tight">
                      {hair.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Hair Color & Eye Color Swatches */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="border border-white/15 bg-[#070716]/90 p-5">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="inline-flex items-center gap-2 text-sm font-medium text-white">
                  <Palette className="w-4 h-4 text-fuchsia-300" />
                  <span>Boja kose</span>
                </div>
                <span className="text-xs text-slate-300">
                  {HAIR_COLORS.find((c) => c.hex === avatar.hairColor)?.label ?? ''}
                </span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {HAIR_COLORS.map((swatch) => {
                  const active = avatar.hairColor === swatch.hex;
                  return (
                    <button
                      key={swatch.hex}
                      type="button"
                      onClick={() => setAvatar((prev) => ({ ...prev, hairColor: swatch.hex }))}
                      aria-label={`Boja kose: ${swatch.label}`}
                      title={swatch.label}
                      className={`relative w-9 h-9 rounded-full border-2 transition-transform cursor-pointer focus-neon ${
                        active
                          ? 'border-cyan-300 scale-110 shadow-[0_0_16px_rgba(56,225,255,0.8)]'
                          : 'border-white/25 hover:scale-105'
                      }`}
                      style={{
                        background: `radial-gradient(circle at 32% 28%, ${swatch.highlightHex} 0%, ${swatch.hex} 58%, #04040c 100%)`,
                      }}
                    >
                      {active && (
                        <span className="absolute -bottom-1 -right-1 z-20 w-4 h-4 rounded-full bg-sky-400 text-[#030309] inline-flex items-center justify-center shadow-sm">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border border-white/15 bg-[#070716]/90 p-5">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="inline-flex items-center gap-2 text-sm font-medium text-white">
                  <Eye className="w-4 h-4 text-cyan-300" />
                  <span>Boja očiju</span>
                </div>
                <span className="text-xs text-cyan-200">
                  {EYE_COLORS.find((c) => c.hex === avatar.eyeColor)?.label ?? ''}
                </span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {EYE_COLORS.map((swatch) => {
                  const active = avatar.eyeColor === swatch.hex;
                  return (
                    <button
                      key={swatch.hex}
                      type="button"
                      onClick={() => setAvatar((prev) => ({ ...prev, eyeColor: swatch.hex }))}
                      aria-label={`Boja očiju: ${swatch.label}`}
                      title={swatch.label}
                      className={`relative w-9 h-9 rounded-full border-2 transition-transform cursor-pointer focus-neon ${
                        active
                          ? 'border-cyan-300 scale-110 shadow-[0_0_16px_rgba(56,225,255,0.85)]'
                          : 'border-white/25 hover:scale-105'
                      }`}
                      style={{
                        background: `radial-gradient(circle at 32% 28%, ${swatch.highlightHex} 0%, ${swatch.hex} 60%, #04040c 100%)`,
                      }}
                    >
                      {active && (
                        <span className="absolute -bottom-1 -right-1 z-20 w-4 h-4 rounded-full bg-sky-400 text-[#030309] inline-flex items-center justify-center shadow-sm">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {error && (
            <div role="alert" className="p-3 border border-rose-400/45 bg-rose-950/35 text-xs text-rose-200">
              {error}
            </div>
          )}

          <div className="pt-2 max-w-md mx-auto lg:mx-0">
            <HexNeonButton variant="primary" onClick={() => void handleSave()} disabled={saving}>
              {saving ? (
                <Loader2 className="w-5 h-5 animate-spin text-cyan-200" />
              ) : (
                <Check className="w-5 h-5 text-cyan-200" />
              )}
              <span className="font-display text-lg sm:text-xl font-semibold text-white">
                {saving ? 'Čuvanje avatara...' : 'Sačuvaj avatar'}
              </span>
            </HexNeonButton>
          </div>
        </section>
      </div>
    </main>
  );
}
