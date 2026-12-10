export type AvatarGender = 'female' | 'male';

export type AvatarCharacterId = 'aria' | 'nora' | 'selena' | 'kael' | 'dorian' | 'orin';

export type AvatarHairStyleId =
  | 'updo'
  | 'wavy_long'
  | 'sleek_long'
  | 'bob_cut'
  | 'buzz_fade'
  | 'undercut'
  | 'wavy_medium'
  | 'messy_fringe';

export interface AvatarConfig {
  gender: AvatarGender;
  character: AvatarCharacterId;
  hairStyle: AvatarHairStyleId;
  hairColor: string;
  eyeColor: string;
}

export interface CharacterOption {
  id: AvatarCharacterId;
  gender: AvatarGender;
  name: string;
  trait: string;
  mood: 'classic' | 'cyan' | 'neon';
}

export interface HairStyleOption {
  id: AvatarHairStyleId;
  gender: AvatarGender;
  label: string;
}

export interface ColorSwatch {
  hex: string;
  highlightHex: string;
  label: string;
}

export const AVATAR_CHARACTERS: CharacterOption[] = [
  {
    id: 'aria',
    gender: 'female',
    name: 'Klasična',
    trait: 'Balansirani sjaj',
    mood: 'classic',
  },
  {
    id: 'nora',
    gender: 'female',
    name: 'Cijan',
    trait: 'Ledena aura',
    mood: 'cyan',
  },
  {
    id: 'selena',
    gender: 'female',
    name: 'Neon',
    trait: 'Ljubičasti odsjaj',
    mood: 'neon',
  },
  {
    id: 'kael',
    gender: 'male',
    name: 'Klasični',
    trait: 'Balansirani sjaj',
    mood: 'classic',
  },
  {
    id: 'dorian',
    gender: 'male',
    name: 'Cijan',
    trait: 'Ledena aura',
    mood: 'cyan',
  },
  {
    id: 'orin',
    gender: 'male',
    name: 'Neon',
    trait: 'Ljubičasti odsjaj',
    mood: 'neon',
  },
];

export const AVATAR_HAIRSTYLES: HairStyleOption[] = [
  { id: 'bob_cut', gender: 'female', label: 'Kratka' },
  { id: 'sleek_long', gender: 'female', label: 'Duga' },
  { id: 'wavy_long', gender: 'female', label: 'Valovita' },
  { id: 'updo', gender: 'female', label: 'Sa šiškama' },
  { id: 'buzz_fade', gender: 'male', label: 'Ćelav' },
  { id: 'undercut', gender: 'male', label: 'Kratko ošišan' },
  { id: 'wavy_medium', gender: 'male', label: 'Srednja' },
  { id: 'messy_fringe', gender: 'male', label: 'Kovrdžava' },
];

export const HAIR_COLORS: ColorSwatch[] = [
  { hex: '#141620', highlightHex: '#334155', label: 'Crna noć' },
  { hex: '#3f2318', highlightHex: '#7c4a34', label: 'Tamno smeđa' },
  { hex: '#714930', highlightHex: '#b47850', label: 'Kestenjasta' },
  { hex: '#c89448', highlightHex: '#facc15', label: 'Zlatno plava' },
  { hex: '#e2e8f0', highlightHex: '#ffffff', label: 'Srebrno bijela' },
  { hex: '#94a3b8', highlightHex: '#cbd5e1', label: 'Pepeljasto siva' },
  { hex: '#475569', highlightHex: '#94a3b8', label: 'Grafitna' },
];

export const EYE_COLORS: ColorSwatch[] = [
  { hex: '#38e1ff', highlightHex: '#a5f3fc', label: 'Ledeno cijan' },
  { hex: '#c056ff', highlightHex: '#f0abfc', label: 'Ametist ljubičasta' },
  { hex: '#10b981', highlightHex: '#6ee7b7', label: 'Smaragdna' },
  { hex: '#3b82f6', highlightHex: '#93c5fd', label: 'Safirno plava' },
  { hex: '#f59e0b', highlightHex: '#fde68a', label: 'Jantarna' },
  { hex: '#6b4423', highlightHex: '#b4835a', label: 'Tamno smeđa' },
  { hex: '#cbd5e1', highlightHex: '#ffffff', label: 'Srebrno siva' },
];

export function getDefaultAvatarForGender(gender: AvatarGender): AvatarConfig {
  return gender === 'male'
    ? {
        gender: 'male',
        character: 'kael',
        hairStyle: 'undercut',
        hairColor: '#141620',
        eyeColor: '#38e1ff',
      }
    : {
        gender: 'female',
        character: 'aria',
        hairStyle: 'wavy_long',
        hairColor: '#141620',
        eyeColor: '#38e1ff',
      };
}

export const DEFAULT_AVATAR: AvatarConfig = getDefaultAvatarForGender('female');
