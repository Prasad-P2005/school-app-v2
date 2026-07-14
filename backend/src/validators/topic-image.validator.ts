import { z } from 'zod';

export const createTopicImageSchema = z.object({ topicId: z.string().uuid(), imageUrl: z.string().url(), caption: z.string().trim().optional().nullable(), displayOrder: z.coerce.number().int().positive() });
export const updateTopicImageSchema = createTopicImageSchema.partial();
