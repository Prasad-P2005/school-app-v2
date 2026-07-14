import 'dotenv/config';
import { eq } from 'drizzle-orm';
import { z } from 'zod';

import { auth } from '../src/auth/auth.js';
import { db } from '../src/db/index.js';
import { user } from '../src/db/schema/index.js';
import { logger } from '../src/config/logger.js';
import { pool } from '../src/config/db.js';

const schema = z.object({
  ADMIN_NAME: z.string().min(1).default('Administrator'),
  ADMIN_EMAIL: z.string().email().default('admin@example.com'),
  ADMIN_PASSWORD: z.string().min(8).default('admin123'),
});

const seedEnv = schema.parse(process.env);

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
