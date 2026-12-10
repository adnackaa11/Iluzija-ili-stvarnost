import type { AvatarConfig } from '../data/avatars';
import type {
  AdminUserSummary,
  ChapterId,
  DetectiveNote,
  GameSessionRecord,
  LeaderboardEntry,
  UserProfile,
} from '../types/game';

const TOKEN_STORAGE_KEY = 'ai_iluzija_session_token';
const VOTER_TOKEN_KEY = 'ai_iluzija_voter_token';

function readStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function getOrCreateVoterToken(): string {
  if (typeof window === 'undefined') return 'server-voter';
  try {
    const existing = window.localStorage.getItem(VOTER_TOKEN_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,80}$/.test(existing)) {
      return existing;
    }
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `v-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
    window.localStorage.setItem(VOTER_TOKEN_KEY, generated);
    return generated;
  } catch {
    return `v-${Date.now()}`;
  }
}

let sessionBearerToken: string | null = readStoredToken();

export class ApiError extends Error {
  public readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function setAuthToken(token: string | null): void {
  sessionBearerToken = token;
  if (typeof window !== 'undefined') {
    try {
      if (token) {
        window.sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
      } else {
        window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }
}

export function getAuthToken(): string | null {
  return sessionBearerToken;
}

async function apiRequest<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (sessionBearerToken) {
    headers.set('Authorization', `Bearer ${sessionBearerToken}`);
  }
  headers.set('x-voter-token', getOrCreateVoterToken());

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) {
    throw new ApiError(data.error || `Greška na serveru (${res.status}).`, res.status);
  }
  return data;
}

export async function getAdminBootstrapStatus(): Promise<{
  needsAdminSetup: boolean;
  envConfigured: boolean;
}> {
  return apiRequest('/api/auth/admin-status');
}

export async function claimAdminAccount(
  username: string,
  password: string
): Promise<{ token: string; user: UserProfile }> {
  const data = await apiRequest<{ token: string; user: UserProfile }>('/api/auth/admin-claim', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  setAuthToken(data.token);
  return data;
}

export async function registerUser(
  username: string,
  password: string,
  avatar?: AvatarConfig
): Promise<{ token: string; user: UserProfile }> {
  const data = await apiRequest<{ token: string; user: UserProfile }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ username, password, avatar }),
  });
  setAuthToken(data.token);
  return data;
}

export async function loginUser(
  username: string,
  password: string
): Promise<{ token: string; user: UserProfile }> {
  const data = await apiRequest<{ token: string; user: UserProfile }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  setAuthToken(data.token);
  return data;
}

export async function fetchCurrentUser(): Promise<UserProfile> {
  const data = await apiRequest<{ user: UserProfile }>('/api/auth/me');
  return data.user;
}

export async function saveUserAvatar(avatar: AvatarConfig): Promise<UserProfile> {
  const data = await apiRequest<{ user: UserProfile }>('/api/profile/avatar', {
    method: 'PUT',
    body: JSON.stringify({ avatar }),
  });
  return data.user;
}

export async function updateProfileSettings(
  username: string,
  isPublicOnLeaderboard: boolean
): Promise<UserProfile> {
  const data = await apiRequest<{ user: UserProfile }>('/api/profile', {
    method: 'PUT',
    body: JSON.stringify({ username, isPublicOnLeaderboard }),
  });
  return data.user;
}

export async function resetPlayerProgress(): Promise<UserProfile> {
  const data = await apiRequest<{ user: UserProfile }>('/api/profile/reset', {
    method: 'POST',
  });
  return data.user;
}

export async function recordChapterCompletion(params: {
  chapterId: ChapterId;
  chapterTitle: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  hintsUsed: number;
  durationSec: number;
}): Promise<{ user: UserProfile; unlockedNext?: ChapterId; sessionId: string }> {
  return apiRequest('/api/sessions', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function fetchUserSessions(): Promise<GameSessionRecord[]> {
  const data = await apiRequest<{ sessions: GameSessionRecord[] }>('/api/sessions');
  return data.sessions;
}

export async function deleteUserSession(sessionId: string): Promise<void> {
  await apiRequest(`/api/sessions/${encodeURIComponent(sessionId)}`, {
    method: 'DELETE',
  });
}

export async function fetchDetectiveNotes(): Promise<DetectiveNote[]> {
  const data = await apiRequest<{ notes: DetectiveNote[] }>('/api/notes');
  return data.notes;
}

export async function createDetectiveNote(input: {
  chapterId: ChapterId;
  title: string;
  content: string;
}): Promise<DetectiveNote> {
  const data = await apiRequest<{ note: DetectiveNote }>('/api/notes', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return data.note;
}

export async function updateDetectiveNote(
  noteId: string,
  input: { chapterId: ChapterId; title: string; content: string }
): Promise<DetectiveNote> {
  const data = await apiRequest<{ note: DetectiveNote }>(`/api/notes/${encodeURIComponent(noteId)}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
  return data.note;
}

export async function deleteDetectiveNote(noteId: string): Promise<void> {
  await apiRequest(`/api/notes/${encodeURIComponent(noteId)}`, {
    method: 'DELETE',
  });
}

export async function fetchPublicLeaderboard(): Promise<LeaderboardEntry[]> {
  const data = await apiRequest<{ entries: LeaderboardEntry[] }>('/api/leaderboard');
  return data.entries;
}

export async function recordMinigameCompletion(params: {
  gameId: 'ukradeni_identitet' | 'mjesto_ne_postoji';
  score: number;
  correctCount: number;
  totalQuestions: number;
  durationSec?: number;
}): Promise<{ user: UserProfile; sessionId: string }> {
  return apiRequest('/api/minigames/complete', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function fetchMinigameLeaderboard(
  gameId: 'ukradeni_identitet' | 'mjesto_ne_postoji'
): Promise<import('../types/game').MinigameLeaderboardEntry[]> {
  const data = await apiRequest<{
    entries: import('../types/game').MinigameLeaderboardEntry[];
  }>(`/api/minigames/${encodeURIComponent(gameId)}/leaderboard`);
  return data.entries;
}

export async function fetchCurrentFinalPoll(): Promise<import('../types/game').FinalPollSnapshot> {
  return apiRequest('/api/final-poll/current');
}

export async function submitFinalPollVote(
  choice: import('../types/game').FinalPollChoice
): Promise<import('../types/game').FinalPollSnapshot> {
  return apiRequest('/api/final-poll/vote', {
    method: 'POST',
    body: JSON.stringify({ choice }),
  });
}

export async function startNewFinalPoll(): Promise<import('../types/game').FinalPollSnapshot> {
  return apiRequest('/api/final-poll/start', {
    method: 'POST',
  });
}

export async function closeFinalPoll(): Promise<import('../types/game').FinalPollSnapshot> {
  return apiRequest('/api/final-poll/close', {
    method: 'POST',
  });
}

export async function fetchAdminUsers(): Promise<AdminUserSummary[]> {
  const data = await apiRequest<{ users: AdminUserSummary[] }>('/api/admin/users');
  return data.users;
}

export async function adminResetUserPassword(userId: number, newPassword: string): Promise<void> {
  await apiRequest(`/api/admin/users/${userId}/reset-password`, {
    method: 'POST',
    body: JSON.stringify({ newPassword }),
  });
}

export async function adminDeleteUser(userId: number): Promise<void> {
  await apiRequest(`/api/admin/users/${userId}`, {
    method: 'DELETE',
  });
}
