import { index, pgTable, text, uuid, varchar } from 'drizzle-orm/pg-core';
import { chapters } from './chapters.js';
import { softDelete, timestamps } from './shared.js';

export const practices = pgTable('practices', {
  id: uuid('id').primaryKey(),
  chapterId: uuid('chapter_id').notNull().references(() => chapters.id, { onDelete: 'restrict', onUpdate: 'cascade' }),
  title: varchar('title', { length: 255 }).notNull(),
  instructions: text('instructions'),
  ...timestamps,
  ...softDelete,
}, (table) => [
  index('practices_chapter_id_idx').on(table.chapterId),
]);
