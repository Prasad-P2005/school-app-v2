import { z } from 'zod';
import { positiveOrder } from './common.validators.js';

export const createActivitySchema = z.object({
  topicId: z.string().uuid(),
  text: z.string().trim().min(1).max(500),
  order: positiveOrder,
}).strict();
export const updateActivitySchema = createActivitySchema.partial();
