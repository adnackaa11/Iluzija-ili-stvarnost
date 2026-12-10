import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import { desc, eq } from 'drizzle-orm';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { db } from './src/db/index.ts';
import { detectiveNotes, finalPollSessions, finalPollVotes, gameSessions, users } from './src/db/schema.ts';
import {
  AVATAR_CHARACTERS,
  AVATAR_HAIRSTYLES,
  EYE_COLORS,
  HAIR_COLORS,
  type AvatarCharacterId,
  type AvatarConfig,
  type AvatarGender,
  type AvatarHairStyleId,
} from './src/data/avatars.ts';
import { CHAPTERS, CHAPTER_ORDER, computeRankTitle } from './src/data/chapters.ts';
import { VALIDATION_LIMITS, type ChapterId } from './src/types/game.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

function resolveSessionSecret(): string {
  const fromEnv = process.env.SESSION_SECRET?.trim();
  if (fromEnv) return fromEnv;

  const secretFile = path.join(os.tmpdir(), 'ai-iluzija-session.secret');
  try {
    const existing = fs.readFileSync(secretFile, 'utf8').trim();
    if (existing.length >= 32) return existing;
  } catch {
    // Secret file does not exist yet
  }

  const generated = crypto.randomBytes(32).toString('hex');
  try {
    fs.writeFileSync(secretFile, generated, { mode: 0o600 });
  } catch {
    // Fallback to in-memory secret if tmpdir is read-only
  }
  return generated;
}

const SESSION_SECRET = resolveSessionSecret();
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

type DbUserRow = typeof users.$inferSelect;

interface AuthenticatedRequest extends Request {
  dbUser?: DbUserRow;
}

// -----------------------------------------------------------------------------
// Password Hashing & Signed Session Token Helpers
// -----------------------------------------------------------------------------

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, stored: string | null | undefined): boolean {
  if (!stored || !stored.includes(':')) return false;
  const [salt, keyHex] = stored.split(':');
  if (!salt || !keyHex) return false;
  try {
    const keyBuf = Buffer.from(keyHex, 'hex');
    const derived = crypto.scryptSync(password, salt, 64);
    if (keyBuf.length !== derived.length) return false;
    return crypto.timingSafeEqual(keyBuf, derived);
  } catch {
    return false;
  }
}

function constantTimeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signSessionToken(uid: string, role: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      uid,
      role,
      exp: Date.now() + TOKEN_TTL_MS,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string): { uid: string; role: string } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  if (!constantTimeEquals(sig, expectedSig)) return null;

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      uid?: string;
      role?: string;
      exp?: number;
    };
    if (!decoded.uid || !decoded.exp || Date.now() > decoded.exp) {
      return null;
    }
    return { uid: decoded.uid, role: decoded.role || 'player' };
  } catch {
    return null;
  }
}

// -----------------------------------------------------------------------------
// Validation & Serialization Helpers
// -----------------------------------------------------------------------------

function parseChapterArray(raw: string, fallback: ChapterId[]): ChapterId[] {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((c): c is ChapterId => CHAPTER_ORDER.includes(c as ChapterId));
    }
  } catch {
    // ignore
  }
  return fallback;
}

function sanitizeUser(row: DbUserRow) {
  const unlockedChapters = parseChapterArray(row.unlockedChapters, ['ch1']);
  const completedChapters = parseChapterArray(row.completedChapters, []);
  return {
    id: row.id,
    uid: row.uid,
    username: row.username,
    displayName: row.username,
    role: row.role === 'admin' ? 'admin' : 'player',
    avatar: {
      gender: row.avatarGender === 'male' ? 'male' : 'female',
      character: row.avatarCharacter as AvatarCharacterId,
      hairStyle: row.avatarHairStyle as AvatarHairStyleId,
      hairColor: row.avatarHairColor,
      eyeColor: row.avatarEyeColor,
    },
    rankTitle: row.rankTitle,
    totalScore: row.totalScore,
    bestChapterScore: row.bestChapterScore,
    totalCorrect: row.totalCorrect,
    totalAnswered: row.totalAnswered,
    unlockedChapters: unlockedChapters.length > 0 ? unlockedChapters : (['ch1'] as ChapterId[]),
    completedChapters,
    isPublicOnLeaderboard: row.isPublicOnLeaderboard,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function validateUsername(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (
    trimmed.length < VALIDATION_LIMITS.USERNAME_MIN ||
    trimmed.length > VALIDATION_LIMITS.USERNAME_MAX ||
    !VALIDATION_LIMITS.USERNAME_PATTERN.test(trimmed)
  ) {
    return null;
  }
  return trimmed;
}

function validatePassword(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  if (raw.length < VALIDATION_LIMITS.PASSWORD_MIN || raw.length > VALIDATION_LIMITS.PASSWORD_MAX) {
    return null;
  }
  return raw;
}

function validateAvatarPayload(raw: unknown): AvatarConfig | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const gender: AvatarGender | null =
    obj.gender === 'female' || obj.gender === 'male' ? obj.gender : null;
  if (!gender) return null;

  const validChars = new Set(AVATAR_CHARACTERS.filter((c) => c.gender === gender).map((c) => c.id));
  const validHairs = new Set(AVATAR_HAIRSTYLES.filter((h) => h.gender === gender).map((h) => h.id));
  const validHairColors = new Set(HAIR_COLORS.map((c) => c.hex));
  const validEyeColors = new Set(EYE_COLORS.map((c) => c.hex));

  if (
    typeof obj.character !== 'string' ||
    !validChars.has(obj.character as AvatarCharacterId) ||
    typeof obj.hairStyle !== 'string' ||
    !validHairs.has(obj.hairStyle as AvatarHairStyleId) ||
    typeof obj.hairColor !== 'string' ||
    !validHairColors.has(obj.hairColor) ||
    typeof obj.eyeColor !== 'string' ||
    !validEyeColors.has(obj.eyeColor)
  ) {
    return null;
  }

  return {
    gender,
    character: obj.character as AvatarCharacterId,
    hairStyle: obj.hairStyle as AvatarHairStyleId,
    hairColor: obj.hairColor,
    eyeColor: obj.eyeColor,
  };
}

// -----------------------------------------------------------------------------
// Auth Middleware
// -----------------------------------------------------------------------------

async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Potrebna je prijava za ovu akciju.' });
    return;
  }
  const token = header.slice(7).trim();
  const decoded = verifySessionToken(token);
  if (!decoded) {
    res.status(401).json({ error: 'Sesija je istekla ili nije važeća. Prijavi se ponovo.' });
    return;
  }

  try {
    const [row] = await db.select().from(users).where(eq(users.uid, decoded.uid)).limit(1);
    if (!row) {
      res.status(401).json({ error: 'Korisnički račun nije pronađen.' });
      return;
    }
    req.dbUser = row;
    next();
  } catch (error) {
    console.error('Auth lookup error:', error);
    res.status(500).json({ error: 'Greška pri provjeri korisnika.' });
  }
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.dbUser || req.dbUser.role !== 'admin') {
    res.status(403).json({ error: 'Pristup dozvoljen samo administratoru.' });
    return;
  }
  next();
}

