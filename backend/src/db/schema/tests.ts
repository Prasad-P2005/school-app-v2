import { index, pgTable, uuid, varchar } from 'drizzle-orm/pg-core';
import { chapters } from './chapters.js';
import { softDelete, timestamps } from './shared.js';

export const tests = pgTable('tests', {
  id: uuid('id').primaryKey(),
  chapterId: uuid('chapter_id').notNull().references(() => chapters.id, { onDelete: 'restrict', onUpdate: 'cascade' }),
  title: varchar('title', { length: 255 }).notNull(),
  ...timestamps,
  ...softDelete,
}, (table) => [
  index('tests_chapter_id_idx').on(table.chapterId),
]);
