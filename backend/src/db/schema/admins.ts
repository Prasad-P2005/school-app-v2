import { boolean, pgTable, text } from 'drizzle-orm/pg-core';
import { timestamps } from './shared.js';

/** Database-backed email allowlist for the admin application. */
export const admins = pgTable('admins', {
  email: text('email').primaryKey(),
  active: boolean('active').notNull().default(true),
  ...timestamps,
});
