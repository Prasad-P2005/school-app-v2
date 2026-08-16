import { check, index, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

import { user } from './auth.js';
import { practices } from './practices.js';
import { tests } from './tests.js';
import { topics } from './topics.js';

/**
 * Append-only completion log: one row per (user, item) the student has
 * finished. Exactly one of `topicId` / `practiceId` / `testId` is set per row
 * — the check constraint below enforces that at the database level, so a row
 * always names exactly one item.
 *
 * No `deletedAt`/`updatedAt`, same as `topic_views` and `test_attempts`: a
 * completion is a fact and is never updated. A repeated completion is a
 * no-op, written via `onConflictDoNothing` against the matching unique index
 * below rather than turned into a new row or an update.
 *
 * A finished test is NOT written here. `test_attempts` is already the source
 * of truth for "this user has completed this test" (an attempt exists), so
 * the service never writes a `testId` row — the column exists only so one
 * query shape (this table) can in principle describe every kind of
 * completion, matching `topicId`/`practiceId`.
 *
 * Three separate unique indexes (rather than one composite unique index over
 * all three columns) because Postgres treats NULL as distinct from NULL: a
 * unique index on (`userId`, `topicId`) alone still lets the same user have
 * many rows with `topicId IS NULL` (their practice/test completions), which
 * is exactly what's wanted — each index only dedupes within its own item
 * type.
 */
export const contentProgress = pgTable('content_progress', {
  id: uuid('id').primaryKey(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
  topicId: uuid('topic_id').references(() => topics.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
  practiceId: uuid('practice_id').references(() => practices.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
  testId: uuid('test_id').references(() => tests.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
  completedAt: timestamp('completed_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index('content_progress_user_id_idx').on(table.userId),
  uniqueIndex('content_progress_user_topic_unique_idx').on(table.userId, table.topicId),
  uniqueIndex('content_progress_user_practice_unique_idx').on(table.userId, table.practiceId),
  uniqueIndex('content_progress_user_test_unique_idx').on(table.userId, table.testId),
  check(
    'content_progress_exactly_one_item_check',
    sql`(CASE WHEN ${table.topicId} IS NULL THEN 0 ELSE 1 END
       + CASE WHEN ${table.practiceId} IS NULL THEN 0 ELSE 1 END
       + CASE WHEN ${table.testId} IS NULL THEN 0 ELSE 1 END) = 1`,
  ),
]);
