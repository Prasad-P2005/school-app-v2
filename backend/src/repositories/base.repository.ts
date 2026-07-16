import { and, asc, count, desc, eq, ilike, isNull, or, type SQL } from 'drizzle-orm';
import type { AnyPgColumn, PgTable } from 'drizzle-orm/pg-core';
import { v7 as uuidv7 } from 'uuid';
import { db } from '../db/index.js';
import type { Database } from '../db/index.js';
import { ConflictError, ValidationError } from '../errors/app-error.js';
import type { PaginationQuery } from '../types/pagination.js';
import { getOffset } from '../utils/pagination.js';

/**
 * A table managed by {@link BaseRepository}. Every such table shares the
 * `id`/`updatedAt`/`deletedAt` columns from the shared schema mixins.
 */
export type CommonTable = PgTable & {
  id: AnyPgColumn;
  updatedAt: AnyPgColumn;
  deletedAt: AnyPgColumn;
};

/** Any Drizzle transaction/session compatible with `db`. */
export type DbExecutor = Database | Parameters<Parameters<Database['transaction']>[0]>[0];

/** Insert payload for an entity, minus the repository-managed `id`. */
export type CreateInput<TTable extends CommonTable> = Omit<TTable['$inferInsert'], 'id'>;
/** Update payload for an entity: a partial insert minus the immutable `id`. */
export type UpdateInput<TTable extends CommonTable> = Partial<Omit<TTable['$inferInsert'], 'id'>>;

/** Postgres error codes we translate into typed application errors. */
const PG_UNIQUE_VIOLATION = '23505';
const PG_CHECK_VIOLATION = '23514';

function hasPgCode(error: unknown): error is { code: string; detail?: string; constraint?: string } {
  return typeof error === 'object' && error !== null && 'code' in error && typeof (error as { code: unknown }).code === 'string';
}

/**
 * Translates raw Postgres constraint violations into typed application errors
 * so they surface as 4xx responses instead of generic 500s.
 */
function translatePgError(error: unknown): never {
  if (hasPgCode(error)) {
    if (error.code === PG_UNIQUE_VIOLATION) {
      throw new ConflictError('Resource already exists', error.detail ? [{ detail: error.detail, constraint: error.constraint }] : []);
    }
    if (error.code === PG_CHECK_VIOLATION) {
      throw new ValidationError('Constraint check failed', error.constraint ? [{ constraint: error.constraint }] : []);
    }
  }
  throw error;
}

export class BaseRepository<TTable extends CommonTable> {
  constructor(
    protected readonly table: TTable,
    private readonly searchableColumns: AnyPgColumn[],
    private readonly sortableColumns: Record<string, AnyPgColumn>,
  ) {}

  /**
   * The table typed as a plain `PgTable`. Drizzle's query builders reject the
   * abstract `TTable` generic, so builder calls go through this while the public
   * method signatures keep the precise `$inferSelect`/`$inferInsert` types.
   */
  private get pgTable(): PgTable {
    return this.table as PgTable;
  }

  /** Builds the shared where-conditions used by both `findMany` and `count`. */
  private buildListConditions(query: PaginationQuery): SQL[] {
    const conditions: SQL[] = [isNull(this.table.deletedAt)];

    if (query.search && this.searchableColumns.length > 0) {
      const searchConditions = this.searchableColumns.map((column) => ilike(column, `%${query.search}%`));
      const searchCondition = or(...searchConditions);
      if (searchCondition) conditions.push(searchCondition);
    }

    return conditions;
  }

  async findMany(query: PaginationQuery): Promise<TTable['$inferSelect'][]> {
    const conditions = this.buildListConditions(query);

    const sortColumn = query.sort ? this.sortableColumns[query.sort] : undefined;
    const orderColumn = sortColumn ?? this.sortableColumns.createdAt ?? this.table.id;
    const orderExpression = query.order === 'desc' ? desc(orderColumn) : asc(orderColumn);

    const rows = await db
      .select()
      .from(this.pgTable)
      .where(and(...conditions))
      // Secondary sort on `id` gives offset pages a stable tiebreaker so rows
      // are never skipped or duplicated across pages.
      .orderBy(orderExpression, asc(this.table.id))
      .limit(query.limit)
      .offset(getOffset(query.page, query.limit));
    return rows as TTable['$inferSelect'][];
  }

  async count(query: PaginationQuery): Promise<number> {
    const conditions = this.buildListConditions(query);
    const rows = await db.select({ value: count() }).from(this.pgTable).where(and(...conditions));
    return rows[0]?.value ?? 0;
  }

  async findById(id: string): Promise<TTable['$inferSelect'] | undefined> {
    const rows = await db
      .select()
      .from(this.pgTable)
      .where(and(eq(this.table.id, id), isNull(this.table.deletedAt)))
      .limit(1);
    return rows[0] as TTable['$inferSelect'] | undefined;
  }

  async create(data: CreateInput<TTable>): Promise<TTable['$inferSelect']> {
    try {
      const rows = await db
        .insert(this.pgTable)
        .values({ id: uuidv7(), ...data })
        .returning();
      return rows[0] as TTable['$inferSelect'];
    } catch (error) {
      translatePgError(error);
    }
  }

  async update(id: string, data: UpdateInput<TTable>): Promise<TTable['$inferSelect'] | undefined> {
    try {
      const rows = await db
        .update(this.pgTable)
        .set({ ...data, updatedAt: new Date() })
        .where(and(eq(this.table.id, id), isNull(this.table.deletedAt)))
        .returning();
      return rows[0] as TTable['$inferSelect'] | undefined;
    } catch (error) {
      translatePgError(error);
    }
  }

  /**
   * Soft-deletes a single row on the given executor (defaults to `db`). Entity
   * repositories that own children override the higher-level delete flow to run
   * this inside a transaction alongside descendant cascades.
   */
  async softDeleteById(id: string, executor: DbExecutor = db): Promise<TTable['$inferSelect'] | undefined> {
    const rows = await executor
      .update(this.pgTable)
      .set({ deletedAt: new Date(), updatedAt: new Date() })
      .where(and(eq(this.table.id, id), isNull(this.table.deletedAt)))
      .returning();
    return rows[0] as TTable['$inferSelect'] | undefined;
  }

  /**
   * Public delete entry point. Overridden by repositories whose entity has
   * children so the cascade runs in a transaction; leaf entities use this
   * single-row soft delete.
   */
  async delete(id: string): Promise<TTable['$inferSelect'] | undefined> {
    return this.softDeleteById(id);
  }
}
