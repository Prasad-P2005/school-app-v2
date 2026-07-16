import { Pool } from 'pg';
import { env } from './env.js';

if (!env.DATABASE_URL && env.NODE_ENV !== 'test') {
  throw new Error('DATABASE_URL is required outside test environments.');
}

export const pool = new Pool({
  connectionString: env.DATABASE_URL,
  // Bound the pool and fail fast on connection issues rather than hanging.
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
});
