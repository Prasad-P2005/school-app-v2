import { z } from 'zod';
import { positiveOrder } from './common.validators.js';

export const createTopicSchema = z.object({
  chapterId: z.string().uuid(),
  title: z.string().trim().min(1).max(255),
  explanation: z.string().trim().min(1),
  videoUrl: z.string().url().optional().nullable(),
  estimatedDuration: z.coerce.number().int().positive(),
  order: positiveOrder,
});
export const updateTopicSchema = createTopicSchema.partial();
