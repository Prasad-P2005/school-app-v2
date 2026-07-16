import 'dotenv/config';
import { eq } from 'drizzle-orm';
import { z } from 'zod';

import { auth } from '../src/auth/auth.js';
import { db } from '../src/db/index.js';
import { user } from '../src/db/schema/index.js';
import { logger } from '../src/config/logger.js';
import { pool } from '../src/config/db.js';

// A small blocklist of obviously-weak values so a strong length alone can't be
// satisfied by a trivial password.
const TRIVIAL_PASSWORDS = new Set([
  'password',
  'passwordpassword',
  'admin1234567',
  'administrator',
  'changeme1234',
  'change-this-admin-password',
]);

const schema = z.object({
  ADMIN_NAME: z.string().min(1).default('Administrator'),
  ADMIN_EMAIL: z.string().email().default('admin@example.com'),
  // No default: ADMIN_PASSWORD must be supplied (fail closed if absent) and must
  // be strong. Never ship a baked-in seed password.
  ADMIN_PASSWORD: z
    .string({ required_error: 'ADMIN_PASSWORD is required to seed the admin user' })
    .min(12, 'ADMIN_PASSWORD must be at least 12 characters')
    .refine(
      (value) => !TRIVIAL_PASSWORDS.has(value.toLowerCase()),
      'ADMIN_PASSWORD must not be a trivial/placeholder value',
    ),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  // Log the validation messages only — never echo the secret value itself.
  logger.error(
    { issues: parsed.error.issues.map((issue) => ({ path: issue.path, message: issue.message })) },
    'Invalid admin seed configuration',
  );
  process.exit(1);
}
const seedEnv = parsed.data;

const existing = await db.select({ id: user.id }).from(user).where(eq(user.email, seedEnv.ADMIN_EMAIL)).limit(1);

if (existing[0]) {
  logger.info({ email: seedEnv.ADMIN_EMAIL }, 'Admin user already exists');
  await pool.end();
  process.exit(0);
}

try {
  await auth.api.signUpEmail({
    body: { email: seedEnv.ADMIN_EMAIL, password: seedEnv.ADMIN_PASSWORD, name: seedEnv.ADMIN_NAME },
  });
  logger.info({ email: seedEnv.ADMIN_EMAIL }, 'Admin user seeded (ensure this email is in ADMIN_EMAILS)');
} catch (error) {
  logger.error({ err: error, email: seedEnv.ADMIN_EMAIL }, 'Failed to seed admin user');
  await pool.end();
  process.exit(1);
}

await pool.end();
