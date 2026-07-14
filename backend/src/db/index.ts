import { drizzle } from 'drizzle-orm/node-postgres';
import { pool } from '../config/db.js';
import * as schema from './schema/index.js';
import * as relations from './relations.js';

export const db = drizzle(pool, { schema: { ...schema, ...relations } });
export type Database = typeof db;
