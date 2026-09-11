import { check, index, integer, pgTable, text, uniqueIndex, uuid, varchar } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { topics } from './topics.js';
import { softDelete, timestamps } from './shared.js';

/**
 * One interactive page of a lesson.
 *
 * A Class 1 child is about six and mostly cannot read the interface, so a step
 * carries a picture, a spoken prompt and something to touch — not a paragraph.
 * `kind` chooses which of the four screens the app draws; `lesson_step_items`
 * holds whatever is inside it.
 *
 * Every text column is paired `_en` / `_mr`. The client asked for two languages
 * for lesson content only, not for the whole interface, so this is two columns
 * rather than a translation framework. A null `_mr` falls back to `_en` in the
 * app — a step never shows a blank.
 */
export const lessonSteps = pgTable('lesson_steps', {
  id: uuid('id').primaryKey(),
  topicId: uuid('topic_id').notNull().references(() => topics.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
  kind: varchar('kind', { length: 16 }).notNull(),
  promptEn: text('prompt_en').notNull(),
  promptMr: text('prompt_mr'),
  hintEn: text('hint_en'),
  hintMr: text('hint_mr'),
  /** Said and shown when the step resolves: "One plus one equals two." */
  answerEn: text('answer_en'),
  answerMr: text('answer_mr'),
  /** One emoji for the big picture on an `intro` step. */
  glyph: text('glyph'),
  imageUrl: text('image_url'),
  imagePublicId: text('image_public_id'),
  order: integer('order').notNull(),
  ...timestamps,
  ...softDelete,
}, (table) => [
  index('lesson_steps_topic_id_idx').on(table.topicId),
  // Partial on purpose: deletion in this app is a soft delete (`deleted_at` is
  // set, the row stays). A non-partial unique index would let a deleted row hold
  // its order slot forever and reject the next insert at that order.
  uniqueIndex('lesson_steps_topic_id_order_unique_idx')
    .on(table.topicId, table.order)
    .where(sql`${table.deletedAt} IS NULL`),
  check('lesson_steps_order_positive_check', sql`${table.order} > 0`),
  check('lesson_steps_kind_check', sql`${table.kind} in ('intro', 'tap', 'sum', 'quiz')`),
]);
