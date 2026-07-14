import type { PaginationQuery } from '../types/pagination.js';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

function readString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : undefined;
}

function readPositiveInteger(value: unknown, fallback: number): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export function parsePaginationQuery(query: Record<string, unknown>): PaginationQuery {
  const page = readPositiveInteger(query.page, DEFAULT_PAGE);
  const requestedLimit = readPositiveInteger(query.limit, DEFAULT_LIMIT);
  const order = query.order === 'desc' ? 'desc' : 'asc';

  return {
    page,
    limit: Math.min(requestedLimit, MAX_LIMIT),
    search: readString(query.search),
    sort: readString(query.sort),
    order,
  };
}

export function getOffset(page: number, limit: number): number {
  return (page - 1) * limit;
}
