import type { Request } from 'express';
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

/**
 * Reads pagination params from a request, preferring the Zod-validated query
 * stored on `req.validatedQuery` (Express 5 makes `req.query` getter-only, so
 * the validation middleware no longer writes back to it) and falling back to
 * the raw `req.query`.
 */
export function readPaginationQuery(req: Request): PaginationQuery {
  const source = (req.validatedQuery ?? req.query) as Record<string, unknown>;
  return parsePaginationQuery(source);
}

/**
 * Extracts the `id` route param as a single string. Express 5 typings allow
 * string arrays for repeated params, so this normalises to the first value.
 */
export function getIdParam(req: Request): string {
  const value = req.params.id;
  return Array.isArray(value) ? value[0] : value;
}
