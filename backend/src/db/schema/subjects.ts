import { check, index, integer, pgTable, uniqueIndex, uuid, varchar } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { standards } from './standards.js';
import { softDelete, timestamps } from './shared.js';

export const subjects = pgTable('subjects', {
  id: uuid('id').primaryKey(),
  standardId: uuid('standard_id').notNull().references(() => standards.id, { onDelete: 'restrict', onUpdate: 'cascade' }),
  name: varchar('name', { length: 120 }).notNull(),
  order: integer('order').notNull(),
  ...timestamps,
  ...softDelete,
}, (table) => [
  index('subjects_standard_id_idx').on(table.standardId),
  uniqueIndex('subjects_standard_id_name_unique_idx').on(table.standardId, table.name),
  uniqueIndex('subjects_standard_id_order_unique_idx').on(table.standardId, table.order),
  check('subjects_order_positive_check', sql`${table.order} > 0`),
]);
