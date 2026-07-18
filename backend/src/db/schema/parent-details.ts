import { integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

import { user } from './auth.js';
import { timestamps } from './shared.js';

/**
 * Parent/guardian details captured during onboarding, plus the email-OTP
 * verification state. One row per user. `verifiedAt` being non-null is the
 * account's "verified" signal that unlocks content. OTP is currently emailed;
 * the same columns will back the SMS OTP switch.
 */
export const parentDetails = pgTable('parent_details', {
  userId: text('user_id')
    .primaryKey()
    .references(() => user.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
  name: text('name').notNull(),
  relationship: text('relationship').notNull(),
  email: text('email').notNull(),
  mobile: text('mobile').notNull(),
  altContact: text('alt_contact'),
  otpCodeHash: text('otp_code_hash'),
  otpSalt: text('otp_salt'),
  otpExpiresAt: timestamp('otp_expires_at', { withTimezone: true }),
  otpAttempts: integer('otp_attempts').notNull().default(0),
  otpLastSentAt: timestamp('otp_last_sent_at', { withTimezone: true }),
  verifiedAt: timestamp('verified_at', { withTimezone: true }),
  ...timestamps,
});
