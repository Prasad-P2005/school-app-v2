import { check, integer, pgTable, text, uniqueIndex, uuid, varchar } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { softDelete, timestamps } from './shared.js';

export const standards = pgTable('standards', {
  id: uuid('id').primaryKey(),
  name: varchar('name', { length: 80 }).notNull(),
  order: integer('order').notNull(),
  ...timestamps,
  ...softDelete,
}, (table) => [
  uniqueIndex('standards_name_unique_idx').on(table.name),
  uniqueIndex('standards_order_unique_idx').on(table.order),
  check('standards_order_positive_check', sql`${table.order} > 0`),
]);
