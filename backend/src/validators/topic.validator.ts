import { z } from 'zod';
import { positiveOrder } from './common.validators.js';

// `order` is server-managed: optional on create (auto-appended at the end
// when omitted) and never accepted on update, so a client cannot reshuffle
// existing content.
export const createTopicSchema = z
  .object({
    chapterId: z.string().uuid(),
    title: z.string().trim().min(1).max(255),
    explanation: z.string().trim().min(1),
    videoUrl: z.string().url().optional().nullable(),
    videoPublicId: z.string().trim().min(1).optional().nullable(),
    estimatedDuration: positiveOrder,
    order: positiveOrder.optional(),
  })
  .strict();
export const updateTopicSchema = createTopicSchema.omit({ order: true }).partial();
