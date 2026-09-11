import { check, index, integer, pgTable, text, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { topics } from './topics.js';
import { softDelete, timestamps } from './shared.js';

/**
 * The "do this" steps that belong to one topic — the textbook's numbered
 * activity list ("1. Listen and sing. 2. Look and say."), shown as a checklist
 * on the topic screen.
 *
 * Scoped to the topic, not the chapter: in Balbharati Class 1 every lesson
 * carries its own list, and a child reading 1.1 should not be handed 1.7's work.
 *
 * Whether a student has ticked an activity is deliberately NOT stored here — it
 * lives on the device (see `expo-app/lib/activity-progress.ts`). Ticking is a
 * private "where was I" marker, not an assessment, so it needs no round trip.
 */
export const activities = pgTable('activities', {
  id: uuid('id').primaryKey(),
  topicId: uuid('topic_id').notNull().references(() => topics.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
  text: text('text').notNull(),
  order: integer('order').notNull(),
  ...timestamps,
  ...softDelete,
}, (table) => [
  index('activities_topic_id_idx').on(table.topicId),
  // Partial on purpose: deletion in this app is a soft delete (`deleted_at` is
  // set, the row stays). A non-partial unique index would let a deleted row hold
  // its order slot forever and reject the next insert at that order.
  uniqueIndex('activities_topic_id_order_unique_idx')
    .on(table.topicId, table.order)
    .where(sql`${table.deletedAt} IS NULL`),
  check('activities_order_positive_check', sql`${table.order} > 0`),
]);
