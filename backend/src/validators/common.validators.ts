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

export const nullableText = z.string().trim().min(1).optional().nullable();
export const positiveOrder = z.coerce.number().int().positive();
