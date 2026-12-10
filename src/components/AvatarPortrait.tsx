import { useState } from 'react';
import {
  AVATAR_CHARACTERS,
  type AvatarConfig,
  type AvatarGender,
  type AvatarHairStyleId,
} from '../data/avatars';

interface AvatarPortraitProps {
  avatar: AvatarConfig;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showRing?: boolean;
  shape?: 'circle' | 'rounded';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarPortraitProps['size']>, string> = {
  xs: 'w-8 h-8',
  sm: 'w-12 h-12',
  md: 'w-16 h-16',
  lg: 'w-24 h-24',
  xl: 'w-56 h-56 sm:w-64 sm:h-64',
};

const PORTRAIT_IMAGES = {
  male: {
    buzz_fade: '/src/assets/images/avatar_male_bald_1796825531011.jpg',
    undercut: '/src/assets/images/avatar_male_short_1796825531146.jpg',
    wavy_medium: '/src/assets/images/avatar_male_medium_1796825531957.jpg',
    messy_fringe: '/src/assets/images/avatar_male_curly_1796825532373.jpg',
  },
  female: {
    bob_cut: '/src/assets/images/avatar_female_short_1796825990031.jpg',
    sleek_long: '/src/assets/images/avatar_female_long_1796825993319.jpg',
    wavy_long: '/src/assets/images/avatar_female_wavy_1796825533464.jpg',
    updo: '/src/assets/images/avatar_female_bangs_1796825990217.jpg',
    ponytail: '/src/assets/images/avatar_female_bun_1796825533228.jpg',
  },
} as const;

function resolvePortraitAsset(gender: AvatarGender, hairStyle: string): {
  src: string;
  scaleClass: string;
  extraFilter: string;
} {
  if (gender === 'male') {
    if (hairStyle === 'buzz_fade') {
      return { src: PORTRAIT_IMAGES.male.buzz_fade, scaleClass: 'scale-[1.06] object-top', extraFilter: '' };
    }
    if (hairStyle === 'wavy_medium') {
      return { src: PORTRAIT_IMAGES.male.wavy_medium, scaleClass: 'scale-[1.06] object-top', extraFilter: '' };
    }
    if (hairStyle === 'messy_fringe') {
      return { src: PORTRAIT_IMAGES.male.messy_fringe, scaleClass: 'scale-[1.06] object-top', extraFilter: '' };
    }
    return { src: PORTRAIT_IMAGES.male.undercut, scaleClass: 'scale-[1.06] object-top', extraFilter: '' };
  }

  if (hairStyle === 'bob_cut') {
    return { src: PORTRAIT_IMAGES.female.bob_cut, scaleClass: 'scale-[1.06] object-top', extraFilter: '' };
  }
  if (hairStyle === 'sleek_long') {
    return { src: PORTRAIT_IMAGES.female.sleek_long, scaleClass: 'scale-[1.06] object-top', extraFilter: '' };
  }
  if (hairStyle === 'updo') {
    return { src: PORTRAIT_IMAGES.female.updo, scaleClass: 'scale-[1.06] object-top', extraFilter: '' };
  }
  if (hairStyle === 'ponytail') {
    return { src: PORTRAIT_IMAGES.female.ponytail, scaleClass: 'scale-[1.06] object-top', extraFilter: '' };
  }
  return { src: PORTRAIT_IMAGES.female.wavy_long, scaleClass: 'scale-[1.06] object-top', extraFilter: '' };
}

function isLightHairColor(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b > 130;
}

export function AvatarPortrait({
  avatar,
  size = 'md',
  showRing = true,
  shape = 'circle',
  className = '',
}: AvatarPortraitProps) {
  const [imgError, setImgError] = useState(false);

  const char =
    AVATAR_CHARACTERS.find((c) => c.id === avatar.character) ??
    AVATAR_CHARACTERS.find((c) => c.gender === avatar.gender) ??
    AVATAR_CHARACTERS[0];

  const { src, scaleClass, extraFilter } = resolvePortraitAsset(
    avatar.gender,
    avatar.hairStyle as AvatarHairStyleId | string
  );

  // Character mood atmospheric filter (Klasični / Cijan / Neon)
  let moodFilter = 'contrast(1.04) saturate(1.04)';
  let moodTintOverlay: string | null = null;
  if (char.mood === 'cyan') {
    moodFilter = 'contrast(1.06) saturate(1.16) hue-rotate(-14deg) brightness(1.05)';
    moodTintOverlay =
      'radial-gradient(circle at 30% 40%, rgba(56, 225, 255, 0.24), rgba(14, 116, 144, 0.14) 55%, transparent 80%)';
  } else if (char.mood === 'neon') {
    moodFilter = 'contrast(1.08) saturate(1.26) hue-rotate(16deg) brightness(1.04)';
    moodTintOverlay =
      'radial-gradient(circle at 70% 40%, rgba(217, 70, 239, 0.26), rgba(109, 40, 217, 0.16) 55%, transparent 80%)';
  }

  const combinedFilter = [moodFilter, extraFilter].filter(Boolean).join(' ');
  const isBald = avatar.hairStyle === 'buzz_fade';
  const showHairTint = !isBald && avatar.hairColor.toLowerCase() !== '#141620';
  const lightHair = isLightHairColor(avatar.hairColor);
  const shapeRadius = shape === 'circle' ? 'rounded-full' : 'rounded-xl';

  // Eye highlight coordinates aligned to centered dark-fantasy portraits
  const eyeTop = avatar.gender === 'female' ? '44%' : '45%';
  const eyeLeftX = avatar.gender === 'female' ? '41.5%' : '40.5%';
  const eyeRightX = avatar.gender === 'female' ? '58.5%' : '59.5%';

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${shapeRadius} ${SIZE_CLASSES[size]} ${className}`}
    >
      {/* Split neon cyan / violet ambient halo behind ring */}
      {showRing && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-1 opacity-75 blur-md ${shapeRadius}`}
          style={{
            background:
              char.mood === 'cyan'
                ? 'linear-gradient(125deg, rgba(34, 211, 238, 0.65) 0%, rgba(56, 189, 248, 0.35) 60%, rgba(129, 140, 248, 0.45) 100%)'
                : char.mood === 'neon'
                ? 'linear-gradient(125deg, rgba(139, 92, 246, 0.5) 0%, rgba(217, 70, 239, 0.65) 60%, rgba(244, 114, 182, 0.55) 100%)'
                : 'linear-gradient(125deg, rgba(56, 225, 255, 0.55) 0%, rgba(129, 140, 248, 0.28) 50%, rgba(217, 70, 239, 0.58) 100%)',
          }}
        />
      )}

      {/* Outer neon ring frame */}
      <div
        className={`relative z-10 w-full h-full ${shapeRadius} ${showRing ? 'p-[2px]' : ''}`}
        style={
          showRing
            ? {
                background:
                  char.mood === 'cyan'
                    ? 'linear-gradient(135deg, #67e8f9 0%, #38bdf8 55%, #818cf8 100%)'
                    : char.mood === 'neon'
                    ? 'linear-gradient(135deg, #38e1ff 0%, #a855f7 50%, #f472b6 100%)'
                    : 'linear-gradient(135deg, #38e1ff 0%, #818cf8 50%, #e879f9 100%)',
              }
            : undefined
        }
      >
        <div className={`relative w-full h-full overflow-hidden bg-[#030309] ${shapeRadius}`}>
          {!imgError ? (
            <>
              <img
                src={src}
                alt={`Avatar: ${char.name}`}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className={`w-full h-full object-cover transition-transform duration-300 ${scaleClass}`}
                style={{ filter: combinedFilter }}
              />

              {/* Hair color customization tint over hair crown */}
              {showHairTint && (
                <>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      backgroundColor: avatar.hairColor,
                      mixBlendMode: 'color',
                      opacity: lightHair ? 0.65 : 0.82,
                      WebkitMaskImage:
                        avatar.gender === 'female'
                          ? 'radial-gradient(ellipse 84% 72% at 50% 34%, black 38%, transparent 80%)'
                          : 'radial-gradient(ellipse 72% 52% at 50% 24%, black 40%, transparent 78%)',
                      maskImage:
                        avatar.gender === 'female'
                          ? 'radial-gradient(ellipse 84% 72% at 50% 34%, black 38%, transparent 80%)'
                          : 'radial-gradient(ellipse 72% 52% at 50% 24%, black 40%, transparent 78%)',
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      backgroundColor: avatar.hairColor,
                      mixBlendMode: lightHair ? 'screen' : 'soft-light',
                      opacity: lightHair ? 0.38 : 0.45,
                      WebkitMaskImage:
                        avatar.gender === 'female'
                          ? 'radial-gradient(ellipse 80% 66% at 50% 30%, black 34%, transparent 76%)'
                          : 'radial-gradient(ellipse 68% 48% at 50% 22%, black 36%, transparent 74%)',
                      maskImage:
                        avatar.gender === 'female'
                          ? 'radial-gradient(ellipse 80% 66% at 50% 30%, black 34%, transparent 76%)'
                          : 'radial-gradient(ellipse 68% 48% at 50% 22%, black 36%, transparent 74%)',
                    }}
                  />
                </>
              )}

              {/* Character preset atmospheric aura wash */}
              {moodTintOverlay && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{ background: moodTintOverlay, mixBlendMode: 'screen' }}
                />
              )}

              {/* Live Eye Color luminescence */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-[9%] h-[9%] rounded-full"
                style={{
                  left: eyeLeftX,
                  top: eyeTop,
                  background: `radial-gradient(circle, ${avatar.eyeColor} 0%, transparent 75%)`,
                  mixBlendMode: 'screen',
                  opacity: 0.72,
                }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-[9%] h-[9%] rounded-full"
                style={{
                  left: eyeRightX,
                  top: eyeTop,
                  background: `radial-gradient(circle, ${avatar.eyeColor} 0%, transparent 75%)`,
                  mixBlendMode: 'screen',
                  opacity: 0.72,
                }}
              />

              {/* Bottom shadow blend so edges stay deep obsidian */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(circle at 50% 45%, transparent 56%, rgba(3, 3, 9, 0.55) 100%)',
                }}
              />
            </>
          ) : (
            /* Clean vector silhouette fallback if asset fails */
            <svg viewBox="0 0 100 100" className="w-full h-full" aria-label={`Avatar: ${char.name}`}>
              <rect width="100" height="100" fill="#070716" />
              <circle cx="50" cy="40" r="18" fill="#1e293b" />
              <path d="M18 96 C22 72, 78 72, 82 96 Z" fill="#0f172a" />
            </svg>
          )}
        </div>
      </div>
    </div>
  );
}

export function AvatarDuoHeader() {
  return (
    <div className="flex items-end justify-center gap-4 sm:gap-7 select-none pointer-events-none" aria-hidden="true">
      <AvatarPortrait
        avatar={{
          gender: 'male',
          character: 'kael',
          hairStyle: 'messy_fringe',
          hairColor: '#141620',
          eyeColor: '#38e1ff',
        }}
        size="lg"
        showRing
      />
      <AvatarPortrait
        avatar={{
          gender: 'female',
          character: 'aria',
          hairStyle: 'updo',
          hairColor: '#141620',
          eyeColor: '#c056ff',
        }}
        size="lg"
        showRing
      />
    </div>
  );
}
