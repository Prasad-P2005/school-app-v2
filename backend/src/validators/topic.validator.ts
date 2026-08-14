import { z } from 'zod';
import { positiveOrder } from './common.validators.js';

export const createTopicSchema = z.object({
  chapterId: z.string().uuid(),
  title: z.string().trim().min(1).max(255),
  explanation: z.string().trim().min(1),
  videoUrl: z.string().url().optional().nullable(),
  videoPublicId: z.string().trim().min(1).optional().nullable(),
  estimatedDuration: positiveOrder,
  order: positiveOrder,
}).strict();
export const updateTopicSchema = createTopicSchema.partial();
