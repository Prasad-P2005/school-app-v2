import { z } from 'zod';
import { positiveOrder } from './common.validators.js';

// `order` is server-managed: optional on create (auto-appended at the end
// when omitted) and never accepted on update, so a client cannot reshuffle
// existing content.
export const createChapterSchema = z
  .object({
    subjectId: z.string().uuid(),
    title: z.string().trim().min(1).max(255),
    description: z.string().trim().optional().nullable(),
    order: positiveOrder.optional(),
  })
  .strict();
export const updateChapterSchema = createChapterSchema.omit({ order: true }).partial();
