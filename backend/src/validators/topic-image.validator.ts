import { z } from 'zod';
import { positiveOrder } from './common.validators.js';

export const createTopicImageSchema = z.object({ topicId: z.string().uuid(), imageUrl: z.string().url(), caption: z.string().trim().optional().nullable(), displayOrder: positiveOrder }).strict();
export const updateTopicImageSchema = createTopicImageSchema.partial();
