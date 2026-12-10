import type { AvatarConfig } from '../data/avatars';

export type ChapterId = 'ch1' | 'ch2' | 'ch3' | 'ch4';

export type UserRole = 'player' | 'admin';

export type RankTitle =
  | 'Posmatrač'
  | 'Tragač za istinom'
  | 'Forenzičar uma'
  | 'Razbijač iluzija'
  | 'Čuvar stvarnosti';

export type MinigameId = 'ukradeni_identitet' | 'mjesto_ne_postoji';

export type AppView =
  | 'HOME'
  | 'AUTH'
  | 'CREATE_AVATAR'
  | 'WELCOME_WORLD'
  | 'FIRST_GAME_INTRO'
  | 'STOLEN_IDENTITY_INTRO'
  | 'STOLEN_IDENTITY_PLAY'
  | 'NONEXISTENT_PLACE_INTRO'
  | 'NONEXISTENT_PLACE_PLAY'
  | 'QUESTION_ROULETTE_INTRO'
  | 'QUESTION_ROULETTE_PLAY'
  | 'QUESTION_ROULETTE_FINAL'
  | 'CHAPTERS'
  | 'PLAYING'
  | 'CASE_SUMMARY'
  | 'LEADERBOARD'
  | 'PROFILE'
  | 'HOW_TO_PLAY'
  | 'ADMIN';

export type FinalPollChoice = 'friend' | 'threat' | 'depends';

export interface FinalPollSnapshot {
  session: {
    id: number;
    sessionCode: string;
    status: 'open' | 'closed';
    createdAt: string;
    closedAt: string | null;
  };
  counts: {
    friend: number;
    threat: number;
    depends: number;
  };
  totalVotes: number;
  hasVoted: boolean;
  myChoice: FinalPollChoice | null;
}

export type AuthTabMode = 'register' | 'login';

export interface UserProfile {
  id: number;
  uid: string;
  username: string;
  displayName: string;
  role: UserRole;
  avatar: AvatarConfig;
  rankTitle: RankTitle;
  totalScore: number;
  bestChapterScore: number;
  totalCorrect: number;
  totalAnswered: number;
  unlockedChapters: ChapterId[];
  completedChapters: ChapterId[];
  isPublicOnLeaderboard: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface LeaderboardEntry {
  uid: string;
  username: string;
  displayName: string;
  rankTitle: RankTitle;
  totalScore: number;
  completedCount: number;
  accuracy: number;
  avatar: AvatarConfig;
}

export interface MinigameLeaderboardEntry {
  uid: string;
  username: string;
  rankTitle: RankTitle;
  bestScore: number;
  maxScore: number;
  attempts: number;
  avatar: AvatarConfig;
  achievedAt: string;
}

export interface GameSessionRecord {
  id: string;
  chapterId: ChapterId | MinigameId;
  chapterTitle: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  hintsUsed: number;
  durationSec: number;
  createdAt?: string;
}

export interface DetectiveNote {
  id: string;
  chapterId: ChapterId;
  title: string;
  content: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminUserSummary {
  id: number;
  uid: string;
  username: string;
  role: UserRole;
  avatar: AvatarConfig;
  rankTitle: RankTitle;
  totalScore: number;
  completedCount: number;
  isPublicOnLeaderboard: boolean;
  createdAt: string;
}

export type QuestionKind = 'binary' | 'choice' | 'compare' | 'chat';

export interface QuestionOption {
  id: string;
  label: string;
  sublabel?: string;
}

export interface EvidenceSnippet {
  label: string;
  value: string;
  tone?: 'neutral' | 'cyan' | 'violet';
}

export interface ChatLine {
  sender: string;
  text: string;
  time: string;
}

export interface PuzzleQuestion {
  id: string;
  kind: QuestionKind;
  proofTag?: string;
  levelTitle?: string;
  prompt: string;
  context: string;
  textExcerpt?: string;
  evidenceImage?: string;
  verdictLabel: 'ILUZIJA (AI)' | 'STVARNOST (ČOVJEK)' | 'FORENZIČKI TRAG';
  evidence?: EvidenceSnippet[];
  compareBlocks?: {
    tagA: string;
    textA: string;
    tagB: string;
    textB: string;
  };
  chatLines?: ChatLine[];
  showWaveform?: 'synthetic' | 'human';
  clues?: string[];
  options: QuestionOption[];
  correctOptionId: string;
  hint: string;
  explanation: string;
  principleTitle: string;
  basePoints: number;
}

export interface ChapterData {
  id: ChapterId;
  number: string;
  title: string;
  subtitle: string;
  theme: string;
  difficulty: 'Početni' | 'Srednji' | 'Napredni' | 'Majstorski';
  estimatedMin: number;
  image: string;
  briefing: string;
  questions: PuzzleQuestion[];
}

export interface CompletedRoundOutcome {
  chapterId: ChapterId;
  chapterTitle: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  hintsUsed: number;
  durationSec: number;
  unlockedNextChapter?: ChapterId;
  savedToCloud: boolean;
  answers: {
    questionId: string;
    prompt: string;
    chosenId: string;
    correctId: string;
    isCorrect: boolean;
    principleTitle: string;
  }[];
}

export const VALIDATION_LIMITS = {
  USERNAME_MIN: 2,
  USERNAME_MAX: 24,
  USERNAME_PATTERN: /^[a-zA-Z0-9_.-]+$/,
  PASSWORD_MIN: 4,
  PASSWORD_MAX: 128,
  CHAPTER_TITLE_MAX: 80,
  NOTE_TITLE_MIN: 1,
  NOTE_TITLE_MAX: 80,
  NOTE_CONTENT_MIN: 1,
  NOTE_CONTENT_MAX: 600,
  MAX_CHAPTERS: 4,
  MAX_SCORE: 1_000_000,
  MAX_SESSION_SCORE: 10_000,
} as const;
