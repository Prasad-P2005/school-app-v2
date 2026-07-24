import { index, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

import { user } from './auth.js';
import { topics } from './topics.js';

/**
 * Append-only event log of topic views: one row per view, never upserted into
 * a single "last seen" row. Every analytics section that reads this table
 * (the activity heatmap, streak, subject coverage/progress) needs the full
 * history, not just the most recent view, so the log is never collapsed.
 *
 * No `deletedAt`/`updatedAt` — an event log is immutable, there is nothing to
 * update or soft-delete. `onDelete: 'cascade'` matters only if a user or topic
 * is ever hard-deleted (content today is only ever soft-deleted); it exists so
 * a hard delete can never orphan view rows.
 *
 * Indexes cover the two read patterns analytics actually needs, both scoped by
 * `userId` (a student only ever queries their own history):
 *  - `topic_views_user_viewed_at_idx` (userId, viewedAt): "latest view for a
 *    user" (ORDER BY viewedAt DESC LIMIT 1) and "all views for a user in a
 *    date window" (WHERE userId = ? AND viewedAt >= ?).
 *  - `topic_views_user_topic_viewed_at_idx` (userId, topicId, viewedAt): the
 *    per-topic dedupe check on write (WHERE userId = ? AND topicId = ? ORDER
 *    BY viewedAt DESC LIMIT 1) — needed so repeat views within the debounce
 *    window don't require a full-table scan.
 */
export const topicViews = pgTable('topic_views', {
  id: uuid('id').primaryKey(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
  topicId: uuid('topic_id').notNull().references(() => topics.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
  viewedAt: timestamp('viewed_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index('topic_views_user_viewed_at_idx').on(table.userId, table.viewedAt),
  index('topic_views_user_topic_viewed_at_idx').on(table.userId, table.topicId, table.viewedAt),
]);
