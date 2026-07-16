import { z } from 'zod';

export const idParamsSchema = z.object({
  id: z.string().uuid(),
});

export const paginationQuerySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  search: z.string().optional(),
  sort: z.string().optional(),
  order: z.enum(['asc', 'desc']).optional(),
});

/** Shared coercer for positive-integer columns (order, duration, display order). */
export const positiveOrder = z.coerce.number().int().positive();
