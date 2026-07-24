import { check, index, integer, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

import { user } from './auth.js';
import { tests } from './tests.js';

/**
 * Append-only event log of test submissions: one row per attempt (a student
 * may retake a test, and every attempt is kept for the score-history and
 * subject-accuracy analytics — this is never collapsed to a "best" or "last"
 * row). No `deletedAt`/`updatedAt`: an event log is immutable.
 *
 * Indexed by `userId` (+ `submittedAt`), the only access pattern analytics
 * needs: "all of this user's attempts, chronologically."
 */
export const testAttempts = pgTable('test_attempts', {
  id: uuid('id').primaryKey(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
  testId: uuid('test_id').notNull().references(() => tests.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
  score: integer('score').notNull(),
  total: integer('total').notNull(),
  submittedAt: timestamp('submitted_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index('test_attempts_user_id_submitted_at_idx').on(table.userId, table.submittedAt),
  check('test_attempts_score_nonnegative_check', sql`${table.score} >= 0`),
  check('test_attempts_total_nonnegative_check', sql`${table.total} >= 0`),
  check('test_attempts_score_le_total_check', sql`${table.score} <= ${table.total}`),
]);
