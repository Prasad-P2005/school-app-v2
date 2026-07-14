import { index, pgTable, text, uuid } from 'drizzle-orm/pg-core';
import { tests } from './tests.js';
import { softDelete, timestamps } from './shared.js';

export const questions = pgTable('questions', {
  id: uuid('id').primaryKey(),
  testId: uuid('test_id').notNull().references(() => tests.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
  question: text('question').notNull(),
  explanation: text('explanation'),
  ...timestamps,
  ...softDelete,
}, (table) => [
  index('questions_test_id_idx').on(table.testId),
]);
