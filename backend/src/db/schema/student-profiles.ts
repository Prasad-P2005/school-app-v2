import { date, pgTable, text, uuid } from 'drizzle-orm/pg-core';

import { user } from './auth.js';
import { standards } from './standards.js';
import { timestamps } from './shared.js';

/**
 * A student's chosen standard, set during onboarding (email or social signup).
 *
 * One row per user (the primary key is `user_id`). Kept separate from Better
 * Auth's `user` table so the Drizzle adapter continues to manage auth tables
 * untouched. When a standard is deleted, `restrict` prevents orphaning students
 * (admins must reassign students first).
 */
export const studentProfiles = pgTable('student_profiles', {
  userId: text('user_id')
    .primaryKey()
    .references(() => user.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
  standardId: uuid('standard_id')
    .notNull()
    .references(() => standards.id, { onDelete: 'restrict', onUpdate: 'cascade' }),
  fullName: text('full_name'),
  dob: date('dob'),
  gender: text('gender'),
  schoolName: text('school_name'),
  section: text('section'),
  rollNumber: text('roll_number'),
  ...timestamps,
});
