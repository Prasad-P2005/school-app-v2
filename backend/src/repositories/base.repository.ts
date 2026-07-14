import { and, asc, desc, eq, ilike, isNull, or, type SQL } from 'drizzle-orm';
import type { AnyPgColumn, PgTable } from 'drizzle-orm/pg-core';
import { v7 as uuidv7 } from 'uuid';
import { db } from '../db/index.js';
import type { PaginationQuery } from '../types/pagination.js';
import { getOffset } from '../utils/pagination.js';

type CommonTable = PgTable & {
  id: AnyPgColumn;
  updatedAt: AnyPgColumn;
  deletedAt: AnyPgColumn;
};

export type CreateInput = Record<string, unknown>;
export type UpdateInput = Record<string, unknown>;

export class BaseRepository {
  constructor(
    private readonly table: CommonTable,
    private readonly searchableColumns: AnyPgColumn[],
    private readonly sortableColumns: Record<string, AnyPgColumn>,
  ) {}

  async findMany(query: PaginationQuery): Promise<unknown[]> {
    const conditions: SQL[] = [isNull(this.table.deletedAt)];

    if (query.search && this.searchableColumns.length > 0) {
      const searchConditions = this.searchableColumns.map((column) => ilike(column, `%${query.search}%`));
      const searchCondition = or(...searchConditions);
      if (searchCondition) conditions.push(searchCondition);
    }

    const sortColumn = query.sort ? this.sortableColumns[query.sort] : undefined;
    const orderColumn = sortColumn ?? this.sortableColumns.createdAt ?? this.table.id;
    const orderExpression = query.order === 'desc' ? desc(orderColumn) : asc(orderColumn);

    return db
      .select()
      .from(this.table)
      .where(and(...conditions))
      .orderBy(orderExpression)
      .limit(query.limit)
      .offset(getOffset(query.page, query.limit));
  }

  async findById(id: string): Promise<unknown | undefined> {
    const rows = await db.select().from(this.table).where(and(eq(this.table.id, id), isNull(this.table.deletedAt))).limit(1);
    return rows[0];
  }

  async create(data: CreateInput): Promise<unknown> {
    const rows = await db.insert(this.table).values({ id: uuidv7(), ...data } as never).returning();
    return rows[0];
  }

  async update(id: string, data: UpdateInput): Promise<unknown | undefined> {
    const rows = await db
      .update(this.table)
      .set({ ...data, updatedAt: new Date() } as never)
      .where(and(eq(this.table.id, id), isNull(this.table.deletedAt)))
      .returning();
    return rows[0];
  }

  async delete(id: string): Promise<unknown | undefined> {
    const rows = await db
      .update(this.table)
      .set({ deletedAt: new Date(), updatedAt: new Date() } as never)
      .where(and(eq(this.table.id, id), isNull(this.table.deletedAt)))
      .returning();
    return rows[0];
  }
}
