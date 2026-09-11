import { boolean, check, index, integer, pgTable, text, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { lessonSteps } from './lesson-steps.js';
import { softDelete, timestamps } from './shared.js';

/**
 * One thing inside a step: an apple to touch, a digit to choose, an addend.
 *
 * Deliberately ONE table for all three roles. A quiz choice is an item with
 * `isCorrect`; a `sum` addend is an item with `groupIndex`; a `tap` object is an
 * item with neither. Three tables would carry the same six columns and force
 * every read to ask which sort of row it holds.
 *
 * Not folded into `questions`/`options`: those belong to a `test`, are graded on
 * the server and write a `test_attempts` row. A lesson quiz is play — graded on
 * the device, recording nothing, carrying a glyph and two languages.
 */
export const lessonStepItems = pgTable('lesson_step_items', {
  id: uuid('id').primaryKey(),
  stepId: uuid('step_id').notNull().references(() => lessonSteps.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
  glyph: text('glyph'),
  imageUrl: text('image_url'),
  imagePublicId: text('image_public_id'),
  labelEn: text('label_en').notNull(),
  labelMr: text('label_mr'),
  /** Which addend a `sum` step's item belongs to. Every other kind uses 1. */
  groupIndex: integer('group_index').notNull().default(1),
  /** Only a `quiz` step reads this. */
  isCorrect: boolean('is_correct').notNull().default(false),
  order: integer('order').notNull(),
  ...timestamps,
  ...softDelete,
}, (table) => [
  index('lesson_step_items_step_id_idx').on(table.stepId),
  // Partial on purpose: deletion in this app is a soft delete (`deleted_at` is
  // set, the row stays). A non-partial unique index would let a deleted row hold
  // its order slot forever and reject the next insert at that order.
  uniqueIndex('lesson_step_items_step_id_order_unique_idx')
    .on(table.stepId, table.order)
    .where(sql`${table.deletedAt} IS NULL`),
  check('lesson_step_items_order_positive_check', sql`${table.order} > 0`),
  // The one cross-row rule a single row CAN hold. The rest (at least two
  // choices, exactly one correct) live in the admin form — see spec §6.3.
  check('lesson_step_items_group_check', sql`${table.groupIndex} in (1, 2)`),
]);
