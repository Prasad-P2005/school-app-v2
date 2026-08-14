import { check, index, integer, pgTable, text, uniqueIndex, uuid, varchar } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { chapters } from './chapters.js';
import { softDelete, timestamps } from './shared.js';

export const topics = pgTable('topics', {
  id: uuid('id').primaryKey(),
  chapterId: uuid('chapter_id').notNull().references(() => chapters.id, { onDelete: 'restrict', onUpdate: 'cascade' }),
  title: varchar('title', { length: 255 }).notNull(),
  explanation: text('explanation').notNull(),
  videoUrl: text('video_url'),
  videoPublicId: text('video_public_id'),
  estimatedDuration: integer('estimated_duration').notNull(),
  order: integer('order').notNull(),
  ...timestamps,
  ...softDelete,
}, (table) => [
  index('topics_chapter_id_idx').on(table.chapterId),
  uniqueIndex('topics_chapter_id_order_unique_idx').on(table.chapterId, table.order),
  check('topics_estimated_duration_positive_check', sql`${table.estimatedDuration} > 0`),
  check('topics_order_positive_check', sql`${table.order} > 0`),
]);
