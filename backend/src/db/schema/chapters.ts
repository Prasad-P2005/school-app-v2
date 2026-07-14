import { check, index, integer, pgTable, text, uniqueIndex, uuid, varchar } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { subjects } from './subjects.js';
import { softDelete, timestamps } from './shared.js';

export const chapters = pgTable('chapters', {
  id: uuid('id').primaryKey(),
  subjectId: uuid('subject_id').notNull().references(() => subjects.id, { onDelete: 'restrict', onUpdate: 'cascade' }),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  order: integer('order').notNull(),
  ...timestamps,
  ...softDelete,
}, (table) => [
  index('chapters_subject_id_idx').on(table.subjectId),
  uniqueIndex('chapters_subject_id_order_unique_idx').on(table.subjectId, table.order),
  check('chapters_order_positive_check', sql`${table.order} > 0`),
]);
