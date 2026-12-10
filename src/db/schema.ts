import { relations } from 'drizzle-orm';
import { boolean, integer, pgTable, serial, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  username: text('username').notNull().unique(),
  usernameLower: text('username_lower').notNull().unique(),
  email: text('email'),
  passwordHash: text('password_hash'),
  authProvider: text('auth_provider').notNull().default('password'),
  role: text('role').notNull().default('player'),
  avatarGender: text('avatar_gender').notNull().default('female'),
  avatarCharacter: text('avatar_character').notNull().default('aria'),
  avatarHairStyle: text('avatar_hair_style').notNull().default('updo'),
  avatarHairColor: text('avatar_hair_color').notNull().default('#6d28d9'),
  avatarEyeColor: text('avatar_eye_color').notNull().default('#38e1ff'),
  rankTitle: text('rank_title').notNull().default('Posmatrač'),
  totalScore: integer('total_score').notNull().default(0),
  bestChapterScore: integer('best_chapter_score').notNull().default(0),
  totalCorrect: integer('total_correct').notNull().default(0),
  totalAnswered: integer('total_answered').notNull().default(0),
  unlockedChapters: text('unlocked_chapters').notNull().default('["ch1"]'),
  completedChapters: text('completed_chapters').notNull().default('[]'),
  isPublicOnLeaderboard: boolean('is_public_on_leaderboard').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const gameSessions = pgTable('game_sessions', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  chapterId: text('chapter_id').notNull(),
  chapterTitle: text('chapter_title').notNull(),
  score: integer('score').notNull(),
  correctCount: integer('correct_count').notNull(),
  totalQuestions: integer('total_questions').notNull().default(3),
  hintsUsed: integer('hints_used').notNull().default(0),
  durationSec: integer('duration_sec').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const detectiveNotes = pgTable('detective_notes', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  chapterId: text('chapter_id').notNull(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const finalPollSessions = pgTable('final_poll_sessions', {
  id: serial('id').primaryKey(),
  sessionCode: text('session_code').notNull().unique(),
  status: text('status').notNull().default('open'),
  hostUserId: integer('host_user_id').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  closedAt: timestamp('closed_at'),
});

export const finalPollVotes = pgTable(
  'final_poll_votes',
  {
    id: serial('id').primaryKey(),
    pollSessionId: integer('poll_session_id')
      .references(() => finalPollSessions.id, { onDelete: 'cascade' })
      .notNull(),
    voterKey: text('voter_key').notNull(),
    choice: text('choice').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('final_poll_votes_session_voter_idx').on(table.pollSessionId, table.voterKey)]
);

export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(gameSessions),
  notes: many(detectiveNotes),
}));

export const gameSessionsRelations = relations(gameSessions, ({ one }) => ({
  user: one(users, {
    fields: [gameSessions.userId],
    references: [users.id],
  }),
}));

export const detectiveNotesRelations = relations(detectiveNotes, ({ one }) => ({
  user: one(users, {
    fields: [detectiveNotes.userId],
    references: [users.id],
  }),
}));

export const finalPollSessionsRelations = relations(finalPollSessions, ({ many }) => ({
  votes: many(finalPollVotes),
}));

export const finalPollVotesRelations = relations(finalPollVotes, ({ one }) => ({
  session: one(finalPollSessions, {
    fields: [finalPollVotes.pollSessionId],
    references: [finalPollSessions.id],
  }),
}));
