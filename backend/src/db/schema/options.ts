import { boolean, index, pgTable, text, uuid } from 'drizzle-orm/pg-core';
import { questions } from './questions.js';
import { softDelete, timestamps } from './shared.js';

export const options = pgTable('options', {
  id: uuid('id').primaryKey(),
  questionId: uuid('question_id').notNull().references(() => questions.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
  optionText: text('option_text').notNull(),
  isCorrect: boolean('is_correct').notNull().default(false),
  ...timestamps,
  ...softDelete,
}, (table) => [
  index('options_question_id_idx').on(table.questionId),
]);