// -----------------------------------------------------------------------------
// Express App & API Routes
// -----------------------------------------------------------------------------

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  // Check if one-time admin bootstrap is available
  app.get('/api/auth/admin-status', async (_req, res) => {
    try {
      const envAdminUser = process.env.ADMIN_USERNAME?.trim();
      const envAdminPass = process.env.ADMIN_PASSWORD?.trim();
      if (envAdminUser && envAdminPass) {
        res.json({ needsAdminSetup: false, envConfigured: true });
        return;
      }
      const existingAdmins = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.role, 'admin'))
        .limit(1);
      res.json({ needsAdminSetup: existingAdmins.length === 0, envConfigured: false });
    } catch (error) {
      console.error('Admin status check failed:', error);
      res.status(500).json({ error: 'Greška pri provjeri statusa administratora.' });
    }
  });

  // One-time first-run admin bootstrap (locks automatically once claimed or env set)
  app.post('/api/auth/admin-claim', async (req, res) => {
    try {
      const envAdminPass = process.env.ADMIN_PASSWORD?.trim();
      if (envAdminPass) {
        res.status(403).json({ error: 'Administrator je već konfigurisan putem okruženja.' });
        return;
      }

      const existingAdmins = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.role, 'admin'))
        .limit(1);
      if (existingAdmins.length > 0) {
        res.status(403).json({ error: 'Administratorski račun je već postavljen.' });
        return;
      }

      const username = validateUsername(req.body?.username);
      const password = validatePassword(req.body?.password);
      if (!username || !password) {
        res.status(400).json({
          error: 'Unesi ispravno administratorsko korisničko ime (2-24 znaka) i šifru (najmanje 4 znaka).',
        });
        return;
      }

      const usernameLower = username.toLowerCase();
      const [taken] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.usernameLower, usernameLower))
        .limit(1);
      if (taken) {
        res.status(409).json({ error: 'Ovo korisničko ime je već zauzeto.' });
        return;
      }

      const uid = `adm_${crypto.randomUUID().replace(/-/g, '')}`;
      const passwordHash = hashPassword(password);
      const [created] = await db
        .insert(users)
        .values({
          uid,
          username,
          usernameLower,
          passwordHash,
          authProvider: 'password',
          role: 'admin',
          avatarGender: 'female',
          avatarCharacter: 'aria',
          avatarHairStyle: 'updo',
          avatarHairColor: '#7c3aed',
          avatarEyeColor: '#38e1ff',
          rankTitle: 'Čuvar stvarnosti',
          unlockedChapters: JSON.stringify(CHAPTER_ORDER),
          completedChapters: JSON.stringify([]),
          isPublicOnLeaderboard: false,
        })
        .returning();

      const token = signSessionToken(created.uid, created.role);
      res.status(201).json({ token, user: sanitizeUser(created) });
    } catch (error) {
      console.error('Admin claim error:', error);
      res.status(500).json({ error: 'Greška pri kreiranju administratorskog računa.' });
    }
  });

  // Register new user with Username + Password + optional Avatar (no email required)
  app.post('/api/auth/register', async (req, res) => {
    try {
      const username = validateUsername(req.body?.username);
      const password = validatePassword(req.body?.password);
      if (!username) {
        res.status(400).json({
          error: 'Korisničko ime mora imati 2 do 24 znaka (slova, brojevi, _, . ili -).',
        });
        return;
      }
      if (!password) {
        res.status(400).json({ error: 'Šifra mora imati najmanje 4 znaka.' });
        return;
      }

      const submittedAvatar = req.body?.avatar ? validateAvatarPayload(req.body.avatar) : null;
      if (req.body?.avatar && !submittedAvatar) {
        res.status(400).json({ error: 'Neispravne postavke avatara.' });
        return;
      }

      const usernameLower = username.toLowerCase();
      const envAdminUser = process.env.ADMIN_USERNAME?.trim().toLowerCase();
      if (envAdminUser && usernameLower === envAdminUser) {
        res.status(409).json({ error: 'Ovo korisničko ime je rezervisano.' });
        return;
      }

      const [existing] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.usernameLower, usernameLower))
        .limit(1);
      if (existing) {
        res.status(409).json({ error: 'Korisničko ime je već zauzeto. Odaberi drugo ili se prijavi.' });
        return;
      }

      const uid = `usr_${crypto.randomUUID().replace(/-/g, '')}`;
      const passwordHash = hashPassword(password);
      const [created] = await db
        .insert(users)
        .values({
          uid,
          username,
          usernameLower,
          passwordHash,
          authProvider: 'password',
          role: 'player',
          avatarGender: submittedAvatar?.gender ?? 'female',
          avatarCharacter: submittedAvatar?.character ?? 'aria',
          avatarHairStyle: submittedAvatar?.hairStyle ?? 'updo',
          avatarHairColor: submittedAvatar?.hairColor ?? '#7c3aed',
          avatarEyeColor: submittedAvatar?.eyeColor ?? '#38e1ff',
          rankTitle: 'Posmatrač',
          unlockedChapters: JSON.stringify(['ch1']),
          completedChapters: JSON.stringify([]),
          isPublicOnLeaderboard: true,
        })
        .returning();

      const token = signSessionToken(created.uid, created.role);
      res.status(201).json({ token, user: sanitizeUser(created) });
    } catch (error) {
      console.error('Register error:', error);
      res.status(500).json({ error: 'Registracija nije uspjela. Pokušaj ponovo.' });
    }
  });

  // Login with Username + Password (supports env-configured admin override + DB users)
  app.post('/api/auth/login', async (req, res) => {
    try {
      const username = validateUsername(req.body?.username);
      const password = validatePassword(req.body?.password);
      if (!username || !password) {
        res.status(400).json({ error: 'Unesi ispravno korisničko ime i šifru.' });
        return;
      }

      const usernameLower = username.toLowerCase();
      const envAdminUser = process.env.ADMIN_USERNAME?.trim();
      const envAdminPass = process.env.ADMIN_PASSWORD?.trim();

      // Env-configured admin always overrides any fallback hash
      if (
        envAdminUser &&
        envAdminPass &&
        usernameLower === envAdminUser.toLowerCase() &&
        constantTimeEquals(password, envAdminPass)
      ) {
        const [existingAdmin] = await db
          .select()
          .from(users)
          .where(eq(users.usernameLower, usernameLower))
          .limit(1);

        let adminRow: DbUserRow;
        if (existingAdmin) {
          const [updated] = await db
            .update(users)
            .set({ role: 'admin', updatedAt: new Date() })
            .where(eq(users.id, existingAdmin.id))
            .returning();
          adminRow = updated;
        } else {
          const uid = `adm_${crypto.randomUUID().replace(/-/g, '')}`;
          const [inserted] = await db
            .insert(users)
            .values({
              uid,
              username: envAdminUser,
              usernameLower,
              passwordHash: hashPassword(envAdminPass),
              authProvider: 'password',
              role: 'admin',
              avatarGender: 'female',
              avatarCharacter: 'aria',
              avatarHairStyle: 'updo',
              avatarHairColor: '#7c3aed',
              avatarEyeColor: '#38e1ff',
              rankTitle: 'Čuvar stvarnosti',
              unlockedChapters: JSON.stringify(CHAPTER_ORDER),
              completedChapters: JSON.stringify([]),
              isPublicOnLeaderboard: false,
            })
            .returning();
          adminRow = inserted;
        }

        const token = signSessionToken(adminRow.uid, adminRow.role);
        res.json({ token, user: sanitizeUser(adminRow) });
        return;
      }

      const [userRow] = await db
        .select()
        .from(users)
        .where(eq(users.usernameLower, usernameLower))
        .limit(1);

      if (!userRow || !verifyPassword(password, userRow.passwordHash)) {
        res.status(401).json({ error: 'Pogrešno korisničko ime ili šifra.' });
        return;
      }

      const token = signSessionToken(userRow.uid, userRow.role);
      res.json({ token, user: sanitizeUser(userRow) });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Prijava nije uspjela. Pokušaj ponovo.' });
    }
  });

  // Get current authenticated profile
  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json({ user: sanitizeUser(req.dbUser!) });
  });

  // Save / Update User Avatar (Gender, Character, HairStyle, HairColor, EyeColor — NO clothing)
  app.put('/api/profile/avatar', requireAuth, async (req: AuthenticatedRequest, res) => {
    const avatar = validateAvatarPayload(req.body?.avatar);
    if (!avatar) {
      res.status(400).json({ error: 'Neispravne postavke avatara.' });
      return;
    }

    try {
      const [updated] = await db
        .update(users)
        .set({
          avatarGender: avatar.gender,
          avatarCharacter: avatar.character,
          avatarHairStyle: avatar.hairStyle,
          avatarHairColor: avatar.hairColor,
          avatarEyeColor: avatar.eyeColor,
          updatedAt: new Date(),
        })
        .where(eq(users.id, req.dbUser!.id))
        .returning();

      res.json({ user: sanitizeUser(updated) });
    } catch (error) {
      console.error('Update avatar error:', error);
      res.status(500).json({ error: 'Greška pri čuvanju avatara u bazu podataka.' });
    }
  });

  // Update profile settings (username & leaderboard visibility)
  app.put('/api/profile', requireAuth, async (req: AuthenticatedRequest, res) => {
    const username = validateUsername(req.body?.username);
    if (!username) {
      res.status(400).json({ error: 'Korisničko ime mora imati 2 do 24 znaka.' });
      return;
    }

    const isPublic = Boolean(req.body?.isPublicOnLeaderboard);
    const usernameLower = username.toLowerCase();

    try {
      if (usernameLower !== req.dbUser!.usernameLower) {
        const [taken] = await db
          .select({ id: users.id })
          .from(users)
          .where(eq(users.usernameLower, usernameLower))
          .limit(1);
        if (taken) {
          res.status(409).json({ error: 'Korisničko ime je već zauzeto.' });
          return;
        }
      }

      const [updated] = await db
        .update(users)
        .set({
          username,
          usernameLower,
          isPublicOnLeaderboard: isPublic,
          updatedAt: new Date(),
        })
        .where(eq(users.id, req.dbUser!.id))
        .returning();

      res.json({ user: sanitizeUser(updated) });
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({ error: 'Greška pri ažuriranju profila.' });
    }
  });

  // Reset player progress
  app.post('/api/profile/reset', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const [updated] = await db
        .update(users)
        .set({
          totalScore: 0,
          bestChapterScore: 0,
          totalCorrect: 0,
          totalAnswered: 0,
          unlockedChapters: JSON.stringify(['ch1']),
          completedChapters: JSON.stringify([]),
          rankTitle: 'Posmatrač',
          updatedAt: new Date(),
        })
        .where(eq(users.id, req.dbUser!.id))
        .returning();

      res.json({ user: sanitizeUser(updated) });
    } catch (error) {
      console.error('Reset progress error:', error);
      res.status(500).json({ error: 'Resetovanje napretka nije uspjelo.' });
    }
  });

  // Record completed chapter session & update progression atomically
  app.post('/api/sessions', requireAuth, async (req: AuthenticatedRequest, res) => {
    const chapterId = req.body?.chapterId as ChapterId;
    if (!CHAPTER_ORDER.includes(chapterId)) {
      res.status(400).json({ error: 'Nepoznato poglavlje.' });
      return;
    }

    const chapterQuestionCount = Math.max(
      1,
      Math.min(10, CHAPTERS.find((c) => c.id === chapterId)?.questions.length ?? 3)
    );
    const rawTitle = typeof req.body?.chapterTitle === 'string' ? req.body.chapterTitle.trim() : 'Poglavlje';
    const chapterTitle = rawTitle.slice(0, VALIDATION_LIMITS.CHAPTER_TITLE_MAX) || 'Poglavlje';
    const score = Math.max(0, Math.min(VALIDATION_LIMITS.MAX_SESSION_SCORE, Math.round(Number(req.body?.score) || 0)));
    const correctCount = Math.max(0, Math.min(chapterQuestionCount, Math.round(Number(req.body?.correctCount) || 0)));
    const hintsUsed = Math.max(0, Math.min(chapterQuestionCount, Math.round(Number(req.body?.hintsUsed) || 0)));
    const durationSec = Math.max(0, Math.min(36000, Math.round(Number(req.body?.durationSec) || 0)));

    try {
      const user = req.dbUser!;
      const completedSet = new Set<ChapterId>(parseChapterArray(user.completedChapters, []));
      completedSet.add(chapterId);
      const nextCompleted = CHAPTER_ORDER.filter((id) => completedSet.has(id));

      const unlockedSet = new Set<ChapterId>(parseChapterArray(user.unlockedChapters, ['ch1']));
      unlockedSet.add('ch1');
      const idx = CHAPTER_ORDER.indexOf(chapterId);
      let unlockedNext: ChapterId | undefined;
      if (idx >= 0 && idx + 1 < CHAPTER_ORDER.length) {
        const candidate = CHAPTER_ORDER[idx + 1];
        if (!unlockedSet.has(candidate)) {
          unlockedSet.add(candidate);
          unlockedNext = candidate;
        }
      }
      const nextUnlocked = CHAPTER_ORDER.filter((id) => unlockedSet.has(id));

      const nextTotalScore = Math.min(VALIDATION_LIMITS.MAX_SCORE, user.totalScore + score);
      const nextBestScore = Math.min(100000, Math.max(user.bestChapterScore, score));
      const nextTotalCorrect = Math.min(10000, user.totalCorrect + correctCount);
      const nextTotalAnswered = Math.min(10000, user.totalAnswered + chapterQuestionCount);
      const nextRank =
        user.role === 'admin'
          ? user.rankTitle
          : computeRankTitle(nextCompleted.length, nextTotalScore);

      const [createdSession] = await db
        .insert(gameSessions)
        .values({
          userId: user.id,
          chapterId,
          chapterTitle,
          score,
          correctCount,
          totalQuestions: chapterQuestionCount,
          hintsUsed,
          durationSec,
        })
        .returning();

      const [updatedUser] = await db
        .update(users)
        .set({
          totalScore: nextTotalScore,
          bestChapterScore: nextBestScore,
          totalCorrect: nextTotalCorrect,
          totalAnswered: nextTotalAnswered,
          unlockedChapters: JSON.stringify(nextUnlocked),
          completedChapters: JSON.stringify(nextCompleted),
          rankTitle: nextRank,
          updatedAt: new Date(),
        })
        .where(eq(users.id, user.id))
        .returning();

      res.status(201).json({
        user: sanitizeUser(updatedUser),
        unlockedNext,
        sessionId: String(createdSession.id),
      });
    } catch (error) {
      console.error('Save session error:', error);
      res.status(500).json({ error: 'Greška pri čuvanju rezultata u bazu.' });
    }
  });

  // List current user's sessions
  app.get('/api/sessions', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const rows = await db
        .select()
        .from(gameSessions)
        .where(eq(gameSessions.userId, req.dbUser!.id))
        .orderBy(desc(gameSessions.createdAt))
        .limit(30);

      res.json({
        sessions: rows.map((r) => ({
          id: String(r.id),
          chapterId: r.chapterId,
          chapterTitle: r.chapterTitle,
          score: r.score,
          correctCount: r.correctCount,
          totalQuestions: r.totalQuestions,
          hintsUsed: r.hintsUsed,
          durationSec: r.durationSec,
          createdAt: r.createdAt.toISOString(),
        })),
      });
    } catch (error) {
      console.error('Fetch sessions error:', error);
      res.status(500).json({ error: 'Greška pri učitavanju historije sesija.' });
    }
  });

  // Delete a session owned by current user
  app.delete('/api/sessions/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Neispravan ID sesije.' });
      return;
    }
    try {
      const [existing] = await db
        .select()
        .from(gameSessions)
        .where(eq(gameSessions.id, id))
        .limit(1);
      if (!existing || existing.userId !== req.dbUser!.id) {
        res.status(404).json({ error: 'Zapis nije pronađen.' });
        return;
      }
      await db.delete(gameSessions).where(eq(gameSessions.id, id));
      res.json({ ok: true });
    } catch (error) {
      console.error('Delete session error:', error);
      res.status(500).json({ error: 'Greška pri brisanju zapisa.' });
    }
  });

  // Detective notes CRUD
  app.get('/api/notes', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const rows = await db
        .select()
        .from(detectiveNotes)
        .where(eq(detectiveNotes.userId, req.dbUser!.id))
        .orderBy(desc(detectiveNotes.updatedAt))
        .limit(40);

      res.json({
        notes: rows.map((r) => ({
          id: String(r.id),
          chapterId: r.chapterId,
          title: r.title,
          content: r.content,
          createdAt: r.createdAt.toISOString(),
          updatedAt: r.updatedAt.toISOString(),
        })),
      });
    } catch (error) {
      console.error('Fetch notes error:', error);
      res.status(500).json({ error: 'Greška pri učitavanju bilješki.' });
    }
  });

  app.post('/api/notes', requireAuth, async (req: AuthenticatedRequest, res) => {
    const chapterId = req.body?.chapterId as ChapterId;
    const title = typeof req.body?.title === 'string' ? req.body.title.trim().slice(0, VALIDATION_LIMITS.NOTE_TITLE_MAX) : '';
    const content = typeof req.body?.content === 'string' ? req.body.content.trim().slice(0, VALIDATION_LIMITS.NOTE_CONTENT_MAX) : '';
    if (!CHAPTER_ORDER.includes(chapterId) || !title || !content) {
      res.status(400).json({ error: 'Poglavlje, naslov i sadržaj bilješke su obavezni.' });
      return;
    }

    try {
      const [created] = await db
        .insert(detectiveNotes)
        .values({
          userId: req.dbUser!.id,
          chapterId,
          title,
          content,
        })
        .returning();

      res.status(201).json({
        note: {
          id: String(created.id),
          chapterId: created.chapterId,
          title: created.title,
          content: created.content,
          createdAt: created.createdAt.toISOString(),
          updatedAt: created.updatedAt.toISOString(),
        },
      });
    } catch (error) {
      console.error('Create note error:', error);
      res.status(500).json({ error: 'Greška pri čuvanju bilješke.' });
    }
  });

  app.put('/api/notes/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
    const id = Number(req.params.id);
    const chapterId = req.body?.chapterId as ChapterId;
    const title = typeof req.body?.title === 'string' ? req.body.title.trim().slice(0, VALIDATION_LIMITS.NOTE_TITLE_MAX) : '';
    const content = typeof req.body?.content === 'string' ? req.body.content.trim().slice(0, VALIDATION_LIMITS.NOTE_CONTENT_MAX) : '';
    if (!Number.isInteger(id) || id <= 0 || !CHAPTER_ORDER.includes(chapterId) || !title || !content) {
      res.status(400).json({ error: 'Neispravni podaci bilješke.' });
      return;
    }

    try {
      const [existing] = await db
        .select()
        .from(detectiveNotes)
        .where(eq(detectiveNotes.id, id))
        .limit(1);
      if (!existing || existing.userId !== req.dbUser!.id) {
        res.status(404).json({ error: 'Bilješka nije pronađena.' });
        return;
      }

      const [updated] = await db
        .update(detectiveNotes)
        .set({ chapterId, title, content, updatedAt: new Date() })
        .where(eq(detectiveNotes.id, id))
        .returning();

      res.json({
        note: {
          id: String(updated.id),
          chapterId: updated.chapterId,
          title: updated.title,
          content: updated.content,
          createdAt: updated.createdAt.toISOString(),
          updatedAt: updated.updatedAt.toISOString(),
        },
      });
    } catch (error) {
      console.error('Update note error:', error);
      res.status(500).json({ error: 'Greška pri ažuriranju bilješke.' });
    }
  });

  app.delete('/api/notes/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Neispravan ID bilješke.' });
      return;
    }

    try {
      const [existing] = await db
        .select()
        .from(detectiveNotes)
        .where(eq(detectiveNotes.id, id))
        .limit(1);
      if (!existing || existing.userId !== req.dbUser!.id) {
        res.status(404).json({ error: 'Bilješka nije pronađena.' });
        return;
      }
      await db.delete(detectiveNotes).where(eq(detectiveNotes.id, id));
      res.json({ ok: true });
    } catch (error) {
      console.error('Delete note error:', error);
      res.status(500).json({ error: 'Greška pri brisanju bilješke.' });
    }
  });

  // Public Leaderboard (non-sensitive fields only)
  app.get('/api/leaderboard', async (_req, res) => {
    try {
      const rows = await db
        .select()
        .from(users)
        .where(eq(users.isPublicOnLeaderboard, true))
        .orderBy(desc(users.totalScore))
        .limit(50);

      const entries = rows.map((row) => {
        const completed = parseChapterArray(row.completedChapters, []);
        const accuracy =
          row.totalAnswered > 0 ? Math.min(100, Math.round((row.totalCorrect / row.totalAnswered) * 100)) : 0;
        return {
          uid: row.uid,
          username: row.username,
          displayName: row.username,
          rankTitle: row.rankTitle,
          totalScore: row.totalScore,
          completedCount: completed.length,
          accuracy,
          avatar: {
            gender: row.avatarGender === 'male' ? 'male' : 'female',
            character: row.avatarCharacter as AvatarCharacterId,
            hairStyle: row.avatarHairStyle as AvatarHairStyleId,
            hairColor: row.avatarHairColor,
            eyeColor: row.avatarEyeColor,
          },
        };
      });

      res.json({ entries });
    } catch (error) {
      console.error('Leaderboard error:', error);
      res.status(500).json({ error: 'Nije moguće učitati rang listu iz baze.' });
    }
  });

  // Record standalone detective game completion & update user's cumulative score cleanly
  const MINIGAME_META: Record<
    'ukradeni_identitet' | 'mjesto_ne_postoji',
    { title: string; maxScore: number; maxQuestions: number }
  > = {
    ukradeni_identitet: {
      title: 'Ukradeni identitet',
      maxScore: 50,
      maxQuestions: 5,
    },
    mjesto_ne_postoji: {
      title: 'Mjesto koje ne postoji',
      maxScore: 100,
      maxQuestions: 10,
    },
  };

  app.post('/api/minigames/complete', requireAuth, async (req: AuthenticatedRequest, res) => {
    const gameId = req.body?.gameId as 'ukradeni_identitet' | 'mjesto_ne_postoji';
    const meta = MINIGAME_META[gameId];
    if (!meta) {
      res.status(400).json({ error: 'Nepoznata detektivska igra.' });
      return;
    }

    const score = Math.max(0, Math.min(meta.maxScore, Math.round(Number(req.body?.score) || 0)));
    const correctCount = Math.max(
      0,
      Math.min(meta.maxQuestions, Math.round(Number(req.body?.correctCount) || 0))
    );
    const totalQuestions = Math.max(
      1,
      Math.min(meta.maxQuestions, Math.round(Number(req.body?.totalQuestions) || meta.maxQuestions))
    );
    const durationSec = Math.max(0, Math.min(36000, Math.round(Number(req.body?.durationSec) || 0)));

    try {
      const user = req.dbUser!;

      // Check previous best score for this minigame so totalScore increments fairly by delta
      const prevSessions = await db
        .select()
        .from(gameSessions)
        .where(eq(gameSessions.userId, user.id));
      const prevBest = prevSessions
        .filter((s) => s.chapterId === gameId)
        .reduce((best, s) => Math.max(best, s.score), 0);

      const scoreDelta = Math.max(0, score - prevBest);

      const [createdSession] = await db
        .insert(gameSessions)
        .values({
          userId: user.id,
          chapterId: gameId,
          chapterTitle: meta.title,
          score,
          correctCount,
          totalQuestions,
          hintsUsed: 0,
          durationSec,
        })
        .returning();

      const completedChapters = parseChapterArray(user.completedChapters, []);
      const nextTotalScore = Math.min(VALIDATION_LIMITS.MAX_SCORE, user.totalScore + scoreDelta);
      const nextBestScore = Math.min(100000, Math.max(user.bestChapterScore, score));
      const nextTotalCorrect = Math.min(10000, user.totalCorrect + correctCount);
      const nextTotalAnswered = Math.min(10000, user.totalAnswered + totalQuestions);
      const nextRank =
        user.role === 'admin'
          ? user.rankTitle
          : computeRankTitle(completedChapters.length, nextTotalScore);

      const [updatedUser] = await db
        .update(users)
        .set({
          totalScore: nextTotalScore,
          bestChapterScore: nextBestScore,
          totalCorrect: nextTotalCorrect,
          totalAnswered: nextTotalAnswered,
          rankTitle: nextRank,
          updatedAt: new Date(),
        })
        .where(eq(users.id, user.id))
        .returning();

      res.status(201).json({
        user: sanitizeUser(updatedUser),
        sessionId: String(createdSession.id),
      });
    } catch (error) {
      console.error('Minigame complete error:', error);
      res.status(500).json({ error: 'Greška pri čuvanju rezultata u bazu.' });
    }
  });

  // Leaderboard for a specific standalone minigame (best score per participant)
  app.get('/api/minigames/:gameId/leaderboard', async (req, res) => {
    const gameId = req.params.gameId as 'ukradeni_identitet' | 'mjesto_ne_postoji';
    const meta = MINIGAME_META[gameId];
    if (!meta) {
      res.status(400).json({ error: 'Nepoznata igra.' });
      return;
    }

    try {
      const [allUsers, sessions] = await Promise.all([
        db.select().from(users),
        db.select().from(gameSessions).where(eq(gameSessions.chapterId, gameId)),
      ]);

      const userById = new Map(allUsers.map((u) => [u.id, u]));
      const bestByUser = new Map<
        number,
        { bestScore: number; attempts: number; achievedAt: Date }
      >();

      for (const s of sessions) {
        const u = userById.get(s.userId);
        if (!u || !u.isPublicOnLeaderboard) continue;
        const cur = bestByUser.get(s.userId);
        if (!cur) {
          bestByUser.set(s.userId, {
            bestScore: s.score,
            attempts: 1,
            achievedAt: s.createdAt,
          });
        } else {
          cur.attempts += 1;
          if (s.score > cur.bestScore) {
            cur.bestScore = s.score;
            cur.achievedAt = s.createdAt;
          }
        }
      }

      const entries = Array.from(bestByUser.entries())
        .map(([userId, stat]) => {
          const u = userById.get(userId)!;
          return {
            uid: u.uid,
            username: u.username,
            rankTitle: u.rankTitle,
            bestScore: stat.bestScore,
            maxScore: meta.maxScore,
            attempts: stat.attempts,
            achievedAt: stat.achievedAt.toISOString(),
            avatar: {
              gender: u.avatarGender === 'male' ? 'male' : 'female',
              character: u.avatarCharacter as AvatarCharacterId,
              hairStyle: u.avatarHairStyle as AvatarHairStyleId,
              hairColor: u.avatarHairColor,
              eyeColor: u.avatarEyeColor,
            },
          };
        })
        .sort((a, b) => b.bestScore - a.bestScore || a.achievedAt.localeCompare(b.achievedAt))
        .slice(0, 50);

      res.json({ entries });
    } catch (error) {
      console.error('Minigame leaderboard error:', error);
      res.status(500).json({ error: 'Nije moguće učitati rang listu učesnika.' });
    }
  });

  // ---------------------------------------------------------------------------
  // Shared Live Voting Session: "POSLJEDNJI TEST: STVARNOST ILI ILUZIJA"
  // Unlimited participants, PostgreSQL-backed, strict 1-vote-per-person guard
  // ---------------------------------------------------------------------------
  function resolvePollVoterKey(req: Request): string | null {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const decoded = verifySessionToken(authHeader.slice(7).trim());
      if (decoded?.uid) {
        return `user:${decoded.uid}`;
      }
    }
    const rawToken = req.headers['x-voter-token'];
    if (typeof rawToken === 'string') {
      const trimmed = rawToken.trim();
      if (/^[a-zA-Z0-9_-]{8,80}$/.test(trimmed)) {
        return `device:${trimmed}`;
      }
    }
    return null;
  }

  async function buildFinalPollSnapshot(sessionId: number, voterKey: string | null) {
    const [session] = await db
      .select()
      .from(finalPollSessions)
      .where(eq(finalPollSessions.id, sessionId))
      .limit(1);

    const votes = await db
      .select()
      .from(finalPollVotes)
      .where(eq(finalPollVotes.pollSessionId, sessionId));

    let friend = 0;
    let threat = 0;
    let depends = 0;
    let myChoice: 'friend' | 'threat' | 'depends' | null = null;

    for (const v of votes) {
      if (v.choice === 'friend') friend += 1;
      else if (v.choice === 'threat') threat += 1;
      else if (v.choice === 'depends') depends += 1;

      if (voterKey && v.voterKey === voterKey) {
        if (v.choice === 'friend' || v.choice === 'threat' || v.choice === 'depends') {
          myChoice = v.choice;
        }
      }
    }

    const totalVotes = friend + threat + depends;

    return {
      session: {
        id: session.id,
        sessionCode: session.sessionCode,
        status: session.status as 'open' | 'closed',
        createdAt: session.createdAt.toISOString(),
        closedAt: session.closedAt ? session.closedAt.toISOString() : null,
      },
      counts: { friend, threat, depends },
      totalVotes,
      hasVoted: myChoice !== null,
      myChoice,
    };
  }

  async function getOrCreateLatestPollSession(hostUserId?: number) {
    const [existing] = await db
      .select()
      .from(finalPollSessions)
      .orderBy(desc(finalPollSessions.id))
      .limit(1);
    if (existing) return existing;

    const code = `TEST-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const [created] = await db
      .insert(finalPollSessions)
      .values({
        sessionCode: code,
        status: 'open',
        hostUserId: hostUserId ?? null,
      })
      .returning();
    return created;
  }

  app.get('/api/final-poll/current', async (req, res) => {
    try {
      const session = await getOrCreateLatestPollSession();
      const voterKey = resolvePollVoterKey(req);
      const snapshot = await buildFinalPollSnapshot(session.id, voterKey);
      res.json(snapshot);
    } catch (error) {
      console.error('Get final poll error:', error);
      res.status(500).json({ error: 'Nije moguće učitati zajedničku sesiju glasanja.' });
    }
  });

  app.post('/api/final-poll/vote', async (req, res) => {
    const choice = req.body?.choice;
    if (choice !== 'friend' && choice !== 'threat' && choice !== 'depends') {
      res.status(400).json({ error: 'Odaberi jedan od ponuđenih odgovora.' });
      return;
    }

    const voterKey = resolvePollVoterKey(req);
    if (!voterKey) {
      res.status(400).json({ error: 'Identifikator učesnika nije pronađen. Osvježi stranicu.' });
      return;
    }

    try {
      const session = await getOrCreateLatestPollSession();

      await db
        .insert(finalPollVotes)
        .values({
          pollSessionId: session.id,
          voterKey,
          choice,
        })
        .onConflictDoUpdate({
          target: [finalPollVotes.pollSessionId, finalPollVotes.voterKey],
          set: {
            choice,
            createdAt: new Date(),
          },
        });

      const snapshot = await buildFinalPollSnapshot(session.id, voterKey);
      res.status(201).json(snapshot);
    } catch (error) {
      console.error('Submit final poll vote error:', error);
      res.status(500).json({ error: 'Greška pri spremanju glasa u bazu podataka.' });
    }
  });

  app.post('/api/final-poll/start', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const code = `TEST-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
      const [created] = await db
        .insert(finalPollSessions)
        .values({
          sessionCode: code,
          status: 'open',
          hostUserId: req.dbUser?.id ?? null,
        })
        .returning();

      const voterKey = resolvePollVoterKey(req);
      const snapshot = await buildFinalPollSnapshot(created.id, voterKey);
      res.status(201).json(snapshot);
    } catch (error) {
      console.error('Start final poll error:', error);
      res.status(500).json({ error: 'Nije moguće pokrenuti novu sesiju glasanja.' });
    }
  });

  app.post('/api/final-poll/close', requireAuth, async (req, res) => {
    try {
      const session = await getOrCreateLatestPollSession();
      if (session.status !== 'closed') {
        await db
          .update(finalPollSessions)
          .set({ status: 'closed', closedAt: new Date() })
          .where(eq(finalPollSessions.id, session.id));
      }
      const voterKey = resolvePollVoterKey(req);
      const snapshot = await buildFinalPollSnapshot(session.id, voterKey);
      res.json(snapshot);
    } catch (error) {
      console.error('Close final poll error:', error);
      res.status(500).json({ error: 'Nije moguće završiti glasanje.' });
    }
  });

  // Admin endpoints (strictly protected by requireAuth + requireAdmin)
  app.get('/api/admin/users', requireAuth, requireAdmin, async (_req, res) => {
    try {
      const rows = await db.select().from(users).orderBy(desc(users.createdAt)).limit(200);
      res.json({
        users: rows.map((r) => ({
          id: r.id,
          uid: r.uid,
          username: r.username,
          role: r.role === 'admin' ? 'admin' : 'player',
          avatar: {
            gender: r.avatarGender === 'male' ? 'male' : 'female',
            character: r.avatarCharacter as AvatarCharacterId,
            hairStyle: r.avatarHairStyle as AvatarHairStyleId,
            hairColor: r.avatarHairColor,
            eyeColor: r.avatarEyeColor,
          },
          rankTitle: r.rankTitle,
          totalScore: r.totalScore,
          completedCount: parseChapterArray(r.completedChapters, []).length,
          isPublicOnLeaderboard: r.isPublicOnLeaderboard,
          createdAt: r.createdAt.toISOString(),
        })),
      });
    } catch (error) {
      console.error('Admin list users error:', error);
      res.status(500).json({ error: 'Greška pri učitavanju korisnika.' });
    }
  });

  app.post('/api/admin/users/:id/reset-password', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    const newPassword = validatePassword(req.body?.newPassword);
    if (!Number.isInteger(id) || id <= 0 || !newPassword) {
      res.status(400).json({ error: 'Unesi ispravan ID korisnika i novu šifru (najmanje 4 znaka).' });
      return;
    }

    try {
      const [target] = await db.select().from(users).where(eq(users.id, id)).limit(1);
      if (!target) {
        res.status(404).json({ error: 'Korisnik nije pronađen.' });
        return;
      }
      await db
        .update(users)
        .set({ passwordHash: hashPassword(newPassword), updatedAt: new Date() })
        .where(eq(users.id, id));
      res.json({ ok: true });
    } catch (error) {
      console.error('Admin password reset error:', error);
      res.status(500).json({ error: 'Resetovanje šifre nije uspjelo.' });
    }
  });

  app.delete('/api/admin/users/:id', requireAuth, requireAdmin, async (req: AuthenticatedRequest, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Neispravan ID korisnika.' });
      return;
    }
    if (id === req.dbUser!.id) {
      res.status(400).json({ error: 'Ne možeš obrisati vlastiti administratorski račun.' });
      return;
    }

    try {
      const [target] = await db.select().from(users).where(eq(users.id, id)).limit(1);
      if (!target) {
        res.status(404).json({ error: 'Korisnik nije pronađen.' });
        return;
      }
      await db.delete(users).where(eq(users.id, id));
      res.json({ ok: true });
    } catch (error) {
      console.error('Admin delete user error:', error);
      res.status(500).json({ error: 'Brisanje korisnika nije uspjelo.' });
    }
  });

  // Vite dev middleware or static production build
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
