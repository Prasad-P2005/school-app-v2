import { eq, sql } from 'drizzle-orm';
import type { AnyPgColumn, PgTable } from 'drizzle-orm/pg-core';

import { db } from '../db/index.js';

/**
 * Order is server-managed: clients never choose it. A row created without an
 * explicit order is appended after the highest existing order among its
 * siblings.
 *
 * The max deliberately runs over ALL rows — live and soft-deleted alike —
 * because the unique (scope, order) indexes span both, so a soft-deleted row
 * still holds its slot. Appending after the all-time maximum is the only
 * default that can never collide with one.
 */
export async function nextOrder(
  table: PgTable,
  orderColumn: AnyPgColumn,
  scopeColumn?: AnyPgColumn,
  scopeValue?: string,
): Promise<number> {
  const [row] = await db
    .select({ max: sql<string | number | null>`coalesce(max(${orderColumn}), 0)` })
    .from(table)
    .where(scopeColumn && scopeValue !== undefined ? eq(scopeColumn, scopeValue) : undefined);
  return Number(row?.max ?? 0) + 1;
}
